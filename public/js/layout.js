// ============================================================
// SIDEBAR — Render, toggle, dan integrasi dengan tab admin
// ============================================================

// Ikon SVG monoline konsisten (anti-slop)
const SB_ICONS = {
  monitoring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>',
  halaqah:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  plotting:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>',
  kelola:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  cetak:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>',
  dashboard:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></svg>',
  verifikasi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
  peta:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>',
  setor:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  riwayat:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  tahsin:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  tahfidz:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  user:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  keluar:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>',
  chevron:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  tutup:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'
};

// Definisi menu per peran
const MENU_ADMIN = [
  { id: 'monitoring', ikon: SB_ICONS.monitoring, label: 'Rekap & Monitoring' },
  { id: 'halaqah',    ikon: SB_ICONS.halaqah,    label: 'Setoran Halaqah' },
  { id: 'plotting',   ikon: SB_ICONS.plotting,   label: 'Plotting Bimbingan' },
  { id: 'kelola',     ikon: SB_ICONS.kelola,     label: 'Kelola Guru & Siswa' },
  { id: 'cetak',      ikon: SB_ICONS.cetak,      label: 'Cetak Laporan' }
];
const MENU_GURU = [
  { id: 'dashboard',  ikon: SB_ICONS.dashboard,  label: 'Dashboard Saya' },
  { id: 'verifikasi', ikon: SB_ICONS.verifikasi, label: 'Verifikasi Daring' },
  { id: 'halaqah',    ikon: SB_ICONS.halaqah,    label: 'Setoran Halaqah' },
  { id: 'binaan',     ikon: SB_ICONS.kelola,     label: 'Daftar Binaan'  }
];

const MENU_SISWA = [
  { id: 'progres',  ikon: SB_ICONS.dashboard, label: 'Capaian & Progres' },
  { id: 'peta',     ikon: SB_ICONS.peta,      label: 'Peta Bacaan' },
  { id: 'setor',    ikon: SB_ICONS.setor,     label: 'Setor Mandiri' },
  { id: 'riwayat',  ikon: SB_ICONS.riwayat,   label: 'Riwayat Setoran' }
];

// State sidebar
let sidebarCollapsed = false;
let sidebarMobileOpen = false;

// Buat elemen sidebar
function buatSidebar() {
  if (document.getElementById('sidebar')) return; // sudah ada

  // Overlay mobile
  const overlay = document.createElement('div');
  overlay.id = 'sidebar-overlay';
  overlay.onclick = tutupSidebarMobile;
  document.body.appendChild(overlay);

  // Bottom nav (hanya mobile, isi nanti saat render menu)
  const bn = document.createElement('div');
  bn.id = 'bottom-nav';
  bn.style.display = 'none';
  document.body.appendChild(bn);

  // Sidebar utama
  const sb = document.createElement('div');
  sb.id = 'sidebar';
  sb.innerHTML = `
    <div class="sb-header">
      <div class="sb-logo">
        <img class="kemenag-logo-img" src="" alt="Logo Kemenag" width="30" height="30">
      </div>
      <div class="sb-nama">
        <span id="sb-app-title">${state.modeApp === 'tahfidz' ? "Tahfidz Al-Qur'an" : "Tahsin Al-Qur'an"}</span>
        <span>MTsN 7 Gunungkidul</span>
      </div>
      <button type="button" class="sb-toggle-desktop-btn" onclick="toggleSidebar()" title="Ciutkan / Perluas Sidebar" aria-label="Ciutkan atau Perluas Sidebar">
        <span class="sb-toggle-ikon">${SB_ICONS.chevron}</span>
      </button>
      <button type="button" class="sb-close-mobile-btn" onclick="tutupSidebarMobile()" title="Tutup Menu" aria-label="Tutup Menu">${SB_ICONS.tutup}</button>
    </div>
    <nav class="sb-nav" id="sb-nav-menu"></nav>
    <div class="sb-footer">
      <div class="sb-user-info">
        <span class="sb-user-ikon">${SB_ICONS.user}</span>
        <div class="sb-user-teks">
          <div class="sb-user-nama" id="sb-user-nama">-</div>
          <div class="sb-user-peran" id="sb-user-peran">-</div>
        </div>
      </div>
      <button type="button" class="sb-keluar-btn" onclick="keluar()" title="Keluar">
        <span class="sb-item-ikon">${SB_ICONS.keluar}</span>
        <span class="sb-keluar-label">Keluar</span>
      </button>
    </div>`;

  // Isi logo via JS
  sb.querySelectorAll('.kemenag-logo-img').forEach(img => { img.src = LOGO_KEMENAG; });

  // Sisipkan sebagai anak pertama .app-shell
  const shell = document.querySelector('.app-shell');
  if (shell) {
    shell.insertBefore(sb, shell.firstChild);
  } else {
    document.body.insertBefore(sb, document.body.firstChild);
  }
}

