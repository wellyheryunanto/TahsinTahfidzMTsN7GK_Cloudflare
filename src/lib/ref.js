/**
 * Referensi bacaan & posisi santri (Iqro' / Al-Qur'an).
 * Salinan 1:1 dari Code.gs (posisi_, posisiAwal_, nomorSurah_, ...).
 */

import { NAMA_SURAH, AYAT_SURAH, JUZ_MULAI } from './quran.js';
import { str_ } from './util.js';

export const IQRO_JILID = 6;
export const IQRO_HAL = 32;
export const MAKS_MUNDUR_HARI = 7;
export const TARGET_MIN_TAHFIDZ = 25; // An-Nas (114) s.d. Al-Balad (90)
export const TOTAL_SURAH_JUZ30 = 37;  // An-Nas (114) s.d. An-Naba' (78)
export const KELANCARAN = ['Lancar', 'Cukup lancar', 'Perlu diulang'];
export const KELANCARAN_TAHFIDZ = ['Mutqin', 'Lancar', 'Perlu diulang'];
export const LEVEL_AWAL = ["Iqro' 1", "Iqro' 2", "Iqro' 3", "Iqro' 4", "Iqro' 5", "Iqro' 6", "Al-Qur'an"];
export const PENDAMPING = ['Ayah', 'Ibu', 'Kakak', 'Wali lain', 'Mandiri', 'Guru'];

export function nomorSurah_(v) {
  const t = str_(v);
  if (/^\d+$/.test(t)) {
    const n = Number(t);
    return n >= 1 && n <= 114 ? n : 0;
  }
  return NAMA_SURAH.indexOf(t) + 1;
}

export function ayatAkhir_(v) {
  const m = str_(v).match(/\d+/g);
  return m ? Number(m[m.length - 1]) : 0;
}

export function juzDari_(surah, ayat) {
  for (let j = JUZ_MULAI.length - 1; j >= 0; j--) {
    const m = JUZ_MULAI[j];
    if (surah > m[0] || (surah === m[0] && ayat >= m[1])) return j + 1;
  }
  return 1;
}

export function juzDariHal_(hal) {
  if (hal <= 21) return 1;
  return Math.min(30, Math.floor((hal - 22) / 20) + 2);
}

export function posisi_(jenis, jilid, hal, surah, ayat) {
  jilid = Number(jilid) || 0;
  hal = Number(hal) || 0;
  if (jenis === "Iqro'") {
    return {
      tahap: 'iqro', jilid: jilid, hal: hal,
      pct: Math.max(0, Math.min(100, Math.round(((jilid - 1) * IQRO_HAL + hal) / (IQRO_JILID * IQRO_HAL) * 100))),
      label: hal > 0 ? "Iqro' " + jilid + ' hal. ' + hal : "Iqro' " + jilid + ' (baru mulai)'
    };
  }
  const no = nomorSurah_(surah);
  const ay = ayatAkhir_(ayat);
  if (no && ay >= 1 && ay <= AYAT_SURAH[no - 1]) {
    const juz = juzDari_(no, ay);
    return {
      tahap: 'quran', jilid: 0, hal: 0, pct: 100, juz: juz, nomorSurah: no, surah: NAMA_SURAH[no - 1], ayat: ay,
      label: NAMA_SURAH[no - 1] + ' ayat ' + ay + ' (Juz ' + juz + ')'
    };
  }
  if (hal > 0) {
    const juz = juzDariHal_(hal);
    return { tahap: 'quran', jilid: 0, hal: hal, pct: 100, juz: juz, label: "Al-Qur'an hal. " + hal + ' (Juz ' + juz + ')' };
  }
  return { tahap: 'quran', jilid: 0, hal: 0, pct: 100, label: "Al-Qur'an (baru mulai)" };
}

export function posisiAwal_(levelAwal) {
  const t = str_(levelAwal);
  const m = /iqro\D*(\d)/i.exec(t);
  if (m) return posisi_("Iqro'", Math.min(IQRO_JILID, Math.max(1, Number(m[1]))), 0);
  if (/qur/i.test(t)) return posisi_("Al-Qur'an", 0, 0);
  return posisi_("Iqro'", 1, 0);
}

export function refAlquran_() {
  return { surah: NAMA_SURAH, ayat: AYAT_SURAH, juz: JUZ_MULAI };
}

export function refTahfidz_() {
  const juz30 = [];
  for (let no = 114; no >= 78; no--) {
    juz30.push({
      no: no,
      nama: NAMA_SURAH[no - 1],
      maksAyat: AYAT_SURAH[no - 1],
      wajib: no >= 90
    });
  }
  const juz1 = [
    { no: 1, nama: NAMA_SURAH[0], maksAyat: 7 },
    { no: 2, nama: NAMA_SURAH[1], maksAyat: 141 }
  ];
  return {
    juz30: juz30,
    juz1: juz1,
    targetMinWajib: TARGET_MIN_TAHFIDZ,
    totalJuz30: TOTAL_SURAH_JUZ30,
    kelancaran: KELANCARAN_TAHFIDZ
  };
}

export function surahTahfidzInfo_(juz, nomorSurah) {
  const no = Number(nomorSurah);
  if (Number(juz) === 30) {
    if (no >= 78 && no <= 114) {
      return { juz: 30, no: no, nama: NAMA_SURAH[no - 1], maksAyat: AYAT_SURAH[no - 1], wajib: no >= 90 };
    }
    return null;
  }
  if (Number(juz) === 1) {
    if (no === 1) return { juz: 1, no: 1, nama: NAMA_SURAH[0], maksAyat: 7, wajib: false };
    if (no === 2) return { juz: 1, no: 2, nama: NAMA_SURAH[1], maksAyat: 141, wajib: false };
    return null;
  }
  return null;
}

export { NAMA_SURAH, AYAT_SURAH, JUZ_MULAI };
