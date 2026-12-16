/**
 * Ringkasan capaian santri (Tahsin) dan Tahfidz.
 * Salinan 1:1 dari ringkas_, ringkasTahfidz_, paketTahfidzSiswa_ di Code.gs.
 */

import { str_, tgl_, hariIni_, tambahHari_, selisihHari_, tingkatKelas_, statusDisahkan_ } from './util.js';
import {
  IQRO_JILID, IQRO_HAL, TARGET_MIN_TAHFIDZ, TOTAL_SURAH_JUZ30,
  posisi_, posisiAwal_, refTahfidz_
} from './ref.js';
import { NAMA_SURAH, AYAT_SURAH } from './quran.js';

/** Ringkasan Tahsin satu santri + info pembinaan. */
export function ringkas_(s, rows) {
  const hariIni = hariIni_();
  const rowsSah = rows.filter(statusDisahkan_);
  const last = rowsSah.length ? rowsSah[rowsSah.length - 1] : null;
  const level = last
    ? posisi_(str_(last.Jenis), last.Jilid, last.Halaman, last.Surah, last.Ayat)
    : posisiAwal_(s['Level Awal']);

  const hariRumah = {};
  rows.forEach(r => {
    if (str_(r.Sumber) !== 'Madrasah') hariRumah[tgl_(r.Tanggal)] = true;
  });
  const hari7 = [];
  let tujuh = 0;
  for (let i = 6; i >= 0; i--) {
    const t = tambahHari_(hariIni, -i);
    const ada = !!hariRumah[t];
    if (ada) tujuh++;
    hari7.push({ t: t, ada: ada });
  }
  const terakhir = Object.keys(hariRumah).sort().pop() || '';
  const jarak = terakhir ? selisihHari_(terakhir, hariIni) : null;
  const status = !terakhir ? 'belum' : jarak <= 3 ? 'aktif' : jarak <= 7 ? 'kurang' : 'pasif';

  // Evaluasi 2 lencana capaian
  const khatamIqro = level.tahap === 'quran' || (level.jilid === 6 && level.hal >= 32);
  const khatamQuran = level.tahap === 'quran' && (level.juz === 30 && (level.nomorSurah === 114 || (level.surah === 'An-Nas' && level.ayat >= 6)));

  const tingkat = tingkatKelas_(s.Kelas);
  const alasan = [];
  if (tingkat === 9 && level.tahap === 'iqro' && !khatamIqro) {
    alasan.push('Kelas 9 masih di ' + (level.label || "Iqro'"));
  }
  if (status === 'pasif') alasan.push('Lebih dari 7 hari tanpa setoran rumah');
  if (status === 'belum') alasan.push('Belum pernah setor dari rumah');

  // Sisa halaman menuju lulus Iqro' 6 (32 halaman x 6 jilid = 192)
  let sisaHalamanIqro = 0;
  let estimasiHariIqro = null;
  if (!khatamIqro && level.tahap === 'iqro') {
    const sudah = Math.max(0, (Number(level.jilid) - 1) * IQRO_HAL + Number(level.hal || 0));
    sisaHalamanIqro = Math.max(0, IQRO_JILID * IQRO_HAL - sudah);
    estimasiHariIqro = sisaHalamanIqro; // asumsi 1 halaman / hari
  }

  // Target mingguan: jumlah hari setor rumah 7 hari terakhir vs target 5
  const TARGET_MINGGUAN = 5;
  const setorMingguIni = tujuh;
  let targetStatus = 'belum';
  if (setorMingguIni >= TARGET_MINGGUAN) targetStatus = 'tercapai';
  else if (setorMingguIni > 0) targetStatus = 'berjalan';
  else targetStatus = 'tertinggal';

  return {
    nis: str_(s.NIS), nama: str_(s.Nama), kelas: str_(s.Kelas),
    wali: str_(s['Nama Wali'] || s.Wali || s['Nama_Wali']),
    noWali: str_(s.No_Wali || s['No Wali'] || s['No_WA']),
    pin: str_(s.PIN),
    idGuru: str_(s.ID_Guru), namaGuru: str_(s.Nama_Guru) || 'Belum ada pembimbing',
    level: level, hari7: hari7, tujuhHari: tujuh, terakhir: terakhir, jarak: jarak,
    status: status, perhatian: alasan.length > 0, alasan: alasan.join('; '),
    khatamIqro: khatamIqro, khatamQuran: khatamQuran,
    jumlahSetoran: rows.length,
    jumlahSetoranSah: rowsSah.length,
    jumlahPending: rows.filter(r => str_(r.Status_Verifikasi).toLowerCase() === 'pending').length,
    sisaHalamanIqro: sisaHalamanIqro,
    estimasiHariIqro: estimasiHariIqro,
    targetMingguan: TARGET_MINGGUAN,
    setorMingguIni: setorMingguIni,
    targetStatus: targetStatus,
    tingkatKelas: tingkat
  };
}

