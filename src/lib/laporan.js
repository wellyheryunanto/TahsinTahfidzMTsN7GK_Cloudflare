/**
 * Modul Cetak Laporan (Tahsin & Tahfidz).
 * Salinan 1:1 dari apiDataLaporan*, prosesRekap*Siswa_, hitungPeningkatan_,
 * kumpulkanDataTahfidzLaporan_, prosesPeriodeTahfidzSiswa_ di Code.gs.
 */

import {
  str_, tgl_, hariIni_, tambahHari_, selisihHari_, urut_, petaNis_, kunciNis_,
  tingkatKelas_, cocokKelasFilter_, bandingKelas_, statusDisahkan_,
  NAMA_BULAN_
} from './util.js';
import { IQRO_HAL, posisi_, posisiAwal_ } from './ref.js';
import { ringkas_, ringkasTahfidz_ } from './ringkas.js';
import { authPendidik_ } from './auth.js';

/** Tanggal terakhir sebuah bulan (setara new Date(tahun, bulan, 0) di GAS). */
function akhirBulan_(tahun, bulan) {
  const hari = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
  return tahun + '-' + (bulan < 10 ? '0' : '') + bulan + '-' + (hari < 10 ? '0' : '') + hari;
}

/** Bulan & tahun berjalan menurut Asia/Jakarta. */
function bulanTahunSekarang_() {
  const p = hariIni_().split('-').map(Number);
  return { tahun: p[0], bulan: p[1] };
}

/**
 * Terapkan aturan pemilihan pembimbing yang sama untuk semua laporan Tahsin.
 * Mengembalikan data yang sudah disaring + label pembimbing.
 */
function saringPembimbing_(g, filter, guruRows, data, jabatanDefault) {
  let namaPembimbing = '';
  let nipPembimbing = '';
  let jabatanPembimbing = jabatanDefault;

  if (filter.idGuru) {
    const guruPilih = guruRows.filter(x => str_(x.ID_Guru) === filter.idGuru)[0];
    if (guruPilih) {
      namaPembimbing = str_(guruPilih.Nama);
      nipPembimbing = str_(guruPilih.NIP);
    }
    data = data.filter(d => d.idGuru === filter.idGuru);
  } else if (str_(g.Peran).toLowerCase() !== 'admin') {
    namaPembimbing = str_(g.Nama);
    nipPembimbing = str_(g.NIP);
    data = data.filter(d => d.idGuru === g.ID_Guru);
  } else {
    namaPembimbing = 'Guru dan GTK MTsN 7 Gunungkidul';
    nipPembimbing = '';
    jabatanPembimbing = jabatanDefault.replace('Guru Pembimbing', 'Guru dan GTK Pembimbing');
  }
  return { namaPembimbing, nipPembimbing, jabatanPembimbing, data };
}

function saringJenjang_(data, jenjang, tahapKey) {
  const j = str_(jenjang);
  if (!j) return data;
  const posKey = tahapKey || 'level';
  if (j === 'iqro_semua') {
    return data.filter(d => d[posKey] && d[posKey].tahap === 'iqro');
  }
  if (j.indexOf('iqro_') === 0) {
    const jld = parseInt(j.replace('iqro_', ''), 10);
    return data.filter(d => d[posKey] && d[posKey].tahap === 'iqro' && Number(d[posKey].jilid) === jld);
  }
  if (j === 'quran') {
    return data.filter(d => d[posKey] && d[posKey].tahap === 'quran');
  }
  if (j === 'khatam_quran') {
    return data.filter(d => d.khatamQuran);
  }
  return data;
}

// =====================================================================
//  Laporan Tahsin
// =====================================================================

