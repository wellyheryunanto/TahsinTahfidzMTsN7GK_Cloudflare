/**
 * Helper umum — salinan 1:1 dari Code.gs supaya perilaku identik.
 * Semua fungsi di sini sinkron dan tidak menyentuh jaringan.
 */

export const TZ = 'Asia/Jakarta';

export const NAMA_BULAN_ = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export function str_(v) {
  return String(v === null || v === undefined ? '' : v).trim();
}

export function hapusNol_(t) {
  return String(t).replace(/^0+(?=\d)/, '');
}

export function samaAngka_(sel, teks) {
  const a = str_(sel), b = str_(teks);
  if (a === '' || b === '') return false;
  if (a === b) return true;
  return typeof sel === 'number' && a === hapusNol_(b);
}

const fmtParts = (fmt, d) => {
  const out = {};
  fmt.formatToParts(d).forEach(p => { if (p.type !== 'literal') out[p.type] = p.value; });
  return out;
};

const HARI = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit'
});

const WAKTU = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});

/** yyyy-MM-dd menurut zona waktu Asia/Jakarta (setara Utilities.formatDate). */
export function hariIni_() {
  const p = fmtParts(HARI, new Date());
  return p.year + '-' + p.month + '-' + p.day;
}

/** yyyy-MM-dd HH:mm:ss menurut zona waktu Asia/Jakarta. */
export function formatWaktu_(d) {
  const p = fmtParts(WAKTU, d);
  return p.year + '-' + p.month + '-' + p.day + ' ' + p.hour + ':' + p.minute + ':' + p.second;
}

export function waktu_() {
  return formatWaktu_(new Date());
}

export function tgl_(v) {
  if (v instanceof Date) {
    const p = fmtParts(HARI, v);
    return p.year + '-' + p.month + '-' + p.day;
  }
  return str_(v).slice(0, 10);
}

export function tambahHari_(ymd, n) {
  const p = String(ymd).split('-').map(Number);
  return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10);
}

export function selisihHari_(a, b) {
  const pa = String(a).split('-').map(Number);
  const pb = String(b).split('-').map(Number);
  return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
}

/** Urutkan setoran menurut Tanggal + Waktu. */
export function urut_(rows) {
  return rows.slice().sort((a, b) =>
    (tgl_(a.Tanggal) + ' ' + str_(a.Waktu)).localeCompare(tgl_(b.Tanggal) + ' ' + str_(b.Waktu))
  );
}

/** Bersihkan teks bebas sebelum disimpan (anti formula injection). */
export function bersih_(v, maks) {
  let t = str_(v).replace(/[\u0000-\u001f]/g, ' ').slice(0, maks);
  if (/^[=+\-@]/.test(t)) t = ' ' + t;
  return t;
}

/** Peta NIS (tanpa nol depan) -> NIS asli, untuk mengelompokkan setoran. */
export function petaNis_(siswa) {
  const peta = Object.create(null);
  siswa.forEach(s => {
    const nis = str_(s.NIS);
    if (!nis) return;
    const k = hapusNol_(nis);
    peta[k] = (k in peta && peta[k] !== nis) ? '' : nis;
  });
  return peta;
}

export function kunciNis_(sel, peta) {
  return typeof sel === 'number' ? (peta[String(sel)] || String(sel)) : str_(sel);
}

export function tingkatKelas_(kls) {
  const k = str_(kls).toUpperCase().trim();
  if (/\bIX\b/.test(k) || /(^|\D)9(\D|$)/.test(k)) return 9;
  if (/\bVIII\b/.test(k) || /(^|\D)8(\D|$)/.test(k)) return 8;
  if (/\bVII\b/.test(k) || /(^|\D)7(\D|$)/.test(k)) return 7;
  const num = parseInt(k.replace(/\D/g, ''), 10);
  return isNaN(num) ? 0 : num;
}

export function cocokKelasFilter_(kelasSiswa, filterKelas) {
  filterKelas = str_(filterKelas);
  if (!filterKelas) return true;
  if (filterKelas.indexOf('tingkat:') === 0) {
    return tingkatKelas_(kelasSiswa) === Number(filterKelas.replace('tingkat:', ''));
  }
  return str_(kelasSiswa) === filterKelas;
}

export function normalisasiKelas_(kls) {
  const raw = str_(kls).trim();
  const up = raw.toUpperCase();
  const tingkat = tingkatKelas_(up);
  const sisa = up
    .replace(/^KELAS\s*/i, '')
    .replace(/^(VII|VIII|IX|[789])[\s\-_]*/i, '')
    .trim();
  return { tingkat: tingkat, sisa: sisa, raw: raw };
}

export function bandingKelas_(a, b) {
  const na = normalisasiKelas_(a);
  const nb = normalisasiKelas_(b);
  if (na.tingkat && nb.tingkat && na.tingkat !== nb.tingkat) {
    return na.tingkat - nb.tingkat;
  }
  if (na.tingkat && !nb.tingkat) return -1;
  if (!na.tingkat && nb.tingkat) return 1;
  if (na.sisa !== nb.sisa) {
    return na.sisa.localeCompare(nb.sisa, 'id', { numeric: true });
  }
  return na.raw.localeCompare(nb.raw, 'id', { numeric: true });
}

/** Penanda setoran sah/disetujui (data lama tanpa status dianggap sah). */
export function statusDisahkan_(r) {
  if (!r) return false;
  const st = str_(r.Status_Verifikasi || r.statusVerifikasi).toLowerCase();
  if (!st || st === 'disetujui' || st === 'sah' || st === 'selesai' || st === 'ok') return true;
  return false;
}
