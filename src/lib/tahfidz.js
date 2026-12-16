/**
 * Modul Tahfidz Juz 30 & Juz 1 — jalur baca & tulis.
 * Salinan 1:1 dari validasiTahfidz_, simpanTahfidz_, autoResolvePendingTahfidz_,
 * api*Tahfidz* di Code.gs.
 */

import {
  str_, tgl_, hariIni_, waktu_, bersih_, hapusNol_, tambahHari_
} from './util.js';
import {
  KELANCARAN_TAHFIDZ, PENDAMPING, MAKS_MUNDUR_HARI, surahTahfidzInfo_
} from './ref.js';
import { mapBarisToDb_ } from './db.js';
import { authSiswa_, authPendidik_, authAdmin_ } from './auth.js';
import { paketSiswa_, paketGuru_, paketAdmin_ } from './paket.js';
import { ringkasTahfidz_ } from './ringkas.js';
import { cariSiswa_ } from './setoran.js';

/** Validasi isian setoran tahfidz; pesan error sama dengan versi GAS. */
export function validasiTahfidz_(d, sumber, juz1Terbuka) {
  d = d || {};
  const tanggal = str_(d.tanggal);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || tambahHari_(tanggal, 0) !== tanggal) {
    throw new Error('Tanggal tidak valid.');
  }
  const hari = hariIni_();
  if (tanggal > hari) throw new Error('Tanggal tidak boleh di masa depan.');
  if (tanggal < tambahHari_(hari, -MAKS_MUNDUR_HARI)) {
    throw new Error('Pengisian mundur maksimal ' + MAKS_MUNDUR_HARI + ' hari.');
  }

  const juz = Number(d.juz) || 30;
  if (juz !== 30 && juz !== 1) throw new Error('Juz Tahfidz hanya mendukung Juz 30 atau Juz 1.');
  if (juz === 1 && !juz1Terbuka) {
    throw new Error('Juz 1 belum terbuka. Selesaikan seluruh 37 surah Juz 30 terlebih dahulu.');
  }

  const info = surahTahfidzInfo_(juz, d.nomorSurah);
  if (!info) throw new Error('Surah tidak valid untuk Juz ' + juz + '.');

  const ayatAwal = Number(d.ayatAwal || 1);
  const ayatAkhir = Number(d.ayatAkhir || info.maksAyat);
  if (!Number.isInteger(ayatAwal) || !Number.isInteger(ayatAkhir) || ayatAwal < 1 || ayatAkhir > info.maksAyat || ayatAwal > ayatAkhir) {
    throw new Error('Rentang ayat Surah ' + info.nama + ' harus antara 1 sampai ' + info.maksAyat + '.');
  }

  const tipe = (str_(d.tipe) === 'Murojaah' || str_(d.tipe) === "Muroja'ah") ? 'Murojaah' : 'Ziyadah';
  const kelancaran = str_(d.kelancaran);
  if (KELANCARAN_TAHFIDZ.indexOf(kelancaran) < 0) throw new Error('Pilih tingkat kelancaran hafalan.');

  let pendamping = str_(d.pendamping);
  if (sumber === 'Madrasah') pendamping = 'Guru';
  else if (PENDAMPING.indexOf(pendamping) < 0 || pendamping === 'Guru') throw new Error('Pilih pendamping menyimak.');

  const tuntasSurah = (d.tuntasSurah === true || d.tuntasSurah === 'true') ||
    (ayatAwal === 1 && ayatAkhir === info.maksAyat && kelancaran !== 'Perlu diulang');

  return {
    tanggal: tanggal,
    tipe: tipe,
    juz: juz,
    nomorSurah: info.no,
    namaSurah: info.nama,
    ayatAwal: ayatAwal,
    ayatAkhir: ayatAkhir,
    tuntasSurah: tuntasSurah,
    kelancaran: kelancaran,
    pendamping: pendamping,
    catatan: bersih_(d.catatan, 300),
    catatanGuru: bersih_(d.catatanGuru, 300)
  };
}

