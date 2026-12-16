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

gas/Bridge.gs      -> tempel ke Apps Script (jembatan sementara)

wrangler.jsonc     -> konfigurasi Worker + static assets
```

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
| Login siswa/guru, paket data, setoran, laporan | **lewat jembatan GAS** |
| Port penuh ke Supabase langsung | belum |

## Catatan keamanan

- `SUPABASE_KEY` adalah kunci setara password database. Hanya boleh ada di
  environment variable Cloudflare dan `.dev.vars` lokal.
- Jangan pernah menaruhnya di `public/`, README, atau commit history.
- Jembatan GAS hanya menerima fungsi berawalan `api` (lihat `gas/Bridge.gs`).
