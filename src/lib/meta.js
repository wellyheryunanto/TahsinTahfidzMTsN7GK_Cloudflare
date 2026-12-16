/**
 * Peta kolom: nama gaya Spreadsheet (dipakai frontend) <-> kolom Supabase.
 * Disalin 1:1 dari Code.gs (SB_META_).
 */
export const SB_META = {
  Guru: {
    table: 'guru',
    pk: 'id_guru',
    order: 'id_guru.asc',
    cols: [
      ['ID_Guru', 'id_guru', 'str'],
      ['NIP', 'nip', 'str'],
      ['Nama', 'nama', 'str'],
      ['Kontak', 'kontak', 'str'],
      ['Sandi', 'sandi', 'str'],
      ['Peran', 'peran', 'str'],
      ['Aktif', 'aktif', 'str']
    ]
  },
  Siswa: {
    table: 'siswa',
    pk: 'nis',
    order: 'kelas.asc,nama.asc',
    cols: [
      ['NIS', 'nis', 'str'],
      ['Nama', 'nama', 'str'],
      ['Kelas', 'kelas', 'str'],
      ['Nama Wali', 'nama_wali', 'str'],
      ['No_Wali', 'no_wali', 'str'],
      ['PIN', 'pin', 'str'],
      ['Level Awal', 'level_awal', 'str'],
      ['Aktif', 'aktif', 'str'],
      ['ID_Guru', 'id_guru', 'str'],
      ['Nama_Guru', 'nama_guru', 'str']
    ]
  },
  Setoran: {
    table: 'setoran',
    pk: 'id',
    order: 'id.asc',
    cols: [
      ['Waktu', 'waktu', 'str'],
      ['Tanggal', 'tanggal', 'str'],
      ['NIS', 'nis', 'str'],
      ['Nama', 'nama', 'str'],
      ['Kelas', 'kelas', 'str'],
      ['Sumber', 'sumber', 'str'],
      ['Jenis', 'jenis', 'str'],
      ['Jilid', 'jilid', 'int'],
      ['Halaman', 'halaman', 'int'],
      ['Surah', 'surah', 'str'],
      ['Ayat', 'ayat', 'int'],
      ['Kelancaran', 'kelancaran', 'str'],
      ['Pendamping', 'pendamping', 'str'],
      ['Catatan', 'catatan', 'str'],
      ['Juz', 'juz', 'int'],
      ['ID_Guru', 'id_guru', 'str'],
      ['Status_Verifikasi', 'status_verifikasi', 'str'],
      ['Catatan_Guru', 'catatan_guru', 'str'],
      ['Tgl_Verifikasi', 'tgl_verifikasi', 'str'],
      ['Guru_Verifikator', 'guru_verifikator', 'str']
    ]
  },
  CatatanGuru: {
    table: 'catatan_guru',
    pk: 'id',
    order: 'id.asc',
    cols: [
      ['Waktu', 'waktu', 'str'],
      ['NIS', 'nis', 'str'],
      ['Nama', 'nama', 'str'],
      ['Guru', 'guru', 'str'],
      ['Catatan', 'catatan', 'str'],
      ['ID_Guru', 'id_guru', 'str']
    ]
  },
  SetoranTahfidz: {
    table: 'setoran_tahfidz',
    pk: 'id',
    order: 'id.asc',
    cols: [
      ['Waktu', 'waktu', 'str'],
      ['Tanggal', 'tanggal', 'str'],
      ['NIS', 'nis', 'str'],
      ['Nama', 'nama', 'str'],
      ['Kelas', 'kelas', 'str'],
      ['Sumber', 'sumber', 'str'],
      ['Tipe', 'tipe', 'str'],
      ['Juz', 'juz', 'int'],
      ['Nomor_Surah', 'nomor_surah', 'int'],
      ['Nama_Surah', 'nama_surah', 'str'],
      ['Ayat_Awal', 'ayat_awal', 'int'],
      ['Ayat_Akhir', 'ayat_akhir', 'int'],
      ['Tuntas_Surah', 'tuntas_surah', 'bool'],
      ['Kelancaran', 'kelancaran', 'str'],
      ['Pendamping', 'pendamping', 'str'],
      ['Catatan', 'catatan', 'str'],
      ['ID_Guru', 'id_guru', 'str'],
      ['Status_Verifikasi', 'status_verifikasi', 'str'],
      ['Catatan_Guru', 'catatan_guru', 'str'],
      ['Tgl_Verifikasi', 'tgl_verifikasi', 'str'],
      ['Guru_Verifikator', 'guru_verifikator', 'str']
    ]
  }
};