function barisTahfidz_(s, v, sumber, idGuru, waktuStr) {
  const isMadrasah = (sumber === 'Madrasah');
  const statusVerifikasi = isMadrasah ? 'Disetujui' : 'Pending';
  const catatanGuru = isMadrasah ? (v.catatanGuru || v.catatan || '') : '';
  return mapBarisToDb_('SetoranTahfidz', [
    waktuStr || waktu_(), v.tanggal, str_(s.NIS), str_(s.Nama), str_(s.Kelas), sumber,
    v.tipe, v.juz, v.nomorSurah, v.namaSurah, v.ayatAwal, v.ayatAkhir, v.tuntasSurah,
    v.kelancaran, v.pendamping, v.catatan, str_(idGuru || s.ID_Guru || ''),
    statusVerifikasi, catatanGuru,
    isMadrasah ? (waktuStr || waktu_()) : '',
    isMadrasah ? str_(idGuru || s.ID_Guru || '') : ''
  ]);
}

async function barisTahfidzSiswa_(db, s) {
  const rows = await db.select('SetoranTahfidz', 'nis=eq.' + encodeURIComponent(str_(s.NIS)));
  return ringkasTahfidz_(s, rows);
}

/** Sahkan otomatis setoran rumah pada surah yang sama bila madrasah lebih tinggi. */
async function autoResolvePendingTahfidz_(db, s, vMadrasah, g) {
  const pendingRows = await db.select(
    'SetoranTahfidz',
    'nis=eq.' + encodeURIComponent(str_(s.NIS)) +
    '&sumber=eq.Rumah&status_verifikasi=in.(Pending,Menunggu,pending,menunggu)'
  );
  if (!pendingRows.length) return;
  const tglVerif = waktu_();
  const verifikator = str_(g.Nama || g.ID_Guru);
  const patchReqs = [];
  pendingRows.forEach(row => {
    if (Number(row.Juz) !== Number(vMadrasah.juz)) return;
    if (Number(row.Nomor_Surah) !== Number(vMadrasah.nomorSurah)) return;
    if (Number(vMadrasah.ayatAkhir) < Number(row.Ayat_Akhir)) return;
    patchReqs.push({
      path: 'setoran_tahfidz?id=eq.' + encodeURIComponent(row._id),
      method: 'patch',
      headers: { Prefer: 'return=minimal' },
      payload: {
        status_verifikasi: 'Disetujui',
        catatan_guru: str_(row.Catatan_Guru) || 'Otomatis disahkan saat simakan madrasah',
        tgl_verifikasi: tglVerif,
        guru_verifikator: verifikator
      }
    });
  });
  if (patchReqs.length) {
    await db.fetchAll(patchReqs);
    db.invalidate('SetoranTahfidz');
  }
}

// ------------------------------------------------------------------
//  API santri
// ------------------------------------------------------------------

export async function apiSimpanSetoranTahfidz(db, nis, pin, d) {
  const s = await authSiswa_(db, nis, pin);
  const ring = await barisTahfidzSiswa_(db, s);
  const v = validasiTahfidz_(d, 'Rumah', ring.juz1Terbuka);
  await db.insert('SetoranTahfidz', [barisTahfidz_(s, v, 'Rumah', s.ID_Guru || '')]);
  return paketSiswa_(db, s);
}

export async function apiHapusSetoranTahfidzPending(db, nis, pin, waktu) {
  const s = await authSiswa_(db, nis, pin);
  waktu = str_(waktu);
  if (!waktu) throw new Error('Identitas setoran tahfidz tidak valid.');

  const rows = await db.select('SetoranTahfidz', 'nis=eq.' + encodeURIComponent(str_(s.NIS)) + '&waktu=eq.' + encodeURIComponent(waktu));
  if (!rows.length) throw new Error('Setoran tahfidz tidak ditemukan atau sudah diverifikasi.');

  const target = rows[0];
  if (str_(target.Sumber) !== 'Rumah') throw new Error('Setoran dari madrasah tidak dapat dihapus oleh santri.');
  const st = str_(target.Status_Verifikasi).toLowerCase();
  if (st && st !== 'pending' && st !== 'menunggu') throw new Error('Hanya setoran yang menunggu verifikasi yang dapat dibatalkan.');

  await db.remove('SetoranTahfidz', 'id=eq.' + encodeURIComponent(target._id));
  return paketSiswa_(db, s);
}

