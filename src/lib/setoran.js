/**
 * Setoran Tahsin (Iqro' / Al-Qur'an) — jalur baca & tulis.
 * Salinan 1:1 dari validasi_, simpan_, autoResolvePending_, dan api* terkait
 * di Code.gs. Hanya pemanggilan Supabase yang jadi async.
 */

import {
  str_, tgl_, hariIni_, waktu_, bersih_, hapusNol_, samaAngka_
} from './util.js';
import {
  IQRO_JILID, IQRO_HAL, KELANCARAN, PENDAMPING,
  nomorSurah_, juzDari_
} from './ref.js';
import { NAMA_SURAH, AYAT_SURAH } from './quran.js';
import { mapBarisToDb_ } from './db.js';
import { authSiswa_, authPendidik_ } from './auth.js';
import { paketSiswa_, paketGuru_, paketAdmin_ } from './paket.js';

const MAKS_MUNDUR_HARI = 7;

/** Validasi isian setoran; melempar pesan yang sama seperti versi GAS. */
export function validasi_(d, sumber) {
  d = d || {};
  const jenis = str_(d.jenis);
  if (jenis !== "Iqro'" && jenis !== "Al-Qur'an") throw new Error("Pilih jenis bacaan: Iqro' atau Al-Qur'an.");

  const tanggal = str_(d.tanggal);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || tambahHari(tanggal, 0) !== tanggal) throw new Error('Tanggal tidak valid.');
  const hari = hariIni_();
  if (tanggal > hari) throw new Error('Tanggal tidak boleh di masa depan.');
  if (tanggal < tambahHari(hari, -MAKS_MUNDUR_HARI)) throw new Error('Pengisian mundur maksimal ' + MAKS_MUNDUR_HARI + ' hari.');

  let jilid = '', halaman = '', surah = '', ayat = '', juz = '';
  if (jenis === "Iqro'") {
    jilid = Number(d.jilid);
    halaman = Number(d.halaman);
    if (!Number.isInteger(jilid) || jilid < 1 || jilid > IQRO_JILID) throw new Error("Jilid Iqro' harus 1 sampai " + IQRO_JILID + '.');
    if (!Number.isInteger(halaman) || halaman < 1 || halaman > IQRO_HAL) throw new Error('Halaman Iqro\' harus 1 sampai ' + IQRO_HAL + '.');
  } else {
    const no = nomorSurah_(d.surah);
    if (!no) throw new Error('Pilih surah.');
    const maks = AYAT_SURAH[no - 1];
    ayat = Number(d.ayat);
    if (!Number.isInteger(ayat) || ayat < 1 || ayat > maks) throw new Error('Ayat surah ' + NAMA_SURAH[no - 1] + ' harus 1 sampai ' + maks + '.');
    surah = NAMA_SURAH[no - 1];
    juz = juzDari_(no, ayat);
  }

  const kelancaran = str_(d.kelancaran);
  if (KELANCARAN.indexOf(kelancaran) < 0) throw new Error('Pilih tingkat kelancaran.');

  let pendamping = str_(d.pendamping);
  if (sumber === 'Madrasah') pendamping = 'Guru';
  else if (PENDAMPING.indexOf(pendamping) < 0 || pendamping === 'Guru') throw new Error('Pilih pendamping membaca.');

  return {
    tanggal: tanggal, jenis: jenis, jilid: jilid, halaman: halaman, surah: surah, ayat: ayat, juz: juz,
    kelancaran: kelancaran, pendamping: pendamping, catatan: bersih_(d.catatan, 300),
    statusVerifikasi: str_(d.statusVerifikasi),
    catatanSantri: bersih_(d.catatanSantri, 300),
    catatanGuru: bersih_(d.catatanGuru, 300)
  };
}

function tambahHari(ymd, n) {
  const p = String(ymd).split('-').map(Number);
  return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10);
}