/** Ringkasan Tahfidz Juz 30 + Juz 1 satu santri. */
export function ringkasTahfidz_(s, rows) {
  rows = rows || [];
  const statusMap = {};
  for (let no = 114; no >= 78; no--) {
    statusMap[no] = {
      no: no,
      nama: NAMA_SURAH[no - 1],
      maksAyat: AYAT_SURAH[no - 1],
      wajib: no >= 90,
      status: 'belum', // 'lulus' | 'cicilan' | 'pending' | 'revisi' | 'belum'
      ayatTertinggi: 0,
      jumlahSetor: 0
    };
  }
  const juz1Map = {
    1: { no: 1, nama: NAMA_SURAH[0], maksAyat: 7, status: 'belum', ayatTertinggi: 0, jumlahSetor: 0 },
    2: { no: 2, nama: NAMA_SURAH[1], maksAyat: 141, status: 'belum', ayatTertinggi: 0, jumlahSetor: 0 }
  };

  let jumlahPending = 0;
  let totalSah = 0;
  let terakhir = null;

  rows.forEach(r => {
    const stVerif = str_(r.Status_Verifikasi) || 'Disetujui';
    const stLow = stVerif.toLowerCase();
    const isSah = (stLow === 'disetujui');
    const isPending = (stLow === 'pending' || stLow === 'menunggu');
    const isRevisi = (stLow === 'revisi');
    if (isPending && str_(r.Sumber) === 'Rumah') jumlahPending++;

    const juz = Number(r.Juz) || 30;
    const no = Number(r.Nomor_Surah) || 0;
    const ayAkhir = Number(r.Ayat_Akhir) || 0;
    const tuntas = Boolean(r.Tuntas_Surah);
    const target = juz === 1 ? juz1Map[no] : statusMap[no];

    if (isSah) {
      totalSah++;
      terakhir = r;
    }
    if (!target) return;

    if (isSah) {
      target.jumlahSetor++;
      if (ayAkhir > target.ayatTertinggi) target.ayatTertinggi = ayAkhir;
      const tuntasPenuh = tuntas || (ayAkhir >= target.maksAyat && str_(r.Kelancaran) !== 'Perlu diulang');
      if (tuntasPenuh) {
        target.status = 'lulus';
        target.ayatTertinggi = target.maksAyat;
      } else if (target.status !== 'lulus') {
        target.status = 'cicilan';
      }
    } else if (isPending) {
      if (target.status === 'belum' || target.status === 'revisi') target.status = 'pending';
    } else if (isRevisi) {
      if (target.status === 'belum') target.status = 'revisi';
    }
  });

  const gridJuz30 = [];
  let lulusWajib = 0;
  let lulusJuz30 = 0;
  let saranSurah = null;

  for (let no = 114; no >= 78; no--) {
    const item = statusMap[no];
    gridJuz30.push(item);
    if (item.status === 'lulus') {
      lulusJuz30++;
      if (item.wajib) lulusWajib++;
    } else if (!saranSurah) {
      saranSurah = { juz: 30, no: item.no, nama: item.nama, maksAyat: item.maksAyat };
    }
  }

  const lulusTahfidzMinBalad = (lulusWajib >= TARGET_MIN_TAHFIDZ);
  const khatamJuz30 = (lulusJuz30 >= TOTAL_SURAH_JUZ30);
  const juz1Terbuka = khatamJuz30;

  if (juz1Terbuka && !saranSurah) {
    if (juz1Map[1].status !== 'lulus') {
      saranSurah = { juz: 1, no: 1, nama: juz1Map[1].nama, maksAyat: 7, ayatMulai: Math.min(7, juz1Map[1].ayatTertinggi + 1) };
    } else {
      saranSurah = { juz: 1, no: 2, nama: juz1Map[2].nama, maksAyat: 141, ayatMulai: Math.min(141, juz1Map[2].ayatTertinggi + 1) };
    }
  }

  return {
    lulusWajib: lulusWajib,
    targetWajib: TARGET_MIN_TAHFIDZ,
    persenWajib: Math.round((lulusWajib / TARGET_MIN_TAHFIDZ) * 100),
    lulusJuz30: lulusJuz30,
    totalJuz30: TOTAL_SURAH_JUZ30,
    persenJuz30: Math.round((lulusJuz30 / TOTAL_SURAH_JUZ30) * 100),
    lulusTahfidzMinBalad: lulusTahfidzMinBalad,
    khatamJuz30: khatamJuz30,
    juz1Terbuka: juz1Terbuka,
    jumlahPending: jumlahPending,
    totalSetoranSah: totalSah,
    saranSurah: saranSurah || { juz: 30, no: 114, nama: NAMA_SURAH[113], maksAyat: AYAT_SURAH[113] },
    gridJuz30: gridJuz30,
    juz1Progress: [juz1Map[1], juz1Map[2]],
    terakhir: terakhir ? {
      tanggal: tgl_(terakhir.Tanggal),
      juz: Number(terakhir.Juz) || 30,
      nomorSurah: Number(terakhir.Nomor_Surah),
      namaSurah: str_(terakhir.Nama_Surah),
      ayatAwal: Number(terakhir.Ayat_Awal) || 1,
      ayatAkhir: Number(terakhir.Ayat_Akhir) || 1,
      kelancaran: str_(terakhir.Kelancaran)
    } : null
  };
}

