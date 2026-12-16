const LOGO_KEMENAG = 'logo.png';

const HARI = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const HARI_PENUH = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const BULAN_LENGKAP = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const LANGKAH = ["Iqro' 1","Iqro' 2","Iqro' 3","Iqro' 4","Iqro' 5","Iqro' 6","Al-Qur'an"];
const STATUS_LABEL = {aktif:'Rutin', kurang:'Kurang rutin', pasif:'Jarang', belum:'Belum mulai'};

const state = {
  modeApp: (function(){ try { return localStorage.getItem('tahsin_mode_app') || 'tahsin'; } catch(e) { return 'tahsin'; } })(),
  peran: '',
  identitas: null,
  sandi: '',
  hariIni: '',
  waktuSync: '',
  ref: null,
  uid: 0,
  tabAdmin: 'monitoring',
  guruModeCepat: false,
  guruTabAktif: 'dashboard',
  filterGuru: '',
  siswaTabAktif: 'progres',
  filterRiwayatSiswa: '',
  cariGuruAdmin: '',
  halGuruAdmin: 1,
  perHalGuru: 10,
  cariSiswaAdmin: '',
  filterKelasAdmin: '',
  filterStatusPembimbing: '',
  halSiswaAdmin: 1,
  perHalSiswa: 10,
  halPerhatianAdmin: 1,
  perHalPerhatian: 5,
  filterAlasanPerhatian: '',
  cariPerhatianAdmin: '',
  subTabMonitoring: null,
  filterKelasGrafik: '',
  batangGrafikTerpilih: null,
  kartuDashboardAktif: null,
  terpilihPerhatianSet: new Set(),
  jenisLaporanAdmin: 'sekarang',
  bulanLaporanAdmin: null,
  tahunLaporanAdmin: null,
  tahunAjaranLaporanAdmin: null,
  semesterLaporanAdmin: null,
  dirty: false
};

const $ = id => document.getElementById(id);

function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.slice(0,2) === 'on') e.addEventListener(k.slice(2), v);
    else if (v !== false && v !== null && v !== undefined) e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(Infinity).forEach(c => {
    if (c === null || c === undefined || c === false) return;
    e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  });
  return e;
}

function tingkatKelas(kls) {
  const k = String(kls || '').toUpperCase().trim();
  if (/\bIX\b/.test(k) || /(^|\D)9(\D|$)/.test(k)) return 9;
  if (/\bVIII\b/.test(k) || /(^|\D)8(\D|$)/.test(k)) return 8;
  if (/\bVII\b/.test(k) || /(^|\D)7(\D|$)/.test(k)) return 7;
  const num = parseInt(k.replace(/\D/g, ''), 10);
  return isNaN(num) ? 0 : num;
}

function normalisasiKelas(kls) {
  const raw = String(kls || '').trim();
  const up = raw.toUpperCase();
  const tingkat = tingkatKelas(up);
  const sisa = up
    .replace(/^KELAS\s*/i, '')
    .replace(/^(VII|VIII|IX|[789])[\s\-_]*/i, '')
    .trim();
  return { tingkat: tingkat, sisa: sisa, raw: raw };
}

function bandingKelas(a, b) {
  const na = normalisasiKelas(a);
  const nb = normalisasiKelas(b);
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

/** Cocokkan filter kelas: exact, atau tingkat:7/8/9 (semua rombel jenjang) */
function cocokKelasFilter(kelasSiswa, filterKelas) {
  filterKelas = String(filterKelas || '').trim();
  if (!filterKelas) return true;
  if (filterKelas.indexOf('tingkat:') === 0) {
    const t = Number(filterKelas.slice(8));
    return tingkatKelas(kelasSiswa) === t;
  }
  return String(kelasSiswa || '').trim() === filterKelas;
}

/** Label filter kelas untuk UI / cetak */
function labelFilterKelas(filterKelas) {
  filterKelas = String(filterKelas || '').trim();
  if (!filterKelas) return 'Semua Kelas';
  if (filterKelas === 'tingkat:7') return 'Semua Kelas VII';
  if (filterKelas === 'tingkat:8') return 'Semua Kelas VIII';
  if (filterKelas === 'tingkat:9') return 'Semua Kelas IX';
  return filterKelas.toLowerCase().startsWith('kelas') ? filterKelas : ('Kelas ' + filterKelas);
}

/**
 * Opsi dropdown kelas hierarkis (optgroup):
 * - Semua Kelas
 * - Per Jenjang: Semua VII / VIII / IX
 * - Per Rombel: kelas konkret
 */
function opsiDropdownKelas(daftarKelas, selectedVal) {
  selectedVal = selectedVal == null ? '' : String(selectedVal);
  const opts = [h('option', {value:'', text:'-- Semua Kelas --', selected: selectedVal === ''})];
  const list = (daftarKelas || []).filter(Boolean).slice().sort(bandingKelas);
  const adaTingkat = {7: false, 8: false, 9: false};
  list.forEach(k => {
    const t = tingkatKelas(k);
    if (t === 7 || t === 8 || t === 9) adaTingkat[t] = true;
  });
  const jenjangOpts = [];
  if (adaTingkat[7]) jenjangOpts.push(h('option', {value:'tingkat:7', text:'Semua Kelas VII', selected: selectedVal === 'tingkat:7'}));
  if (adaTingkat[8]) jenjangOpts.push(h('option', {value:'tingkat:8', text:'Semua Kelas VIII', selected: selectedVal === 'tingkat:8'}));
  if (adaTingkat[9]) jenjangOpts.push(h('option', {value:'tingkat:9', text:'Semua Kelas IX', selected: selectedVal === 'tingkat:9'}));
  if (jenjangOpts.length) {
    const og = document.createElement('optgroup');
    og.label = '—— Per Jenjang ——';
    jenjangOpts.forEach(o => og.appendChild(o));
    opts.push(og);
  }
  if (list.length) {
    const ogR = document.createElement('optgroup');
    ogR.label = '—— Per Rombel ——';
    list.forEach(k => {
      const label = k.toLowerCase().startsWith('kelas') ? k : ('Kelas ' + k);
      ogR.appendChild(h('option', {value:k, text:label, selected: selectedVal === k}));
    });
    opts.push(ogR);
  }
  return opts;
}



function debounce(fn, ms) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

async function run(fn, ...args) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers.Authorization = 'Bearer ' + state.token;
  const res = await fetch('/api', {
    method: 'POST',
    headers,
    body: JSON.stringify({ fn, args })
  });

  let j;
  try {
    j = await res.json();
  } catch {
    throw new Error('Respons server tidak valid (HTTP ' + res.status + ')');
  }

  if (!j.ok) throw new Error(String(j.error || 'Gagal memanggil ' + fn).replace(/^Error:\s*/, ''));
  return j.data;
}

