// ============================================================
// SIDEBAR — Render, toggle, dan integrasi dengan tab admin
// ============================================================

// Definisi menu per peran
const MENU_ADMIN = [
  { id: 'monitoring', ikon: '🏠', label: 'Rekap & Monitoring' },
  { id: 'halaqah',    ikon: '⚡', label: 'Setoran Halaqah' },
  { id: 'plotting',   ikon: '📊', label: 'Plotting Bimbingan' },
  { id: 'kelola',     ikon: '👥', label: 'Kelola Guru & Siswa' },
  { id: 'cetak',      ikon: '🖨️', label: 'Cetak Laporan' }
];
const MENU_GURU = [
  { id: 'dashboard',  ikon: '📊', label: 'Dashboard Saya' },
  { id: 'verifikasi', ikon: '📥', label: 'Verifikasi Daring' },
  { id: 'halaqah',    ikon: '⚡', label: 'Setoran Halaqah' },
  { id: 'binaan',     ikon: '👥', label: 'Daftar Binaan'  }
];


const MENU_SISWA = [
  { id: 'progres',  ikon: '📊', label: 'Capaian & Progres' },
  { id: 'peta',     ikon: '🗺️', label: 'Peta Bacaan' },
  { id: 'setor',    ikon: '📝', label: 'Setor Mandiri' },
  { id: 'riwayat',  ikon: '📜', label: 'Riwayat Setoran' }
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
        <span class="sb-toggle-ikon">&laquo;</span>
      </button>
      <button class="sb-close-mobile-btn" onclick="tutupSidebarMobile()" title="Tutup Menu">&#10005;</button>
    </div>
    <nav class="sb-nav" id="sb-nav-menu"></nav>
    <div class="sb-footer">
      <div class="sb-user-info">
        <span class="sb-user-ikon">&#128100;</span>
        <div class="sb-user-teks">
          <div class="sb-user-nama" id="sb-user-nama">-</div>
          <div class="sb-user-peran" id="sb-user-peran">-</div>
        </div>
      </div>
      <button class="sb-keluar-btn" onclick="keluar()" title="Keluar"><span>&#128682;</span><span class="sb-keluar-label">Keluar</span>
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
  sep.style.cssText = 'margin:10px 12px 6px;border-top:1px solid rgba(255,255,255,.12);padding-top:10px;font-size:.68rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.45)';
  sep.className = 'sb-switch-sep';
  sep.innerHTML = '<span class="sb-switch-lbl">Pindah Aplikasi</span>';
  nav.appendChild(sep);

  const btnSwitch = document.createElement('button');
  btnSwitch.type = 'button';
  btnSwitch.className = 'sb-item sb-switch-btn';
  const keTahfidz = state.modeApp !== 'tahfidz';
  btnSwitch.setAttribute('data-label', keTahfidz ? 'Mode Tahfidz' : 'Mode Tahsin');
  btnSwitch.innerHTML = `<span class="sb-item-ikon">${keTahfidz ? '🌙' : '📖'}</span><span class="sb-item-label">${keTahfidz ? 'Buka Tahfidz' : 'Buka Tahsin'}</span>`;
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

