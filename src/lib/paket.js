/**
 * Paket data yang dikirim ke frontend (santri, guru, admin).
 * Salinan 1:1 dari paketSiswa_, paketGuru_, paketAdmin_, apiStatistikLogin.
 * Hanya bagian pengambilan data yang jadi async; semua perhitungan tetap sama.
 */

import {
  str_, tgl_, urut_, hariIni_, waktu_, samaAngka_, petaNis_, kunciNis_,
  bandingKelas_, selisihHari_
} from './util.js';
import { posisi_, refAlquran_, refTahfidz_ } from './ref.js';
import { ringkas_, ringkasTahfidz_, paketTahfidzSiswa_ } from './ringkas.js';

/** Statistik panel kiri halaman login (tanpa autentikasi). */
export async function statistikLogin(db) {
  try {
    const res = await db.fetchAll([
      { path: 'siswa?select=aktif' },
      { path: 'guru?select=peran,aktif' }
    ]);
    const semuaSiswa = res[0] || [];
    const semuaGuru = res[1] || [];
    const santriAktif = semuaSiswa.filter(s => str_(s.aktif).toLowerCase() === 'ya').length;
    const jumlahGuru = semuaGuru.filter(g => str_(g.aktif).toLowerCase() === 'ya' && str_(g.peran).toLowerCase() !== 'admin').length;
    return { santriAktif: santriAktif, jumlahGuru: jumlahGuru };
  } catch (e) {
    return { santriAktif: 0, jumlahGuru: 0 };
  }
}

/** Paket dashboard satu santri. */
export async function paketSiswa_(db, s) {
  const nis = str_(s.NIS);
  const encNis = encodeURIComponent(nis);
  const hasil = await db.fetchAll([
    { path: 'setoran?nis=eq.' + encNis + '&order=id.asc', headers: { Range: '0-999', 'Range-Unit': 'items' } },
    { path: 'catatan_guru?nis=eq.' + encNis + '&order=id.desc&limit=5' },
    { path: 'setoran_tahfidz?nis=eq.' + encNis + '&order=id.asc', headers: { Range: '0-999', 'Range-Unit': 'items' } }
  ]);

  const rows = urut_((hasil[0] || []).map(r => db.mapRow('Setoran', r)));
  const ring = ringkas_(s, rows);
  const riwayat = rows.slice(-30).reverse().map(r => {
    const q = str_(r.Jenis) === "Al-Qur'an" ? posisi_("Al-Qur'an", 0, r.Halaman, r.Surah, r.Ayat) : null;
    const stVerif = str_(r.Status_Verifikasi) || 'Disetujui';
    return {
      waktu: str_(r.Waktu),
      tanggal: tgl_(r.Tanggal), sumber: str_(r.Sumber), jenis: str_(r.Jenis),
      jilid: str_(r.Jilid), halaman: str_(r.Halaman),
      surah: q && q.surah ? q.surah : '', ayat: q && q.ayat ? q.ayat : '', juz: q && q.juz ? q.juz : '',
      kelancaran: str_(r.Kelancaran), pendamping: str_(r.Pendamping), catatan: str_(r.Catatan),
      statusVerifikasi: stVerif,
      catatanSantri: str_(r.Catatan),
      catatanGuru: str_(r.Catatan_Guru || (str_(r.Sumber) === 'Madrasah' ? r.Catatan : '')),
      tglVerifikasi: str_(r.Tgl_Verifikasi),
      guruVerifikator: str_(r.Guru_Verifikator)
    };
  });
  const catatan = (hasil[1] || []).map(r => {
    const mapped = db.mapRow('CatatanGuru', r);
    return { tanggal: tgl_(mapped.Waktu), guru: str_(mapped.Guru), catatan: str_(mapped.Catatan) };
  });
  const tahfidzRows = urut_((hasil[2] || []).map(r => db.mapRow('SetoranTahfidz', r)));
  const tahfidz = paketTahfidzSiswa_(s, tahfidzRows, ring);

  return {
    hariIni: hariIni_(),
    waktuSync: waktu_(),
    siswa: {
      nis: nis, nama: str_(s.Nama), kelas: str_(s.Kelas), wali: str_(s['Nama Wali']), noWali: str_(s.No_Wali),
      idGuru: str_(s.ID_Guru), namaGuru: str_(s.Nama_Guru) || 'Belum ada pembimbing'
    },
    ringkasan: ring, riwayat: riwayat, catatan: catatan, tahfidz: tahfidz, ref: refAlquran_()
  };
}