let sibuk = 0;
function busy(on) {
  sibuk = Math.max(0, sibuk + (on ? 1 : -1));
  $('loading').hidden = sibuk === 0;
}
let toastTimer = null;
let toastHideTimer = null;
function toast(t) {
  const el = $('toast');
  if (!el) return;
  el.textContent = t;
  el.hidden = false;
  clearTimeout(toastHideTimer);
  requestAnimationFrame(() => {
    el.classList.add('tampil');
  });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('tampil');
    toastHideTimer = setTimeout(() => {
      if (!el.classList.contains('tampil')) el.hidden = true;
    }, 240);
  }, 2800);
}

function show(id) {
  ['v-login','v-siswa','v-guru','v-admin'].forEach(x => {
    $(x).hidden = x !== id;
    if (x === id && x !== 'v-login') {
      $(x).classList.remove('fade-in-main');
      requestAnimationFrame(() => $(x).classList.add('fade-in-main'));
    }
  });
  $('btn-keluar').hidden = id === 'v-login';
  $('badge-pengguna').hidden = id === 'v-login';
  // Tampilkan/sembunyikan sidebar & topbar sesuai kondisi login
  if (id === 'v-login') {
    document.body.classList.remove('app-aktif');
    const sb = document.getElementById('sidebar');
    if (sb) sb.hidden = true;
  } else {
    document.body.classList.add('app-aktif');
    const sb = document.getElementById('sidebar');
    if (sb) sb.hidden = false;
  }
}

function keluar() {
  localStorage.removeItem('tahsin_session');
  document.body.classList.remove('app-aktif');
  tutupSidebarMobile();
  state.peran = ''; state.identitas = null; state.sandi = ''; state.token = '';
  state.siswaTabAktif = 'progres'; state.guruTabAktif = 'dashboard';
  $('pin').value = ''; $('sandi-pendidik').value = '';
  tutupModal();
  setTopbarJudul('Pemantauan Tahsin');
  setSidebarUser('', '');
  const bn = document.getElementById('bottom-nav');
  if (bn) bn.innerHTML = '';
  const bg = $('badge-pengguna');
  if (bg) { bg.textContent = ''; bg.hidden = true; }
  /* muatStatistikLogin(); statistik dihapus dari UI login */
  show('v-login'); window.scrollTo(0,0);
}
$('btn-keluar').onclick = keluar;

function pilihTabLogin(tab) {
  $('tab-btn-siswa').className = tab === 'siswa' ? 'aktif' : '';
  $('tab-btn-pendidik').className = tab === 'pendidik' ? 'aktif' : '';
  const seg = document.getElementById('seg-ctrl-login');
  if (seg) seg.dataset.idx = tab === 'pendidik' ? '1' : '0';
  const fSiswa = $('f-siswa');
  const fPendidik = $('f-pendidik');
  fSiswa.hidden = tab !== 'siswa';
  fPendidik.hidden = tab !== 'pendidik';
  const aktifForm = tab === 'pendidik' ? fPendidik : fSiswa;
  aktifForm.classList.remove('login-panel-swap');
  void aktifForm.offsetWidth;
  aktifForm.classList.add('login-panel-swap');
  tampilLoginErr('');
}

// Helper: tampil error card login
function tampilLoginErr(msg) {
  var card = document.getElementById('login-err');
  var teks = document.getElementById('login-err-teks');
  if (!card) return;
  if (msg) {
    if (teks) teks.textContent = msg;
    card.removeAttribute('hidden');
    card.style.animation = 'none';
    void card.offsetHeight;
    card.style.animation = '';
  } else {
    card.setAttribute('hidden', '');
    if (teks) teks.textContent = '';
  }
}
const ICON_MATA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
const ICON_MATA_TUTUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';
function toggleSandibtn(btn, inputEl, labelTampil, labelTutup) {
  const terbuka = inputEl.type === 'text';
  inputEl.type = terbuka ? 'password' : 'text';
  btn.innerHTML = terbuka ? ICON_MATA : ICON_MATA_TUTUP;
  const lbl = terbuka ? labelTampil : labelTutup;
  btn.title = lbl;
  btn.setAttribute('aria-label', lbl);
}
$('lihat-pin').onclick = () => toggleSandibtn($('lihat-pin'), $('pin'), 'Tampilkan PIN', 'Sembunyikan PIN');
const elLihatSandi = document.getElementById('lihat-sandi-pendidik');
if (elLihatSandi) {
  elLihatSandi.onclick = () => toggleSandibtn(elLihatSandi, $('sandi-pendidik'), 'Tampilkan sandi', 'Sembunyikan sandi');
}

// Sesi Auto-Login
// Muat statistik panel kiri login (dipanggil sebelum login)
async function muatStatistikLogin() {
  var elS = document.getElementById('stat-santri-aktif');
  var elG = document.getElementById('stat-guru');
  try {
    const data = await run('apiStatistikLogin');
    if (elS) elS.textContent = (data && data.santriAktif !== undefined) ? data.santriAktif + ' Santri' : '-';
    if (elG) elG.textContent = (data && data.jumlahGuru !== undefined) ? data.jumlahGuru + ' Guru' : '-';
  } catch (e) {
    if (elS) elS.textContent = '-';
    if (elG) elG.textContent = '-';
  }
}
window.addEventListener('DOMContentLoaded', async () => {
  document.querySelectorAll('.kemenag-logo-img').forEach(function(img){img.src=LOGO_KEMENAG;});
  const sesiJson = localStorage.getItem('tahsin_session');
  if (sesiJson) {
    try {
      const sesi = JSON.parse(sesiJson);
      busy(true);
      if (sesi.peran === 'siswa') {
        const p = await run('apiLoginSiswa', sesi.identitas.nis, sesi.identitas.pin);
        state.peran = 'siswa'; state.identitas = sesi.identitas; state.token = p.sessionToken || sesi.token || '';
        tampilBadge('Siswa: ' + p.siswa.nama);
        tampilSiswa(p);
      } else {
        const res = await run('apiLoginPendidik', sesi.identitas.NIP || sesi.identitas.ID_Guru, sesi.sandi);
        state.peran = res.peran; state.identitas = res.guru; state.sandi = sesi.sandi; state.token = res.sessionToken || sesi.token || '';
        if (res.peran === 'admin') {
          tampilBadge('Kepala Madrasah / Admin');
          tampilAdmin(res.paket);
        } else {
          tampilBadge('Guru: ' + res.guru.Nama);
          tampilGuru(res.paket);
        }
      }
    } catch (e) {
      localStorage.removeItem('tahsin_session');
      muatStatistikLogin();
    } finally { busy(false); }
  } else {
    muatStatistikLogin();
  }
});

// Auto-Refresh dengan Throttle, Debounce & Concurrency Guard
let sedangRefresh = false;
let waktuTerakhirRefresh = Date.now();
let timerDebounceRefresh = null;

