// =====================================================================
//  TAMPILAN GURU PENDAMPING (~6-7 MURID BINAAN SAJA)
// =====================================================================

function tampilGuru(p) {
  try {
  p = p || {};
  if (!Array.isArray(p.daftar)) p.daftar = [];
  state.lastPaketGuru = p;
  state.hariIni = p.hariIni; state.waktuSync = p.waktuSync || ''; state.ref = p.ref;
  if (state.modeApp === 'tahfidz') {
    return tampilGuruTahfidz(p);
  }
  const tabAktif = state.guruTabAktif || 'dashboard';
  const g = state.identitas || { Nama: 'Guru' };

  // Statistik dulu (dibutuhkan badge menu)
  p.daftar.forEach(s => {
    if (!s) return;
    const k = (s.kelas || '').toUpperCase().trim();
    const is9 = /\bIX\b/.test(k) || /(^|\D)9(\D|$)/.test(k);
    if (is9 && s.level && s.level.tahap === 'iqro' && !s.khatamIqro) {
      s.perhatian = true;
      const posLabel = s.level && s.level.label ? s.level.label : "Iqro'";
      const al = (s.alasan || '').toLowerCase();
      if (!al.includes('kelas 9') && !al.includes('kelas ix')) {
        s.alasan = s.alasan ? s.alasan + "; Kelas 9 masih di " + posLabel : "Kelas 9 masih di " + posLabel;
      }
    }
  });

  const totalBinaan = p.daftar.length;
  const jumlahRutin = p.daftar.filter(s => s.status === 'aktif').length;
  const jumlahPerhatian = p.daftar.filter(s => s.perhatian).length;
  const jumlahIqro = p.daftar.filter(s => s.khatamIqro).length;
  const jumlahQuran = p.daftar.filter(s => s.level && s.level.tahap === 'quran').length;
  const jumlahKelas9Iqro = p.daftar.filter(s => {
    const k9 = (s.tingkatKelas === 9) || /\bIX\b|(^|\D)9(\D|$)/i.test(s.kelas || '');
    return k9 && s.level && s.level.tahap === 'iqro' && !s.khatamIqro;
  }).length;
  const totalPendingGuru = Number(p.totalPending) || p.daftar.reduce((a, s) => a + (Number(s.jumlahPending) || 0), 0);
  const totalPendingTahfidz = Number(p.totalPendingTahfidz) || p.daftar.reduce((a, s) => a + (s.tahfidz ? Number(s.tahfidz.jumlahPending) || 0 : 0), 0);

  // Menu sidebar + badge pending (satu kali, setelah statistik siap)
  const menuGuruDinamis = MENU_GURU.map(m => {
    if (m.id === 'verifikasi' && totalPendingGuru > 0) {
      return { id: m.id, ikon: m.ikon, label: 'Verifikasi (' + totalPendingGuru + ')' };
    }
    if (m.id === 'tahfidz' && totalPendingTahfidz > 0) {
      return { id: m.id, ikon: m.ikon, label: 'Tahfidz (' + totalPendingTahfidz + ')' };
    }
    return m;
  });
  buatSidebar();
  renderMenuSidebar(menuGuruDinamis, tabAktif, (id) => { state.guruTabAktif = id; tampilGuru(p); });
  setSidebarUser(g.Nama || 'Guru', 'Guru Pembimbing');

  if (tabAktif === 'halaqah') {
    setTopbarJudul('Setoran Cepat Halaqah');
  } else if (tabAktif === 'binaan') {
    setTopbarJudul('Daftar Siswa Binaan');
  } else if (tabAktif === 'verifikasi') {
    setTopbarJudul('Verifikasi Setoran Daring');
  } else if (tabAktif === 'tahfidz') {
    setTopbarJudul('Tahfidz Juz 30 & Verifikasi');
  } else {
    setTopbarJudul('Dashboard Guru Pembimbing');
  }
  document.body.classList.add('app-aktif');

  const GURU_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  const GURU_ALERT_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>';

  const syncInfo = h('div', {style:'display:flex;align-items:center;gap:10px'},
    h('span', {class:'kecil', style:'color:var(--redup)', text:'Terakhir sinkron: ' + (state.waktuSync || 'Baru saja')}),
    h('button', {class:'tautan', type:'button', style:'font-size:.82rem;font-weight:600;padding:0', text:'Segarkan', onclick:segarkanManual}));

  // Hero Card Guru (Editorial, tanpa emoji)
  const heroCardGuru = h('div', {class:'guru-hero-card'},
    h('div', null,
      h('div', {style:'font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;opacity:.8;margin-bottom:4px'}, 'Panel Guru Pembimbing Halaqah'),
      h('h1', {class:'guru-hero-nama', text: 'Bimbingan Tahsin — ' + g.Nama}),
      h('div', {class:'guru-hero-tags'},
        h('span', {class:'guru-hero-tag'}, 'ID: ' + (g.ID_Guru || '-')),
        h('span', {class:'guru-hero-tag'}, 'Binaan: ' + totalBinaan + ' Siswa'),
        h('span', {class:'guru-hero-tag'}, 'Rutin: ' + jumlahRutin + ' Siswa'),
        jumlahPerhatian > 0 ? h('span', {class:'guru-hero-tag', style:'background:rgba(217,119,6,0.35);border-color:rgba(251,191,36,0.55)'}, 'Perhatian: ' + jumlahPerhatian) : null,
        totalPendingGuru > 0 ? h('span', {class:'guru-hero-tag', style:'background:rgba(217,119,6,0.35);border-color:rgba(251,191,36,0.55)'}, 'Pending: ' + totalPendingGuru) : null,
        jumlahKelas9Iqro > 0 ? h('span', {class:'guru-hero-tag', style:'background:rgba(220,38,38,0.4);border-color:rgba(248,113,113,0.65)'}, 'Kelas 9 Iqro\': ' + jumlahKelas9Iqro) : null
      ),
      h('div', {style:'display:flex;align-items:center;gap:12px;margin-top:14px;font-size:.82rem;opacity:.9'},
        h('span', {text: 'Terakhir sinkron: ' + (state.waktuSync || 'Baru saja')}),
        h('button', {
          class:'tautan',
          type:'button',
          style:'color:#FFFFFF;text-decoration:underline;font-weight:700;font-size:.82rem;cursor:pointer;padding:0',
          text:'Segarkan Data',
          onclick: segarkanManual
        })
      )
    )
  );

  // Shortcut Grid Guru
  const shortcutGridGuru = h('div', {class:'siswa-shortcut-grid'},
    h('div', {
      class:'siswa-shortcut-card aksen-hijau',
      onclick: () => { state.guruTabAktif = 'halaqah'; tampilGuru(p); }
    },
      h('div', {class:'siswa-shortcut-ikon', html: SB_ICONS.halaqah}),
      h('div', {class:'siswa-shortcut-body'},
        h('h4', {text:'Setoran Cepat Halaqah'}),
        h('p', {text:'Input setoran serentak untuk seluruh murid binaan.'})
      ),
      h('span', {class:'siswa-shortcut-arrow', html: GURU_ARROW})
    ),
    h('div', {
      class:'siswa-shortcut-card aksen-biru',
      onclick: () => { state.guruTabAktif = 'binaan'; tampilGuru(p); }
    },
      h('div', {class:'siswa-shortcut-ikon', html: SB_ICONS.kelola}),
      h('div', {class:'siswa-shortcut-body'},
        h('h4', {text:'Daftar Siswa Binaan'}),
        h('p', {text:'Tabel lengkap, pencarian siswa, dan pesan WA wali.'})
      ),
      h('span', {class:'siswa-shortcut-arrow', html: GURU_ARROW})
    ),
    h('div', {
      class:'siswa-shortcut-card',
      style: totalPendingGuru > 0 ? 'border-color:#F59E0B;background:#FFFBEB' : '',
      onclick: () => { state.guruTabAktif = 'verifikasi'; tampilGuru(p); }
    },
      h('div', {class:'siswa-shortcut-ikon', style: totalPendingGuru > 0 ? 'background:#FEF3C7;color:#B45309' : '', html: SB_ICONS.verifikasi}),
      h('div', {class:'siswa-shortcut-body'},
        h('h4', {text: totalPendingGuru > 0 ? ('Verifikasi Daring (' + totalPendingGuru + ')') : 'Verifikasi Daring'}),
        h('p', {text: totalPendingGuru > 0 ? 'Setoran rumah menunggu disahkan.' : 'Antrean verifikasi setoran mandiri santri.'})
      ),
      h('span', {class:'siswa-shortcut-arrow', html: GURU_ARROW})
    )
  );

  // Banner oranye (Buka Verifikasi / Filter Kelas 9) dihapus — info sudah di hero + menu + pill filter
  const widgetAntrean = null;

  // ==========================================
  // TAB 3: DAFTAR BINAAN (Tabel View Modern)
  // ==========================================
  const renderTabBinaan = () => {
    let kataKunci = (state.cariBinaan || '').toLowerCase().trim();
    const wadahTbody = h('tbody');

    const updateRows = () => {
      wadahTbody.innerHTML = '';
      const filtered = p.daftar.filter(s => {
        if (!kataKunci) return true;
        const cariNama = (s.nama || '').toLowerCase();
        const cariKelas = (s.kelas || '').toLowerCase();
        const cariNis = String(s.nis || '').toLowerCase();
        return cariNama.includes(kataKunci) || cariKelas.includes(kataKunci) || cariNis.includes(kataKunci);
      });

      if (!filtered.length) {
        wadahTbody.appendChild(h('tr', null,
          h('td', {colspan:8, style:'text-align:center;padding:28px 14px;color:var(--redup)'},
            kataKunci ? 'Tidak ada siswa binaan yang cocok dengan pencarian "' + kataKunci + '".' : 'Belum ada data siswa binaan.'
          )
        ));
        return;
      }

      filtered.forEach((s, idx) => {
        let badgeCls = 'badge-status badge-belum';
        if (s.status === 'aktif') badgeCls = 'badge-status badge-aktif';
        else if (s.status === 'kurang') badgeCls = 'badge-status badge-kurang';
        else if (s.status === 'pasif') badgeCls = 'badge-status badge-pasif';

        const row = h('tr', null,
          h('td', {style:'text-align:center;color:var(--redup);font-weight:600;font-size:.85rem'}, String(idx + 1)),
          h('td', null,
            h('strong', {style:'color:var(--ink);font-size:.95rem', text:s.nama}),
            h('div', {class:'kecil', style:'color:var(--redup);margin-top:2px'},
              h('span', {text:'NIS: ' + s.nis}),
              s.noWali ? h('span', {style:'margin-left:8px', text:'• WA: ' + s.noWali}) : null
            ),
            s.perhatian ? h('div', {style:'color:#B45309;font-size:.78rem;font-weight:600;margin-top:3px'}, s.alasan) : null
          ),
          h('td', {style:'text-align:center'},
            h('span', {style:'display:inline-block;padding:2px 8px;background:var(--biru-50);color:var(--biru-tua);font-weight:700;border-radius:6px;font-size:.85rem'}, s.kelas)
          ),
          h('td', null,
            h('div', {style:'font-weight:700;color:var(--ink);font-size:.9rem'}, s.level.label),
            (s.khatamIqro || s.khatamQuran) ? h('div', {style:'margin-top:3px;display:flex;gap:4px'},
              s.khatamIqro ? h('span', {class:'lencana iqro', style:'font-size:.7rem;padding:1px 6px'}, 'Khatam Iqro') : null,
              s.khatamQuran ? h('span', {class:'lencana quran', style:'font-size:.7rem;padding:1px 6px'}, 'Khatam Qur\'an') : null
            ) : null,
            (s.level.tahap === 'iqro' && s.level.pct) ? h('div', {class:'mini-bar', style:'width:90px;margin-top:4px'}, h('i', {style:'width:' + s.level.pct + '%'})) : null
          ),
          h('td', {style:'text-align:center'},
            h('span', {class:badgeCls}, STATUS_LABEL[s.status] || s.status)
          ),
          h('td', {style:'text-align:center;font-size:.85rem'},
            h('strong', {text: s.tujuhHari + '/7'}),
            h('span', {class:'kecil', style:'display:block;color:var(--redup)'}, 'hari setor')
          ),
          h('td', {style:'font-size:.82rem;color:var(--redup);white-space:nowrap'},
            (!s.terakhir || s.tujuhHari === 0) ? 'Belum pernah' : jarakText(s.jarak)
          ),
          h('td', {style:'white-space:nowrap'},
            h('div', {style:'display:flex;gap:6px'},
              h('button', {
                class:'tombol kecil garis',
                type:'button',
                text:'Setoran',
                onclick:() => bukaModalSiswa(s.nis)
              }),
              h('button', {
                class:'tombol wa-sm',
                type:'button',
                text:'WA',
                onclick:() => kirimWA(s.noWali, s.nama, s.status, s.level.label)
              })
            )
          )
        );
        wadahTbody.appendChild(row);
      });
    };

    const inputCari = h('input', {
      class:'binaan-search-input',
      type:'text',
      placeholder:'Cari siswa (nama, kelas, NIS)...',
      value: state.cariBinaan || '',
      oninput: (e) => {
        state.cariBinaan = e.target.value;
        kataKunci = (e.target.value || '').toLowerCase().trim();
        updateRows();
      }
    });

    const toolbar = h('div', {class:'binaan-toolbar'},
      inputCari,
      h('div', {style:'display:flex;gap:12px;font-size:.85rem;color:var(--redup);align-items:center'},
        h('span', null, h('strong', {style:'color:var(--ink)'}, String(totalBinaan)), ' Total'),
        h('span', null, h('strong', {style:'color:var(--hijau)'}, String(jumlahRutin)), ' Rutin'),
        h('span', null, h('strong', {style:'color:var(--oranye-tua)'}, String(jumlahPerhatian)), ' Perhatian')
      )
    );

    updateRows();

    const headerBinaan = h('div', {class:'guru-header-bar'},
      h('div', null,
        h('h1', {class:'guru-user-title', text:'Daftar Siswa Binaan — ' + g.Nama}),
        h('div', {class:'guru-user-sub'},
          h('span', {style:'font-weight:600;color:var(--ink)'}, 'Total ' + totalBinaan + ' Siswa Binaan'),
          h('span', {style:'color:var(--garis-kuat)'}, '•'),
          syncInfo
        )
      ),
      h('button', {
        class:'tombol kecil garis',
        type:'button',
        onclick: () => {
          state.guruTabAktif = 'dashboard';
          tampilGuru(p);
        }
      }, 'Kembali ke Dashboard')
    );

    return h('div', {class:'guru-fade'},
      headerBinaan,
      toolbar,
      h('div', {class:'wadah-tabel-modern'},
        h('table', {class:'tabel-modern'},
          h('thead', null, h('tr', null,
            h('th', {style:'text-align:center;width:40px'}, 'No'),
            h('th', null, 'Nama Siswa & NIS'),
            h('th', {style:'text-align:center;width:70px'}, 'Kelas'),
            h('th', null, 'Capaian Bacaan'),
            h('th', {style:'text-align:center;width:110px'}, 'Status'),
            h('th', {style:'text-align:center;width:95px'}, 'Setor 7 Hari'),
            h('th', {style:'width:110px'}, 'Terakhir'),
            h('th', {style:'width:140px'}, 'Aksi')
          )),
          wadahTbody
        )
      )
    );
  };

  // 4 Kartu Stat Interaktif
  const statCards = h('div', {class:'kartu-stat-wrap'},
    h('div', {
      class: 'kartu-stat' + (state.filterGuru === '' ? ' aktif' : ''),
      style: '--kartu-aksen: var(--biru); --kartu-bg: var(--biru-50);',
      onclick: () => { state.filterGuru = ''; tampilGuru(p); }
    },
      h('div', {class:'kartu-stat-label'}, 'Total Binaan'),
      h('div', {class:'kartu-stat-nilai'}, String(totalBinaan)),
      h('div', {class:'kartu-stat-sub'}, 'Semua santri bimbingan')
    ),
    h('div', {
      class: 'kartu-stat' + (state.filterGuru === 'aktif' ? ' aktif' : ''),
      style: '--kartu-aksen: var(--hijau); --kartu-bg: var(--hijau-50);',
      onclick: () => { state.filterGuru = 'aktif'; tampilGuru(p); }
    },
      h('div', {class:'kartu-stat-label'}, 'Rutin Setor'),
      h('div', {class:'kartu-stat-nilai'}, String(jumlahRutin)),
      h('div', {class:'kartu-stat-sub'}, 'Aktif 7 hari terakhir')
    ),
    h('div', {
      class: 'kartu-stat' + (state.filterGuru === 'perhatian' ? ' aktif' : ''),
      style: '--kartu-aksen: var(--oranye-tua); --kartu-bg: var(--oranye-50);',
      onclick: () => { state.filterGuru = 'perhatian'; tampilGuru(p); }
    },
      h('div', {class:'kartu-stat-label'}, 'Perhatian'),
      h('div', {class:'kartu-stat-nilai'}, String(jumlahPerhatian)),
      h('div', {class:'kartu-stat-sub'}, 'Kelas 9 / jarang setor')
    ),
    h('div', {
      class: 'kartu-stat' + (state.filterGuru === 'quran' ? ' aktif' : ''),
      style: '--kartu-aksen: var(--ungu); --kartu-bg: #F0FDFA;',
      onclick: () => { state.filterGuru = 'quran'; tampilGuru(p); }
    },
      h('div', {class:'kartu-stat-label'}, 'Al-Qur\'an'),
      h('div', {class:'kartu-stat-nilai'}, String(jumlahQuran)),
      h('div', {class:'kartu-stat-sub'}, 'Lulus Iqro: ' + jumlahIqro + ' siswa')
    )
  );

  const pillGroup = h('div', {class:'pill-group'},
    h('button', {class:'pill-btn' + (state.filterGuru === '' ? ' aktif' : ''), type:'button', text:'Semua (' + totalBinaan + ')', onclick:() => { state.filterGuru = ''; tampilGuru(p); }}),
    h('button', {class:'pill-btn' + (state.filterGuru === 'kelas9_iqro' ? ' aktif' : ''), type:'button', text:'Kelas 9 Iqro\' (' + jumlahKelas9Iqro + ')', onclick:() => { state.filterGuru = 'kelas9_iqro'; tampilGuru(p); }}),
    h('button', {class:'pill-btn' + (state.filterGuru === 'aktif' ? ' aktif' : ''), type:'button', text:'Rutin (' + jumlahRutin + ')', onclick:() => { state.filterGuru = 'aktif'; tampilGuru(p); }}),
    h('button', {class:'pill-btn' + (state.filterGuru === 'perhatian' ? ' aktif' : ''), type:'button', text:'Perhatian (' + jumlahPerhatian + ')', onclick:() => { state.filterGuru = 'perhatian'; tampilGuru(p); }}),
    h('button', {class:'pill-btn' + (state.filterGuru === 'iqro' ? ' aktif' : ''), type:'button', text:'Lulus Iqro 6 (' + jumlahIqro + ')', onclick:() => { state.filterGuru = 'iqro'; tampilGuru(p); }}),
    h('button', {class:'pill-btn' + (state.filterGuru === 'quran' ? ' aktif' : ''), type:'button', text:'Al-Qur\'an (' + jumlahQuran + ')', onclick:() => { state.filterGuru = 'quran'; tampilGuru(p); }})
  );

  const daftarTersaring = p.daftar.filter(s => {
    if (state.filterGuru === 'aktif') return s.status === 'aktif';
    if (state.filterGuru === 'perhatian') return s.perhatian;
    if (state.filterGuru === 'iqro') return s.khatamIqro;
    if (state.filterGuru === 'quran') return s.level && s.level.tahap === 'quran';
    if (state.filterGuru === 'kelas9_iqro') {
      const k9 = (s.tingkatKelas === 9) || /\bIX\b|(^|\D)9(\D|$)/i.test(s.kelas || '');
      return k9 && s.level && s.level.tahap === 'iqro' && !s.khatamIqro;
    }
    return true;
  });

  const bannerFilterPerhatian = (state.filterGuru === 'perhatian' && daftarTersaring.length > 0)
    ? h('div', {class:'alert-perhatian', style:'margin-bottom:16px;padding:12px 16px;border-radius:12px'},
        h('span', {style:'display:inline-flex;color:#B45309;flex:none', html: GURU_ALERT_ICON}),
        h('div', null,
          h('strong', {style:'color:#92400E;font-size:.95rem'}, daftarTersaring.length + ' siswa binaan Anda memerlukan perhatian khusus.'),
          h('p', {class:'kecil', style:'color:#B45309;margin:2px 0 0'}, 'Segera koordinasikan akselerasi bersama wali siswa melalui WhatsApp.')))
    : null;

  const kartuList = daftarTersaring.map(s => {
    let warnaBorder = 'var(--garis-kuat)';
    let badgeCls = 'badge-status badge-belum';
    if (s.status === 'aktif') {
      warnaBorder = 'var(--hijau)';
      badgeCls = 'badge-status badge-aktif';
    } else if (s.status === 'kurang') {
      warnaBorder = 'var(--oranye)';
      badgeCls = 'badge-status badge-kurang';
    } else if (s.status === 'pasif') {
      warnaBorder = 'var(--oranye-tua)';
      badgeCls = 'badge-status badge-pasif';
    }

    return h('div', {class:'kartu-siswa', style:'border-left: 5px solid ' + warnaBorder},
      h('div', {class:'kartu-siswa-header'},
        h('div', null,
          h('h3', {class:'kartu-siswa-nama', text:s.nama}),
          h('div', {class:'kartu-siswa-sub'},
            h('span', {style:'font-weight:600;color:var(--biru-tua)'}, 'Kelas ' + s.kelas),
            h('span', {style:'color:var(--garis-kuat)'}, '•'),
            h('span', {text:'NIS ' + s.nis})
          )
        ),
        h('span', {class:badgeCls, text:STATUS_LABEL[s.status] || s.status})
      ),

      h('div', {class:'kartu-siswa-level-box'},
        (s.khatamIqro || s.khatamQuran) ? h('div', {style:'margin-bottom:6px;display:flex;flex-wrap:wrap;gap:4px'},
          s.khatamIqro ? h('span', {class:'lencana iqro'}, 'Khatam Iqro\'') : null,
          s.khatamQuran ? h('span', {class:'lencana quran'}, 'Khatam Al-Qur\'an') : null
        ) : null,
        h('div', {class:'kartu-siswa-level-label'},
          h('span', {text: s.level.label}),
          (s.level.tahap === 'iqro' && s.level.pct) ? h('span', {style:'font-size:.78rem;font-weight:700;color:var(--biru)'}, s.level.pct + '%') : null
        ),
        s.level.tahap === 'iqro' ? h('div', {class:'mini-bar'}, h('i', {style:'width:' + (s.level.pct || 0) + '%'})) : null
      ),

      h('div', {class:'kartu-siswa-meta'},
        h('span', null,
          h('span', {style:'color:var(--redup)'}, 'Setor rumah: '),
          h('strong', {style:'color:var(--ink)'}, s.tujuhHari + '/7 hari')
        ),
        h('span', {style:'font-size:.8rem;color:var(--redup)'},
          (!s.terakhir || s.tujuhHari === 0) ? 'Belum pernah setor' : jarakText(s.jarak)
        )
      ),

      s.perhatian ? h('div', {class:'alert-perhatian'},
        h('span', {style:'display:inline-flex;color:#B45309;flex:none', html: GURU_ALERT_ICON}),
        h('span', {text:s.alasan})
      ) : null,

      h('div', {class:'kartu-siswa-aksi'},
        h('button', {
          class:'tombol kecil garis',
          style:'flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px',
          type:'button',
          text:'Beri Setoran',
          onclick:() => bukaModalSiswa(s.nis)
        }),
        h('button', {
          class:'tombol wa-sm',
          type:'button',
          text:'WA Wali',
          title:'Kirim pesan WhatsApp ke Wali Santri',
          onclick:() => kirimWA(s.noWali, s.nama, s.status, s.level.label)
        })
      )
    );
  });

  // Tampilan Cepat Halaqah
  const renderCepatHalaqah = () => {
    let _hadirCount = 0;
    let _absenCount = 0;
    const spanHadir = h('span', {style:'display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;background:#dcfce7;color:#15803d;font-size:.78rem;font-weight:700'});
    const spanAbsen = h('span', {style:'display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;background:#fee2e2;color:#b91c1c;font-size:.78rem;font-weight:700'});
    const updateCounter = () => {
      _hadirCount = 0; _absenCount = 0;
      listRow.forEach(r => { if (r._isHadir === true) _hadirCount++; else if (r._isHadir === false) _absenCount++; });
      spanHadir.textContent = '\u2705 Hadir: ' + _hadirCount;
      spanAbsen.textContent = '\u274c Absen: ' + _absenCount;
      if (btnSimpanSemua) btnSimpanSemua.textContent = '\uD83D\uDCBE Simpan (' + _hadirCount + ' hadir)';
    };

    const mkKelBtns = (onChange) => {
      let nilai = 'Lancar';
      const defs = [
        {v:'Lancar', t:'Lancar', bg:'#16a34a'},
        {v:'Cukup lancar', t:'Cukup', bg:'#d97706'},
        {v:'Perlu diulang', t:'Ulang', bg:'#dc2626'}
      ];
      const btns = defs.map(opt => {
        const btn = h('button', {type:'button', text: opt.t});
        btn._kv = opt.v; btn._kb = opt.bg;
        btn.addEventListener('click', () => {
          nilai = opt.v;
          btns.forEach(b => {
            const on = b._kv === nilai;
            b.style.background = on ? b._kb : 'var(--putih)';
            b.style.color = on ? '#fff' : 'var(--redup)';
            b.style.borderColor = on ? b._kb : 'var(--garis)';
          });
          if (onChange) onChange(nilai);
        });
        return btn;
      });
      btns[0].style.background = '#16a34a';
      btns[0].style.color = '#fff';
      btns[0].style.borderColor = '#16a34a';
      const wrap = h('div', {class:'halaqah-kel'}, ...btns);
      wrap.getNilai = () => nilai;
      return wrap;
    };

    const mkCatatan = () => {
      const inp = h('input', {type:'text', placeholder:'Catatan (opsional)'});
      const wrap = h('div', {class:'halaqah-cat-wrap'}, inp);
      let open = false;
      const btn = h('button', {type:'button', class:'halaqah-cat-btn', text:'\uD83D\uDCDD Catatan'});
      btn.addEventListener('click', () => {
        open = !open;
        wrap.style.maxHeight = open ? '48px' : '0';
        wrap.style.opacity = open ? '1' : '0';
        if (open) requestAnimationFrame(() => inp.focus());
      });
      return { btn, wrap, getValue: () => inp.value };
    };

    const bindHadir = (rowDiv, chk, bodyEl) => {
      chk.addEventListener('change', () => {
        rowDiv._isHadir = chk.checked;
        bodyEl.style.opacity = chk.checked ? '1' : '0.4';
        bodyEl.style.pointerEvents = chk.checked ? '' : 'none';
        // Saat display:contents (desktop), opacity pada body tidak merata — redupkan kontrol eksplisit
        bodyEl.querySelectorAll('.halaqah-controls, .halaqah-kel, .halaqah-cat-btn, .halaqah-cat-wrap').forEach(el => {
          el.style.opacity = chk.checked ? '' : '0.45';
          el.style.pointerEvents = chk.checked ? '' : 'none';
        });
        rowDiv.classList.toggle('is-absen', !chk.checked);
        updateCounter();
      });
    };

    const listRow = p.daftar.map(s => {
      const nextPos = hitungNextIqro(s.level, s.khatamIqro);
      const isQuranLevel = s.level && s.level.tahap === 'quran';
      const isQuran = nextPos.isQuran || isQuranLevel;

      const lvBadge = h('span', {
        class: 'halaqah-badge ' + (isQuranLevel ? 'quran' : 'iqro'),
        text: isQuranLevel ? "Al-Qur'an" : ("Iqro' " + nextPos.jilid)
      });
      const namaEl = h('strong', {text: s.nama, title: s.nama});
      const namaRow = h('div', {class:'halaqah-nama'}, namaEl, lvBadge);

      const rowDiv = h('div', {class:'halaqah-row'});
      rowDiv._isHadir = true;

      if (isQuran) {
        const refData = state.ref;
        let curSurah = (s.level && s.level.nomorSurah) ? parseInt(s.level.nomorSurah, 10) : 1;
        let curAyat  = (s.level && s.level.ayat) ? parseInt(s.level.ayat, 10) : 1;
        if (!curSurah || curSurah < 1) curSurah = 1;
        if (!curAyat || curAyat < 1) curAyat = 1;

        const getMaksSurah = (no) => refData && refData.ayat ? (refData.ayat[no - 1] || 999) : 999;
        const getNamaSurah = (no) => refData && refData.surah ? refData.surah[no - 1] : ('Surah ' + no);

        const surahLabel = h('span', {class:'halaqah-surah'});
        const juzLabel = h('span', {class:'halaqah-juz'});
        const ayatInput = h('input', {type:'number', min:1});

        const refreshQuranView = () => {
          const maks = getMaksSurah(curSurah);
          if (curAyat > maks) curAyat = maks;
          surahLabel.textContent = getNamaSurah(curSurah);
          surahLabel.title = curSurah + '. ' + getNamaSurah(curSurah);
          ayatInput.value = curAyat;
          ayatInput.max = maks;
          const juzNo = (refData && refData.juz) ? juzDari(refData, curSurah, curAyat) : '?';
          juzLabel.textContent = 'J' + juzNo;
          juzLabel.title = 'Juz ' + juzNo;
        };
        refreshQuranView();

        const stepAyat = (delta) => {
          curAyat = (parseInt(ayatInput.value, 10) || curAyat) + delta;
          const maks = getMaksSurah(curSurah);
          if (curAyat > maks) {
            if (curSurah < 114) {
              curSurah++;
              curAyat = 1;
              toast('\uD83C\uDF89 Masuk ' + getNamaSurah(curSurah));
            } else {
              curAyat = maks;
              toast('\uD83C\uDFC6 Khatam Al-Qur\u2019an!');
            }
          } else if (curAyat < 1) {
            if (curSurah > 1) { curSurah--; curAyat = getMaksSurah(curSurah); }
            else { curAyat = 1; }
          }
          refreshQuranView();
        };
        ayatInput.addEventListener('change', () => {
          const maks = getMaksSurah(curSurah);
          curAyat = Math.max(1, Math.min(maks, parseInt(ayatInput.value, 10) || 1));
          refreshQuranView();
        });

        const mkQStep = (lbl, d) => {
          const btn = h('button', {type:'button', text: lbl});
          btn.addEventListener('click', () => stepAyat(d));
          return btn;
        };

        surahLabel.className = 'halaqah-pos';
        const step = h('div', {class:'halaqah-step'},
          surahLabel, juzLabel,
          h('span', {class:'lbl', text:'Ayat'}),
          mkQStep('\u2212', -1), ayatInput, mkQStep('+', 1)
        );
        const controls = h('div', {class:'halaqah-controls'}, step);
        const kel = mkKelBtns();
        const cat = mkCatatan();
        const body = h('div', {class:'halaqah-body'}, namaRow, controls, kel, cat.btn, cat.wrap);
        const chk = h('input', {type:'checkbox', class:'halaqah-chk', checked:true, title:'Hadir'});
        bindHadir(rowDiv, chk, body);
        rowDiv.append(h('div', {class:'halaqah-row-inner'}, chk, body));
        rowDiv.chkSiswa = chk;
        rowDiv.ambilData = () => ({
          terpilih: chk.checked,
          nis: s.nis,
          jenis: "Al-Qur'an",
          jilid: '', halaman: '',
          surah: String(curSurah),
          ayat: String(parseInt(ayatInput.value, 10) || curAyat),
          kelancaran: kel.getNilai(),
          catatan: cat.getValue(),
          tanggal: state.hariIni,
          sumber: 'Madrasah',
          statusVerifikasi: 'Disetujui',
          catatanGuru: cat.getValue()
        });
        return rowDiv;
      }

      // Iqro'
      let curJilid = nextPos.jilid;
      let curHal = nextPos.hal;
      const jildLabel = h('span', {class:'lbl'});
      const halInput = h('input', {type:'number', min:1, max:32});
      const refreshView = () => {
        jildLabel.textContent = "Iqro' " + curJilid;
        lvBadge.textContent = "Iqro' " + curJilid;
        halInput.value = curHal;
      };
      refreshView();

      const stepHal = (delta) => {
        curHal = (parseInt(halInput.value, 10) || curHal) + delta;
        if (curHal > 32) {
          if (curJilid < 6) { curJilid++; curHal = 1; toast("Naik ke Iqro' " + curJilid + " \uD83C\uDF89"); }
          else { curHal = 32; }
        } else if (curHal < 1) {
          if (curJilid > 1) { curJilid--; curHal = 32; }
          else { curHal = 1; }
        }
        refreshView();
      };
      halInput.addEventListener('change', () => {
        curHal = Math.max(1, Math.min(32, parseInt(halInput.value, 10) || 1));
        halInput.value = curHal;
      });
      const mkStep = (lbl, d) => {
        const btn = h('button', {type:'button', text: lbl});
        btn.addEventListener('click', () => stepHal(d));
        return btn;
      };
      const step = h('div', {class:'halaqah-step'},
        h('span', {class:'lbl', text:'Hal'}),
        mkStep('\u2212', -1), halInput, mkStep('+', 1)
      );
      const controls = h('div', {class:'halaqah-controls'}, step);
      const kel = mkKelBtns();
      const cat = mkCatatan();
      const body = h('div', {class:'halaqah-body'}, namaRow, controls, kel, cat.btn, cat.wrap);
      const chk = h('input', {type:'checkbox', class:'halaqah-chk', checked:true, title:'Hadir'});
      bindHadir(rowDiv, chk, body);
      rowDiv.append(h('div', {class:'halaqah-row-inner'}, chk, body));
      rowDiv.chkSiswa = chk;
      rowDiv.ambilData = () => ({
        terpilih: chk.checked,
        nis: s.nis,
        jenis: "Iqro'",
        jilid: Math.max(1, Math.min(6, curJilid)),
        halaman: Math.max(1, Math.min(32, parseInt(halInput.value, 10) || curHal)),
        kelancaran: kel.getNilai(),
        catatan: cat.getValue(),
        tanggal: state.hariIni,
        sumber: 'Madrasah',
        statusVerifikasi: 'Disetujui',
        catatanGuru: cat.getValue()
      });
      return rowDiv;
    });

    listRow.forEach(r => { if (r._isHadir === true) _hadirCount++; });
    spanHadir.textContent = '\u2705 Hadir: ' + _hadirCount;
    spanAbsen.textContent = '\u274c Absen: ' + _absenCount;

    const btnSemuaBatal = h('button', {type:'button', class:'tautan',
      style:'font-size:.75rem;text-decoration:underline;cursor:pointer', text:'Semua / Batal',
      onclick: () => {
        const aktifChks = listRow.map(r => r.chkSiswa).filter(Boolean);
        const allChecked = aktifChks.every(c => c.checked);
        aktifChks.forEach(c => { c.checked = !allChecked; c.dispatchEvent(new Event('change')); });
      }
    });

    let btnSimpanSemua = null;
    btnSimpanSemua = h('button', {class:'tombol blok-penuh', type:'button', onclick: async () => {
      const kumpulan = listRow.filter(r => typeof r.ambilData === 'function').map(r => r.ambilData()).filter(d => d.terpilih);
      if (!kumpulan.length) { toast('Pilih minimal satu siswa untuk disimpan.'); return; }
      try {
        busy(true);
        const q = await run('apiBatchSetoranMadrasah', g.ID_Guru, state.sandi, kumpulan);
        toast('Tersimpan: ' + kumpulan.length + ' hadir');
        state.guruTabAktif = 'dashboard';
        tampilGuru(q);
      } catch (e) { toast(e.message); }
      finally { busy(false); }
    }});
    btnSimpanSemua.textContent = '\uD83D\uDCBE Simpan (' + _hadirCount + ' hadir)';

    const infoLabel = listRow.length + ' siswa binaan';

    return h('div', {class:'halaqah-panel'},
      h('div', {class:'panel'},
        h('div', {class:'halaqah-head'},
          h('h2', {text:'\u26a1 Setoran Halaqah'}),
          h('span', {class:'kecil', text: infoLabel})),
        h('div', {class:'halaqah-toolbar'},
          spanHadir, spanAbsen,
          h('span', {style:'margin-left:auto'}, btnSemuaBatal)),
        h('div', null, ...listRow),
        h('div', {class:'halaqah-aksi aksi'}, btnSimpanSemua)
      )
    );
  };

  const renderTabVerifikasi = async () => {
    const wrap = h('div', {class:'guru-fade'},
      h('div', {style:'padding:16px;text-align:center;color:var(--redup)'}, 'Memuat antrean verifikasi...')
    );
    $('v-guru').replaceChildren(wrap);
    show('v-guru');

    try {
      const ant = await run('apiAntreanVerifikasi', state.identitas.ID_Guru || state.identitas.NIP, state.sandi);
      const total = ant.totalPending || 0;
      const groups = ant.grouped || [];

      const kartuVerif = groups.map(gr => {
        const items = gr.items || [];
        const cekList = items.map((it, idx) => {
          const pos = it.jenis === "Iqro'"
            ? "Iqro' " + it.jilid + ' hal. ' + it.halaman
            : (it.surah ? it.surah + ' ayat ' + it.ayat : 'Al-Qur\'an');
          const chk = h('input', {type:'checkbox', class:'chk-verif', value: it.waktu, checked: true, 'data-idx': String(idx)});
          return h('div', {style:'display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px dashed var(--garis)'},
            chk,
            h('div', {style:'flex:1'},
              h('div', {style:'font-weight:700'}, pos),
              h('div', {class:'kecil', style:'color:var(--redup)'}, it.tanggal + ' • ' + it.kelancaran + ' • ' + (it.pendamping || '')),
              it.catatanSantri ? h('div', {class:'kecil', style:'margin-top:4px;font-style:italic'}, '"' + it.catatanSantri + '"') : null
            )
          );
        });

        const taGuru = h('textarea', {placeholder:'Catatan guru / evaluasi (opsional)...', style:'min-height:60px;margin-top:8px'});
        const chipBar = h('div', {style:'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px'},
          ['Mad Rapi', 'Makhraj Bagus', 'Ulangi Baris Akhir', 'Tajwid Perlu Diperbaiki', 'Lancar, lanjutkan'].map(t =>
            h('span', {class:'chip-tajwid', onclick: () => {
              const v = taGuru.value.trim();
              taGuru.value = v ? v + ', ' + t : t;
            }}, '+ ' + t)
          )
        );

        const aksiSatu = async (aksi) => {
          const dipilih = [];
          cekList.forEach((row) => {
            const inp = row.querySelector('.chk-verif');
            if (inp && inp.checked) dipilih.push({ waktu: inp.value, aksi: aksi, catatanGuru: taGuru.value });
          });
          if (!dipilih.length) { toast('Centang minimal satu setoran'); return; }
          try {
            busy(true);
            const res = await run('apiVerifikasiSetoran', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, dipilih);
            toast(res.diproses + ' setoran diproses');
            state.guruTabAktif = 'verifikasi';
            const q = res.paket || await run('apiPaketGuru', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, false);
            tampilGuru(q);
          } catch (e) {
            toast(e.message || 'Gagal memverifikasi');
          } finally {
            busy(false);
          }
        };

        return h('div', {class:'kartu-siswa', style:'margin-bottom:14px'},
          h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px'},
            h('div', null,
              h('strong', {style:'font-size:1.05rem'}, gr.nama),
              h('span', {class:'kecil', style:'margin-left:8px;color:var(--redup)'}, gr.kelas + ' • NIS ' + gr.nis)
            ),
            h('span', {style:'font-size:.78rem;font-weight:700;padding:3px 10px;border-radius:999px;background:#FEF3C7;color:#B45309'}, items.length + ' antrean')
          ),
          h('div', {style:'margin-top:8px'}, cekList),
          h('div', {class:'bidang', style:'margin-top:10px'},
            h('label', {class:'judul', text:'Catatan / Chip Tajwid Cepat'}),
            taGuru, chipBar
          ),
          h('div', {style:'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px'},
            h('button', {class:'tombol kecil hijau', type:'button', text:'Sahkan Terpilih', onclick: () => aksiSatu('sahkan')}),
            h('button', {class:'tombol kecil', type:'button', style:'background:#FEF2F2;color:#B91C1C', text:'Minta Ulangi', onclick: () => aksiSatu('ulang')}),
            items.length > 1 ? h('button', {
              class:'tombol kecil garis', type:'button',
              text:'Sahkan Semua (' + items.length + ')',
              onclick: async () => {
                const semua = items.map(it => ({ waktu: it.waktu, aksi: 'sahkan', catatanGuru: taGuru.value }));
                try {
                  busy(true);
                  const res = await run('apiVerifikasiSetoran', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, semua);
                  toast(res.diproses + ' setoran disahkan');
                  const q = res.paket || await run('apiPaketGuru', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, false);
                  state.guruTabAktif = 'verifikasi';
                  tampilGuru(q);
                } catch (e) { toast(e.message); }
                finally { busy(false); }
              }
            }) : null
          )
        );
      });

      const batchBar = total > 0 ? h('div', {style:'display:flex;flex-wrap:wrap;gap:8px;margin:12px 0'},
        h('button', {
          class:'tombol kecil hijau', type:'button', text:'Sahkan Semua Antrean (' + total + ')',
          onclick: async () => {
            if (!confirm('Sahkan seluruh ' + total + ' setoran pending?')) return;
            const semua = (ant.antrean || []).map(it => ({ waktu: it.waktu, aksi: 'sahkan', catatanGuru: '' }));
            try {
              busy(true);
              const res = await run('apiVerifikasiSetoran', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, semua);
              toast(res.diproses + ' setoran disahkan');
              const q = res.paket || await run('apiPaketGuru', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, false);
              state.guruTabAktif = 'verifikasi';
              tampilGuru(q);
            } catch (e) { toast(e.message); }
            finally { busy(false); }
          }
        })
      ) : null;

      wrap.replaceChildren(
        h('div', {class:'siswa-card-section'},
          h('h2', {class:'siswa-card-title'},
            h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.verifikasi}),
            h('span', {text:'Verifikasi Setoran Daring'})
          ),
          h('p', {class:'petunjuk'}, total
            ? 'Ada ' + total + ' setoran rumah menunggu verifikasi dari santri binaan Anda.'
            : 'Alhamdulillah, tidak ada antrean verifikasi saat ini.'),
          batchBar,
          kartuVerif.length
            ? h('div', null, kartuVerif)
            : h('div', {style:'text-align:center;padding:36px;color:var(--hijau);font-weight:700;background:#F0FDF4;border-radius:14px'}, 'Antrean kosong')
        )
      );
    } catch (e) {
      wrap.replaceChildren(h('div', {class:'err', style:'padding:20px'}, e.message || 'Gagal memuat antrean'));
    }
  };

  if (tabAktif === 'binaan') {
    $('v-guru').replaceChildren(renderTabBinaan());
  } else if (tabAktif === 'halaqah') {
    $('v-guru').replaceChildren(
      h('div', {class:'guru-fade'},
        heroCardGuru,
        renderCepatHalaqah()
      )
    );
  } else if (tabAktif === 'verifikasi') {
    renderTabVerifikasi();
    window.scrollTo(0,0);
    return;
  } else if (tabAktif === 'tahfidz') {
    $('v-guru').replaceChildren(renderTabTahfidzGuru(p));
  } else {
    // Urutan: Hero → Shortcut → Filter pill → Kartu siswa (banner oranye dihapus)
    const dashboardKonten = h('div', {class:'guru-fade'},
      heroCardGuru,
      shortcutGridGuru,
      pillGroup,
      bannerFilterPerhatian,
      kartuList.length
        ? h('div', {class:'grid-kartu', style:'margin-top:12px'}, kartuList)
        : h('div', {style:'text-align:center;padding:36px;color:var(--redup);background:var(--putih);border-radius:16px;border:1.5px dashed var(--garis);margin-top:12px'},
            h('div', {style:'display:inline-flex;color:var(--redup);margin-bottom:8px', html: SB_ICONS.tahsin}),
            h('p', {style:'font-weight:600;margin:0'}, 'Tidak ada siswa pada filter ini.')
          )
    );
    $('v-guru').replaceChildren(dashboardKonten);
  }
  show('v-guru');
  window.scrollTo(0,0);
  } catch (errGuru) {
    console.error('tampilGuru error:', errGuru);
    try {
      buatSidebar();
      renderMenuSidebar(MENU_GURU, 'dashboard', (id) => { state.guruTabAktif = id; });
      setSidebarUser((state.identitas && state.identitas.Nama) || 'Guru', 'Guru Pembimbing');
      setTopbarJudul('Dashboard Guru');
      document.body.classList.add('app-aktif');
      const pesan = (errGuru && errGuru.message) ? errGuru.message : String(errGuru);
      $('v-guru').replaceChildren(
        h('div', {class:'panel', style:'margin:20px;padding:20px;border:1.5px solid #FCA5A5;background:#FEF2F2'},
          h('h2', {style:'color:#B91C1C;margin:0 0 8px'}, 'Gagal memuat panel guru'),
          h('p', {style:'margin:0 0 12px'}, pesan),
          h('button', {class:'tombol', type:'button', text:'Coba muat ulang', onclick: () => location.reload()})
        )
      );
      show('v-guru');
    } catch (e2) {
      alert('Gagal memuat panel guru: ' + ((errGuru && errGuru.message) || errGuru));
    }
  }
}


