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
 */

import { PORTED, PORTED_NAMES } from './lib/api.js';
import { createDb } from './lib/db.js';
import { signSessionToken, verifySessionToken } from './lib/session.js';

const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const LOGIN_MAX_PER_IP = 25;
const ipLoginMap = new Map();

function cekRateLimitIp(request) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const now = Date.now();
  let rec = ipLoginMap.get(ip);
  if (!rec || now > rec.resetAt) {
    rec = { count: 0, resetAt: now + LOGIN_WINDOW_MS };
  }
  rec.count++;
  ipLoginMap.set(ip, rec);
  if (ipLoginMap.size > 5000) ipLoginMap.clear();
  return rec.count <= LOGIN_MAX_PER_IP;
}

function corsHeaders(request) {
  const reqOrigin = request.headers.get('Origin') || '';
  const url = new URL(request.url);
  let allowOrigin = url.origin;
  if (reqOrigin) {
    try {
      const o = new URL(reqOrigin);
      if (
        o.origin === url.origin ||
        o.hostname.endsWith('.workers.dev') ||
        o.hostname.endsWith('.pages.dev') ||
        o.hostname === 'localhost' ||
        o.hostname === '127.0.0.1'
      ) {
        allowOrigin = o.origin;
      }
    } catch {}
  }
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Vary': 'Origin'
  };
}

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
  const cors = corsHeaders(request);
  const json = (obj, status = 200) =>
    new Response(JSON.stringify(obj), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors }
    });

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: cors });
  }

  // Health check sederhana: buka /api di browser.
  if (request.method === 'GET') {
    const detected = Object.keys(env || {})
      .filter(k => k.startsWith('SUPABASE_'))
      .sort();

    return json({
      ok: true,
      data: {
        service: 'tahsin-tahfidz-api',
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

  if ((fn === 'apiLoginSiswa' || fn === 'apiLoginPendidik') && !cekRateLimitIp(request)) {
    return json({ ok: false, error: 'Terlalu banyak percobaan masuk dari perangkat ini. Coba lagi dalam 5 menit.' }, 429);
  }

  const authHeader = request.headers.get('Authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = bearerToken ? await verifySessionToken(bearerToken, env) : null;

  try {
    if (fn === 'ping') return await ping(env, json);

    const lokal = PORTED[fn];
    const adaDb = !!(env.SUPABASE_URL && env.SUPABASE_KEY);
    if (lokal && adaDb) {
      const db = createDb(env);
      const data = await lokal({ db, args, session });
      if (fn === 'apiLoginSiswa' && data && data.siswa) {
        data.sessionToken = await signSessionToken({ peran: 'siswa', id: data.siswa.nis }, env);
      } else if (fn === 'apiLoginPendidik' && data && data.guru) {
        data.sessionToken = await signSessionToken({ peran: data.peran, id: data.guru.ID_Guru || data.guru.NIP }, env);
      }
      return json({ ok: true, data });
    }

    if (lokal) {
      return json({
        ok: false,
        error: 'Database belum tersambung: SUPABASE_URL / SUPABASE_KEY belum diisi di server. ' +
          'Isi di Cloudflare -> Worker -> Settings -> Variables and Secrets (bagian Production), lalu Deploy.'
      }, 503);
    }

    return json({
      ok: false,
      error: 'Fungsi "' + fn + '" tidak tersedia di server.'
    }, 404);
  } catch (e) {
    return json({ ok: false, error: e && e.message ? e.message : String(e) }, 500);
  }
}

/** Cek koneksi Supabase. */
async function ping(env, json) {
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

function sbHeaders(env) {
  const key = env.SUPABASE_KEY;
  const h = { apikey: key, 'Content-Type': 'application/json' };
  // Kunci format lama (JWT) wajib memakai Authorization Bearer.
  if (key && key.startsWith('eyJ')) h.Authorization = 'Bearer ' + key;
  return h;
}