async function autoRefresh(paksa = false) {
  if (sedangRefresh) return;
  const sekarang = Date.now();
  if (!paksa) {
    if (sekarang - waktuTerakhirRefresh < 90000) return;
    const modalEl = $('modal');
    if (modalEl && !modalEl.hidden) return;
    // Jangan pernah me-refresh otomatis saat pengguna sedang berada di tab input / form / mengetik
    const tagAktif = document.activeElement ? document.activeElement.tagName : '';
    if (tagAktif === 'INPUT' || tagAktif === 'SELECT' || tagAktif === 'TEXTAREA') return;
    if (state.peran === 'admin' && state.tabAdmin && state.tabAdmin !== 'monitoring') return;
    if (state.peran === 'guru' && state.guruTabAktif && state.guruTabAktif !== 'dashboard') return;
    if (state.peran === 'siswa' && state.siswaTabAktif === 'setor') return;
  }

  sedangRefresh = true;
  waktuTerakhirRefresh = Date.now();

  try {
    if (state.peran === 'siswa' && state.identitas) {
      const p = await run('apiLoginSiswa', state.identitas.nis, state.identitas.pin);
      state.waktuSync = new Date().toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' });
      tampilSiswa(p);
    } else if (state.peran === 'guru' && state.identitas) {
      const q = await run('apiPaketGuru', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, false);
      state.waktuSync = new Date().toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' });
      tampilGuru(q);
    } else if (state.peran === 'admin' && state.identitas) {
      const q = await run('apiPaketAdmin', state.identitas.NIP || state.identitas.ID_Guru, state.sandi);
      state.waktuSync = new Date().toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' });
      tampilAdmin(q);
    }
  } catch(e) {
    console.warn('Refresh data gagal:', e);
  } finally {
    waktuTerakhirRefresh = Date.now();
    sedangRefresh = false;
  }
}

async function segarkanManual() {
  if (sedangRefresh) return;
  try {
    busy(true);
    await autoRefresh(true);
    toast('Data berhasil diperbarui');
  } catch(e) {
    toast('Gagal memperbarui: ' + (e.message || e));
  } finally {
    busy(false);
  }
}

function pemicuAutoRefresh() {
  if (document.hidden) return;
  clearTimeout(timerDebounceRefresh);
  timerDebounceRefresh = setTimeout(() => {
    if (!document.hidden) autoRefresh(false);
  }, 1200);
}

window.addEventListener('focus', pemicuAutoRefresh);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pemicuAutoRefresh(); });

// Submit Login Siswa
$('f-siswa').onsubmit = async ev => {
  ev.preventDefault();
  tampilLoginErr('');
  const nis = $('nis').value.trim(), pin = $('pin').value.trim();
  try {
    busy(true);
    const p = await run('apiLoginSiswa', nis, pin);
    state.peran = 'siswa'; state.identitas = { nis: nis, pin: pin }; state.token = p.sessionToken || '';
    localStorage.setItem('tahsin_session', JSON.stringify({ peran:'siswa', identitas:{ nis:nis, pin:pin }, token: state.token }));
    tampilBadge('Siswa: ' + p.siswa.nama);
    tampilSiswa(p);
  } catch (e) { tampilLoginErr(e.message); }
  finally { busy(false); }
};

// Submit Login Pendidik
$('f-pendidik').onsubmit = async ev => {
  ev.preventDefault();
  tampilLoginErr('');
  const id = $('id-pendidik').value.trim(), sandi = $('sandi-pendidik').value;
  try {
    busy(true);
    const res = await run('apiLoginPendidik', id, sandi);
    state.peran = res.peran;
    state.identitas = res.guru;
    state.sandi = sandi;
    state.token = res.sessionToken || '';
    localStorage.setItem('tahsin_session', JSON.stringify({ peran:res.peran, identitas:res.guru, sandi:sandi, token: state.token }));
    if (res.peran === 'admin') {
      tampilBadge('Kepala Madrasah / Admin');
      tampilAdmin(res.paket);
    } else {
      tampilBadge('Guru: ' + res.guru.Nama);
      tampilGuru(res.paket);
    }
  } catch (e) { tampilLoginErr(e.message); }
  finally { busy(false); }
};

function tampilBadge(teks) {
  const b = $('badge-pengguna');
  b.textContent = teks;
  b.hidden = false;
}

// Utilitas Tanggal
function tambah(ymd, n) {
  const [y,m,d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m-1, d+n)).toISOString().slice(0,10);
}
function hariDari(ymd) { const [y,m,d] = ymd.split('-').map(Number); return HARI[new Date(Date.UTC(y,m-1,d)).getUTCDay()]; }
function hariPenuh(ymd) { const [y,m,d] = ymd.split('-').map(Number); return HARI_PENUH[new Date(Date.UTC(y,m-1,d)).getUTCDay()]; }
function fmtTgl(ymd) {
  if (!ymd) return '—';
  const [y,m,d] = ymd.split('-').map(Number);
  return hariPenuh(ymd) + ', ' + d + ' ' + BULAN[m-1];
}
function fmtTglResmi(ymd) {
  if (!ymd) return '—';
  const [y,m,d] = ymd.split('-').map(Number);
  return d + ' ' + BULAN_LENGKAP[m-1] + ' ' + y;
}
function tglPendek(ymd) { const [y,m,d] = ymd.split('-').map(Number); return d + ' ' + BULAN[m-1]; }
function jarakText(j) {
  if (j === null || j === undefined || j === '' || typeof j !== 'number' || isNaN(j) || j < 0) return 'Belum';
  if (j === 0) return 'Hari ini';
  if (j === 1) return 'Kemarin';
  return j + ' hari lalu';
}
function idxLangkah(lv) { return lv.tahap === 'iqro' ? Math.max(0, lv.jilid - 1) : 6; }

function juzDari(ref, no, ay) {
  for (let j = ref.juz.length - 1; j >= 0; j--) {
    const m = ref.juz[j];
    if (no > m[0] || (no === m[0] && ay >= m[1])) return j + 1;
  }
  return 1;
}

// Helper status verifikasi setoran (Backward-compatible)
function getStatusSetoran(x) {
  if (!x) return 'Disetujui';
  const s = String(x.statusVerifikasi || x.status_verifikasi || x.status || '').toLowerCase().trim();
  if (s === 'pending' || s === 'menunggu') return 'Pending';
  if (s === 'revisi' || s === 'ulang') return 'Revisi';
  if (s === 'disetujui' || s === 'sah' || s === 'selesai' || s === 'ok') return 'Disetujui';
  return 'Disetujui';
}

function ambilCatatanSantri(x) {
  if (!x) return '';
  return x.catatanSantri || x.catatan_santri || (x.sumber === 'Rumah' ? x.catatan : '') || '';
}

function ambilCatatanGuru(x) {
  if (!x) return '';
  return x.catatanGuru || x.catatan_guru || (x.sumber === 'Madrasah' ? x.catatan : '') || '';
}

