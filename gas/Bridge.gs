/**
 * ============================================================
 *  JEMBATAN JSON UNTUK CLOUDFLARE WORKER
 * ============================================================
 *
 *  File ini TIDAK dijalankan di Cloudflare. File ini ditempel ke
 *  project Google Apps Script yang lama, supaya Cloudflare bisa
 *  memanggil semua fungsi `api*` lewat POST JSON.
 *
 *  CARA PASANG (sekali saja):
 *   1. Buka project Apps Script (yang berisi Code.gs).
 *   2. Klik +  ->  Script, beri nama "Bridge".
 *   3. Tempel seluruh isi file ini.
 *   4. Deploy  ->  Manage deployments  ->  ikon pensil (Edit)
 *      ->  Version: New version  ->  Deploy.
 *   5. Pastikan "Who has access" = Anyone.
 *   6. Salin URL /exec, isi sebagai GAS_URL di Cloudflare.
 *
 *  Kalau nanti semua fungsi sudah dipindah ke Worker, file ini
 *  dan Web App GAS boleh dihapus.
 */

function doPost(e) {
  var hasil;
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('Body kosong');
    }

    var req = JSON.parse(e.postData.contents);
    var fn = String(req.fn || '');
    var args = req.args || [];

    // Pengaman: hanya fungsi berawalan "api" yang boleh dipanggil dari luar.
    // Fungsi seperti simpanKonfigurasiSupabase() tetap tidak bisa diakses.
    if (fn.indexOf('api') !== 0) {
      throw new Error('Fungsi tidak diizinkan: ' + fn);
    }

    var F = globalThis[fn] || this[fn];
    if (typeof F !== 'function') {
      throw new Error('Fungsi tidak ditemukan: ' + fn);
    }

    hasil = { ok: true, data: F.apply(null, args) };
  } catch (err) {
    hasil = { ok: false, error: (err && err.message) ? err.message : String(err) };
  }

  return ContentService
    .createTextOutput(JSON.stringify(hasil))
    .setMimeType(ContentService.MimeType.JSON);
}