async function simpan_(db, s, v, sumber, idGuru) {
  const isMadrasah = (sumber === 'Madrasah');
  const statusVerifikasi = isMadrasah ? 'Disetujui' : (v.statusVerifikasi || 'Pending');
  const catatanGuru = isMadrasah ? (v.catatanGuru || v.catatan || '') : (v.catatanGuru || '');
  const tglVerifikasi = statusVerifikasi === 'Disetujui' ? waktu_() : '';
  const guruVerifikator = statusVerifikasi === 'Disetujui' ? str_(idGuru || s.ID_Guru || '') : '';

  await db.insert('Setoran', [mapBarisToDb_('Setoran', [
    waktu_(), v.tanggal, str_(s.NIS), str_(s.Nama), str_(s.Kelas), sumber,
    v.jenis, v.jilid, v.halaman, v.surah, v.ayat, v.kelancaran, v.pendamping, v.catatan, v.juz, str_(idGuru || s.ID_Guru || ''),
    statusVerifikasi, catatanGuru, tglVerifikasi, guruVerifikator
  ])]);
}

async function cariSiswa_(db, nis) {
  const nisStr = str_(nis);
  let s = (await db.select('Siswa', 'nis=eq.' + encodeURIComponent(nisStr) + '&limit=1'))[0];
  if (!s) {
    const semua = await db.select('Siswa', '');
    s = semua.filter(o => samaAngka_(o.NIS, nisStr))[0];
  }
  if (!s) throw new Error('Siswa tidak ditemukan.');
  return s;
}

/** Sahkan otomatis setoran rumah yang setara/lebih rendah dari setoran madrasah. */
async function autoResolvePending_(db, s, vMadrasah, g) {
  const pendingRows = await db.select(
    'Setoran',
    'nis=eq.' + encodeURIComponent(str_(s.NIS)) +
    '&sumber=eq.Rumah&status_verifikasi=in.(Pending,Menunggu,pending,menunggu)'
  );
  if (!pendingRows.length) return;

  const jenisM = str_(vMadrasah.jenis);
  const jilidM = Number(vMadrasah.jilid) || 0;
  const halM = Number(vMadrasah.halaman) || 0;
  const noSurahM = nomorSurah_(vMadrasah.surah);
  const ayatM = Number(vMadrasah.ayat) || 0;
  const tglVerif = waktu_();
  const verifikator = str_(g.Nama || g.ID_Guru);
  const patchReqs = [];
  pendingRows.forEach(row => {
    const jenisR = str_(row.Jenis);
    let boleh = false;
    if (jenisM === "Iqro'" && jenisR === "Iqro'") {
      const jR = Number(row.Jilid) || 0, hR = Number(row.Halaman) || 0;
      if (jilidM > jR || (jilidM === jR && halM >= hR)) boleh = true;
    } else if (jenisM === "Al-Qur'an" && jenisR === "Al-Qur'an") {
      const noR = nomorSurah_(row.Surah), ayR = Number(row.Ayat) || 0;
      if (noSurahM > noR || (noSurahM === noR && ayatM >= ayR)) boleh = true;
    } else if (jenisM === "Al-Qur'an" && jenisR === "Iqro'") {
      boleh = true;
    }
    if (!boleh) return;
    patchReqs.push({
      path: 'setoran?id=eq.' + encodeURIComponent(row._id),
      method: 'patch',
      headers: { Prefer: 'return=minimal' },
      payload: {
        status_verifikasi: 'Disetujui',
        catatan_guru: str_(row.Catatan_Guru) || 'Otomatis disahkan (madrasah setara/lebih tinggi)',
        tgl_verifikasi: tglVerif,
        guru_verifikator: verifikator
      }
    });
  });
  if (patchReqs.length) {
    await db.fetchAll(patchReqs);
    db.invalidate('Setoran');
  }
}

// ------------------------------------------------------------------
//  API santri
// ------------------------------------------------------------------