/** Paket dashboard guru pendamping (modeSemua = seluruh santri). */
export async function paketGuru_(db, idGuru, modeSemua) {
  await db.prefetch(['Siswa', 'Setoran', 'SetoranTahfidz']);
  const semuaSiswa = db.rows('Siswa').filter(o => str_(o.Aktif).toLowerCase() !== 'tidak');
  const siswa = modeSemua
    ? semuaSiswa
    : semuaSiswa.filter(s => str_(s.ID_Guru) === idGuru);

  const peta = petaNis_(semuaSiswa);
  const per = {};
  db.rows('Setoran').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (per[k] = per[k] || []).push(r);
  });
  const perTahfidz = {};
  db.rows('SetoranTahfidz').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (perTahfidz[k] = perTahfidz[k] || []).push(r);
  });

  const daftar = siswa.map(s => {
    const d = ringkas_(s, urut_(per[str_(s.NIS)] || []));
    const rt = ringkasTahfidz_(s, urut_(perTahfidz[str_(s.NIS)] || []));
    d.tahfidz = rt;
    d.lulusTahsin = !!d.khatamIqro;
    d.lulusTahfidz = !!rt.lulusTahfidzMinBalad;
    d.memenuhiSyaratKelulusan = !!(d.lulusTahsin && d.lulusTahfidz);
    return d;
  });
  daftar.sort((a, b) => bandingKelas_(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

  const kelasList = [];
  daftar.forEach(d => { if (d.kelas && kelasList.indexOf(d.kelas) < 0) kelasList.push(d.kelas); });
  let totalPendingBinaan = 0;
  let totalPendingTahfidz = 0;
  daftar.forEach(d => {
    totalPendingBinaan += (d.jumlahPending || 0);
    totalPendingTahfidz += (d.tahfidz ? d.tahfidz.jumlahPending : 0);
  });

  return {
    hariIni: hariIni_(),
    waktuSync: waktu_(),
    daftar: daftar,
    kelasList: kelasList,
    totalBinaan: semuaSiswa.filter(s => str_(s.ID_Guru) === idGuru).length,
    totalPending: totalPendingBinaan,
    totalPendingTahfidz: totalPendingTahfidz,
    modeSemua: !!modeSemua,
    ref: refAlquran_(),
    refTahfidz: refTahfidz_()
  };
}

/** Paket dashboard Kepala Madrasah / Admin. */
export async function paketAdmin_(db) {
  await db.prefetch(['Guru', 'Siswa', 'Setoran', 'SetoranTahfidz']);
  const semuaSiswa = db.rows('Siswa');
  const semuaGuru = db.rows('Guru').filter(g => str_(g.Peran).toLowerCase() !== 'admin');
  const peta = petaNis_(semuaSiswa);
  const per = {};
  db.rows('Setoran').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (per[k] = per[k] || []).push(r);
  });
  const perTahfidz = {};
  db.rows('SetoranTahfidz').forEach(r => {
    const k = kunciNis_(r.NIS, peta);
    (perTahfidz[k] = perTahfidz[k] || []).push(r);
  });

  const ringkasanSiswa = semuaSiswa.map(s => {
    const d = ringkas_(s, urut_(per[str_(s.NIS)] || []));
    const rt = ringkasTahfidz_(s, urut_(perTahfidz[str_(s.NIS)] || []));
    d.tahfidz = rt;
    d.lulusTahsin = !!d.khatamIqro;
    d.lulusTahfidz = !!rt.lulusTahfidzMinBalad;
    d.memenuhiSyaratKelulusan = !!(d.lulusTahsin && d.lulusTahfidz);
    return d;
  });
  ringkasanSiswa.sort((a, b) => bandingKelas_(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

  const rekapGuru = semuaGuru.map(g => {
    const binaan = ringkasanSiswa.filter(s => s.idGuru === str_(g.ID_Guru));
    const rutin = binaan.filter(s => s.status === 'aktif').length;
    const khatamIqro = binaan.filter(s => s.khatamIqro).length;
    const khatamQuran = binaan.filter(s => s.khatamQuran).length;
    const lulusTahfidz = binaan.filter(s => s.lulusTahfidz).length;
    const memenuhiSyarat = binaan.filter(s => s.memenuhiSyaratKelulusan).length;
    const pendingBinaan = binaan.reduce((acc, s) => acc + (s.jumlahPending || 0), 0);
    const pendingTahfidzBinaan = binaan.reduce((acc, s) => acc + (s.tahfidz ? s.tahfidz.jumlahPending : 0), 0);
    return {
      idGuru: str_(g.ID_Guru),
      nip: str_(g.NIP),
      nama: str_(g.Nama),
      kontak: str_(g.Kontak),
      aktif: str_(g.Aktif),
      jumlahSiswa: binaan.length,
      jumlahRutin: rutin,
      khatamIqro: khatamIqro,
      khatamQuran: khatamQuran,
      lulusTahfidz: lulusTahfidz,
      memenuhiSyaratKelulusan: memenuhiSyarat,
      jumlahPending: pendingBinaan,
      jumlahPendingTahfidz: pendingTahfidzBinaan,
      siswa: binaan.map(b => ({
        nis: b.nis, nama: b.nama, kelas: b.kelas, status: b.status,
        level: b.level.label, khatamIqro: b.khatamIqro, khatamQuran: b.khatamQuran,
        lulusTahfidz: b.lulusTahfidz, memenuhiSyaratKelulusan: b.memenuhiSyaratKelulusan,
        tahfidzWajib: b.tahfidz ? b.tahfidz.lulusWajib : 0,
        jumlahPending: b.jumlahPending || 0,
        jumlahPendingTahfidz: b.tahfidz ? b.tahfidz.jumlahPending : 0
      }))
    };
  });

  // Pantauan pending > 3 hari
  const hariIniAdm = hariIni_();
  const pendingLama = [];
  db.rows('Setoran').forEach(r => {
    const st = str_(r.Status_Verifikasi).toLowerCase();
    if (st !== 'pending' && st !== 'menunggu') return;
    if (str_(r.Sumber) !== 'Rumah') return;
    const tgl = tgl_(r.Tanggal);
    const jarak = selisihHari_(tgl, hariIniAdm);
    if (jarak < 3) return;
    const sInfo = ringkasanSiswa.filter(x => samaAngka_(x.nis, r.NIS))[0];
    pendingLama.push({
      waktu: str_(r.Waktu), tanggal: tgl, jarakHari: jarak,
      nis: str_(r.NIS), nama: sInfo ? sInfo.nama : str_(r.Nama), kelas: sInfo ? sInfo.kelas : str_(r.Kelas),
      idGuru: sInfo ? sInfo.idGuru : str_(r.ID_Guru), namaGuru: sInfo ? sInfo.namaGuru : '',
      jenis: str_(r.Jenis), jilid: str_(r.Jilid), halaman: str_(r.Halaman), surah: str_(r.Surah), ayat: str_(r.Ayat)
    });
  });
  rekapGuru.forEach(g => {
    g.pendingLama3Hari = pendingLama.filter(p => p.idGuru === g.idGuru).length;
  });

  return {
    hariIni: hariIniAdm,
    waktuSync: waktu_(),
    siswa: ringkasanSiswa,
    guru: rekapGuru,
    semuaGuruRaw: db.rows('Guru'),
    pendingLama: pendingLama,
    totalPendingLama: pendingLama.length,
    ref: refAlquran_(),
    refTahfidz: refTahfidz_()
  };
}
