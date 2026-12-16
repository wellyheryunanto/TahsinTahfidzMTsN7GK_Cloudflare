/**
 * Autentikasi santri & pendidik.
 * Salinan 1:1 dari authSiswa_, authPendidik_, authAdmin_ di Code.gs.
 *
 * Catatan pembatasan percobaan salah:
 * Code.gas memakai CacheService. Di Worker tidak ada state bersama, jadi
 * penghitung disimpan di memori isolate. Sifatnya best-effort: tetap menahan
 * tebak-sandi beruntun, tapi bisa hilang saat isolate didaur ulang.
 */

import { str_, samaAngka_, hapusNol_ } from './util.js';

const MAKS_GAGAL = 5;
const KUNCI_MENIT = 10;

const hitungan = new Map(); // kunci -> { n, kedaluwarsa }

function ambil(kunci) {
  const rec = hitungan.get(kunci);
  if (!rec) return 0;
  if (Date.now() > rec.kedaluwarsa) {
    hitungan.delete(kunci);
    return 0;
  }
  return rec.n;
}

function cekKunci_(kunci) {
  if (ambil(kunci) >= MAKS_GAGAL) {
    throw new Error('Terlalu banyak percobaan salah. Coba lagi dalam ' + KUNCI_MENIT + ' menit.');
  }
}

function catatGagal_(kunci) {
  const n = ambil(kunci) + 1;
  hitungan.set(kunci, { n: n, kedaluwarsa: Date.now() + KUNCI_MENIT * 60000 });
  // Jaga ukuran memori isolate.
  if (hitungan.size > 5000) hitungan.clear();
}

function resetGagal_(kunci) {
  hitungan.delete(kunci);
}

export async function authSiswa_(db, nis, pin) {
  nis = str_(nis);
  pin = str_(pin);
  if (!nis || !pin) throw new Error('NIS dan PIN wajib diisi.');
  const kunci = hapusNol_(nis);
  cekKunci_(kunci);

  let s = (await db.select('Siswa', 'nis=eq.' + encodeURIComponent(nis) + '&limit=1'))[0];
  if (!s) {
    const semua = await db.select('Siswa', '');
    s = semua.filter(o => samaAngka_(o.NIS, nis) && str_(o.Aktif).toLowerCase() !== 'tidak')[0];
  } else if (str_(s.Aktif).toLowerCase() === 'tidak') {
    s = null;
  }

  if (!s || !samaAngka_(s.PIN, pin)) {
    catatGagal_(kunci);
    throw new Error('NIS atau PIN tidak cocok.');
  }
  resetGagal_(kunci);
  return s;
}

export async function authPendidik_(db, idAtauNip, sandi) {
  idAtauNip = str_(idAtauNip).toLowerCase();
  sandi = str_(sandi);
  if (!idAtauNip || !sandi) throw new Error('NIP / ID / Nama Pengguna dan kata sandi wajib diisi.');
  cekKunci_('pendidik_' + idAtauNip);

  const daftarGuru = await db.select('Guru', '');
  const g = daftarGuru.filter(o => {
    const cocok = str_(o.ID_Guru).toLowerCase() === idAtauNip ||
                  str_(o.NIP).toLowerCase() === idAtauNip ||
                  str_(o.Nama).toLowerCase() === idAtauNip;
    return cocok && str_(o.Aktif).toLowerCase() !== 'tidak';
  })[0];

  // Akun darurat lama — masih dipertahankan sampai akun admin asli dipastikan aktif.
  if (!g && (idAtauNip === 'admin' || idAtauNip === 'adm01' || idAtauNip === '198111052005011003') && sandi === 'admin123') {
    return { ID_Guru: 'ADM01', NIP: '198111052005011003', Nama: 'DEDY MUSTADJAB, S.Pd.I, M.A.', Peran: 'Admin' };
  }

  if (!g || str_(g.Sandi) !== sandi) {
    catatGagal_('pendidik_' + idAtauNip);
    throw new Error('NIP/ID Pengguna atau kata sandi pendidik salah.');
  }

  resetGagal_('pendidik_' + idAtauNip);
  return g;
}

export async function authAdmin_(db, idAdmin, sandi) {
  const g = await authPendidik_(db, idAdmin, sandi);
  if (str_(g.Peran).toLowerCase() !== 'admin') {
    throw new Error('Akses khusus Kepala Madrasah / Administrator.');
  }
  return g;
}