/** Paket Tahfidz untuk dashboard santri. */
export function paketTahfidzSiswa_(s, rows, ringTahsin) {
  const ring = ringkasTahfidz_(s, rows);
  const riwayat = rows.slice(-30).reverse().map(r => ({
    waktu: str_(r.Waktu),
    tanggal: tgl_(r.Tanggal),
    sumber: str_(r.Sumber),
    tipe: str_(r.Tipe) || 'Ziyadah',
    juz: Number(r.Juz) || 30,
    nomorSurah: Number(r.Nomor_Surah),
    namaSurah: str_(r.Nama_Surah),
    ayatAwal: Number(r.Ayat_Awal) || 1,
    ayatAkhir: Number(r.Ayat_Akhir) || 1,
    tuntasSurah: Boolean(r.Tuntas_Surah),
    kelancaran: str_(r.Kelancaran),
    pendamping: str_(r.Pendamping),
    catatan: str_(r.Catatan),
    statusVerifikasi: str_(r.Status_Verifikasi) || 'Disetujui',
    catatanGuru: str_(r.Catatan_Guru),
    tglVerifikasi: str_(r.Tgl_Verifikasi),
    guruVerifikator: str_(r.Guru_Verifikator)
  }));
  const lulusTahsin = !!(ringTahsin && ringTahsin.khatamIqro);
  const lulusTahfidz = !!ring.lulusTahfidzMinBalad;
  return {
    ringkasan: ring,
    riwayat: riwayat,
    lulusTahsin: lulusTahsin,
    lulusTahfidz: lulusTahfidz,
    memenuhiSyaratKelulusan: !!(lulusTahsin && lulusTahfidz),
    ref: refTahfidz_()
  };
}