// ------------------------------------------------------------------
//  API guru pendamping & admin
// ------------------------------------------------------------------

export async function apiSetoranTahfidzMadrasah(db, idGuru, sandi, nis, d) {
  const g = await authPendidik_(db, idGuru, sandi);
  const s = await cariSiswa_(db, nis);
  const ring = await barisTahfidzSiswa_(db, s);
  const v = validasiTahfidz_(d, 'Madrasah', ring.juz1Terbuka);
  await db.insert('SetoranTahfidz', [barisTahfidz_(s, v, 'Madrasah', g.ID_Guru)]);
  await autoResolvePendingTahfidz_(db, s, v, g);
  return paketSiswa_(db, s);
}

/** Mode setoran cepat halaqah tahfidz (banyak santri sekaligus). */
export async function apiBatchSetoranTahfidzMadrasah(db, idGuru, sandi, daftarSetoran) {
  const g = await authPendidik_(db, idGuru, sandi);
  await db.prefetch(['Siswa', 'SetoranTahfidz']);

  const siswaMap = {};
  db.rows('Siswa').forEach(s => {
    siswaMap[str_(s.NIS)] = s;
    siswaMap[hapusNol_(str_(s.NIS))] = s;
  });
  const perT = {};
  db.rows('SetoranTahfidz').forEach(r => {
    const k = str_(r.NIS);
    (perT[k] = perT[k] || []).push(r);
  });

  const rowsToInsert = [];
  const nowStr = waktu_();
  (daftarSetoran || []).forEach(item => {
    if (!item || !item.nis || !item.terpilih) return;
    const s = siswaMap[str_(item.nis)] || siswaMap[hapusNol_(str_(item.nis))];
    if (!s) return;
    const ring = ringkasTahfidz_(s, perT[str_(s.NIS)] || []);
    const v = validasiTahfidz_(item, 'Madrasah', ring.juz1Terbuka);
    rowsToInsert.push(barisTahfidz_(s, v, 'Madrasah', g.ID_Guru, nowStr));
  });

  if (rowsToInsert.length) {
    await db.insert('SetoranTahfidz', rowsToInsert);
  }
  return str_(g.Peran).toLowerCase() === 'admin'
    ? paketAdmin_(db)
    : paketGuru_(db, g.ID_Guru, false);
}

export async function apiAntreanVerifikasiTahfidz(db, idGuru, sandi) {
  const g = await authPendidik_(db, idGuru, sandi);
  await db.prefetch(['Siswa', 'SetoranTahfidz']);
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
  db.rows('SetoranTahfidz').forEach(r => {
    const st = str_(r.Status_Verifikasi).toLowerCase();
    if (st !== 'pending' && st !== 'menunggu') return;
    if (str_(r.Sumber) !== 'Rumah') return;
    const s = siswaMap[str_(r.NIS)] || siswaMap[hapusNol_(str_(r.NIS))];
    if (!s) return;
    pending.push({
      waktu: str_(r.Waktu), tanggal: tgl_(r.Tanggal), nis: str_(s.NIS), nama: str_(s.Nama), kelas: str_(s.Kelas),
      tipe: str_(r.Tipe) || 'Ziyadah', juz: Number(r.Juz) || 30,
      nomorSurah: Number(r.Nomor_Surah), namaSurah: str_(r.Nama_Surah),
      ayatAwal: Number(r.Ayat_Awal) || 1, ayatAkhir: Number(r.Ayat_Akhir) || 1,
      tuntasSurah: Boolean(r.Tuntas_Surah),
      kelancaran: str_(r.Kelancaran), pendamping: str_(r.Pendamping), catatanSantri: str_(r.Catatan),
      idGuru: str_(s.ID_Guru), namaGuru: str_(s.Nama_Guru)
    });
  });
  pending.sort((a, b) => (a.tanggal + ' ' + a.waktu).localeCompare(b.tanggal + ' ' + b.waktu));
  return { hariIni: hariIni_(), waktuSync: waktu_(), totalPending: pending.length, antrean: pending };
}

