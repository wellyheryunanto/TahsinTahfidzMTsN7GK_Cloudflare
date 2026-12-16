/**
 * Modul administrasi: CRUD guru/siswa, plotting bimbingan, backup & restore.
 * Salinan 1:1 dari apiSimpanGuru, apiSimpanSiswa, apiPlottingBimbingan,
 * apiBackupData, apiRestoreData, tulisTabelBackupSupabase_ di Code.gs.
 */

import { str_, waktu_, formatWaktu_, TZ } from './util.js';
import { mapBarisToDb_ } from './db.js';
import { SB_META } from './meta.js';
import { authAdmin_ } from './auth.js';
import { paketAdmin_ } from './paket.js';

/** Daftar kolom gaya Spreadsheet untuk satu tabel (setara HEAD di Code.gs). */
function kepala_(nama) {
  return SB_META[nama].cols.map(c => c[0]);
}

// =====================================================================
//  Guru & Siswa
// =====================================================================

export async function apiSimpanGuru(db, idAdmin, sandi, data) {
  await authAdmin_(db, idAdmin, sandi);
  const semuaGuru = await db.select('Guru', '');
  data = data || {};
  let idGuru = str_(data.idGuru);
  if (!idGuru) {
    let urut = semuaGuru.length + 1;
    do {
      idGuru = 'G' + ('0' + urut).slice(-2);
      urut++;
    } while (semuaGuru.some(g => str_(g.ID_Guru).toLowerCase() === idGuru.toLowerCase()));
  }
  data.idGuru = idGuru;
  data.nip = str_(data.nip || '-');
  data.nama = str_(data.nama);
  data.kontak = str_(data.kontak);
  data.sandi = str_(data.sandi || '123456');
  data.peran = str_(data.peran || 'Guru');
  data.aktif = str_(data.aktif || 'Ya');

  if (!data.nama) throw new Error('Nama guru wajib diisi.');

  await db.upsert('Guru', 'id_guru', [mapBarisToDb_('Guru', [
    data.idGuru, data.nip, data.nama, data.kontak, data.sandi, data.peran, data.aktif
  ])]);
  return paketAdmin_(db);
}

export async function apiSimpanSiswa(db, idAdmin, sandi, data) {
  await authAdmin_(db, idAdmin, sandi);
  data = data || {};
  data.nis = str_(data.nis);
  data.nama = str_(data.nama);
  data.kelas = str_(data.kelas);
  data.wali = str_(data.wali);
  data.noWali = str_(data.noWali);
  data.pin = str_(data.pin);
  data.levelAwal = str_(data.levelAwal || "Iqro' 1");
  data.aktif = str_(data.aktif || 'Ya');
  data.idGuru = str_(data.idGuru || '');
  data.namaGuru = str_(data.namaGuru || '');

  if (!data.nis || !data.nama || !data.kelas) throw new Error('NIS, Nama, dan Kelas wajib diisi.');

  const existing = await db.select('Siswa', 'nis=eq.' + encodeURIComponent(data.nis) + '&limit=1');
  if (existing.length) {
    const lama = existing[0];
    if (!data.pin && lama.PIN) data.pin = str_(lama.PIN);
    if (!data.idGuru && lama.ID_Guru) data.idGuru = str_(lama.ID_Guru);
    if (!data.namaGuru && lama.Nama_Guru) data.namaGuru = str_(lama.Nama_Guru);
  }
  if (!data.pin) data.pin = '123456';

  await db.upsert('Siswa', 'nis', [mapBarisToDb_('Siswa', [
    data.nis, data.nama, data.kelas, data.wali, data.noWali,
    data.pin, data.levelAwal, data.aktif, data.idGuru, data.namaGuru
  ])]);
  return paketAdmin_(db);
}