async function bukaModalSiswa(nis) {
  try {
    busy(true);
    const idGuru = state.identitas.ID_Guru || 'ADM01';
    const p = await run('apiDetailSiswa', idGuru, state.sandi, nis);
    tampilModalSiswa(p);
  } catch (e) { toast(e.message); }
  finally { busy(false); }
}

function tampilModalSiswa(p) {
  state.ref = p.ref;
  const r = p.ringkasan, lv = r.level;
  const idGuru = state.identitas.ID_Guru || 'ADM01';

  const bannerKhatamIqro = r.khatamIqro ? h('div', {class:'panel-apresiasi iqro'},
    h('div', {style:'color:#047857;display:flex;align-items:center;flex:none'}, h('span', {html:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>'})),
    h('div', null,
      h('strong', {style:'color:#065F46;font-size:.95rem;display:block'}, 'Alhamdulillah! Telah Lulus Seluruh Jilid Iqro\''),
      h('p', {class:'kecil', style:'color:#047857;margin:2px 0 0'}, 'Siswa telah menuntaskan Iqro\' 1 s.d. 6 dan melangkah ke jenjang Al-Qur\'an.'))
  ) : null;

  const bannerKhatamQuran = r.khatamQuran ? h('div', {class:'panel-apresiasi quran'},
    h('div', {style:'color:#0F766E;display:flex;align-items:center;flex:none'}, h('span', {html:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>'})),
    h('div', null,
      h('strong', {style:'color:#115E59;font-size:.95rem;display:block'}, 'Maa Syaa Allah! Khatam Al-Qur\'an 30 Juz'),
      h('p', {class:'kecil', style:'color:#0F766E;margin:2px 0 0'}, 'Telah menuntaskan tilawah Al-Qur\'an 30 Juz.'))
  ) : null;

  const hariElModal = r.hari7 ? h('div', {class:'hari'}, r.hari7.map((d, i) =>
    h('div', {class:i === r.hari7.length - 1 ? 'ini' : ''},
      h('span', {class:'titik' + (d.ada ? ' selesai' : ''), text:d.ada ? '' : ''}),
      h('b', {text:hariDari(d.t)})))) : null;

  const formMadrasah = buatFormSetoran({
    sumber: 'Madrasah',
    level: lv,
    khatamIqro: r.khatamIqro,
    kirim: async d => {
      const q = await run('apiSetoranMadrasah', idGuru, state.sandi, p.siswa.nis, d);
      state.dirty = true;
      tampilModalSiswa(q); toast('Setoran madrasah tersimpan');
    }
  });

  const matriksModal = renderMatriks(lv, p.riwayat, (j, h) => {
    formMadrasah.setJilidHal(j, h);
  }, { antiLompat: false });

  const isi = h('div', {class:'lembar'},
    // 1. Identitas Siswa, Kelas & Pembimbing
    h('div', {class:'lembar-atas'},
      h('div', null,
        h('h2', {text:p.siswa.nama}),
        h('div', {class:'meta', style:'margin-top:4px'},
          h('span', {class:'tag', text:'Kelas ' + p.siswa.kelas}),
          h('span', {class:'tag pembimbing', text:'Pembimbing: ' + (p.siswa.namaGuru || 'Belum ditugaskan')}),
          h('span', {class:'kecil', style:'margin-left:4px', text:'NIS: ' + p.siswa.nis}))),
      h('button', {class:'tombol garis kecil', type:'button', text:'Tutup', onclick:tutupModal})),

    // 2. Posisi Bacaan Terakhir
    h('section', {class:'blok'},
      h('h3', {text:'Posisi Bacaan Terakhir'}),
      posisiBesar(lv, r.khatamIqro, r.khatamQuran),
      bannerKhatamIqro,
      bannerKhatamQuran,
      jalur(lv),
      lv.tahap === 'iqro' ? h('div', {class:'progres'}, h('i', {style:'width:' + lv.pct + '%'})) : null,
      h('p', {class:'petunjuk', text: lv.tahap === 'iqro' ? lv.pct + "% dari seluruh Iqro' selesai." : "Tahap Al-Qur'an (Juz " + (lv.juz || 1) + ')'})),

    // 3. Keaktifan Membaca di Rumah & Evaluasi Pembimbing
    h('section', {class:'blok'},
      h('h3', {text:'Keaktifan Membaca di Rumah (7 Hari Terakhir)'}),
      hariElModal,
      h('p', {class:'petunjuk', text: r.tujuhHari > 0 ? 'Siswa menyetor ' + r.tujuhHari + ' dari 7 hari terakhir di rumah.' : 'Belum ada setoran mandiri di rumah dalam 7 hari terakhir.'}),
      (() => {
        const daftarC = ambilDaftarCatatanGuru(p);
        if (!daftarC.length) return null;
        return h('div', {style:'margin-top:14px;border-top:1px dashed var(--garis);padding-top:12px'},
          h('h4', {style:'font-size:.9rem;margin-bottom:8px', text:'Catatan Bimbingan / Tajwid Sebelumnya:'}),
          daftarC.map(c => h('div', {class:'catatan-item'},
            h('p', {text:c.catatan}),
            h('small', {class:'kecil', text:(c.guru || 'Guru') + ' \u2022 ' + fmtTgl(c.tanggal) + (c.konteks ? ' (' + c.konteks + ')' : '')}))));
      })()),

    // 4. Peta Progres Iqro' (32 Kotak) / Tracker Al-Qur'an
    h('section', {class:'blok'},
      h('h3', {text: lv.tahap === 'quran' ? "Tracker Tilawah Al-Qur'an (30 Juz)" : "Peta Progres 32 Halaman Iqro'"}),
      matriksModal),

    // 5. Formulir Catat Setoran Terpadu di Madrasah
    h('section', {class:'blok panel'},
      h('h3', {style:'margin-bottom:12px', text:'Catat Setoran di Madrasah'}),
      formMadrasah),

    // 6. Jejak Rekam & Riwayat Setoran Siswa
    h('section', {class:'blok'},
      h('h3', {text:'Jejak Rekam & Riwayat Setoran Siswa'}),
      p.riwayat && p.riwayat.length ? h('ul', {class:'buku'}, p.riwayat.map(x => {
        const pos = x.jenis === "Iqro'" ? "Iqro' " + x.jilid + ' hal. ' + x.halaman : x.surah + ' ayat ' + x.ayat + (x.juz ? ' (Juz ' + x.juz + ')' : '');
        const badgeSumber = x.sumber === 'Madrasah'
          ? h('span', {class:'sumber-tag madrasah'}, 'Madrasah')
          : h('span', {class:'sumber-tag rumah'}, 'Rumah');

        return h('li', null,
          h('div', {class:'tgl'}, tglPendek(x.tanggal), h('small', {text:hariDari(x.tanggal)})),
          h('div', null,
            h('div', {style:'display:flex;align-items:center;gap:6px'}, h('strong', {text:pos}), badgeSumber),
            h('div', {class:'kecil', style:'margin-top:2px'}, x.kelancaran + ' bersama ' + x.pendamping.toLowerCase()),
            x.catatan ? h('div', {class:'kecil', style:'color:var(--oranye-teks);font-style:italic;margin-top:2px'}, '"' + x.catatan + '"') : null));
      })) : h('p', {class:'kecil', text:'Belum ada riwayat bacaan siswa ini.'}))
  );

  $('modal').replaceChildren(isi);
  $('modal').hidden = false;
  document.body.style.overflow = 'hidden';
}

async function tutupModal() {
  $('modal').hidden = true;
  $('modal').replaceChildren();
  document.body.style.overflow = '';
  if (state.dirty) {
    state.dirty = false;
    try {
      busy(true);
      await autoRefresh(true);
    } finally {
      busy(false);
    }
  }
}
$('modal').onclick = e => { if (e.target === $('modal')) tutupModal(); };
window.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) tutupModal(); });

// Tombol Melayang Kembali ke Atas
const btnKembaliAtas = $('btn-kembali-atas');
if (btnKembaliAtas) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 280) {
      btnKembaliAtas.classList.add('muncul');
    } else {
      btnKembaliAtas.classList.remove('muncul');
    }
  }, { passive: true });
  btnKembaliAtas.onclick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
}