export async function apiDataLaporan(db, idPengguna, sandi, filter) {
  const g = await authPendidik_(db, idPengguna, sandi);
  await db.prefetch(['Guru', 'Siswa', 'Setoran']);
  filter = filter || {};
  const semuaSiswa = db.rows('Siswa');
  const peta = petaNis_(semuaSiswa);
  const per = {};
  db.rows('Setoran').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (per[k] = per[k] || []).push(r);
  });

  let data = semuaSiswa.filter(s => str_(s.Aktif).toLowerCase() !== 'tidak')
    .map(s => ringkas_(s, urut_(per[str_(s.NIS)] || [])));

  let info = saringPembimbing_(g, filter, db.rows('Guru'), data, 'Guru Pembimbing Tahsin');
  data = info.data;

  if (filter.kelas) {
    data = data.filter(d => cocokKelasFilter_(d.kelas, filter.kelas));
  }
  data = saringJenjang_(data, filter.jenjang, 'level');

  data.sort((a, b) => bandingKelas_(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

  return {
    hariIni: hariIni_(),
    guruPencetak: str_(g.Nama),
    nipPencetak: str_(g.NIP),
    namaPembimbing: info.namaPembimbing,
    nipPembimbing: info.nipPembimbing,
    jabatanPembimbing: info.jabatanPembimbing,
    filter: filter,
    siswa: data
  };
}

export async function apiDataLaporanBulanan(db, idPengguna, sandi, filter) {
  const g = await authPendidik_(db, idPengguna, sandi);
  await db.prefetch(['Guru', 'Siswa', 'Setoran']);
  filter = filter || {};
  const semuaSiswa = db.rows('Siswa');
  const peta = petaNis_(semuaSiswa);
  const per = {};
  db.rows('Setoran').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (per[k] = per[k] || []).push(r);
  });

  const now = bulanTahunSekarang_();
  const bulan = Number(filter.bulan) || now.bulan;
  const tahun = Number(filter.tahun) || now.tahun;
  const tglAwal = tahun + '-' + (bulan < 10 ? '0' : '') + bulan + '-01';
  const tglAkhir = akhirBulan_(tahun, bulan);

  let data = semuaSiswa.filter(s => str_(s.Aktif).toLowerCase() !== 'tidak')
    .map(s => prosesRekapBulananSiswa_(s, urut_(per[str_(s.NIS)] || []), tglAwal, tglAkhir));

  let info = saringPembimbing_(g, filter, db.rows('Guru'), data, 'Guru Pembimbing Tahsin');
  data = info.data;

  if (filter.kelas) {
    data = data.filter(d => cocokKelasFilter_(d.kelas, filter.kelas));
  }
  data = saringJenjang_(data, filter.jenjang, 'posAkhir');

  data.sort((a, b) => bandingKelas_(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

  let totalSetoranBulan = 0;
  let totalSetoranRumah = 0;
  let totalSetoranMadrasah = 0;
  let jumlahSiswaAktifBulan = 0;
  let jumlahKhatamIqroBulan = 0;
  let jumlahKhatamQuranBulan = 0;

  data.forEach(d => {
    totalSetoranBulan += d.totalSetoranBulan;
    totalSetoranRumah += d.setorRumahCount;
    totalSetoranMadrasah += d.setorMadrasahCount;
    if (d.totalSetoranBulan > 0) jumlahSiswaAktifBulan++;
    if (d.khatamIqroBulan) jumlahKhatamIqroBulan++;
    if (d.khatamQuranBulan) jumlahKhatamQuranBulan++;
  });

  return {
    hariIni: hariIni_(),
    bulan: bulan,
    tahun: tahun,
    namaBulan: NAMA_BULAN_[bulan - 1] || ('Bulan ' + bulan),
    guruPencetak: str_(g.Nama),
    nipPencetak: str_(g.NIP),
    namaPembimbing: info.namaPembimbing,
    nipPembimbing: info.nipPembimbing,
    jabatanPembimbing: info.jabatanPembimbing,
    filter: filter,
    siswa: data,
    ringkasan: {
      totalSiswa: data.length,
      totalSetoranBulan: totalSetoranBulan,
      totalSetoranRumah: totalSetoranRumah,
      totalSetoranMadrasah: totalSetoranMadrasah,
      jumlahSiswaAktifBulan: jumlahSiswaAktifBulan,
      jumlahKhatamIqroBulan: jumlahKhatamIqroBulan,
      jumlahKhatamQuranBulan: jumlahKhatamQuranBulan
    }
  };
}

function prosesRekapBulananSiswa_(s, rows, tglAwal, tglAkhir) {
  // Hanya setoran yang sah/disetujui yang diperhitungkan untuk posisi awal/akhir resmi
  const rowsSah = rows.filter(statusDisahkan_);
  const rowsSebelum = rowsSah.filter(r => tgl_(r.Tanggal) < tglAwal);
  const rowsBulanSah = rowsSah.filter(r => {
    const t = tgl_(r.Tanggal);
    return t >= tglAwal && t <= tglAkhir;
  });
  const rowsBulan = rows.filter(r => {
    const t = tgl_(r.Tanggal);
    return t >= tglAwal && t <= tglAkhir;
  });

  let posAwal = null;
  if (rowsSebelum.length > 0) {
    const lastSeb = rowsSebelum[rowsSebelum.length - 1];
    posAwal = posisi_(str_(lastSeb.Jenis), lastSeb.Jilid, lastSeb.Halaman, lastSeb.Surah, lastSeb.Ayat);
  } else {
    posAwal = posisiAwal_(s['Level Awal']);
  }

  let posAkhir = null;
  if (rowsBulanSah.length > 0) {
    const lastBln = rowsBulanSah[rowsBulanSah.length - 1];
    posAkhir = posisi_(str_(lastBln.Jenis), lastBln.Jilid, lastBln.Halaman, lastBln.Surah, lastBln.Ayat);
  } else {
    posAkhir = posAwal;
  }

  let setorRumahCount = 0;
  let setorMadrasahCount = 0;
  const hariRumah = {};
  const kelCount = { 'Lancar': 0, 'Cukup lancar': 0, 'Perlu diulang': 0 };

  rowsBulan.forEach(r => {
    if (str_(r.Sumber) === 'Madrasah') {
      setorMadrasahCount++;
    } else {
      setorRumahCount++;
      hariRumah[tgl_(r.Tanggal)] = true;
    }
    const kel = str_(r.Kelancaran);
    if (kel) kelCount[kel] = (kelCount[kel] || 0) + 1;
  });

  let kelancaranDominan = '—';
  if (rowsBulan.length > 0) {
    let maksCount = -1;
    ['Lancar', 'Cukup lancar', 'Perlu diulang'].forEach(k => {
      if ((kelCount[k] || 0) > maksCount) {
        maksCount = kelCount[k];
        kelancaranDominan = k;
      }
    });
  }

  const progres = hitungPeningkatan_(posAwal, posAkhir);

  const khatamIqroAwal = posAwal.tahap === 'quran' || (posAwal.jilid === 6 && posAwal.hal >= 32);
  const khatamIqroAkhir = posAkhir.tahap === 'quran' || (posAkhir.jilid === 6 && posAkhir.hal >= 32);
  const khatamIqroBulan = !khatamIqroAwal && khatamIqroAkhir;

  const khatamQuranAwal = posAwal.tahap === 'quran' && (posAwal.juz === 30 && (posAwal.nomorSurah === 114 || (posAwal.surah === 'An-Nas' && posAwal.ayat >= 6)));
  const khatamQuranAkhir = posAkhir.tahap === 'quran' && (posAkhir.juz === 30 && (posAkhir.nomorSurah === 114 || (posAkhir.surah === 'An-Nas' && posAkhir.ayat >= 6)));
  const khatamQuranBulan = !khatamQuranAwal && khatamQuranAkhir;

  return {
    nis: str_(s.NIS),
    nama: str_(s.Nama),
    kelas: str_(s.Kelas),
    wali: str_(s['Nama Wali'] || s.Wali || s['Nama_Wali']),
    noWali: str_(s.No_Wali || s['No Wali'] || s['No_WA']),
    idGuru: str_(s.ID_Guru),
    namaGuru: str_(s.Nama_Guru) || 'Belum ada pembimbing',
    posAwal: posAwal,
    posAkhir: posAkhir,
    progres: progres,
    setorRumahCount: setorRumahCount,
    setorRumahHari: Object.keys(hariRumah).length,
    setorMadrasahCount: setorMadrasahCount,
    totalSetoranBulan: rowsBulan.length,
    kelancaranDominan: kelancaranDominan,
    khatamIqro: khatamIqroAkhir,
    khatamQuran: khatamQuranAkhir,
    khatamIqroBulan: khatamIqroBulan,
    khatamQuranBulan: khatamQuranBulan
  };
}

function hitungPeningkatan_(posAwal, posAkhir) {
  if (!posAwal || !posAkhir) return 'Tetap';

  if (posAwal.tahap === 'iqro' && posAkhir.tahap === 'iqro') {
    const awalHal = ((posAwal.jilid || 1) - 1) * IQRO_HAL + (posAwal.hal || 0);
    const akhirHal = ((posAkhir.jilid || 1) - 1) * IQRO_HAL + (posAkhir.hal || 0);
    const selisih = akhirHal - awalHal;
    if (selisih > 0) {
      if (posAkhir.jilid > posAwal.jilid) {
        return 'Naik Jilid ' + posAkhir.jilid + ' (+' + selisih + ' hal)';
      }
      return '+' + selisih + ' hal';
    } else if (selisih === 0) {
      return 'Tetap';
    } else {
      return 'Mengulang (' + selisih + ' hal)';
    }
  }

  if (posAwal.tahap === 'iqro' && posAkhir.tahap === 'quran') {
    return '🏅 Lulus Iqro\' → Masuk Al-Qur\'an';
  }

  if (posAwal.tahap === 'quran' && posAkhir.tahap === 'quran') {
    const juzAwal = posAwal.juz || 1;
    const juzAkhir = posAkhir.juz || 1;
    if (juzAkhir > juzAwal) {
      return '+' + (juzAkhir - juzAwal) + ' Juz (Kini Juz ' + juzAkhir + ')';
    }
    if (posAkhir.nomorSurah && posAwal.nomorSurah) {
      if (posAkhir.nomorSurah > posAwal.nomorSurah) {
        return 'Maju ke Surah ' + posAkhir.surah;
      } else if (posAkhir.nomorSurah === posAwal.nomorSurah && posAkhir.ayat > posAwal.ayat) {
        return '+' + (posAkhir.ayat - posAwal.ayat) + ' Ayat';
      }
    }
    return 'Lanjut Juz ' + juzAkhir;
  }

  return 'Tetap';
}

export async function apiDataLaporanTahunan(db, idPengguna, sandi, filter) {
  const g = await authPendidik_(db, idPengguna, sandi);
  await db.prefetch(['Guru', 'Siswa', 'Setoran']);
  filter = filter || {};
  const semuaSiswa = db.rows('Siswa');
  const peta = petaNis_(semuaSiswa);
  const per = {};
  db.rows('Setoran').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (per[k] = per[k] || []).push(r);
  });

  const now = bulanTahunSekarang_();
  const blnNow = now.bulan;
  const thnNow = now.tahun;
  const defaultTA = blnNow >= 7 ? thnNow + '/' + (thnNow + 1) : (thnNow - 1) + '/' + thnNow;
  const taStr = str_(filter.tahunAjaran || defaultTA);
  const parts = taStr.split('/').map(Number);
  const thAwal = parts[0] || thnNow;
  const thAkhir = parts[1] || (thAwal + 1);
  const smt = str_(filter.semester || (blnNow >= 7 ? 'ganjil' : 'genap')).toLowerCase();

  let tglAwal = '';
  let tglAkhir = '';
  let labelSemester = '';

  if (smt === 'ganjil') {
    tglAwal = thAwal + '-07-01';
    tglAkhir = thAwal + '-12-31';
    labelSemester = 'Semester Ganjil (Juli - Des ' + thAwal + ')';
  } else if (smt === 'genap') {
    tglAwal = thAkhir + '-01-01';
    tglAkhir = thAkhir + '-06-30';
    labelSemester = 'Semester Genap (Jan - Jun ' + thAkhir + ')';
  } else {
    tglAwal = thAwal + '-07-01';
    tglAkhir = thAkhir + '-06-30';
    labelSemester = '1 Tahun Ajaran Penuh (' + thAwal + '/' + thAkhir + ')';
  }

  let data = semuaSiswa.filter(s => str_(s.Aktif).toLowerCase() !== 'tidak')
    .map(s => prosesRekapTahunanSiswa_(s, urut_(per[str_(s.NIS)] || []), tglAwal, tglAkhir));

  let info = saringPembimbing_(g, filter, db.rows('Guru'), data, 'Guru Pembimbing Tahsin');
  data = info.data;

  if (filter.kelas) {
    data = data.filter(d => cocokKelasFilter_(d.kelas, filter.kelas));
  }
  data = saringJenjang_(data, filter.jenjang, 'posAkhir');

  data.sort((a, b) => bandingKelas_(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

  let totalSetoranPeriode = 0;
  let totalSetoranRumah = 0;
  let totalSetoranMadrasah = 0;
  let jumlahSiswaAktif = 0;
  let jumlahKhatamIqro = 0;
  let jumlahKhatamQuran = 0;

  data.forEach(d => {
    totalSetoranPeriode += d.totalSetoranPeriode;
    totalSetoranRumah += d.setorRumahCount;
    totalSetoranMadrasah += d.setorMadrasahCount;
    if (d.totalSetoranPeriode > 0) jumlahSiswaAktif++;
    if (d.khatamIqroPeriode) jumlahKhatamIqro++;
    if (d.khatamQuranPeriode) jumlahKhatamQuran++;
  });

  return {
    hariIni: hariIni_(),
    tahunAjaran: taStr,
    semester: smt,
    labelSemester: labelSemester,
    guruPencetak: str_(g.Nama),
    nipPencetak: str_(g.NIP),
    namaPembimbing: info.namaPembimbing,
    nipPembimbing: info.nipPembimbing,
    jabatanPembimbing: info.jabatanPembimbing,
    filter: filter,
    siswa: data,
    ringkasan: {
      totalSiswa: data.length,
      totalSetoranPeriode: totalSetoranPeriode,
      totalSetoranRumah: totalSetoranRumah,
      totalSetoranMadrasah: totalSetoranMadrasah,
      jumlahSiswaAktif: jumlahSiswaAktif,
      jumlahKhatamIqro: jumlahKhatamIqro,
      jumlahKhatamQuran: jumlahKhatamQuran
    }
  };
}

function prosesRekapTahunanSiswa_(s, rows, tglAwal, tglAkhir) {
  // Hanya setoran yang sah/disetujui yang diperhitungkan untuk posisi awal/akhir resmi
  const rowsSah = rows.filter(statusDisahkan_);
  const rowsSebelum = rowsSah.filter(r => tgl_(r.Tanggal) < tglAwal);
  const rowsPeriodeSah = rowsSah.filter(r => {
    const t = tgl_(r.Tanggal);
    return t >= tglAwal && t <= tglAkhir;
  });
  const rowsPeriode = rows.filter(r => {
    const t = tgl_(r.Tanggal);
    return t >= tglAwal && t <= tglAkhir;
  });

  let posAwal = null;
  if (rowsSebelum.length > 0) {
    const lastSeb = rowsSebelum[rowsSebelum.length - 1];
    posAwal = posisi_(str_(lastSeb.Jenis), lastSeb.Jilid, lastSeb.Halaman, lastSeb.Surah, lastSeb.Ayat);
  } else {
    posAwal = posisiAwal_(s['Level Awal']);
  }

  let posAkhir = null;
  if (rowsPeriodeSah.length > 0) {
    const lastPer = rowsPeriodeSah[rowsPeriodeSah.length - 1];
    posAkhir = posisi_(str_(lastPer.Jenis), lastPer.Jilid, lastPer.Halaman, lastPer.Surah, lastPer.Ayat);
  } else {
    posAkhir = posAwal;
  }

  let setorRumahCount = 0;
  let setorMadrasahCount = 0;
  const hariRumah = {};
  const kelCount = { 'Lancar': 0, 'Cukup lancar': 0, 'Perlu diulang': 0 };

  rowsPeriode.forEach(r => {
    if (str_(r.Sumber) === 'Madrasah') {
      setorMadrasahCount++;
    } else {
      setorRumahCount++;
      hariRumah[tgl_(r.Tanggal)] = true;
    }
    const kel = str_(r.Kelancaran);
    if (kel) kelCount[kel] = (kelCount[kel] || 0) + 1;
  });

  let kelancaranDominan = '—';
  if (rowsPeriode.length > 0) {
    let maksCount = -1;
    ['Lancar', 'Cukup lancar', 'Perlu diulang'].forEach(k => {
      if ((kelCount[k] || 0) > maksCount) {
        maksCount = kelCount[k];
        kelancaranDominan = k;
      }
    });
  }

  const progres = hitungPeningkatan_(posAwal, posAkhir);

  const khatamIqroAwal = posAwal.tahap === 'quran' || (posAwal.jilid === 6 && posAwal.hal >= 32);
  const khatamIqroAkhir = posAkhir.tahap === 'quran' || (posAkhir.jilid === 6 && posAkhir.hal >= 32);
  const khatamIqroPeriode = !khatamIqroAwal && khatamIqroAkhir;

  const khatamQuranAwal = posAwal.tahap === 'quran' && (posAwal.juz === 30 && (posAwal.nomorSurah === 114 || (posAwal.surah === 'An-Nas' && posAwal.ayat >= 6)));
  const khatamQuranAkhir = posAkhir.tahap === 'quran' && (posAkhir.juz === 30 && (posAkhir.nomorSurah === 114 || (posAkhir.surah === 'An-Nas' && posAkhir.ayat >= 6)));
  const khatamQuranPeriode = !khatamQuranAwal && khatamQuranAkhir;

  let capaianLencana = '—';
  if (khatamQuranAkhir) {
    capaianLencana = '👑 Khatam Al-Qur\'an';
  } else if (khatamIqroPeriode || (khatamIqroAkhir && posAkhir.tahap === 'iqro')) {
    capaianLencana = '🏅 Lulus Iqro\' 6';
  } else if (posAkhir.tahap === 'quran') {
    capaianLencana = '📖 Tilawah Al-Qur\'an';
  } else {
    capaianLencana = '📖 Pembinaan Iqro\'';
  }

  let predikatRapor = 'C';
  const totalSetoran = rowsPeriode.length;
  if (khatamQuranAkhir || (totalSetoran >= 25 && kelancaranDominan === 'Lancar')) {
    predikatRapor = 'A (Sangat Baik)';
  } else if (khatamIqroPeriode || khatamIqroAkhir || totalSetoran >= 15) {
    predikatRapor = 'B (Baik)';
  } else if (totalSetoran >= 5) {
    predikatRapor = 'C (Cukup)';
  } else {
    predikatRapor = 'D (Perlu Bimbingan)';
  }

  return {
    nis: str_(s.NIS),
    nama: str_(s.Nama),
    kelas: str_(s.Kelas),
    wali: str_(s['Nama Wali'] || s.Wali || s['Nama_Wali']),
    noWali: str_(s.No_Wali || s['No Wali'] || s['No_WA']),
    idGuru: str_(s.ID_Guru),
    namaGuru: str_(s.Nama_Guru) || 'Belum ada pembimbing',
    posAwal: posAwal,
    posAkhir: posAkhir,
    progres: progres,
    setorRumahCount: setorRumahCount,
    setorRumahHari: Object.keys(hariRumah).length,
    setorMadrasahCount: setorMadrasahCount,
    totalSetoranPeriode: totalSetoran,
    kelancaranDominan: kelancaranDominan,
    capaianLencana: capaianLencana,
    predikatRapor: predikatRapor,
    khatamIqro: khatamIqroAkhir,
    khatamQuran: khatamQuranAkhir,
    khatamIqroPeriode: khatamIqroPeriode,
    khatamQuranPeriode: khatamQuranPeriode
  };
}

export async function apiDataLaporanStatistik(db, idPengguna, sandi, filter) {
  const g = await authPendidik_(db, idPengguna, sandi);
  await db.prefetch(['Guru', 'Siswa', 'Setoran']);
  const semuaSiswa = db.rows('Siswa');
  const peta = petaNis_(semuaSiswa);
  const per = {};
  db.rows('Setoran').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (per[k] = per[k] || []).push(r);
  });

  filter = filter || {};
  let data = semuaSiswa.filter(s => str_(s.Aktif).toLowerCase() !== 'tidak')
    .map(s => ringkas_(s, urut_(per[str_(s.NIS)] || [])));

  let info = saringPembimbing_(g, filter, db.rows('Guru'), data, 'Guru Pembimbing Tahsin');
  data = info.data;

  if (filter.kelas) {
    data = data.filter(d => cocokKelasFilter_(d.kelas, filter.kelas));
  }

  const jenjangKeys = ['iqro_1', 'iqro_2', 'iqro_3', 'iqro_4', 'iqro_5', 'iqro_6', 'quran', 'khatam_quran'];
  const jenjangLabels = {
    'iqro_1': "Iqro' Jilid 1",
    'iqro_2': "Iqro' Jilid 2",
    'iqro_3': "Iqro' Jilid 3",
    'iqro_4': "Iqro' Jilid 4",
    'iqro_5': "Iqro' Jilid 5",
    'iqro_6': "Iqro' Jilid 6",
    'quran': "Al-Qur'an (Tahap Lanjutan)",
    'khatam_quran': "Khatam Al-Qur'an (30 Juz)"
  };

  const rekapJenjang = {};
  jenjangKeys.forEach(k => {
    rekapJenjang[k] = { key: k, label: jenjangLabels[k], k7: 0, k8: 0, k9: 0, total: 0 };
  });

  let totalIqro = 0;
  let totalQuran = 0;
  let totalKhatam = 0;

  const statusKeaktifan = { aktif: 0, kurang: 0, pasif: 0, belum: 0 };

  const siswaAktif = [];
  const siswaPerhatian = [];

  data.forEach(s => {
    const tkt = tingkatKelas_(s.kelas);
    let k = 'iqro_1';
    if (s.khatamQuran) {
      k = 'khatam_quran';
      totalKhatam++;
    } else if (s.level.tahap === 'quran') {
      k = 'quran';
      totalQuran++;
    } else {
      const jld = Math.min(6, Math.max(1, s.level.jilid || 1));
      k = 'iqro_' + jld;
      totalIqro++;
    }

    if (tkt === 7) rekapJenjang[k].k7++;
    else if (tkt === 8) rekapJenjang[k].k8++;
    else if (tkt === 9) rekapJenjang[k].k9++;
    rekapJenjang[k].total++;

    if (Object.prototype.hasOwnProperty.call(statusKeaktifan, s.status)) {
      statusKeaktifan[s.status]++;
    }

    if (s.status === 'aktif' || s.status === 'kurang') {
      siswaAktif.push({
        nis: s.nis, nama: s.nama, kelas: s.kelas, namaGuru: s.namaGuru, noWali: s.noWali,
        posisi: s.level.label || '-', status: s.status,
        tujuhHari: s.tujuhHari, terakhir: s.terakhir, jarak: s.jarak
      });
    }

    if (s.perhatian) {
      siswaPerhatian.push({
        nis: s.nis, nama: s.nama, kelas: s.kelas, namaGuru: s.namaGuru, noWali: s.noWali,
        posisi: s.level.label || '-', status: s.status, tujuhHari: s.tujuhHari,
        alasan: s.alasan || 'Memerlukan pendampingan rutin'
      });
    }
  });

  siswaAktif.sort((a, b) => {
    if (a.status !== b.status) return a.status === 'aktif' ? -1 : 1;
    if (b.tujuhHari !== a.tujuhHari) return b.tujuhHari - a.tujuhHari;
    const ja = (a.jarak === null || a.jarak === undefined) ? 999 : a.jarak;
    const jb = (b.jarak === null || b.jarak === undefined) ? 999 : b.jarak;
    if (ja !== jb) return ja - jb;
    const tkA = tingkatKelas_(a.kelas);
    const tkB = tingkatKelas_(b.kelas);
    if (tkA !== tkB) return tkA - tkB;
    return a.nama.localeCompare(b.nama);
  });

  return {
    hariIni: hariIni_(),
    guruPencetak: str_(g.Nama),
    nipPencetak: str_(g.NIP),
    namaPembimbing: info.namaPembimbing,
    nipPembimbing: info.nipPembimbing,
    jabatanPembimbing: info.jabatanPembimbing,
    filter: filter,
    totalSiswa: data.length,
    totalIqro: totalIqro,
    totalQuran: totalQuran,
    totalKhatam: totalKhatam,
    rekapJenjang: jenjangKeys.map(k => rekapJenjang[k]),
    statusKeaktifan: statusKeaktifan,
    siswaAktif: siswaAktif,
    siswaPerhatian: siswaPerhatian,
    siswa: data
  };
}

