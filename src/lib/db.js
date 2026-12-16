/**
 * Lapisan data Supabase (PostgREST) untuk Cloudflare Worker.
 * Salinan 1:1 dari helper sb*_ di Code.gs, tapi async dan tanpa cache global
 * (cache hanya berlaku selama satu request).
 */

import { SB_META } from './meta.js';

const PAGE = 1000;

/** Supabase -> bentuk gaya Spreadsheet (kolom aplikasi). */
export function mapRowFromDb_(nama, r) {
  const meta = SB_META[nama];
  const o = {};
  if (r.id !== undefined) o._id = r.id;
  meta.cols.forEach(c => {
    const appKey = c[0], dbKey = c[1], tipe = c[2];
    if (r[dbKey] === undefined) return;
    if (tipe === 'int') {
      o[appKey] = (r[dbKey] === null || r[dbKey] === '') ? '' : Number(r[dbKey]);
    } else if (tipe === 'bool') {
      o[appKey] = (r[dbKey] === true || r[dbKey] === 'true' || r[dbKey] === 'TRUE');
    } else {
      o[appKey] = r[dbKey] === null ? '' : String(r[dbKey]);
    }
  });
  return o;
}

/** Bentuk gaya Spreadsheet -> kolom Supabase. */
export function mapBarisToDb_(nama, baris) {
  const meta = SB_META[nama];
  const obj = {};
  meta.cols.forEach((c, i) => {
    const dbKey = c[1], tipe = c[2];
    const v = i < baris.length ? baris[i] : '';
    if (tipe === 'int') {
      obj[dbKey] = (v === '' || v === null || v === undefined) ? null : Number(v);
    } else if (tipe === 'bool') {
      obj[dbKey] = (v === true || v === 'true' || v === 'TRUE');
    } else {
      obj[dbKey] = (v === null || v === undefined) ? '' : String(v);
    }
  });
  return obj;
}

export function createDb(env) {
  const url = String(env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = String(env.SUPABASE_KEY || '');
  if (!url || !key) {
    throw new Error('Database belum tersambung: SUPABASE_URL / SUPABASE_KEY belum diisi di server.');
  }

  const cache = Object.create(null);

  function headers(extra) {
    const h = {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json'
    };
    if (extra) Object.keys(extra).forEach(k => { h[k] = extra[k]; });
    return h;
  }

  async function req(path, method, payload, extraHeaders) {
    const res = await fetch(url + '/rest/v1/' + path, {
      method: String(method || 'get').toUpperCase(),
      headers: headers(extraHeaders),
      body: (payload === undefined || payload === null) ? undefined : JSON.stringify(payload)
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error('Supabase HTTP ' + res.status + ': ' + text.slice(0, 300));
    }
    return text ? JSON.parse(text) : null;
  }

  async function fetchAll(requests) {
    if (!requests || !requests.length) return [];
    const hasil = await Promise.all(requests.map(r =>
      req(r.path, r.method || 'get', r.payload, r.headers)
    ));
    return hasil;
  }

  /** Ambil satu tabel penuh (dengan paginasi otomatis). */
  async function select(nama, queryStr) {
    const meta = SB_META[nama];
    const q = queryStr ? queryStr : '';
    const hasOrder = /(?:^|&)order=/.test(q);
    const hasLimit = /(?:^|&)limit=/.test(q);
    const baseQuery = meta.table + (q ? '?' + q : '') + (hasOrder ? '' : (q ? '&' : '?') + 'order=' + meta.order);

    if (hasLimit) {
      const rows = await req(baseQuery, 'get') || [];
      return rows.map(r => mapRowFromDb_(nama, r));
    }

    const semua = [];
    let offset = 0;
    while (true) {
      const page = await req(baseQuery, 'get', null, {
        Range: offset + '-' + (offset + PAGE - 1),
        'Range-Unit': 'items'
      }) || [];
      for (let i = 0; i < page.length; i++) semua.push(mapRowFromDb_(nama, page[i]));
      if (page.length < PAGE) break;
      offset += PAGE;
    }
    return semua;
  }

  /** Isi cache tabel yang belum ada, sekaligus dalam satu gelombang. */
  async function prefetch(daftarNama) {
    const belumAda = [];
    const reqs = [];
    daftarNama.forEach(nama => {
      if (cache[nama]) return;
      const meta = SB_META[nama];
      belumAda.push(nama);
      reqs.push({
        path: meta.table + '?order=' + meta.order,
        method: 'get',
        headers: { Range: '0-' + (PAGE - 1), 'Range-Unit': 'items' }
      });
    });
    if (!reqs.length) return;

    const hasil = await fetchAll(reqs);
    for (let idx = 0; idx < belumAda.length; idx++) {
      const nama = belumAda[idx];
      const meta = SB_META[nama];
      const page = hasil[idx] || [];
      const mapped = page.map(r => mapRowFromDb_(nama, r));
      if (page.length === PAGE) {
        let offset = PAGE;
        while (true) {
          const nextPage = await req(meta.table + '?order=' + meta.order, 'get', null, {
            Range: offset + '-' + (offset + PAGE - 1),
            'Range-Unit': 'items'
          }) || [];
          for (let i = 0; i < nextPage.length; i++) mapped.push(mapRowFromDb_(nama, nextPage[i]));
          if (nextPage.length < PAGE) break;
          offset += PAGE;
        }
      }
      cache[nama] = mapped;
    }
  }

  /** Baris tabel dari cache request (wajib prefetch dulu). */
  function rows(nama) {
    if (!cache[nama]) {
      throw new Error('Data ' + nama + ' belum dimuat (prefetch terlewat).');
    }
    return cache[nama];
  }

  async function insert(nama, rowsObj) {
    delete cache[nama];
    return req(SB_META[nama].table, 'post', rowsObj, { Prefer: 'return=minimal' });
  }

  async function patch(nama, filterQuery, patchObj) {
    delete cache[nama];
    return req(SB_META[nama].table + '?' + filterQuery, 'patch', patchObj, { Prefer: 'return=minimal' });
  }

  async function upsert(nama, onConflictCol, rowsObj) {
    delete cache[nama];
    return req(
      SB_META[nama].table + '?on_conflict=' + encodeURIComponent(onConflictCol),
      'post',
      rowsObj,
      { Prefer: 'resolution=merge-duplicates,return=minimal' }
    );
  }

  async function remove(nama, filterQuery) {
    delete cache[nama];
    return req(SB_META[nama].table + '?' + filterQuery, 'delete', null, { Prefer: 'return=minimal' });
  }

  function invalidate(nama) {
    delete cache[nama];
  }

  return { select, prefetch, rows, insert, patch, upsert, remove, fetchAll, req, mapRow: mapRowFromDb_, invalidate };
}