export async function apiSimpanSetoran(db, nis, pin, d) {
  const s = await authSiswa_(db, nis, pin);
  await simpan_(db, s, validasi_(d, 'Rumah'), 'Rumah', s.ID_Guru || '');
  return paketSiswa_(db, s);
}

export async function apiHapusSetoranPending(db, nis, pin, waktu) {
  const s = await authSiswa_(db, nis, pin);
  waktu = str_(waktu);
  if (!waktu) throw new Error('Identitas setoran tidak valid.');

  const rows = await db.select('Setoran', 'nis=eq.' + encodeURIComponent(str_(s.NIS)) + '&waktu=eq.' + encodeURIComponent(waktu));
  if (!rows.length) throw new Error('Setoran tidak ditemukan atau sudah diverifikasi.');

  const target = rows[0];
  const sumber = str_(target.Sumber);
  const status = str_(target.Status_Verifikasi).toLowerCase();

  if (sumber !== 'Rumah') {
    throw new Error('Setoran dari madrasah tidak dapat dihapus oleh santri.');
  }
  if (status && status !== 'pending' && status !== 'menunggu') {
    throw new Error('Hanya setoran yang masih menunggu verifikasi yang dapat dibatalkan.');
  }

  await db.remove('Setoran', 'id=eq.' + encodeURIComponent(target._id));
  return paketSiswa_(db, s);
}

// ------------------------------------------------------------------
//  API guru pendamping
// ------------------------------------------------------------------

export async function apiSetoranMadrasah(db, idGuru, sandi, nis, d) {
  const g = await authPendidik_(db, idGuru, sandi);
  const s = await cariSiswa_(db, nis);
  const v = validasi_(d, 'Madrasah');
  await simpan_(db, s, v, 'Madrasah', g.ID_Guru);
  if (v.catatan) {
    await db.insert('CatatanGuru', [mapBarisToDb_('CatatanGuru', [
      waktu_(), str_(s.NIS), str_(s.Nama), str_(g.Nama), v.catatan, str_(g.ID_Guru)
    ])]);
  }
  await autoResolvePending_(db, s, v, g);
  return paketSiswa_(db, s);
}

export async function apiBatchSetoranMadrasah(db, idGuru, sandi, daftarSetoran) {
  const g = await authPendidik_(db, idGuru, sandi);
  for (const item of (daftarSetoran || [])) {
    if (!item.nis || !item.terpilih) continue;
    const s = await cariSiswa_(db, item.nis);
    const v = validasi_(item, 'Madrasah');
    await simpan_(db, s, v, 'Madrasah', g.ID_Guru);
    await autoResolvePending_(db, s, v, g);
  }
  return str_(g.Peran).toLowerCase() === 'admin'
    ? paketAdmin_(db)
    : paketGuru_(db, g.ID_Guru, false);
}

export async function apiAntreanVerifikasi(db, idGuru, sandi) {
  const g = await authPendidik_(db, idGuru, sandi);
  await db.prefetch(['Siswa', 'Setoran']);
  const idG = str_(g.ID_Guru);
  const isAdmin = str_(g.Peran).toLowerCase() === 'admin';
  const siswaMap = {};
  db.rows('Siswa').forEach(s => {
    if (str_(s.Aktif).toLowerCase() === 'tidak') return;
    if (!isAdmin && str_(s.ID_Guru) !== idG) return;
    siswaMap[str_(s.NIS)] = s;
    siswaMap[hapusNol_(str_(s.NIS))] = s;
  });
  const pending = [];
  db.rows('Setoran').forEach(r => {
    const st = str_(r.Status_Verifikasi).toLowerCase();
    if (st !== 'pending' && st !== 'menunggu') return;
    if (str_(r.Sumber) !== 'Rumah') return;
    const s = siswaMap[str_(r.NIS)] || siswaMap[hapusNol_(str_(r.NIS))];
    if (!s) return;
    pending.push({
      waktu: str_(r.Waktu), tanggal: tgl_(r.Tanggal), nis: str_(s.NIS), nama: str_(s.Nama), kelas: str_(s.Kelas),
      jenis: str_(r.Jenis), jilid: str_(r.Jilid), halaman: str_(r.Halaman), surah: str_(r.Surah), ayat: str_(r.Ayat), juz: str_(r.Juz),
      kelancaran: str_(r.Kelancaran), pendamping: str_(r.Pendamping), catatanSantri: str_(r.Catatan),
      idGuru: str_(s.ID_Guru), namaGuru: str_(s.Nama_Guru)
    });
  });
  pending.sort((a, b) => (a.tanggal + ' ' + a.waktu).localeCompare(b.tanggal + ' ' + b.waktu));
  const grouped = {};
  pending.forEach(p => {
    if (!grouped[p.nis]) grouped[p.nis] = { nis: p.nis, nama: p.nama, kelas: p.kelas, items: [] };
    grouped[p.nis].items.push(p);
  });
  return {
    hariIni: hariIni_(), waktuSync: waktu_(), totalPending: pending.length,
    antrean: pending, grouped: Object.keys(grouped).map(k => grouped[k])
  };
}