// Render menu di sidebar sesuai peran
function renderMenuSidebar(menu, tabAktif, onKlik) {
  const nav = document.getElementById('sb-nav-menu');
  if (!nav) return;
  nav.innerHTML = '';
  menu.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'sb-item' + (item.id === tabAktif ? ' aktif' : '');
    btn.setAttribute('data-label', item.label);
    btn.setAttribute('data-id', item.id);
    btn.innerHTML = `<span class="sb-item-ikon">${item.ikon}</span><span class="sb-item-label">${item.label}</span>`;
    btn.onclick = () => {
      tutupSidebarMobile();
      onKlik(item.id);
    };
    nav.appendChild(btn);
  });

  // Menu khusus pindah aplikasi (Tahsin <-> Tahfidz)
  const sep = document.createElement('div');
  sep.className = 'sb-switch-sep';
  sep.innerHTML = '<span class="sb-switch-lbl">Pindah Aplikasi</span>';
  nav.appendChild(sep);

  const btnSwitch = document.createElement('button');
  btnSwitch.type = 'button';
  btnSwitch.className = 'sb-item sb-switch-btn';
  const keTahfidz = state.modeApp !== 'tahfidz';
  btnSwitch.setAttribute('data-label', keTahfidz ? 'Mode Tahfidz' : 'Mode Tahsin');
  btnSwitch.innerHTML = `<span class="sb-item-ikon">${keTahfidz ? SB_ICONS.tahfidz : SB_ICONS.tahsin}</span><span class="sb-item-label">${keTahfidz ? 'Buka Tahfidz' : 'Buka Tahsin'}</span>`;
  btnSwitch.onclick = () => {
    tutupSidebarMobile();
    switchModeApp();
  };
  nav.appendChild(btnSwitch);

  // Bottom nav mobile
  renderBottomNav(menu, tabAktif, onKlik);
}

// Render bottom nav untuk mobile
function renderBottomNav(menu, tabAktif, onKlik) {
  const bn = document.getElementById('bottom-nav');
  if (!bn) return;
  bn.innerHTML = '';
  menu.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'bn-item' + (item.id === tabAktif ? ' aktif' : '');
    btn.setAttribute('data-id', item.id);
    btn.innerHTML = `<span class="bn-ikon">${item.ikon}</span><span class="bn-label">${item.label.replace(/^\d+\. /,'').split(' ')[0]}</span>`;
    btn.onclick = () => onKlik(item.id);
    bn.appendChild(btn);
  });
}

// Update judul topbar
function setTopbarJudul(teks) {
  const el = document.getElementById('topbar-judul');
  if (el) el.textContent = teks;
}

// Update info user di sidebar
function setSidebarUser(nama, peran) {
  const elNama  = document.getElementById('sb-user-nama');
  const elPeran = document.getElementById('sb-user-peran');
  if (elNama)  elNama.textContent  = nama  || '—';
  if (elPeran) elPeran.textContent = peran || '—';
}

// Toggle collapse/expand
let _sbManualOverride = false;
function toggleSidebar() {
  _sbManualOverride = true;
  sidebarCollapsed = !sidebarCollapsed;
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.toggle('collapsed', sidebarCollapsed);
  try { localStorage.setItem('sb_collapsed', sidebarCollapsed ? '1' : '0'); } catch(e) {}
}
function autoCollapseSidebarSplit() {
  if (_sbManualOverride) return;
  const w = window.innerWidth;
  const sb = document.getElementById('sidebar');
  if (!sb) return;
  if (w >= 768 && w < 1200) {
    sidebarCollapsed = true;
    sb.classList.add('collapsed');
  } else if (w >= 1200) {
    let saved = false;
    try { saved = localStorage.getItem('sb_collapsed') === '1'; } catch(e) {}
    sidebarCollapsed = saved;
    sb.classList.toggle('collapsed', saved);
  }
}
window.addEventListener('resize', debounce(autoCollapseSidebarSplit, 120));
setTimeout(autoCollapseSidebarSplit, 50);

// Mobile: buka/tutup sidebar drawer
function bukaSidebarMobile() {
  sidebarMobileOpen = true;
  const sb  = document.getElementById('sidebar');
  const ovl = document.getElementById('sidebar-overlay');
  if (sb)  sb.classList.add('mobile-open');
  if (ovl) ovl.classList.add('aktif');
}
function tutupSidebarMobile() {
  sidebarMobileOpen = false;
  const sb  = document.getElementById('sidebar');
  const ovl = document.getElementById('sidebar-overlay');
  if (sb)  sb.classList.remove('mobile-open');
  if (ovl) ovl.classList.remove('aktif');
}

