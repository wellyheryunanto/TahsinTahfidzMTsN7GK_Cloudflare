/**
 * Cloudflare Worker — Tahsin & Tahfidz MTsN 7 Gunungkidul
 * ------------------------------------------------------
 * Tugas:
 *   1. Melayani file statis dari folder `public/`.
 *   2. Menangani semua panggilan frontend lewat POST /api.
 *
 * Environment variables (Settings -> Variables and Secrets):
 *   SUPABASE_URL  : https://xxxx.supabase.co
 *   SUPABASE_KEY  : secret / service_role key      (JANGAN pernah ditaruh di repo)
 *   GAS_URL       : URL Web App Apps Script        (jembatan sementara)
 *
 * Alur permintaan:
 *   - Fungsi yang sudah ada di `src/lib/api.js`  -> dihitung di Worker (cepat).
 *   - Selain itu                                 -> diteruskan ke Apps Script.
 * Setelah semua fungsi dipindahkan, GAS_URL bisa dihapus.
 */

import { PORTED, PORTED_NAMES } from './lib/api.js';
import { createDb } from './lib/db.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return handleApi(request, env);
    }

    // Selain /api -> layani file statis dari folder public/
    return env.ASSETS.fetch(request);
  }
};

async function handleApi(request, env) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: CORS });
  }

  // Health check sederhana: buka /api di browser.
  if (request.method === 'GET') {
    const detected = Object.keys(env || {})
      .filter(k => k === 'GAS_URL' || k.startsWith('SUPABASE_'))
      .sort();

    return json({
      ok: true,
      data: {
        service: 'tahsin-tahfidz-api',
        bridge: env.GAS_URL ? 'gas' : 'BELUM DISET',
        supabase: (env.SUPABASE_URL && env.SUPABASE_KEY) ? 'ok' : 'BELUM DISET',
        modulLokal: PORTED_NAMES,
        variabelTerbaca: detected
      }
    });
  }

  if (request.method !== 'POST') {
    return json({ ok: false, error: 'Gunakan POST' }, 405);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Body harus JSON' }, 400);
  }

  const fn = typeof body.fn === 'string' ? body.fn : '';
  const args = Array.isArray(body.args) ? body.args : [];
  if (!fn) {
    return json({ ok: false, error: 'Parameter fn wajib diisi' }, 400);
  }

  try {
    if (fn === 'ping') return await ping(env);

    const lokal = PORTED[fn];
    const adaDb = !!(env.SUPABASE_URL && env.SUPABASE_KEY);
    if (lokal && adaDb) {
      const db = createDb(env);
      const data = await lokal({ db, args });
      return json({ ok: true, data });
    }

    if (env.GAS_URL) return await gasForward(env, fn, args);

    if (lokal) {
      return json({
        ok: false,
        error: 'Database belum tersambung: SUPABASE_URL / SUPABASE_KEY belum diisi di server. ' +
          'Isi di Cloudflare -> Worker -> Settings -> Variables and Secrets (bagian Production), lalu Deploy.'
      }, 503);
    }

    return json({
      ok: false,
      error: 'Fungsi "' + fn + '" belum dipindahkan ke server baru dan GAS_URL kosong. ' +
        'Isi GAS_URL di Cloudflare -> Worker -> Settings -> Variables and Secrets.'
    }, 501);
  } catch (e) {
    return json({ ok: false, error: e && e.message ? e.message : String(e) }, 500);
  }
}

/** Cek koneksi Supabase. */
async function ping(env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_KEY) {
    return json({ ok: false, error: 'SUPABASE_URL / SUPABASE_KEY belum diisi' }, 500);
  }

  const res = await fetch(env.SUPABASE_URL + '/rest/v1/guru?select=id_guru&limit=1', {
    headers: sbHeaders(env)
  });
  const text = await res.text();

  if (!res.ok) {
    return json({ ok: false, error: 'Supabase HTTP ' + res.status + ': ' + text.slice(0, 300) }, 502);
  }

  let rows;
  try {
    rows = JSON.parse(text);
  } catch {
    rows = text;
  }
  return json({ ok: true, data: { db: 'tersambung', contoh: rows } });
}

/** Teruskan panggilan ke Web App Apps Script (jembatan sementara). */
async function gasForward(env, fn, args) {
  const res = await fetch(env.GAS_URL, {
    method: 'POST',
    // text/plain sengaja: Apps Script tidak menerima preflight CORS.
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ fn: fn, args: args }),
    redirect: 'follow'
  });

  const text = await res.text();

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return json({
      ok: false,
      error: 'Balasan GAS tidak valid (HTTP ' + res.status + '). ' +
        'Pastikan Web App di-deploy ulang dan aksesnya "Anyone". Cuplikan: ' + text.slice(0, 160)
    }, 502);
  }

  return json(parsed);
}

function sbHeaders(env) {
  const key = env.SUPABASE_KEY;
  const h = { apikey: key, 'Content-Type': 'application/json' };
  // Kunci format lama (JWT) wajib memakai Authorization Bearer.
  if (key && key.startsWith('eyJ')) h.Authorization = 'Bearer ' + key;
  return h;
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS }
  });