// =====================================================================
//  Laporan Tahfidz
// =====================================================================

async function kumpulkanDataTahfidzLaporan_(db, idPengguna, sandi, filter) {
  const g = await authPendidik_(db, idPengguna, sandi);
  await db.prefetch(['Guru', 'Siswa', 'SetoranTahfidz']);
  filter = filter || {};
  const semuaSiswa = db.rows('Siswa').filter(s => str_(s.Aktif).toLowerCase() !== 'tidak');
  const peta = petaNis_(semuaSiswa);
  const perT = {};
  db.rows('SetoranTahfidz').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (perT[k] = perT[k] || []).push(r);
  });

  let namaPembimbingPilihan = '';
  let nipPembimbingPilihan = '';
  let jabatanPembimbing = 'Guru Pembimbing Tahfidz';

  let siswaFiltered = semuaSiswa;
  if (filter.idGuru) {
    const guruPilih = db.rows('Guru').filter(x => str_(x.ID_Guru) === filter.idGuru)[0];
    if (guruPilih) {
      namaPembimbingPilihan = str_(guruPilih.Nama);
      nipPembimbingPilihan = str_(guruPilih.NIP);
    }
    siswaFiltered = siswaFiltered.filter(s => str_(s.ID_Guru) === filter.idGuru);
  } else if (str_(g.Peran).toLowerCase() !== 'admin') {
    namaPembimbingPilihan = str_(g.Nama);
    nipPembimbingPilihan = str_(g.NIP);
    siswaFiltered = siswaFiltered.filter(s => str_(s.ID_Guru) === g.ID_Guru);
  } else {
    namaPembimbingPilihan = 'Guru dan GTK MTsN 7 Gunungkidul';
    jabatanPembimbing = 'Guru dan GTK Pembimbing Tahfidz';
  }

  if (filter.kelas) {
    siswaFiltered = siswaFiltered.filter(s => cocokKelasFilter_(str_(s.Kelas), filter.kelas));
  }

  return { g, siswaFiltered, perT, namaPembimbing: namaPembimbingPilihan, nipPembimbing: nipPembimbingPilihan, jabatanPembimbing };
}