/** GAS menyimpan dua kunci per NIS (asli & tanpa nol depan). */

export async function apiVerifikasiSetoran(db, idGuru, sandi, daftar) {
  const g = await authPendidik_(db, idGuru, sandi);
  if (!daftar || !daftar.length) throw new Error('Tidak ada setoran yang dipilih.');

  const petaAksi = {};
  const waktuList = [];
  daftar.forEach(d => {
    if (d && d.waktu) {
      const w = str_(d.waktu);
      petaAksi[w] = d;
      waktuList.push('"' + w.replace(/"/g, '\\"') + '"');
    }
  });
  if (!waktuList.length) throw new Error('Tidak ada setoran yang dipilih.');

  const rows = await db.select('Setoran', 'sumber=eq.Rumah&waktu=in.(' + encodeURIComponent(waktuList.join(',')) + ')');
  const tglVerif = waktu_();
  const verifikator = str_(g.Nama || g.ID_Guru);
  const patchReqs = [];
  rows.forEach(row => {
    const aksi = petaAksi[str_(row.Waktu)];
    if (!aksi) return;
    const st = str_(row.Status_Verifikasi).toLowerCase();
    if (st && st !== 'pending' && st !== 'menunggu') return;
    const statusBaru = (aksi.aksi === 'ulang' || aksi.aksi === 'revisi') ? 'Revisi' : 'Disetujui';
    patchReqs.push({
      path: 'setoran?id=eq.' + encodeURIComponent(row._id),
      method: 'patch',
      headers: { Prefer: 'return=minimal' },
      payload: {
        status_verifikasi: statusBaru,
        catatan_guru: bersih_(aksi.catatanGuru || '', 300),
        tgl_verifikasi: tglVerif,
        guru_verifikator: verifikator
      }
    });
  });
  if (patchReqs.length) {
    await db.fetchAll(patchReqs);
    db.invalidate('Setoran');
  }

  return {
    diproses: patchReqs.length,
    paket: await paketGuru_(db, g.ID_Guru, false),
    antrean: await apiAntreanVerifikasi(db, idGuru, sandi)
  };
}

export async function apiTambahCatatan(db, idGuru, sandi, nis, teks) {
  const g = await authPendidik_(db, idGuru, sandi);
  const s = await cariSiswa_(db, nis);
  teks = bersih_(teks, 500);
  if (!teks) throw new Error('Catatan tidak boleh kosong.');
  await db.insert('CatatanGuru', [mapBarisToDb_('CatatanGuru', [
    waktu_(), str_(s.NIS), str_(s.Nama), str_(g.Nama), teks, str_(g.ID_Guru)
  ])]);
  return paketSiswa_(db, s);
}

export async function apiDetailSiswa(db, idGuru, sandi, nis) {
  await authPendidik_(db, idGuru, sandi);
  return paketSiswa_(db, await cariSiswa_(db, nis));
}
