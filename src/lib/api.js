/**
 * Daftar fungsi yang sudah dipindahkan ke Worker.
 * Fungsi di luar daftar ini otomatis diteruskan ke Apps Script (GAS_URL)
 * selama masa transisi.
 */

import { str_ } from './util.js';
import { authSiswa_, authPendidik_, authAdmin_ } from './auth.js';
import { statistikLogin, paketSiswa_, paketGuru_, paketAdmin_ } from './paket.js';
import {
  apiSimpanSetoran, apiHapusSetoranPending, apiSetoranMadrasah, apiBatchSetoranMadrasah,
  apiAntreanVerifikasi, apiVerifikasiSetoran, apiTambahCatatan, apiDetailSiswa
} from './setoran.js';
import {
  apiSimpanSetoranTahfidz, apiHapusSetoranTahfidzPending, apiSetoranTahfidzMadrasah,
  apiBatchSetoranTahfidzMadrasah, apiAntreanVerifikasiTahfidz, apiVerifikasiSetoranTahfidz,
  apiSimpanMultiSurahTahfidz, apiHapusSetoranTahfidzPendidik, apiResetMundurTahfidz
} from './tahfidz.js';
import {
  apiDataLaporan, apiDataLaporanBulanan, apiDataLaporanTahunan, apiDataLaporanStatistik,
  apiDataLaporanTahfidz, apiDataLaporanBulananTahfidz, apiDataLaporanTahunanTahfidz,
  apiDataLaporanStatistikTahfidz, apiDataLaporanKelulusan
} from './laporan.js';
import {
  apiSimpanGuru, apiSimpanSiswa, apiPlottingBimbingan, apiBackupData, apiRestoreData
} from './admin.js';

export const PORTED = {
  apiStatistikLogin: async ({ db }) => statistikLogin(db),

  apiLoginSiswa: async ({ db, args }) => {
    const s = await authSiswa_(db, args[0], args[1]);
    return paketSiswa_(db, s);
  },

  apiLoginPendidik: async ({ db, args }) => {
    const g = await authPendidik_(db, args[0], args[1]);
    if (str_(g.Peran).toLowerCase() === 'admin') {
      return { peran: 'admin', guru: g, paket: await paketAdmin_(db) };
    }
    return { peran: 'guru', guru: g, paket: await paketGuru_(db, g.ID_Guru, false) };
  },

  apiPaketGuru: async ({ db, args }) => {
    const g = await authPendidik_(db, args[0], args[1]);
    return paketGuru_(db, g.ID_Guru, args[2]);
  },

  apiPaketAdmin: async ({ db, args }) => {
    await authAdmin_(db, args[0], args[1]);
    return paketAdmin_(db);
  },

  // --- Setoran Tahsin (jalur tulis) ---
  apiSimpanSetoran: ({ db, args }) => apiSimpanSetoran(db, args[0], args[1], args[2]),
  apiHapusSetoranPending: ({ db, args }) => apiHapusSetoranPending(db, args[0], args[1], args[2]),
  apiSetoranMadrasah: ({ db, args }) => apiSetoranMadrasah(db, args[0], args[1], args[2], args[3]),
  apiBatchSetoranMadrasah: ({ db, args }) => apiBatchSetoranMadrasah(db, args[0], args[1], args[2]),
  apiAntreanVerifikasi: ({ db, args }) => apiAntreanVerifikasi(db, args[0], args[1]),
  apiVerifikasiSetoran: ({ db, args }) => apiVerifikasiSetoran(db, args[0], args[1], args[2]),
  apiTambahCatatan: ({ db, args }) => apiTambahCatatan(db, args[0], args[1], args[2], args[3]),
  apiDetailSiswa: ({ db, args }) => apiDetailSiswa(db, args[0], args[1], args[2]),

  // --- Tahfidz Juz 30 & Juz 1 ---
  apiSimpanSetoranTahfidz: ({ db, args }) => apiSimpanSetoranTahfidz(db, args[0], args[1], args[2]),
  apiHapusSetoranTahfidzPending: ({ db, args }) => apiHapusSetoranTahfidzPending(db, args[0], args[1], args[2]),
  apiSetoranTahfidzMadrasah: ({ db, args }) => apiSetoranTahfidzMadrasah(db, args[0], args[1], args[2], args[3]),
  apiBatchSetoranTahfidzMadrasah: ({ db, args }) => apiBatchSetoranTahfidzMadrasah(db, args[0], args[1], args[2]),
  apiAntreanVerifikasiTahfidz: ({ db, args }) => apiAntreanVerifikasiTahfidz(db, args[0], args[1]),
  apiVerifikasiSetoranTahfidz: ({ db, args }) => apiVerifikasiSetoranTahfidz(db, args[0], args[1], args[2]),
  apiSimpanMultiSurahTahfidz: ({ db, args }) => apiSimpanMultiSurahTahfidz(db, args[0], args[1], args[2], args[3], args[4]),
  apiHapusSetoranTahfidzPendidik: ({ db, args }) => apiHapusSetoranTahfidzPendidik(db, args[0], args[1], args[2], args[3]),
  apiResetMundurTahfidz: ({ db, args }) => apiResetMundurTahfidz(db, args[0], args[1], args[2], args[3]),

  // --- Cetak laporan (Tahsin & Tahfidz) ---
  apiDataLaporan: ({ db, args }) => apiDataLaporan(db, args[0], args[1], args[2]),
  apiDataLaporanBulanan: ({ db, args }) => apiDataLaporanBulanan(db, args[0], args[1], args[2]),
  apiDataLaporanTahunan: ({ db, args }) => apiDataLaporanTahunan(db, args[0], args[1], args[2]),
  apiDataLaporanStatistik: ({ db, args }) => apiDataLaporanStatistik(db, args[0], args[1], args[2]),
  apiDataLaporanTahfidz: ({ db, args }) => apiDataLaporanTahfidz(db, args[0], args[1], args[2]),
  apiDataLaporanBulananTahfidz: ({ db, args }) => apiDataLaporanBulananTahfidz(db, args[0], args[1], args[2]),
  apiDataLaporanTahunanTahfidz: ({ db, args }) => apiDataLaporanTahunanTahfidz(db, args[0], args[1], args[2]),
  apiDataLaporanStatistikTahfidz: ({ db, args }) => apiDataLaporanStatistikTahfidz(db, args[0], args[1], args[2]),
  apiDataLaporanKelulusan: ({ db, args }) => apiDataLaporanKelulusan(db, args[0], args[1], args[2]),

  // --- Administrasi: guru, siswa, plotting, backup & restore ---
  apiSimpanGuru: ({ db, args }) => apiSimpanGuru(db, args[0], args[1], args[2]),
  apiSimpanSiswa: ({ db, args }) => apiSimpanSiswa(db, args[0], args[1], args[2]),
  apiPlottingBimbingan: ({ db, args }) => apiPlottingBimbingan(db, args[0], args[1], args[2], args[3]),
  apiBackupData: ({ db, args }) => apiBackupData(db, args[0], args[1]),
  apiRestoreData: ({ db, args }) => apiRestoreData(db, args[0], args[1], args[2])
};

export const PORTED_NAMES = Object.keys(PORTED);
