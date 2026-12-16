/**
 * Token sesi HMAC-SHA256 stateless untuk Cloudflare Worker.
 */

const TTL_DETIK = 7 * 24 * 60 * 60; // 7 hari

function b64urlEncode(bytes) {
  let bin = '';
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function importKey(secret) {
  const raw = new TextEncoder().encode(secret || 'tahsin-fallback-secret');
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function signSessionToken(payload, env) {
  const secret = env.SESSION_SECRET || env.SUPABASE_KEY;
  if (!secret) return null;
  const body = { ...payload, exp: Math.floor(Date.now() / 1000) + TTL_DETIK };
  const data = b64urlEncode(new TextEncoder().encode(JSON.stringify(body)));
  const key = await importKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return data + '.' + b64urlEncode(sig);
}

export async function verifySessionToken(token, env) {
  const secret = env.SESSION_SECRET || env.SUPABASE_KEY;
  if (!secret || !token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  try {
    const key = await importKey(secret);
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      b64urlDecode(sig),
      new TextEncoder().encode(data)
    );
    if (!ok) return null;
    const parsed = JSON.parse(new TextDecoder().decode(b64urlDecode(data)));
    if (!parsed || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}