// Konsolidasi daftar catatan guru dari sheet CatatanGuru lama & riwayat Setoran
function ambilDaftarCatatanGuru(p) {
  const hasil = [];
  if (!p) return hasil;

  // 1. Ambil dari p.catatan (sheet CatatanGuru lama)
  if (p.catatan && Array.isArray(p.catatan)) {
    p.catatan.forEach(c => {
      if (c && c.catatan) {
        hasil.push({
          tanggal: c.tanggal || '',
          guru: c.guru || (p.siswa ? p.siswa.namaGuru : '') || 'Guru Pembimbing',
          catatan: c.catatan,
          konteks: ''
        });
      }
    });
  }

  // 2. Ambil dari p.riwayat yang memiliki catatan evaluasi guru
  if (p.riwayat && Array.isArray(p.riwayat)) {
    p.riwayat.forEach(rw => {
      const cGuru = ambilCatatanGuru(rw);
      if (cGuru) {
        const sudahAda = hasil.some(h => h.catatan === cGuru && h.tanggal === rw.tanggal);
        if (!sudahAda) {
          const konteksPos = rw.jenis === "Iqro'"
            ? "Iqro' " + rw.jilid + ' hal. ' + rw.halaman
            : (rw.surah ? (rw.surah + ' ayat ' + rw.ayat) : '');
          hasil.push({
            tanggal: rw.tanggal || '',
            guru: rw.guruVerifikator || rw.guru_verifikator || rw.guru || (p.siswa ? p.siswa.namaGuru : '') || 'Guru Pembimbing',
            catatan: cGuru,
            konteks: konteksPos ? 'Terkait: ' + konteksPos : '',
            status: getStatusSetoran(rw)
          });
        }
      }
    });
  }

  hasil.sort((a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || '')));
  return hasil;
}