export async function apiPlottingBimbingan(db, idAdmin, sandi, idGuru, daftarNis) {
  await authAdmin_(db, idAdmin, sandi);
  idGuru = str_(idGuru);
  daftarNis = (daftarNis || []).map(n => str_(n)).filter(Boolean);
  const guru = (await db.select('Guru', 'id_guru=eq.' + encodeURIComponent(idGuru) + '&limit=1'))[0];
  const namaGuru = guru ? str_(guru.Nama) : '';

  if (idGuru) {
    await db.patch('Siswa', 'id_guru=eq.' + encodeURIComponent(idGuru), {
      id_guru: '',
      nama_guru: ''
    });
  }
  if (daftarNis.length) {
    const inList = daftarNis.map(n => '"' + n.replace(/"/g, '\\"') + '"').join(',');
    await db.patch('Siswa', 'nis=in.(' + encodeURIComponent(inList) + ')', {
      id_guru: idGuru,
      nama_guru: namaGuru
    });
  }
  return paketAdmin_(db);
}

// =====================================================================
//  Backup & Restore
// =====================================================================

/** Nilai sel saat backup; Date -> teks, boolean -> TRUE/FALSE. */
function selBackup_(v) {
  if (v instanceof Date && !isNaN(v.getTime())) {
    // Semua nilai dari Supabase sudah berupa teks, ini hanya jaring pengaman.
    return formatWaktu_(v);
  }
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  return v;
}

export async function apiBackupData(db, idAdmin, sandi) {
  await authAdmin_(db, idAdmin, sandi);
  const namaLembar = ['Guru', 'Siswa', 'Setoran', 'CatatanGuru', 'SetoranTahfidz'];
  await db.prefetch(namaLembar);

  const lembar = {};
  const ringkasan = {};
  namaLembar.forEach(nama => {
    const kepala = kepala_(nama);
    const rows = db.rows(nama);
    const baris = rows.map(o => kepala.map(kol => selBackup_(o[kol])));
    lembar[nama] = { kepala: kepala, baris: baris };
    ringkasan[nama] = baris.length;
  });

  return {
    versi: 1,
    app: 'Tahsin MTsN 7 Gunungkidul',
    dibuat: waktu_(),
    zonaWaktu: TZ,
    ringkasan: ringkasan,
    lembar: lembar
  };
}

/** Susun payload insert dari satu lembar backup (tanpa menyentuh database). */
function susunTabel_(nama, pack) {
  const kepalaTarget = kepala_(nama);
  const kepalaSrc = (pack.kepala || []).map(k => str_(k));
  const barisSrc = pack.baris || [];
  const mapIdx = kepalaTarget.map(kol => kepalaSrc.indexOf(kol));

  const objects = [];
  barisSrc.forEach(r => {
    const row = kepalaTarget.map((_, ti) => {
      const si = mapIdx[ti];
      if (si < 0 || si >= r.length) return '';
      const val = r[si];
      return (val === null || val === undefined) ? '' : val;
    });
    if (row.every(c => str_(c) === '')) return;
    objects.push(mapBarisToDb_(nama, row));
  });
  return objects;
}

async function tulisTabelBackupSupabase_(db, nama, pack) {
  const meta = SB_META[nama];
  // Susun dulu seluruh baris, supaya kegagalan data tidak menghapus tabel yang sudah ada.
  const objects = susunTabel_(nama, pack);

  await db.remove(nama, meta.pk + '=not.is.null');
  const chunkSize = 500;
  for (let i = 0; i < objects.length; i += chunkSize) {
    await db.insert(nama, objects.slice(i, i + chunkSize));
  }
  return objects.length;
}

/**
 * Restore penuh: menimpa isi tabel Guru, Siswa, Setoran, CatatanGuru (dan
 * SetoranTahfidz bila ada) di Supabase. Wajib konfirmasi dari klien.
 */
export async function apiRestoreData(db, idAdmin, sandi, payload) {
  await authAdmin_(db, idAdmin, sandi);
  if (!payload || typeof payload !== 'object') {
    throw new Error('File backup tidak valid.');
  }
  if (Number(payload.versi) !== 1) {
    throw new Error('Versi backup tidak didukung. Gunakan file backup dari aplikasi ini.');
  }
  if (!payload.lembar || typeof payload.lembar !== 'object') {
    throw new Error('Struktur backup rusak (tidak ada data lembar).');
  }

  const wajib = ['Guru', 'Siswa', 'Setoran', 'CatatanGuru'];
  wajib.forEach(nama => {
    if (!payload.lembar[nama]) {
      throw new Error('Backup tidak lengkap: lembar "' + nama + '" hilang.');
    }
  });

  // Pastikan ada minimal 1 admin di data Guru
  const guruPack = payload.lembar.Guru;
  const kepalaGuru = (guruPack.kepala || []).map(k => str_(k));
  const idxPeran = kepalaGuru.indexOf('Peran');
  if (idxPeran < 0) throw new Error('Header Guru di backup tidak memiliki kolom Peran.');

  let adaAdmin = false;
  (guruPack.baris || []).forEach(r => {
    if (str_(r[idxPeran]).toLowerCase() === 'admin') adaAdmin = true;
  });
  if (!adaAdmin) {
    throw new Error('Backup ditolak: tidak ada akun Admin. Restore dibatalkan demi keamanan login.');
  }

  const hasil = {};
  for (const nama of wajib) {
    hasil[nama] = await tulisTabelBackupSupabase_(db, nama, payload.lembar[nama]);
  }
  if (payload.lembar.SetoranTahfidz) {
    hasil.SetoranTahfidz = await tulisTabelBackupSupabase_(db, 'SetoranTahfidz', payload.lembar.SetoranTahfidz);
  }
  return {
    ok: true,
    pesan: 'Restore berhasil.',
    ringkasan: hasil,
    waktu: waktu_()
  };
}