export async function apiDataLaporanTahfidz(db, idPengguna, sandi, filter) {
  const ctx = await kumpulkanDataTahfidzLaporan_(db, idPengguna, sandi, filter);
  filter = filter || {};
  let data = ctx.siswaFiltered.map(s => {
    const rows = urut_(ctx.perT[str_(s.NIS)] || []);
    const rt = ringkasTahfidz_(s, rows);
    return {
      nis: str_(s.NIS),
      nama: str_(s.Nama),
      kelas: str_(s.Kelas),
      namaGuru: str_(s.Nama_Guru) || 'Belum ada pembimbing',
      lulusWajib: rt.lulusWajib,
      targetWajib: rt.targetWajib,
      persenWajib: rt.persenWajib,
      lulusJuz30: rt.lulusJuz30,
      totalJuz30: rt.totalJuz30,
      lulusTahfidz: rt.lulusTahfidzMinBalad,
      khatamJuz30: rt.khatamJuz30,
      juz1Terbuka: rt.juz1Terbuka,
      terakhir: rt.terakhir,
      totalSetoranSah: rt.totalSetoranSah
    };
  });

  if (filter.jenjang) {
    const j = str_(filter.jenjang);
    if (j === 'belum') data = data.filter(d => d.lulusWajib === 0);
    else if (j === 'proses') data = data.filter(d => d.lulusWajib > 0 && !d.lulusTahfidz);
    else if (j === 'lulus_balad') data = data.filter(d => d.lulusTahfidz);
    else if (j === 'khatam_juz30') data = data.filter(d => d.khatamJuz30);
  }

  data.sort((a, b) => bandingKelas_(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

  return {
    hariIni: hariIni_(),
    guruPencetak: str_(ctx.g.Nama),
    nipPencetak: str_(ctx.g.NIP),
    namaPembimbing: ctx.namaPembimbing,
    nipPembimbing: ctx.nipPembimbing,
    jabatanPembimbing: ctx.jabatanPembimbing,
    siswa: data
  };
}

function prosesPeriodeTahfidzSiswa_(s, rows, tglAwal, tglAkhir) {
  const rowsSah = rows.filter(r => {
    const st = str_(r.Status_Verifikasi).toLowerCase();
    return !st || st === 'disetujui';
  });
  const rowsSebelum = rowsSah.filter(r => tgl_(r.Tanggal) < tglAwal);
  const rowsAkhir = rowsSah.filter(r => tgl_(r.Tanggal) <= tglAkhir);
  const rowsPeriode = rows.filter(r => {
    const t = tgl_(r.Tanggal);
    return t >= tglAwal && t <= tglAkhir;
  });

  const rtAwal = ringkasTahfidz_(s, rowsSebelum);
  const rtAkhir = ringkasTahfidz_(s, rowsAkhir);

  let ziyadahCount = 0, murojaahCount = 0;
  const kelCount = { 'Mutqin': 0, 'Lancar': 0, 'Perlu diulang': 0 };
  rowsPeriode.forEach(r => {
    if (str_(r.Tipe) === 'Murojaah') murojaahCount++;
    else ziyadahCount++;
    const k = str_(r.Kelancaran);
    if (k) kelCount[k] = (kelCount[k] || 0) + 1;
  });

  let kelDom = '—';
  if (rowsPeriode.length) {
    let mx = -1;
    ['Mutqin', 'Lancar', 'Perlu diulang'].forEach(k => {
      if ((kelCount[k] || 0) > mx) { mx = kelCount[k]; kelDom = k; }
    });
  }

  return {
    nis: str_(s.NIS),
    nama: str_(s.Nama),
    kelas: str_(s.Kelas),
    namaGuru: str_(s.Nama_Guru) || 'Belum ada pembimbing',
    wajibAwal: rtAwal.lulusWajib,
    wajibAkhir: rtAkhir.lulusWajib,
    juz30Awal: rtAwal.lulusJuz30,
    juz30Akhir: rtAkhir.lulusJuz30,
    tambahanSurah: Math.max(0, rtAkhir.lulusJuz30 - rtAwal.lulusJuz30),
    lulusTahfidz: rtAkhir.lulusTahfidzMinBalad,
    khatamJuz30: rtAkhir.khatamJuz30,
    ziyadahCount: ziyadahCount,
    murojaahCount: murojaahCount,
    totalSetoran: rowsPeriode.length,
    kelancaranDominan: kelDom
  };
}

export async function apiDataLaporanBulananTahfidz(db, idPengguna, sandi, filter) {
  const ctx = await kumpulkanDataTahfidzLaporan_(db, idPengguna, sandi, filter);
  filter = filter || {};
  const now = bulanTahunSekarang_();
  const bulan = Number(filter.bulan) || now.bulan;
  const tahun = Number(filter.tahun) || now.tahun;
  const blnPad = ('0' + bulan).slice(-2);
  const lastDay = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
  const tglAwal = tahun + '-' + blnPad + '-01';
  const tglAkhir = tahun + '-' + blnPad + '-' + ('0' + lastDay).slice(-2);

  const data = ctx.siswaFiltered.map(s =>
    prosesPeriodeTahfidzSiswa_(s, urut_(ctx.perT[str_(s.NIS)] || []), tglAwal, tglAkhir)
  ).sort((a, b) => bandingKelas_(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

  return {
    hariIni: hariIni_(),
    bulan: bulan,
    tahun: tahun,
    namaBulan: NAMA_BULAN_[bulan - 1] + ' ' + tahun,
    guruPencetak: str_(ctx.g.Nama),
    nipPencetak: str_(ctx.g.NIP),
    namaPembimbing: ctx.namaPembimbing,
    nipPembimbing: ctx.nipPembimbing,
    jabatanPembimbing: ctx.jabatanPembimbing,
    siswa: data
  };
}

export async function apiDataLaporanTahunanTahfidz(db, idPengguna, sandi, filter) {
  const ctx = await kumpulkanDataTahfidzLaporan_(db, idPengguna, sandi, filter);
  filter = filter || {};
  const now = bulanTahunSekarang_();
  const blnNow = now.bulan;
  const thnNow = now.tahun;
  const defaultTA = blnNow >= 7 ? thnNow + '/' + (thnNow + 1) : (thnNow - 1) + '/' + thnNow;
  const taStr = str_(filter.tahunAjaran || defaultTA);
  const parts = taStr.split('/').map(Number);
  const thAwal = parts[0] || thnNow;
  const thAkhir = parts[1] || (thAwal + 1);
  const smt = str_(filter.semester || (blnNow >= 7 ? 'ganjil' : 'genap')).toLowerCase();

  let tglAwal = '', tglAkhir = '', labelSemester = '';
  if (smt === 'ganjil') {
    tglAwal = thAwal + '-07-01'; tglAkhir = thAwal + '-12-31';
    labelSemester = 'Semester Ganjil (Juli - Des ' + thAwal + ')';
  } else if (smt === 'genap') {
    tglAwal = thAkhir + '-01-01'; tglAkhir = thAkhir + '-06-30';
    labelSemester = 'Semester Genap (Jan - Jun ' + thAkhir + ')';
  } else {
    tglAwal = thAwal + '-07-01'; tglAkhir = thAkhir + '-06-30';
    labelSemester = '1 Tahun Ajaran Penuh (' + thAwal + '/' + thAkhir + ')';
  }

  const data = ctx.siswaFiltered.map(s => {
    const r = prosesPeriodeTahfidzSiswa_(s, urut_(ctx.perT[str_(s.NIS)] || []), tglAwal, tglAkhir);
    r.predikat = r.khatamJuz30 ? 'A (Khatam Juz 30)'
      : r.lulusTahfidz ? 'B+ (Lulus Al-Balad)'
      : r.tambahanSurah >= 5 ? 'B (Progres Baik)'
      : r.totalSetoran >= 3 ? 'C (Cukup)'
      : 'D (Perlu Percepatan)';
    return r;
  }).sort((a, b) => bandingKelas_(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

  return {
    hariIni: hariIni_(),
    tahunAjaran: taStr,
    labelSemester: labelSemester,
    guruPencetak: str_(ctx.g.Nama),
    nipPencetak: str_(ctx.g.NIP),
    namaPembimbing: ctx.namaPembimbing,
    nipPembimbing: ctx.nipPembimbing,
    jabatanPembimbing: ctx.jabatanPembimbing,
    siswa: data
  };
}

export async function apiDataLaporanStatistikTahfidz(db, idPengguna, sandi, filter) {
  const ctx = await kumpulkanDataTahfidzLaporan_(db, idPengguna, sandi, filter);
  const hariIni = hariIni_();
  const perTingkat = { 'VII': [], 'VIII': [], 'IX': [] };

  const jenjangKeys = ['belum', 'proses_1_10', 'proses_11_24', 'lulus_balad', 'khatam_juz30'];
  const jenjangLabels = {
    belum: 'Belum Mulai (0 Surah)',
    proses_1_10: 'Tahap Awal (1–10 Surah)',
    proses_11_24: 'Tahap Menengah (11–24 Surah)',
    lulus_balad: 'Lulus Al-Balad (25–36 Surah)',
    khatam_juz30: 'Khatam Juz 30 (37/37 Surah)'
  };
  const rekapJenjang = {};
  jenjangKeys.forEach(k => {
    rekapJenjang[k] = { key: k, label: jenjangLabels[k], k7: 0, k8: 0, k9: 0, total: 0 };
  });

  let totalBelum = 0, totalProses = 0, totalLulusBalad = 0, totalKhatamJuz30 = 0, totalJuz1 = 0;
  const statusKeaktifan = { aktif: 0, kurang: 0, pasif: 0, belum: 0 };
  const siswaAktif = [];
  const siswaPerhatian = [];

  ctx.siswaFiltered.forEach(s => {
    const rowsT = urut_(ctx.perT[str_(s.NIS)] || []);
    const rt = ringkasTahfidz_(s, rowsT);
    const t = tingkatKelas_(str_(s.Kelas));
    const key = t === 7 ? 'VII' : t === 8 ? 'VIII' : t === 9 ? 'IX' : 'VII';
    perTingkat[key].push(rt);

    let jk = 'belum';
    if (rt.khatamJuz30) {
      jk = 'khatam_juz30';
      totalKhatamJuz30++;
      totalLulusBalad++;
    } else if (rt.lulusTahfidzMinBalad) {
      jk = 'lulus_balad';
      totalLulusBalad++;
    } else if (rt.lulusWajib >= 11) {
      jk = 'proses_11_24';
      totalProses++;
    } else if (rt.lulusWajib >= 1 || rt.lulusJuz30 > 0) {
      jk = 'proses_1_10';
      totalProses++;
    } else {
      totalBelum++;
    }
    if (rt.juz1Terbuka) totalJuz1++;

    if (t === 7) rekapJenjang[jk].k7++;
    else if (t === 8) rekapJenjang[jk].k8++;
    else if (t === 9) rekapJenjang[jk].k9++;
    rekapJenjang[jk].total++;

    // Hitung keaktifan setoran Tahfidz 7 hari terakhir
    const hariSetor = {};
    rowsT.forEach(r => {
      const tg = tgl_(r.Tanggal);
      if (tg) hariSetor[tg] = true;
    });
    let tujuhHari = 0;
    for (let i = 6; i >= 0; i--) {
      if (hariSetor[tambahHari_(hariIni, -i)]) tujuhHari++;
    }
    const terakhir = Object.keys(hariSetor).sort().pop() || '';
    const jarak = terakhir ? selisihHari_(terakhir, hariIni) : null;
    const stAktif = !terakhir ? 'belum' : jarak <= 3 ? 'aktif' : jarak <= 7 ? 'kurang' : 'pasif';
    statusKeaktifan[stAktif]++;

    const posisiLabel = rt.lulusWajib + '/25 Wajib (' + rt.lulusJuz30 + '/37 Juz 30)';
    if (stAktif === 'aktif' || stAktif === 'kurang') {
      siswaAktif.push({
        nis: str_(s.NIS),
        nama: str_(s.Nama),
        kelas: str_(s.Kelas),
        namaGuru: str_(s['Nama Guru']) || 'Belum ditentukan',
        posisi: posisiLabel,
        status: stAktif,
        tujuhHari: tujuhHari,
        terakhir: terakhir,
        jarak: jarak
      });
    }

    const alasan = [];
    if (t === 9 && !rt.lulusTahfidzMinBalad) {
      alasan.push('Kelas 9 belum mencapai target Al-Balad (' + rt.lulusWajib + '/25)');
    } else if (!rt.lulusTahfidzMinBalad && stAktif === 'belum') {
      alasan.push('Belum pernah setor Tahfidz');
    } else if (!rt.lulusTahfidzMinBalad && stAktif === 'pasif') {
      alasan.push('Pasif > 7 hari & belum lulus Al-Balad');
    } else if (!rt.lulusTahfidzMinBalad && rt.lulusWajib < 10) {
      alasan.push('Capaian masih rendah (' + rt.lulusWajib + '/25 surah)');
    }
    if (alasan.length) {
      siswaPerhatian.push({
        nis: str_(s.NIS),
        nama: str_(s.Nama),
        kelas: str_(s.Kelas),
        namaGuru: str_(s['Nama Guru']) || 'Belum ditentukan',
        posisi: posisiLabel,
        status: stAktif,
        tujuhHari: tujuhHari,
        alasan: alasan.join('; ')
      });
    }
  });

  siswaAktif.sort((a, b) => {
    if (a.status !== b.status) return a.status === 'aktif' ? -1 : 1;
    if (b.tujuhHari !== a.tujuhHari) return b.tujuhHari - a.tujuhHari;
    return a.nama.localeCompare(b.nama);
  });
  siswaPerhatian.sort((a, b) => {
    const tkA = tingkatKelas_(a.kelas);
    const tkB = tingkatKelas_(b.kelas);
    if (tkA !== tkB) return tkB - tkA;
    return a.nama.localeCompare(b.nama);
  });

  const rekap = ['VII', 'VIII', 'IX'].map(tk => {
    const list = perTingkat[tk];
    return {
      tingkat: 'Kelas ' + tk,
      total: list.length,
      belumMulai: list.filter(x => x.lulusJuz30 === 0).length,
      proses1_10: list.filter(x => x.lulusWajib >= 1 && x.lulusWajib <= 10).length,
      proses11_24: list.filter(x => x.lulusWajib >= 11 && x.lulusWajib <= 24).length,
      lulusBalad: list.filter(x => x.lulusTahfidzMinBalad && !x.khatamJuz30).length,
      khatamJuz30: list.filter(x => x.khatamJuz30).length
    };
  });

  return {
    hariIni: hariIni,
    totalSiswa: ctx.siswaFiltered.length,
    totalBelum: totalBelum,
    totalProses: totalProses,
    totalLulusBalad: totalLulusBalad,
    totalKhatamJuz30: totalKhatamJuz30,
    totalJuz1: totalJuz1,
    guruPencetak: str_(ctx.g.Nama),
    nipPencetak: str_(ctx.g.NIP),
    namaPembimbing: ctx.namaPembimbing,
    nipPembimbing: ctx.nipPembimbing,
    jabatanPembimbing: ctx.jabatanPembimbing,
    filter: { kelas: filter && filter.kelas ? str_(filter.kelas) : '' },
    rekap: rekap,
    rekapJenjang: jenjangKeys.map(k => rekapJenjang[k]),
    statusKeaktifan: statusKeaktifan,
    siswaAktif: siswaAktif,
    siswaPerhatian: siswaPerhatian
  };
}

// =====================================================================
//  Laporan Kelulusan (Tahsin + Tahfidz)
// =====================================================================

export async function apiDataLaporanKelulusan(db, idPengguna, sandi, filter) {
  const g = await authPendidik_(db, idPengguna, sandi);
  await db.prefetch(['Guru', 'Siswa', 'Setoran', 'SetoranTahfidz']);
  filter = filter || {};
  const semuaSiswa = db.rows('Siswa').filter(s => str_(s.Aktif).toLowerCase() !== 'tidak');
  const peta = petaNis_(semuaSiswa);
  const perS = {}, perT = {};
  db.rows('Setoran').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (perS[k] = perS[k] || []).push(r);
  });
  db.rows('SetoranTahfidz').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (perT[k] = perT[k] || []).push(r);
  });

  let namaPembimbing = 'Guru dan GTK MTsN 7 Gunungkidul', nipPembimbing = '', jabatanPembimbing = 'Guru dan GTK Pembimbing';
  let siswaFiltered = semuaSiswa;
  if (filter.idGuru) {
    const gp = db.rows('Guru').filter(x => str_(x.ID_Guru) === filter.idGuru)[0];
    if (gp) { namaPembimbing = str_(gp.Nama); nipPembimbing = str_(gp.NIP); }
    siswaFiltered = siswaFiltered.filter(s => str_(s.ID_Guru) === filter.idGuru);
  } else if (str_(g.Peran).toLowerCase() !== 'admin') {
    namaPembimbing = str_(g.Nama); nipPembimbing = str_(g.NIP);
    siswaFiltered = siswaFiltered.filter(s => str_(s.ID_Guru) === g.ID_Guru);
  }
  if (filter.kelas) {
    siswaFiltered = siswaFiltered.filter(s => cocokKelasFilter_(str_(s.Kelas), filter.kelas));
  }

  let data = siswaFiltered.map(s => {
    const rs = ringkas_(s, urut_(perS[str_(s.NIS)] || []));
    const rt = ringkasTahfidz_(s, urut_(perT[str_(s.NIS)] || []));
    const lulusTahsin = !!rs.khatamIqro;
    const lulusTahfidz = !!rt.lulusTahfidzMinBalad;
    return {
      nis: str_(s.NIS),
      nama: str_(s.Nama),
      kelas: str_(s.Kelas),
      namaGuru: str_(s.Nama_Guru) || 'Belum ada pembimbing',
      tahsinLabel: rs.level ? rs.level.label : '-',
      lulusTahsin: lulusTahsin,
      tahfidzWajib: rt.lulusWajib,
      tahfidzJuz30: rt.lulusJuz30,
      juz1Terbuka: rt.juz1Terbuka,
      tahfidzTerakhir: rt.terakhir ? ('QS ' + rt.terakhir.namaSurah + ' (' + rt.terakhir.ayatAwal + '-' + rt.terakhir.ayatAkhir + ')') : 'Belum ada',
      lulusTahfidz: lulusTahfidz,
      memenuhiSyarat: !!(lulusTahsin && lulusTahfidz)
    };
  });

  if (filter.statusKelulusan === 'lulus') data = data.filter(d => d.memenuhiSyarat);
  else if (filter.statusKelulusan === 'belum') data = data.filter(d => !d.memenuhiSyarat);

  data.sort((a, b) => bandingKelas_(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

  return {
    hariIni: hariIni_(),
    guruPencetak: str_(g.Nama),
    nipPencetak: str_(g.NIP),
    namaPembimbing: namaPembimbing,
    nipPembimbing: nipPembimbing,
    jabatanPembimbing: jabatanPembimbing,
    siswa: data
  };
}