// WhatsApp Helper
function normWa(no) {
  let n = String(no || '').replace(/\D/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  else if (n.startsWith('8')) n = '62' + n;
  return n;
}

function kirimWA(noWali, namaSiswa, status, levelLabel) {
  const nomor = normWa(noWali);
  if (!nomor) {
    toast('Nomor WhatsApp wali (' + namaSiswa + ') belum terdaftar di data siswa.');
    return;
  }
  if (nomor.startsWith('0')) nomor = '62' + nomor.slice(1);
  else if (nomor.startsWith('8')) nomor = '62' + nomor;

  let pesan = '';
  if (status === 'pasif' || status === 'belum') {
    pesan = 'Assalamu\'alaikum Bpk/Ibu wali dari ananda *' + namaSiswa + '* di MTsN 7 Gunungkidul. Semoga keluarga selalu sehat. Kami mengingatkan agar ananda dapat disempatkan menyetor bacaan tahsin di rumah nggih. Posisi bacaan ananda saat ini: *' + levelLabel + '*. Terima kasih atas dukungannya.';
  } else {
    pesan = 'Assalamu\'alaikum Bpk/Ibu wali dari ananda *' + namaSiswa + '*. Alhamdulillah ananda aktif dan lancar membaca tahsin di MTsN 7 Gunungkidul. Capaian terakhir ananda saat ini: *' + levelLabel + '*. Mohon terus didampingi membaca di rumah nggih.';
  }

  window.open('https://wa.me/' + nomor + '?text=' + encodeURIComponent(pesan), '_blank');
}

// Komponen Posisi & Jalur
function posisiBesar(lv, khatamIqro, khatamQuran) {
  const lencanaList = [];
  if (khatamIqro) lencanaList.push(h('span', {class:'lencana iqro'}, 'Khatam Iqro\' (Target Pokok)'));
  if (khatamQuran) lencanaList.push(h('span', {class:'lencana quran'}, 'Khatam Al-Qur\'an'));

  let teksPos = '';
  if (lv.tahap === 'iqro') teksPos = lv.hal > 0 ? "Iqro' " + lv.jilid + ', halaman ' + lv.hal : "Iqro' " + lv.jilid + ' (baru mulai)';
  else if (lv.surah) teksPos = lv.surah + ' ayat ' + lv.ayat;
  else teksPos = lv.label;

  return h('div', null,
    lencanaList.length ? h('div', {style:'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px'}, lencanaList) : null,
    h('p', {class:'posisi'}, teksPos, lv.juz ? h('span', {class:'juz', text:'Juz ' + lv.juz}) : null));
}

function jalur(lv) {
  const idx = idxLangkah(lv);
  const isi = h('i');
  const stasiun = h('ol', {class:'stasiun'}, LANGKAH.map((t, i) => {
    const st = i < idx ? 'selesai' : i === idx ? 'kini' : 'nanti';
    return h('li', {class:st},
      h('span', {class:'titik' + (st === 'selesai' ? ' selesai' : ''), text: st === 'selesai' ? '' : ''}),
      h('span', {style:'font-size:.8rem', text: i < 6 ? String(i + 1) : "Qur'an"}));
  }));
  const el = h('div', {class:'jalur'}, h('div', {class:'rel'}, isi), stasiun);
  requestAnimationFrame(() => requestAnimationFrame(() => { isi.style.width = (idx / 6 * 100) + '%'; }));
  return el;
}

// Helper Paginasi & Iris Data
function irisData(list, halAktif, perHal) {
  if (perHal === 'semua') return list;
  const start = (halAktif - 1) * perHal;
  return list.slice(start, start + perHal);
}

function buatPaginasi(totalItem, halAktif, perHal, onChangeHal) {
  const totalHal = perHal === 'semua' ? 1 : Math.max(1, Math.ceil(totalItem / perHal));
  if (halAktif > totalHal) halAktif = totalHal;
  if (halAktif < 1) halAktif = 1;

  const dari = totalItem === 0 ? 0 : perHal === 'semua' ? 1 : (halAktif - 1) * perHal + 1;
  const sampai = perHal === 'semua' ? totalItem : Math.min(totalItem, halAktif * perHal);

  const btnPrev = h('button', {
    class: 'paginasi-btn',
    type: 'button',
    disabled: halAktif <= 1,
    text: '‹ Sebelumnya',
    onclick: () => onChangeHal(halAktif - 1)
  });
  const btnNext = h('button', {
    class: 'paginasi-btn',
    type: 'button',
    disabled: halAktif >= totalHal,
    text: 'Berikutnya ›',
    onclick: () => onChangeHal(halAktif + 1)
  });

  return h('div', {class: 'baris-paginasi'},
    h('div', {class: 'paginasi-info', text: 'Menampilkan ' + dari + ' - ' + sampai + ' dari ' + totalItem + ' data'}),
    h('div', {class: 'paginasi-btn-grup'},
      h('span', {style: 'margin-right:6px;color:var(--redup)', text: 'Hal ' + halAktif + ' / ' + totalHal}),
      btnPrev,
      btnNext)
  );
}

// Menghitung Posisi Bacaan Berikutnya (Maksimal 32 Halaman per Jilid)
function hitungNextIqro(lv, khatamIqro) {
  lv = lv || {};
  // Jika sudah khatam Iqro' 6 atau sudah di tahap Al-Qur'an
  if (lv.tahap === 'quran' || khatamIqro || (Number(lv.jilid) === 6 && Number(lv.hal) >= 32)) {
    return { isQuran: true, jilid: 0, hal: 0 };
  }

  let j = Number(lv.jilid) || 1;
  let h = Number(lv.hal) || 0;

  // Jika sudah menyelesaikan halaman 32 di jilid saat ini:
  if (h >= 32) {
    if (j < 6) {
      // Otomatis naik ke jilid berikutnya, mulai dari halaman 1
      j = j + 1;
      h = 1;
    } else {
      // Jilid 6 halaman 32 tuntas -> Lulus Iqro' 6, siap ke Al-Qur'an
      return { isQuran: true, jilid: 0, hal: 0 };
    }
  } else {
    // Masih di jilid yang sama, lanjut ke halaman berikutnya (1 - 32)
    h = h > 0 ? h + 1 : 1;
  }

  return { isQuran: false, jilid: j, hal: Math.min(32, h) };
}

/**
 * Posisi efektif untuk form/peta anti-lompat:
 * max(posisi resmi Disetujui, posisi Pending tertinggi).
 * Agar santri bisa lanjut setor harian tanpa menunggu verifikasi guru.
 */
function levelEfektifUntukSetor(lvResmi, riwayat) {
  lvResmi = lvResmi || { tahap: 'iqro', jilid: 1, hal: 0 };
  if (lvResmi.tahap === 'quran') return lvResmi;

  let j = Number(lvResmi.jilid) || 1;
  let h = Number(lvResmi.hal) || 0;

  (riwayat || []).forEach(x => {
    if (!x) return;
    const st = String(x.statusVerifikasi || x.status_verifikasi || x.status || '').toLowerCase().trim();
    // Hanya pending yang boleh mendorong frontier (disetujui sudah tercermin di level resmi)
    if (st && st !== 'pending' && st !== 'menunggu') return;
    const jenis = String(x.jenis || '');
    if (jenis !== "Iqro'") return;
    const jj = Number(x.jilid) || 0;
    const hh = Number(x.halaman) || 0;
    if (jj > j || (jj === j && hh > h)) {
      j = jj;
      h = hh;
    }
  });

  return {
    tahap: 'iqro',
    jilid: j,
    hal: h,
    pct: lvResmi.pct,
    label: h > 0 ? ("Iqro' " + j + ' hal. ' + h) : ("Iqro' " + j + ' (baru mulai)'),
    dariPending: (j > (Number(lvResmi.jilid) || 1)) || (j === (Number(lvResmi.jilid) || 1) && h > (Number(lvResmi.hal) || 0))
  };
}

// Komponen Matriks Progres Iqro 32 Kotak & Tracker Qur'an
// opsi.antiLompat: true (default) = mode siswa (kunci halaman di luar kuota)
//                  false          = mode guru (bebas pilih seperti form madrasah)
function renderMatriks(lv, riwayat, onPilihHal, opsi) {
  opsi = opsi || {};
  const antiLompat = opsi.antiLompat !== false;

  let jilidAktif = Math.max(1, Math.min(6, lv.jilid || 1));
  if (lv.tahap === 'quran') jilidAktif = 6;
  let tabMode = lv.tahap === 'quran' ? 'quran' : 'iqro';

  const wrap = h('div', {class:'matriks-wrap'});

  const renderIsi = () => {
    const tabModeBar = lv.tahap === 'quran' ? h('div', {style:'display:flex;gap:6px;margin-bottom:12px'},
      h('button', {
        class:'matriks-tab' + (tabMode === 'quran' ? ' aktif' : ''),
        type:'button',
        text:'Tracker Al-Qur\'an (30 Juz)',
        onclick:() => { tabMode = 'quran'; renderIsi(); }
      }),
      h('button', {
        class:'matriks-tab' + (tabMode === 'iqro' ? ' aktif' : ''),
        type:'button',
        text:'Peta 32 Halaman Iqro\' (Lulus)',
        onclick:() => { tabMode = 'iqro'; renderIsi(); }
      })
    ) : null;

    if (tabMode === 'quran') {
      const curJuz = lv.juz || 1;
      const juzBoxes = [];
      for (let j = 1; j <= 30; j++) {
        let cls = 'kotak-juz';
        if (j < curJuz) cls += ' selesai';
        else if (j === curJuz) cls += ' aktif';
        juzBoxes.push(h('div', {
          class: cls,
          title: 'Juz ' + j + (j < curJuz ? ' (Selesai)' : j === curJuz ? ' (Sedang dibaca)' : ' (Belum)')
        }, 'Juz ' + j));
      }

      const kidsQ = [
        h('div', {class:'matriks-header'},
          h('h3', null, 'Tracker 30 Juz Al-Qur\'an'),
          h('span', {class:'kecil', text:'Posisi: ' + (lv.label || 'Juz ' + curJuz)})),
        tabModeBar,
        h('div', {class:'juz-grid'}, juzBoxes),
        h('div', {class:'matriks-legenda'},
          h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot lancar'}), 'Juz Selesai'),
          h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot aktif'}), 'Juz Saat Ini'),
          h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot belum'}), 'Juz Berikutnya'))
      ].filter(function (c) { return c != null; });
      wrap.replaceChildren.apply(wrap, kidsQ);
      return;
    }

    const tabsJilid = [1, 2, 3, 4, 5, 6].map(j => {
      const isCur = lv.tahap === 'iqro' && lv.jilid === j;
      const label = 'Jilid ' + j + (isCur ? ' (Aktif)' : '');
      return h('button', {
        class:'matriks-tab' + (jilidAktif === j ? ' aktif' : ''),
        type:'button',
        text:label,
        onclick:() => { jilidAktif = j; renderIsi(); }
      });
    });

    // Batas anti-lompat: frontier (resmi/pending) s.d. +4 di jilid aktif (hanya mode siswa)
    const nextPosPeta = hitungNextIqro(lv, false);
    const jilidResmi = (lv.tahap === 'iqro') ? Number(lv.jilid) || 1 : 6;
    const halResmi = (lv.tahap === 'iqro') ? Number(lv.hal) || 0 : 32;
    let halMinBoleh = 1, halMaxBoleh = 32;
    if (antiLompat && lv.tahap === 'iqro') {
      if (nextPosPeta.isQuran) {
        halMinBoleh = 1; halMaxBoleh = 0;
      } else {
        const nextJ = Number(nextPosPeta.jilid) || jilidResmi;
        const nextH = Number(nextPosPeta.hal) || 1;
        if (jilidAktif === nextJ) {
          halMinBoleh = nextH;
          halMaxBoleh = Math.min(32, nextH + 4);
        } else if (jilidAktif < nextJ) {
          halMinBoleh = 1; halMaxBoleh = 32;
        } else {
          halMinBoleh = 1; halMaxBoleh = 0;
        }
      }
    }

    const kotakList = [];
    for (let hNomor = 1; hNomor <= 32; hNomor++) {
      let statusWarna = 'belum';
      let titleTeks = 'Iqro\' ' + jilidAktif + ' Hal. ' + hNomor + ' (Belum dibaca)';
      const isAktif = (lv.tahap === 'iqro' && lv.jilid === jilidAktif && lv.hal === hNomor);

      let record = null;
      if (riwayat && riwayat.length) {
        for (let i = 0; i < riwayat.length; i++) {
          const rw = riwayat[i];
          if (rw.jenis === "Iqro'" && Number(rw.jilid) === jilidAktif && Number(rw.halaman) === hNomor) {
            record = rw;
            break;
          }
        }
      }

      if (record) {
        const stRw = getStatusSetoran(record);
        if (stRw === 'Pending') {
          statusWarna = 'pending';
          titleTeks = 'Iqro\' ' + jilidAktif + ' Hal. ' + hNomor + ': Menunggu Verifikasi Guru (' + record.tanggal + ')';
        } else {
          if (record.kelancaran === 'Lancar') statusWarna = 'lancar';
          else if (record.kelancaran === 'Cukup lancar') statusWarna = 'cukup';
          else if (record.kelancaran === 'Perlu diulang') statusWarna = 'ulang';
          titleTeks = 'Iqro\' ' + jilidAktif + ' Hal. ' + hNomor + ': ' + record.kelancaran + ' (' + record.tanggal + ' - ' + record.sumber + ')';
        }
      } else {
        if (lv.tahap === 'quran' || (lv.tahap === 'iqro' && (jilidAktif < lv.jilid || (jilidAktif === lv.jilid && hNomor <= lv.hal)))) {
          statusWarna = 'lancar';
          titleTeks = 'Iqro\' ' + jilidAktif + ' Hal. ' + hNomor + ' (Sudah dilewati/Lancar)';
        }
      }

      const dalamRentang = (hNomor >= halMinBoleh && hNomor <= halMaxBoleh);
      const punyaPending = record && getStatusSetoran(record) === 'Pending';
      const sudahLewat = (jilidAktif < jilidResmi) || (jilidAktif === jilidResmi && hNomor <= halResmi);
      let terkunci = false;
      if (antiLompat) {
        if (lv.tahap === 'iqro' && !dalamRentang && !punyaPending && !sudahLewat) {
          terkunci = true;
          statusWarna = 'terkunci';
          titleTeks = 'Iqro\' ' + jilidAktif + ' Hal. ' + hNomor + ' — Terkunci (di luar kuota setoran)';
        } else if (lv.tahap === 'iqro' && jilidAktif > jilidResmi && !punyaPending) {
          terkunci = true;
          statusWarna = 'terkunci';
          titleTeks = 'Iqro\' ' + jilidAktif + ' Hal. ' + hNomor + ' — Terkunci (jilid belum dibuka)';
        }
      }

      const box = h('div', {
        class:'kotak-hal ' + statusWarna + (isAktif ? ' aktif' : ''),
        title: terkunci ? titleTeks : (titleTeks + ' — Klik untuk pilih setoran'),
        text: String(hNomor),
        onclick: terkunci ? null : () => {
          if (typeof onPilihHal === 'function') onPilihHal(jilidAktif, hNomor);
        }
      });
      kotakList.push(box);
    }

    const legendaItems = [
      h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot lancar'}), 'Lancar'),
      h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot cukup'}), 'Cukup'),
      h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot ulang'}), 'Perlu diulang'),
      h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot pending'}), 'Menunggu Verifikasi'),
      h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot aktif'}), 'Posisi Sekarang'),
      h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot belum'}), 'Belum dibaca')
    ];
    if (antiLompat) {
      legendaItems.push(h('div', {class:'legenda-item'}, h('span', {class:'legenda-dot terkunci'}), 'Terkunci'));
    }

    const petunjukPeta = antiLompat
      ? 'Klik kotak halaman untuk mengisi form setoran (anti-lompat aktif)'
      : 'Mode guru: klik bebas halaman mana saja untuk mengisi form';

    const kidsI = [
      h('div', {class:'matriks-header'},
        h('h3', null, 'Peta Progres Iqro\' (32 Halaman)'),
        h('span', {class:'kecil', text: petunjukPeta})),
      tabModeBar,
      h('div', {class:'matriks-tab-grup'}, tabsJilid),
      h('div', {class:'matriks-grid'}, kotakList),
      h('div', {class:'matriks-legenda'}, legendaItems)
    ].filter(function (c) { return c != null; });
    wrap.replaceChildren.apply(wrap, kidsI);
  };

  renderIsi();
  return wrap;
}


function buatFormSetoran(o) {
  const uid = ++state.uid;
  const ref = state.ref;
  const lvResmi = o.level || {tahap:'iqro', jilid:1, hal:0};
  const madrasah = o.sumber === 'Madrasah';
  // Rumah: pakai frontier max(resmi, pending) agar bisa lanjut setor tanpa tunggu verifikasi
  const lv = madrasah ? lvResmi : levelEfektifUntukSetor(lvResmi, o.riwayat || []);
  const today = state.hariIni;
  const nm = x => x + uid;

  const pilTgl = pilihan(nm('tgl'), [{v:'ini', t:'Hari ini'}, {v:'kemarin', t:'Kemarin'}, {v:'lain', t:'Tanggal lain'}], 'ini');
  const inTgl = h('input', {type:'date', max:today, min:tambah(today, -7), value:today, style:'margin-top:8px'});
  inTgl.hidden = true;
  pilTgl.addEventListener('change', () => { inTgl.hidden = pilTgl.nilai() !== 'lain'; inTgl.required = !inTgl.hidden; });

  const nextPos = hitungNextIqro(lv, o.khatamIqro);
  const jenisAwal = nextPos.isQuran ? "Al-Qur'an" : "Iqro'";
  const jilidAwal = nextPos.isQuran ? 1 : nextPos.jilid;
  const halAwal = nextPos.isQuran ? '' : (nextPos.hal || '');

  // Form adaptif (hanya setoran rumah): kunci jenis & jilid sesuai frontier (resmi/pending)
  const formAdaptif = !madrasah;
  let daftarJenis = [{v:"Iqro'", t:"Iqro'"}, {v:"Al-Qur'an", t:"Al-Qur'an"}];
  if (formAdaptif) {
    if (nextPos.isQuran || lv.tahap === 'quran' || lvResmi.tahap === 'quran') {
      daftarJenis = [{v:"Al-Qur'an", t:"Al-Qur'an"}];
    } else {
      daftarJenis = [{v:"Iqro'", t:"Iqro'"}];
    }
  }

  const pilJenis = pilihan(nm('jenis'), daftarJenis, jenisAwal, {dua: daftarJenis.length > 1});
  const pilJilid = pilihan(nm('jilid'), [1,2,3,4,5,6].map(n => ({v:n, t:String(n)})), jilidAwal, {bulat:true});

  // Kuota fleksibel: halaman berikutnya s.d. +4 dari frontier (bukan hanya posisi resmi)
  let halMinForm = 1, halMaxForm = 32;
  if (formAdaptif && !nextPos.isQuran && lv.tahap === 'iqro') {
    const nextH = Number(nextPos.hal) || 1;
    halMinForm = Math.max(1, nextH);
    halMaxForm = Math.min(32, nextH + 4);
  }
  const stIq = stepper(halMinForm, halMaxForm, Math.min(halMaxForm, Math.max(halMinForm, Number(halAwal) || halMinForm)), halMinForm + '-' + halMaxForm);

  // Kuota 40 ayat (form adaptif Al-Qur'an): hitung surah yang terjangkau
  const KUOTA_AYAT = 40;
  let surahAwalKuota = 1, ayatAwalKuota = 1;
  let daftarSurahKuota = null; // null = semua surah (madrasah / bebas)
  if (formAdaptif && (nextPos.isQuran || lv.tahap === 'quran')) {
    surahAwalKuota = Number(lv.nomorSurah) || 1;
    ayatAwalKuota = Number(lv.ayat) || 1;
    // Bangun daftar surah dalam jangkauan ~40 ayat ke depan
    daftarSurahKuota = [];
    let sisa = KUOTA_AYAT;
    let sNo = surahAwalKuota;
    let aMulai = ayatAwalKuota;
    while (sisa > 0 && sNo <= 114) {
      const maksS = ref.ayat[sNo - 1];
      const sisaDiSurah = maksS - aMulai + 1;
      daftarSurahKuota.push({ no: sNo, minAyat: aMulai, maxAyat: Math.min(maksS, aMulai + sisa - 1) });
      sisa -= sisaDiSurah;
      sNo++;
      aMulai = 1;
    }
  }

  const opsiSurah = daftarSurahKuota
    ? [{ value:'', label:'Pilih surah...', search:'pilih surah' }].concat(daftarSurahKuota.map(ds => ({ value: String(ds.no), label: ds.no + '. ' + ref.surah[ds.no - 1], search: ds.no + ' ' + ref.surah[ds.no - 1] })))
    : [{ value:'', label:'Pilih surah...', search:'pilih surah' }].concat(ref.surah.map((s, i) => ({ value: String(i + 1), label: (i + 1) + '. ' + s, search: (i + 1) + ' ' + s })));

  const selSurah = buatSearchSelect(opsiSurah, '', 'Cari nomor atau nama surah...');
  selSurah.inpEl.id = nm('surah');
  const stAyat = stepper(1, 286, '', 'Ayat');
  const infoAyat = h('p', {class:'petunjuk', text: daftarSurahKuota ? 'Kuota maks. ' + KUOTA_AYAT + ' ayat dari posisi resmi.' : 'Pilih surah terlebih dahulu.'});
  const infoJuz = h('p', {class:'juz-info'});

  const perbarui = () => {
    const no = parseInt(selSurah.value, 10);
    if (!no) { infoAyat.textContent = daftarSurahKuota ? 'Kuota maks. ' + KUOTA_AYAT + ' ayat dari posisi resmi.' : 'Pilih surah terlebih dahulu.'; infoJuz.replaceChildren(); return; }
    const maksSurah = ref.ayat[no - 1];
    let minA = 1, maxA = maksSurah;
    if (daftarSurahKuota) {
      const ds = daftarSurahKuota.find(x => x.no === no);
      if (ds) { minA = ds.minAyat; maxA = ds.maxAyat; }
    }
    stAyat.input.min = minA;
    stAyat.input.max = maxA;
    let ay = parseInt(stAyat.input.value, 10);
    if (isNaN(ay) || ay < minA) { stAyat.input.value = minA; ay = minA; }
    if (ay > maxA) { stAyat.input.value = maxA; ay = maxA; }
    if (daftarSurahKuota) {
      infoAyat.textContent = ref.surah[no - 1] + ': ayat ' + minA + '–' + maxA + ' (kuota ' + KUOTA_AYAT + ' ayat).';
    } else {
      infoAyat.textContent = ref.surah[no - 1] + ' memiliki ' + maksSurah + ' ayat.';
    }
    if (ay >= 1 && ay <= maksSurah) infoJuz.replaceChildren('Juz otomatis:', h('b', {text:'Juz ' + juzDari(ref, no, ay)}));
    else infoJuz.replaceChildren();
  };
  selSurah.addEventListener('change', perbarui);
  stAyat.input.addEventListener('input', perbarui);

  // Kunci pilihan jilid jika form adaptif (rumah)
  if (formAdaptif && !nextPos.isQuran) {
    pilJilid.querySelectorAll('input').forEach(inp => {
      if (String(inp.value) !== String(jilidAwal)) {
        inp.disabled = true;
        const chip = inp.closest('label');
        if (chip) chip.style.opacity = '0.4';
      }
    });
  }

  const infoAntiLompat = (formAdaptif && !nextPos.isQuran)
    ? h('p', {class:'petunjuk', style:'margin-top:6px;color:var(--oranye-teks);font-weight:600'},
        'Lanjut dari posisi terakhir (termasuk yang menunggu verifikasi). Halaman diizinkan: ' + halMinForm + ' s.d. ' + halMaxForm + '.')
    : null;

  const blokIq = h('div', null,
    h('div', {class:'bidang'}, h('label', {class:'judul', text:"Jilid Iqro'"}), pilJilid),
    h('div', {class:'bidang'}, h('label', {class:'judul', text:'Sampai halaman'}), stIq, infoAntiLompat));
  const blokQu = h('div', null,
    h('div', {class:'bidang'}, h('label', {class:'judul', text:'Surah'}), selSurah),
    h('div', {class:'bidang'}, h('label', {class:'judul', text:'Sampai ayat'}), stAyat, infoAyat, infoJuz));

  const sinkron = () => { const iq = pilJenis.nilai() === "Iqro'"; blokIq.hidden = !iq; blokQu.hidden = iq; };
  pilJenis.addEventListener('change', sinkron); sinkron();

  if (lv.tahap === 'quran' && lv.nomorSurah) { selSurah.value = lv.nomorSurah; stAyat.input.value = lv.ayat; perbarui(); }

  const pilKel = pilihan(nm('kel'), ['Lancar', 'Cukup lancar', 'Perlu diulang'], undefined, {wajib:true});
  const pilPen = madrasah ? null : pilihan(nm('pen'), ['Ayah', 'Ibu', 'Kakak', 'Wali lain', 'Mandiri'], undefined, {wajib:true});
  const ta = h('textarea', {placeholder:'Catatan bacaan...'});

  const chipsTajwid = h('div', {style:'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px'},
    ['Makhraj Huruf', 'Panjang Pendek (Mad)', 'Dengung (Ghunnah)', 'Qalqalah', 'Kelancaran'].map(t =>
      h('span', {class:'chip-tajwid', onclick:() => {
        const val = ta.value.trim();
        ta.value = val ? val + ', ' + t : t;
      }}, '+ ' + t)));

  const msg = h('div', {class:'err'});
  const tombol = h('button', {class:'tombol blok-penuh', type:'submit', text: madrasah ? 'Simpan Setoran Madrasah' : 'Simpan Setoran Rumah'});

  const f = h('form', {autocomplete:'off'},
    h('div', {class:'bidang'}, h('label', {class:'judul', text:'Tanggal bacaan'}), pilTgl, inTgl),
    h('div', {class:'bidang'}, h('label', {class:'judul', text:'Yang dibaca'}), pilJenis),
    blokIq, blokQu,
    h('div', {class:'bidang'}, h('label', {class:'judul', text:'Kelancaran'}), pilKel),
    pilPen ? h('div', {class:'bidang'}, h('label', {class:'judul', text:'Didampingi oleh'}), pilPen) : null,
    h('div', {class:'bidang'},
      h('label', {class:'judul', text:'Catatan tambahan / Tajwid'}),
      ta,
      chipsTajwid),
    msg,
    h('div', {class:'aksi'}, tombol));

  f.addEventListener('submit', async ev => {
    ev.preventDefault(); msg.textContent = '';
    const iq = pilJenis.nilai() === "Iqro'";
    const tp = pilTgl.nilai();
    const d = {
      tanggal: tp === 'ini' ? today : tp === 'kemarin' ? tambah(today, -1) : inTgl.value,
      jenis: iq ? "Iqro'" : "Al-Qur'an",
      jilid: '', halaman: '', surah: '', ayat: '',
      kelancaran: pilKel.nilai(), pendamping: madrasah ? 'Guru' : pilPen.nilai(), catatan: ta.value,
      sumber: madrasah ? 'Madrasah' : 'Rumah',
      statusVerifikasi: madrasah ? 'Disetujui' : 'Pending',
      catatanSantri: madrasah ? '' : ta.value,
      catatanGuru: madrasah ? ta.value : ''
    };
    if (iq) {
      d.jilid = pilJilid.nilai(); d.halaman = stIq.input.value;
      if (!d.halaman) { msg.textContent = 'Isi nomor halaman terakhir yang dibaca.'; return; }
      if (formAdaptif) {
        const hNum = Number(d.halaman);
        const jNum = Number(d.jilid);
        if (jNum !== Number(jilidAwal)) {
          msg.textContent = 'Jilid terkunci pada Iqro\' ' + jilidAwal + ' (lanjut dari setoran terakhir Anda).';
          return;
        }
        if (hNum < halMinForm || hNum > halMaxForm) {
          msg.textContent = 'Halaman di luar kuota. Diizinkan: ' + halMinForm + ' s.d. ' + halMaxForm + '.';
          return;
        }
      }
    } else {
      d.surah = selSurah.value; d.ayat = stAyat.input.value;
      if (!d.surah) { msg.textContent = 'Pilih surah yang dibaca.'; return; }
      if (!d.ayat) { msg.textContent = 'Isi nomor ayat terakhir yang dibaca.'; return; }
      if (formAdaptif && daftarSurahKuota) {
        const noS = Number(d.surah);
        const ayS = Number(d.ayat);
        const ds = daftarSurahKuota.find(x => x.no === noS);
        if (!ds || ayS < ds.minAyat || ayS > ds.maxAyat) {
          msg.textContent = 'Di luar kuota ' + KUOTA_AYAT + ' ayat dari posisi resmi. Pilih surah/ayat yang diizinkan.';
          return;
        }
      }
    }
    tombol.disabled = true;
    try { busy(true); await o.kirim(d); }
    catch (e) { msg.textContent = e.message; }
    finally { busy(false); tombol.disabled = false; }
  });

  f.setJilidHal = (jilid, hal) => {
    pilJenis.setNilai("Iqro'");
    sinkron();
    pilJilid.setNilai(jilid);
    let hSet = Number(hal) || 1;
    if (formAdaptif) {
      hSet = Math.max(halMinForm, Math.min(halMaxForm, hSet));
      stIq.input.min = halMinForm;
      stIq.input.max = halMaxForm;
    }
    stIq.input.value = hSet;
    f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    f.classList.remove('sorot-pilihan');
    requestAnimationFrame(() => f.classList.add('sorot-pilihan'));
    toast("Dipilih dari peta: Iqro' " + jilid + " hal. " + hSet + ". Silakan periksa kelancaran & simpan.");
  };

  // Terapkan pilihan dari klik peta (state.petaPilihJilid/Hal)
  if (!o.madrasah && state.petaPilihJilid) {
    const _j = state.petaPilihJilid, _h = state.petaPilihHal;
    state.petaPilihJilid = null;
    state.petaPilihHal = null;
    requestAnimationFrame(() => f.setJilidHal(_j, _h));
  }

  return f;
}

function pilihan(nama, daftar, awal, o) {
  o = o || {};
  const g = h('div', {class:'pilihan' + (o.dua ? ' dua' : '')});
  daftar.forEach(it => {
    const v = typeof it === 'object' ? it.v : it, t = typeof it === 'object' ? it.t : it;
    const inp = h('input', {type:'radio', name:nama, value:v, required:o.wajib ? true : false});
    if (awal !== undefined && String(v) === String(awal)) inp.checked = true;
    g.appendChild(h('label', {class:'chip' + (o.bulat ? ' bulat' : '')}, inp, h('span', {text:t})));
  });
  g.nilai = () => { const c = g.querySelector('input:checked'); return c ? c.value : ''; };
  g.setNilai = val => {
    const inp = g.querySelector('input[value="' + val + '"]');
    if (inp) {
      inp.checked = true;
      inp.dispatchEvent(new Event('change', {bubbles:true}));
    }
  };
  return g;
}

function stepper(min, max, awal, ph) {
  const inp = h('input', {type:'number', min:min, max:max, placeholder:ph});
  if (awal) inp.value = awal;
  const ubah = d => {
    const v = parseInt(inp.value, 10);
    const batas = parseInt(inp.max, 10) || max;
    inp.value = Math.max(min, Math.min(batas, isNaN(v) ? min : v + d));
    inp.dispatchEvent(new Event('input', {bubbles:true}));
  };
  const w = h('div', {class:'stepper'},
    h('button', {type:'button', onclick:() => ubah(-1), text:'−'}),
    inp,
    h('button', {type:'button', onclick:() => ubah(1), text:'+'}));
  w.input = inp;
  return w;
}