export async function apiVerifikasiSetoranTahfidz(db, idGuru, sandi, daftar) {
  const g = await authPendidik_(db, idGuru, sandi);
  if (!daftar || !daftar.length) throw new Error('Tidak ada setoran tahfidz yang dipilih.');

  const petaAksi = {};
  const waktuList = [];
  daftar.forEach(d => {
    if (d && d.waktu) {
      const w = str_(d.waktu);
      petaAksi[w] = d;
      waktuList.push('"' + w.replace(/"/g, '\\"') + '"');
    }
  });
  if (!waktuList.length) throw new Error('Tidak ada setoran tahfidz yang dipilih.');

  const rows = await db.select('SetoranTahfidz', 'sumber=eq.Rumah&waktu=in.(' + encodeURIComponent(waktuList.join(',')) + ')');
  const tglVerif = waktu_();
  const verifikator = str_(g.Nama || g.ID_Guru);
  const patchReqs = [];

  rows.forEach(row => {
    const aksi = petaAksi[str_(row.Waktu)];
    if (!aksi) return;
    const st = str_(row.Status_Verifikasi).toLowerCase();
    if (st && st !== 'pending' && st !== 'menunggu') return;
    const isRevisi = (aksi.aksi === 'ulang' || aksi.aksi === 'revisi');
    const payload = {
      status_verifikasi: isRevisi ? 'Revisi' : 'Disetujui',
      catatan_guru: bersih_(aksi.catatanGuru || '', 300),
      tgl_verifikasi: tglVerif,
      guru_verifikator: verifikator
    };
    if (!isRevisi && aksi.tuntasSurah !== undefined) {
      payload.tuntas_surah = Boolean(aksi.tuntasSurah);
    }
    patchReqs.push({
      path: 'setoran_tahfidz?id=eq.' + encodeURIComponent(row._id),
      method: 'patch',
      headers: { Prefer: 'return=minimal' },
      payload: payload
    });
  });

  if (patchReqs.length) {
    await db.fetchAll(patchReqs);
    db.invalidate('SetoranTahfidz');
  }
  return {
    diproses: patchReqs.length,
    paket: await paketGuru_(db, g.ID_Guru, false),
    antrean: await apiAntreanVerifikasiTahfidz(db, idGuru, sandi)
  };
}

/** Admin: rekap cepat beberapa surah sekaligus (ditandai lulus penuh). */
export async function apiSimpanMultiSurahTahfidz(db, idAdmin, sandi, nis, daftarNomorSurah, opsi) {
  const g = await authAdmin_(db, idAdmin, sandi);
  const s = await cariSiswa_(db, nis);
  opsi = opsi || {};
  const tanggal = str_(opsi.tanggal || hariIni_());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || tambahHari_(tanggal, 0) !== tanggal) {
    throw new Error('Tanggal tidak valid.');
  }
  const kelancaran = KELANCARAN_TAHFIDZ.indexOf(str_(opsi.kelancaran)) >= 0 ? str_(opsi.kelancaran) : 'Mutqin';
  const catatan = bersih_(opsi.catatan || 'Input rekap manual guru oleh Admin', 300);

  const existing = await db.select('SetoranTahfidz', 'nis=eq.' + encodeURIComponent(str_(s.NIS)));
  const ring = ringkasTahfidz_(s, existing);
  const sudahLulus = {};
  (ring.gridJuz30 || []).forEach(item => {
    if (item.status === 'lulus') sudahLulus[item.no] = true;
  });

  const unikNo = [];
  (daftarNomorSurah || []).forEach(n => {
    const no = Number(n);
    if (no >= 78 && no <= 114 && !sudahLulus[no] && unikNo.indexOf(no) < 0) {
      unikNo.push(no);
    }
  });
  if (!unikNo.length) {
    throw new Error('Tidak ada surah baru yang dipilih (surah yang dipilih mungkin sudah berstatus Lulus).');
  }

  // Urutkan dari An-Nas (114) ke An-Naba' (78) agar riwayat rapi
  unikNo.sort((a, b) => b - a);

  const nowStr = waktu_();
  const rowsToInsert = unikNo.map(no => {
    const info = surahTahfidzInfo_(30, no);
    return mapBarisToDb_('SetoranTahfidz', [
      nowStr, tanggal, str_(s.NIS), str_(s.Nama), str_(s.Kelas), 'Madrasah',
      'Ziyadah', 30, info.no, info.nama, 1, info.maksAyat, true,
      kelancaran, 'Guru', catatan, str_(g.ID_Guru),
      'Disetujui', catatan, nowStr, str_(g.Nama || g.ID_Guru)
    ]);
  });

  await db.insert('SetoranTahfidz', rowsToInsert);

  // Auto-sahkan pending rumah untuk surah-surah tersebut jika ada
  const patchReqs = [];
  existing.forEach(row => {
    if (str_(row.Sumber) !== 'Rumah') return;
    const st = str_(row.Status_Verifikasi).toLowerCase();
    if (st && st !== 'pending' && st !== 'menunggu') return;
    if (Number(row.Juz) === 30 && unikNo.indexOf(Number(row.Nomor_Surah)) >= 0) {
      patchReqs.push({
        path: 'setoran_tahfidz?id=eq.' + encodeURIComponent(row._id),
        method: 'patch',
        headers: { Prefer: 'return=minimal' },
        payload: {
          status_verifikasi: 'Disetujui',
          catatan_guru: str_(row.Catatan_Guru) || 'Otomatis disahkan (rekap multi-surah Admin)',
          tgl_verifikasi: nowStr,
          guru_verifikator: str_(g.Nama || g.ID_Guru)
        }
      });
    }
  });
  if (patchReqs.length) {
    await db.fetchAll(patchReqs);
    db.invalidate('SetoranTahfidz');
  }

  return paketSiswa_(db, s);
}

/** Guru & Admin: hapus satu baris setoran tahfidz (NIS + Waktu). */
export async function apiHapusSetoranTahfidzPendidik(db, idGuru, sandi, nis, waktu) {
  await authPendidik_(db, idGuru, sandi);
  const s = await cariSiswa_(db, nis);
  waktu = str_(waktu);
  if (!waktu) throw new Error('Identitas setoran tahfidz tidak valid.');

  const rows = await db.select(
    'SetoranTahfidz',
    'nis=eq.' + encodeURIComponent(str_(s.NIS)) + '&waktu=eq.' + encodeURIComponent(waktu)
  );
  if (!rows.length) throw new Error('Data setoran tahfidz tidak ditemukan.');

  await db.remove('SetoranTahfidz', 'id=eq.' + encodeURIComponent(rows[0]._id));
  return paketSiswa_(db, s);
}

/**
 * Guru & Admin: mundurkan capaian tahfidz ke batas surah tertentu.
 * Menghapus setoran Juz 30 dengan nomor_surah < batas, serta seluruh Juz 1.
 * batas = 115 berarti reset total Juz 30 & Juz 1.
 */
export async function apiResetMundurTahfidz(db, idGuru, sandi, nis, batasNomorSurah) {
  await authPendidik_(db, idGuru, sandi);
  const s = await cariSiswa_(db, nis);
  const batas = Number(batasNomorSurah);
  if (!Number.isInteger(batas) || batas < 78 || batas > 115) {
    throw new Error('Batas surah tidak valid.');
  }

  const encNis = encodeURIComponent(str_(s.NIS));
  if (batas === 115) {
    await db.remove('SetoranTahfidz', 'nis=eq.' + encNis);
  } else {
    await db.remove('SetoranTahfidz', 'nis=eq.' + encNis + '&juz=eq.30&nomor_surah=lt.' + batas);
    await db.remove('SetoranTahfidz', 'nis=eq.' + encNis + '&juz=eq.1');
  }
  return paketSiswa_(db, s);
}
