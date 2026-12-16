# Tahsin & Tahfidz MTsN 7 Gunungkidul — Cloudflare Worker

Frontend statis + API dalam satu Cloudflare Worker.
Database tetap di Supabase (PostgreSQL).

## Struktur

```
public/            -> dikirim ke browser (statis)
  index.html
  logo.png
  _headers

src/index.js       -> Worker: melayani statis + POST /api
src/lib/           -> modul API: db, auth, paket, ringkas, util, ref

gas/Bridge.gs      -> tempel ke Apps Script (jembatan sementara)

wrangler.jsonc     -> konfigurasi Worker + static assets
```

## Modul `src/lib/`

| File | Isi |
|---|---|
| `db.js` | Klien Supabase REST (paginasi, prefetch, insert/patch/delete) |
| `meta.js` | Peta kolom aplikasi <-> kolom Supabase |
| `auth.js` | Login santri & pendidik (salinan `auth*_` di Code.gs) |
| `paket.js` | `paketSiswa_`, `paketGuru_`, `paketAdmin_`, statistik login |
| `setoran.js` | Setoran Tahsin: validasi, simpan, hapus pending, verifikasi |
| `tahfidz.js` | Setoran Tahfidz Juz 30/1, verifikasi, multi surah, reset mundur |
| `laporan.js` | Laporan Tahsin & Tahfidz: harian, bulanan, tahunan, statistik, kelulusan |
| `admin.js` | CRUD guru/siswa, plotting bimbingan, backup & restore |
| `ringkas.js` | Ringkasan Tahsin & Tahfidz, evaluasi kelulusan |
| `ref.js` | Posisi Iqro'/Al-Qur'an, referensi surah & juz |
| `quran.js` | Data 114 surah + jumlah ayat + awal juz (disalin dari Code.gs) |
| `util.js` | Tanggal (Asia/Jakarta), teks, pengurutan kelas |

Menambah fungsi baru: tulis handler di `src/lib/api.js`, lalu masukkan namanya
ke objek `PORTED`. Fungsi yang tidak ada di `PORTED` tetap diteruskan ke GAS.

## Pengaman saat transisi

Kalau `SUPABASE_KEY` belum diisi, fungsi yang sudah dipindah **otomatis
kembali lewat GAS** (selama `GAS_URL` ada). Artinya login tidak akan mati
hanya karena kunci database belum dipasang.

## Environment variables

Isi di Cloudflare: **Worker -> Settings -> Variables and Secrets**
(Production *dan* Preview).

| Nama | Isi | Wajib |
|---|---|---|
| `SUPABASE_URL` | `https://xxxx.supabase.co` | ya |
| `SUPABASE_KEY` | secret / `service_role` key | ya |
| `GAS_URL` | URL Web App Apps Script (`.../exec`) | sementara |

`GAS_URL` hanya dipakai selama backend belum selesai dipindahkan.
Kalau diisi, semua fungsi yang belum ada di Worker akan diteruskan ke GAS.
Kalau dikosongkan, Worker hanya melayani fungsi yang sudah dipindahkan.

## Alur deploy

1. `git push` ke branch `main`.
2. Cloudflare membangun dan men-deploy otomatis.
3. Cek: `GET /api` harus membalas `{"ok":true,...}`.

## Jembatan GAS (sementara)

1. Buka project Apps Script lama.
2. Tambah file Script bernama `Bridge`, tempel isi `gas/Bridge.gs`.
3. Deploy -> Manage deployments -> Edit -> New version -> Deploy.
4. Akses Web App: **Anyone**.
5. Salin URL `/exec` ke `GAS_URL` di Cloudflare.

## Status porting

| Modul | Status |
|---|---|
| Router `/api` + health check | selesai |
| `run()` frontend (fetch, tanpa `google.script.run`) | selesai |
| Logo dipisah dari HTML (base64 -> `logo.png`) | selesai |
| `apiStatistikLogin` | **Worker -> Supabase** |
| `apiLoginSiswa`, `apiLoginPendidik` | **Worker -> Supabase** |
| `apiPaketGuru`, `apiPaketAdmin` | **Worker -> Supabase** |
| `apiSimpanSetoran`, `apiHapusSetoranPending` | **Worker -> Supabase** |
| `apiSetoranMadrasah`, `apiBatchSetoranMadrasah` | **Worker -> Supabase** |
| `apiAntreanVerifikasi`, `apiVerifikasiSetoran` | **Worker -> Supabase** |
| `apiDetailSiswa`, `apiTambahCatatan` | **Worker -> Supabase** |
| `apiSimpanSetoranTahfidz`, `apiHapusSetoranTahfidzPending` | **Worker -> Supabase** |
| `apiSetoranTahfidzMadrasah`, `apiBatchSetoranTahfidzMadrasah` | **Worker -> Supabase** |
| `apiAntreanVerifikasiTahfidz`, `apiVerifikasiSetoranTahfidz` | **Worker -> Supabase** |
| `apiSimpanMultiSurahTahfidz`, `apiHapusSetoranTahfidzPendidik`, `apiResetMundurTahfidz` | **Worker -> Supabase** |
| Laporan Tahsin (harian, bulanan, tahunan, statistik) | **Worker -> Supabase** |
| Laporan Tahfidz (bulanan, tahunan, statistik) & Kelulusan | **Worker -> Supabase** |
| `apiSimpanGuru`, `apiSimpanSiswa`, `apiPlottingBimbingan` | **Worker -> Supabase** |
| `apiBackupData`, `apiRestoreData` | **Worker -> Supabase** |

## Catatan keamanan

- `SUPABASE_KEY` adalah kunci setara password database. Hanya boleh ada di
  environment variable Cloudflare dan `.dev.vars` lokal.
- Jangan pernah menaruhnya di `public/`, README, atau commit history.
- Jembatan GAS hanya menerima fungsi berawalan `api` (lihat `gas/Bridge.gs`).
