// =====================================================================
//  TAMPILAN SISWA / WALI
// =====================================================================

function tampilSiswa(p) {
  state.lastPaketSiswa = p;
  state.hariIni = p.hariIni; state.waktuSync = p.waktuSync || ''; state.ref = p.ref;
  if (state.modeApp === 'tahfidz') {
    return tampilSiswaTahfidz(p);
  }
  const r = p.ringkasan, lv = r.level;
  const tabAktif = state.siswaTabAktif || 'progres';

  // Integrasi App Shell & Sidebar Santri
  buatSidebar();
  renderMenuSidebar(MENU_SISWA, tabAktif, (id) => {
    state.siswaTabAktif = id;
    tampilSiswa(p);
  });
  setSidebarUser(p.siswa.nama, 'Santri Kelas ' + p.siswa.kelas);

  if (tabAktif === 'peta') {
    setTopbarJudul(lv.tahap === 'quran' ? 'Tracker Tilawah Al-Qur\'an' : 'Peta Progres 32 Halaman Iqro\'');
  } else if (tabAktif === 'setor') {
    setTopbarJudul('Formulir Setoran Mandiri di Rumah');
  } else if (tabAktif === 'riwayat') {
    setTopbarJudul('Jejak Rekam & Riwayat Setoran');
  } else if (tabAktif === 'tahfidz') {
    setTopbarJudul('Tahfidz Juz 30 & Target Kelulusan');
  } else {
    setTopbarJudul('Capaian & Progres Santri');
  }
  document.body.classList.add('app-aktif');

  // Komponen Hari (Streak 7 Hari)
  const hariEl = h('div', {class:'hari'}, r.hari7.map((d, i) =>
    h('div', {class:i === r.hari7.length - 1 ? 'ini' : ''},
      h('span', {class:'titik' + (d.ada ? ' selesai' : ''), text:d.ada ? '✓' : ''}),
      h('b', {text:hariDari(d.t)}))));

  // Apresiasi Khatam
  const bannerKhatamIqro = r.khatamIqro ? h('div', {class:'panel-apresiasi iqro'},
    h('div', {style:'color:#047857;display:flex;align-items:center;flex:none'}, h('span', {html:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>'})),
    h('div', null,
      h('strong', {style:'color:#065F46;font-size:.95rem;display:block'}, 'Alhamdulillah! Telah Lulus Seluruh Jilid Iqro\''),
      h('p', {class:'kecil', style:'color:#047857;margin:2px 0 0'}, 'Selamat atas ketuntasan Iqro\' 1 s.d. 6. Kini resmi melangkah ke jenjang bacaan Al-Qur\'an!'))
  ) : null;

  const bannerKhatamQuran = r.khatamQuran ? h('div', {class:'panel-apresiasi quran'},
    h('div', {style:'color:#0F766E;display:flex;align-items:center;flex:none'}, h('span', {html:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>'})),
    h('div', null,
      h('strong', {style:'color:#115E59;font-size:.95rem;display:block'}, 'Maa Syaa Allah! Khatam Al-Qur\'an 30 Juz'),
      h('p', {class:'kecil', style:'color:#0F766E;margin:2px 0 0'}, 'Telah menuntaskan tilawah Al-Qur\'an 30 Juz. Terus istiqomah membaca dan mentadabburi kalam-Nya.'))
  ) : null;

  // Form Setoran
  const formSetoran = buatFormSetoran({
    sumber: 'Rumah',
    level: lv,
    riwayat: p.riwayat || [],
    khatamIqro: r.khatamIqro,
    kirim: async d => {
      const q = await run('apiSimpanSetoran', state.identitas.nis, state.identitas.pin, d);
      state.siswaTabAktif = 'riwayat';
      toast('Setoran tersimpan. Menunggu verifikasi guru — cek di riwayat.');
      tampilSiswa(q);
    }
  });

  // Matriks: kunci halaman pakai frontier (resmi + pending), warna aktif tetap posisi resmi
  const lvPeta = levelEfektifUntukSetor(lv, p.riwayat || []);
  const matriksSiswa = renderMatriks(lvPeta, p.riwayat, (j, h) => {
    state.petaPilihJilid = j;
    state.petaPilihHal = h;
    state.siswaTabAktif = 'setor';
    tampilSiswa(p);
  });

  // ==========================================
  // TAB 1: CAPAIAN & PROGRES (BERANDA SANTRI)
  // ==========================================
    const jmlPending = Number(r.jumlahPending) || 0;
  const sisaHal = Number(r.sisaHalamanIqro) || 0;
  const estimasiHari = r.estimasiHariIqro;
  const targetM = Number(r.targetMingguan) || 5;
  const setorMinggu = Number(r.setorMingguIni != null ? r.setorMingguIni : r.tujuhHari) || 0;
  const targetSt = r.targetStatus || (setorMinggu >= targetM ? 'tercapai' : setorMinggu > 0 ? 'berjalan' : 'tertinggal');
  const isKelas9Iqro = (r.tingkatKelas === 9 || /IX|\b9\b/i.test(p.siswa.kelas || '')) && lv.tahap === 'iqro' && !r.khatamIqro;

  let barisSisa = null;
  if (r.khatamIqro || lv.tahap === 'quran') {
    barisSisa = h('div', {style:'margin-top:10px;padding:8px 12px;border-radius:10px;background:rgba(16,185,129,.2);border:1px solid rgba(16,185,129,.4);font-size:.88rem'},
      h('strong', null, r.khatamQuran ? 'Sudah Khatam Al-Qur\'an' : 'Sudah Lulus Iqro\' 6 — lanjut tilawah Al-Qur\'an')
    );
  } else if (sisaHal > 0) {
    barisSisa = h('div', {style:'margin-top:10px;padding:8px 12px;border-radius:10px;background:' + (isKelas9Iqro ? 'rgba(239,68,68,.2)' : 'rgba(255,255,255,.12)') + ';border:1px solid ' + (isKelas9Iqro ? 'rgba(248,113,113,.5)' : 'rgba(255,255,255,.2)') + ';font-size:.88rem'},
      h('div', null,
        h('span', {style:'opacity:.9'}, 'Posisi: '),
        h('strong', {style:'font-weight:800'}, lv.label || "Iqro'"),
        h('span', {style:'margin-left:8px'}, '• Sisa '),
        h('strong', {style:'font-weight:800'}, sisaHal + ' halaman'),
        estimasiHari != null ? h('span', {style:'opacity:.9'}, ' (~' + estimasiHari + ' hari jika 1 hal/hari)') : null
      ),
      isKelas9Iqro ? h('div', {style:'margin-top:4px;font-weight:700;font-size:.82rem'}, 'Syarat kelulusan MTs: selesaikan Iqro\' segera') : null
    );
  } else {
    barisSisa = h('div', {style:'margin-top:10px;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);font-size:.88rem'},
      h('span', {style:'opacity:.85'}, 'Posisi resmi: '),
      h('strong', {style:'font-weight:800'}, lv.label || (lv.tahap === 'quran' ? "Al-Qur'an" : "Iqro'")),
      jmlPending > 0 ? h('span', {style:'margin-left:8px;opacity:.9'}, '• ada antrean verifikasi') : null
    );
  }

  const SISWA_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  const heroCard = h('div', {class:'siswa-hero-card'},
    h('div', null,
      h('div', {style:'font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;opacity:.8;margin-bottom:4px'}, 'Portal Santri Tahsin Al-Qur\'an'),
      h('h1', {class:'siswa-hero-nama', text: p.siswa.nama}),
      h('div', {class:'siswa-hero-tags'},
        h('span', {class:'siswa-hero-tag'}, 'Kelas ' + p.siswa.kelas),
        h('span', {class:'siswa-hero-tag'}, 'NIS ' + p.siswa.nis),
        h('span', {class:'siswa-hero-tag'}, 'Pembimbing: ' + (p.siswa.namaGuru || 'Belum ditugaskan')),
        p.siswa.wali ? h('span', {class:'siswa-hero-tag'}, 'Wali: ' + p.siswa.wali) : null,
        jmlPending > 0 ? h('span', {
          class:'siswa-hero-tag',
          style:'background:rgba(251,191,36,.25);border:1px solid rgba(251,191,36,.55);color:#FEF3C7;font-weight:800'
        }, jmlPending + ' Menunggu Verifikasi') : null
      ),
      barisSisa,
      h('div', {style:'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:14px;font-size:.82rem;opacity:.95'},
        h('div', {style:'display:flex;align-items:center;gap:10px'},
          h('span', {text: 'Terakhir sinkron: ' + (state.waktuSync || 'Baru saja')}),
          h('button', {
            class:'tautan',
            type:'button',
            style:'color:#FFFFFF;text-decoration:underline;font-weight:700;font-size:.82rem;cursor:pointer;padding:0',
            text:'Segarkan',
            onclick: segarkanManual
          })
        ),
        h('button', {
          type:'button',
          style:'background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);color:#FFFFFF;font-weight:700;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:.82rem;display:inline-flex;align-items:center;gap:6px;transition:background .15s',
          text:'+ Setor Tilawah Hari Ini',
          onclick: () => { state.siswaTabAktif = 'setor'; tampilSiswa(p); }
        })
      )
    )
  );

  // Status Setoran Hari Ini
  const sudahSetorHariIni = r.hari7 && r.hari7.length && r.hari7[r.hari7.length - 1].ada;
  const bannerHariIni = h('div', {
    style: 'margin-top:14px;padding:12px 16px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;' +
           (sudahSetorHariIni ? 'background:#ECFDF5;border:1.5px solid #10B981;color:#065F46;' : 'background:#EFF6FF;border:1.5px solid #3B82F6;color:#1E40AF;')
  },
    h('div', {style:'display:flex;align-items:center;gap:10px'},
      h('span', {style:'display:inline-flex;align-items:center;flex:none', html: sudahSetorHariIni ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' : SB_ICONS.tahsin}),
      h('div', null,
        h('strong', {style:'font-size:.92rem;display:block'}, sudahSetorHariIni ? 'Alhamdulillah! Setoran Hari Ini Telah Tercatat' : 'Yuk Sempatkan Tilawah Hari Ini!'),
        h('span', {class:'kecil', style:'opacity:.9'}, sudahSetorHariIni ? 'Terima kasih telah istiqomah membaca Al-Qur\'an hari ini.' : 'Setoran tilawah mandiri di rumah langsung dipantau oleh Ustadz/Ustadzah pembimbing.')
      )
    ),
    !sudahSetorHariIni ? h('button', {
      class: 'tombol kecil',
      type: 'button',
      style: 'background:#1D4ED8;color:#FFF;border:none;border-radius:8px;padding:6px 14px;font-weight:700;cursor:pointer',
      onclick: () => { state.siswaTabAktif = 'setor'; tampilSiswa(p); }
    }, 'Setor Sekarang') : null
  );

  // Mini Stat Cards Santri (+ target mingguan & sisa Iqro')
  const warnaTarget = targetSt === 'tercapai' ? '#15803D' : targetSt === 'berjalan' ? '#B45309' : '#B91C1C';
  const bgTarget = targetSt === 'tercapai' ? '#F0FDF4' : targetSt === 'berjalan' ? '#FFFBEB' : '#FEF2F2';
  const borderTarget = targetSt === 'tercapai' ? '#86EFAC' : targetSt === 'berjalan' ? '#FCD34D' : '#FCA5A5';
  const labelTarget = targetSt === 'tercapai' ? 'Tercapai' : targetSt === 'berjalan' ? 'Berjalan' : 'Tertinggal';

  const miniStatsSantri = h('div', {
    style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:14px'
  },
    h('div', {class:'panel', style:'padding:10px 14px;margin:0;border:1px solid var(--garis);background:var(--putih)'},
      h('span', {class:'kecil', style:'color:var(--redup)'}, 'Sisa ke Lulus Iqro\''),
      h('b', {style:'display:block;font-size:1.25rem;color:' + (sisaHal > 0 ? 'var(--oranye-teks)' : 'var(--hijau)') + ';margin-top:2px'},
        r.khatamIqro || lv.tahap === 'quran' ? 'Selesai' : (sisaHal + ' hal'))
    ),
    h('div', {class:'panel', style:'padding:10px 14px;margin:0;border:1px solid ' + borderTarget + ';background:' + bgTarget},
      h('span', {class:'kecil', style:'color:' + warnaTarget}, 'Target Minggu (' + targetM + ' hari)'),
      h('b', {style:'display:block;font-size:1.15rem;color:' + warnaTarget + ';margin-top:2px'}, setorMinggu + '/' + targetM + ' · ' + labelTarget)
    ),
    h('div', {
      class:'panel',
      style:'padding:10px 14px;margin:0;border:1px solid ' + (jmlPending > 0 ? '#FCD34D' : 'var(--garis)') + ';background:' + (jmlPending > 0 ? '#FFFBEB' : 'var(--putih)')
    },
      h('span', {class:'kecil', style:'color:' + (jmlPending > 0 ? '#B45309' : 'var(--redup)')}, 'Menunggu Verifikasi'),
      h('b', {style:'display:block;font-size:1.35rem;color:' + (jmlPending > 0 ? '#B45309' : 'var(--ink)') + ';margin-top:2px'}, jmlPending + ' Antrean')
    ),
    h('div', {class:'panel', style:'padding:10px 14px;margin:0;border:1px solid var(--garis);background:var(--putih)'},
      h('span', {class:'kecil', style:'color:var(--redup)'}, 'Posisi Resmi'),
      h('b', {style:'display:block;font-size:1.05rem;color:var(--ungu);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'}, lv.label || (lv.tahap === 'quran' ? "Al-Qur'an" : "Iqro'"))
    )
  );

  const cardPosisi = h('div', {class:'siswa-card-section'},
    h('h2', {class:'siswa-card-title'},
      h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.tahsin}),
      h('span', {text:'Posisi Bacaan Terakhir'})
    ),
    posisiBesar(lv, r.khatamIqro, r.khatamQuran),
    bannerKhatamIqro,
    bannerKhatamQuran,
    jalur(lv),
    lv.tahap === 'iqro' ? h('div', {class:'progres'}, h('i', {style:'width:' + lv.pct + '%'})) : null,
    h('p', {class:'petunjuk', style:'margin-top:10px;font-weight:600'},
      lv.tahap === 'iqro'
        ? lv.pct + "% dari seluruh 6 jilid Iqro' telah diselesaikan."
        : "Jenjang Al-Qur'an (Juz " + (lv.juz || 1) + ")"
    )
  );

  const cardKeaktifan = h('div', {class:'siswa-card-section'},
    h('h2', {class:'siswa-card-title'},
      h('span', {style:'display:inline-flex;color:var(--oranye)', html: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>'}),
      h('span', {text:'Keaktifan Membaca di Rumah (7 Hari Terakhir)'})
    ),
    h('div', {class:'siswa-streak-box'},
      hariEl,
      h('p', {
        class:'petunjuk',
        style:'text-align:center;font-weight:600;margin:10px 0 0;color:var(--ink)',
        text: r.tujuhHari > 0
          ? 'Alhamdulillah, sudah menyetor ' + r.tujuhHari + ' dari 7 hari terakhir di rumah.'
          : 'Belum ada setoran minggu ini. Yuk sempatkan setor hari ini!'
      })
    ),
    (() => {
      const daftarC = ambilDaftarCatatanGuru(p);
      if (!daftarC.length) return null;
      return h('div', {style:'margin-top:16px;border-top:1px dashed var(--garis);padding-top:14px'},
        h('h3', {style:'font-size:.95rem;margin-bottom:10px;color:var(--ink);display:flex;align-items:center;gap:6px'},
          h('span', {style:'display:inline-flex;color:var(--biru)', html: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'}),
          h('span', {text:'Catatan Evaluasi Guru Pembimbing:'})
        ),
        daftarC.map(c => h('div', {
          class:'catatan-item',
          style:'background:#F8FAFC;border-left:3.5px solid var(--biru);border-radius:0 10px 10px 0;padding:10px 14px;margin-bottom:8px'
        },
          h('p', {style:'font-weight:600;color:var(--ink);margin:0 0 4px;font-style:italic', text: '\u201C' + c.catatan + '\u201D'}),
          h('small', {class:'kecil', style:'color:var(--redup)', text: (c.guru || 'Guru Pembimbing') + ' \u2022 ' + fmtTgl(c.tanggal) + (c.konteks ? ' (' + c.konteks + ')' : '')}))))
    })()
  );

  const shortcutGrid = h('div', {class:'siswa-shortcut-grid'},
    h('div', {
      class:'siswa-shortcut-card aksen-hijau',
      onclick: () => { state.siswaTabAktif = 'setor'; tampilSiswa(p); }
    },
      h('div', {class:'siswa-shortcut-ikon', html: SB_ICONS.setor}),
      h('div', {class:'siswa-shortcut-body'},
        h('h4', {text:'Catat Setoran Rumah'}),
        h('p', {text:'Kirim setoran tilawah mandiri hari ini bersama orang tua / wali.'})
      ),
      h('span', {class:'siswa-shortcut-arrow', html: SISWA_ARROW})
    ),
    h('div', {
      class:'siswa-shortcut-card aksen-biru',
      onclick: () => { state.siswaTabAktif = 'peta'; tampilSiswa(p); }
    },
      h('div', {class:'siswa-shortcut-ikon', html: SB_ICONS.peta}),
      h('div', {class:'siswa-shortcut-body'},
        h('h4', {text: lv.tahap === 'quran' ? 'Buka Tracker Al-Qur\'an' : 'Buka Peta 32 Kotak Iqro\''}),
        h('p', {text:'Pantau riwayat halaman & tandai capaian bacaan berikutnya.'})
      ),
      h('span', {class:'siswa-shortcut-arrow', html: SISWA_ARROW})
    )
  );

  // ==========================================
  // TAB 2: PETA PROGRES (32 KOTAK / 30 JUZ)
  // ==========================================
  const renderTabPeta = () => {
    return h('div', {class:'siswa-fade'},
      h('div', {class:'siswa-card-section'},
        h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px'},
          h('h2', {class:'siswa-card-title', style:'margin:0'},
            h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.peta}),
            h('span', {text: lv.tahap === 'quran' ? 'Tracker Tilawah Al-Qur\'an (30 Juz)' : 'Peta Progres 32 Halaman Iqro\''})
          ),
          h('button', {
            class:'tombol kecil garis',
            type:'button',
            onclick: () => { state.siswaTabAktif = 'setor'; tampilSiswa(p); }
          }, 'Catat Setoran')
        ),
        h('p', {class:'petunjuk', style:'margin-bottom:16px'},
          'Petunjuk: Anda dapat mengklik kotak nomor halaman untuk langsung mengisi formulir setoran.'
        ),
        matriksSiswa
      )
    );
  };

  // ==========================================
  // TAB 3: SETOR MANDIRI DI RUMAH
  // ==========================================
  const renderTabSetor = () => {
    return h('div', {class:'siswa-fade'},
      h('div', {class:'siswa-card-section panel', style:'background:var(--putih);border:1.5px solid var(--garis)'},
        h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px'},
          h('h2', {class:'siswa-card-title', style:'margin:0'},
            h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.setor}),
            h('span', {text:'Catat Setoran Bacaan di Rumah'})
          ),
          h('span', {class:'sumber-tag rumah', style:'font-size:.85rem;padding:4px 10px'}, 'Mandiri / Wali')
        ),
        h('p', {class:'petunjuk', style:'margin-bottom:16px'},
          'Catatan setoran mandiri di rumah akan langsung terekam dan dipantau oleh Guru Pembimbing (' + (p.siswa.namaGuru || 'Madrasah') + ').'
        ),
        formSetoran
      )
    );
  };

  // ==========================================
  // TAB 4: JEJAK REKAM & RIWAYAT SETORAN
  // ==========================================
  const renderTabRiwayat = () => {
    state.filterRiwayatSiswa = state.filterRiwayatSiswa || '';
    const riwayatList = (p.riwayat || []).filter(x => {
      if (state.filterRiwayatSiswa === 'Madrasah') return x.sumber === 'Madrasah';
      if (state.filterRiwayatSiswa === 'Rumah') return x.sumber === 'Rumah';
      return true;
    });

    const pillFilterRiwayat = h('div', {class:'pill-group', style:'margin:0 0 16px 0'},
      h('button', {
        class: 'pill-btn' + (state.filterRiwayatSiswa === '' ? ' aktif' : ''),
        type: 'button',
        text: 'Semua (' + (p.riwayat ? p.riwayat.length : 0) + ')',
        onclick: () => { state.filterRiwayatSiswa = ''; tampilSiswa(p); }
      }),
      h('button', {
        class: 'pill-btn' + (state.filterRiwayatSiswa === 'Madrasah' ? ' aktif' : ''),
        type: 'button',
        text: 'Madrasah (' + (p.riwayat ? p.riwayat.filter(x => x.sumber === 'Madrasah').length : 0) + ')',
        onclick: () => { state.filterRiwayatSiswa = 'Madrasah'; tampilSiswa(p); }
      }),
      h('button', {
        class: 'pill-btn' + (state.filterRiwayatSiswa === 'Rumah' ? ' aktif' : ''),
        type: 'button',
        text: 'Rumah (' + (p.riwayat ? p.riwayat.filter(x => x.sumber === 'Rumah').length : 0) + ')',
        onclick: () => { state.filterRiwayatSiswa = 'Rumah'; tampilSiswa(p); }
      })
    );

    const listRiwayatCards = riwayatList.map(x => {
      const pos = x.jenis === "Iqro'"
        ? "Iqro' " + x.jilid + ' hal. ' + x.halaman
        : x.surah + ' ayat ' + x.ayat + (x.juz ? ' (Juz ' + x.juz + ')' : '');

      const badgeSumber = x.sumber === 'Madrasah'
        ? h('span', {class:'sumber-tag madrasah'}, 'Madrasah')
        : h('span', {class:'sumber-tag rumah'}, 'Rumah');

      const st = getStatusSetoran(x);
      let badgeStatus = null;
      if (st === 'Pending') {
        badgeStatus = h('span', {
          style:'font-size:.72rem;font-weight:700;padding:2px 8px;border-radius:12px;background:#FEF3C7;color:#B45309;border:1px solid #FCD34D'
        }, 'Menunggu Verifikasi');
      } else if (st === 'Revisi') {
        badgeStatus = h('span', {
          style:'font-size:.72rem;font-weight:700;padding:2px 8px;border-radius:12px;background:#FEE2E2;color:#B91C1C;border:1px solid #FCA5A5'
        }, 'Perlu Diulang');
      } else {
        badgeStatus = h('span', {
          style:'font-size:.72rem;font-weight:700;padding:2px 8px;border-radius:12px;background:#DCFCE7;color:#15803D;border:1px solid #86EFAC'
        }, 'Disahkan');
      }

      const cSantri = ambilCatatanSantri(x);
      const cGuru   = ambilCatatanGuru(x);

      const bisaHapus = (st === 'Pending' && x.sumber === 'Rumah' && x.waktu);
      const tombolHapus = bisaHapus ? h('button', {
        type: 'button',
        class: 'tombol kecil',
        style: 'margin-top:8px;background:#FEF2F2;color:#B91C1C;border:1px solid #FCA5A5;font-size:.78rem;min-height:32px;padding:0 12px',
        text: 'Batal / Hapus Setoran',
        onclick: async () => {
          if (!confirm('Batalkan setoran ini?\n\n' + pos + '\nTanggal: ' + x.tanggal + '\n\nSetoran yang sudah diverifikasi guru tidak dapat dihapus.')) return;
          try {
            busy(true);
            const q = await run('apiHapusSetoranPending', state.identitas.nis, state.identitas.pin, x.waktu);
            state.siswaTabAktif = 'riwayat';
            tampilSiswa(q);
            toast('Setoran berhasil dibatalkan');
          } catch (e) {
            toast(e.message || 'Gagal membatalkan setoran');
          } finally {
            busy(false);
          }
        }
      }) : null;

      return h('div', {class:'siswa-riwayat-card'},
        h('div', {class:'siswa-riwayat-tgl'},
          h('strong', {text: tglPendek(x.tanggal)}),
          h('small', {text: hariDari(x.tanggal)})
        ),
        h('div', {style:'flex:1'},
          h('div', {style:'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap'},
            h('strong', {style:'font-size:1.05rem;color:var(--ink)', text: pos}),
            h('div', {style:'display:flex;align-items:center;gap:6px;flex-wrap:wrap'}, badgeSumber, badgeStatus)
          ),
          h('div', {class:'kecil', style:'margin-top:4px;color:var(--redup)'},
            h('span', {style:'font-weight:600;color:var(--ink)'}, x.kelancaran),
            h('span', {text: ' bersama ' + (x.pendamping || '').toLowerCase()})
          ),
          cSantri ? h('div', {class:'kecil', style:'font-style:italic;margin-top:6px;background:#F8FAFC;padding:6px 10px;border-radius:6px;border-left:2px solid var(--biru)'},
            h('span', {style:'font-weight:600;font-style:normal;color:var(--ink);display:block;margin-bottom:2px'}, 'Catatan Santri/Wali:'),
            h('span', {text: '"' + cSantri + '"'})
          ) : null,
          cGuru ? h('div', {class:'kecil', style:'margin-top:6px;background:' + (st === 'Revisi' ? '#FEF2F2' : '#F0FDF4') + ';padding:6px 10px;border-radius:6px;border-left:2px solid ' + (st === 'Revisi' ? '#DC2626' : '#16A34A')},
            h('span', {style:'font-weight:700;color:' + (st === 'Revisi' ? '#B91C1C' : '#15803D') + ';display:block;margin-bottom:2px'}, (st === 'Revisi' ? 'Catatan Guru (Revisi):' : 'Catatan Guru Pembimbing:')),
            h('span', {style:'color:var(--ink);font-style:italic', text: '"' + cGuru + '"'})
          ) : null,
          tombolHapus
        )
      );
    });

    return h('div', {class:'siswa-fade'},
      h('div', {class:'siswa-card-section'},
        h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px'},
          h('h2', {class:'siswa-card-title', style:'margin:0'},
            h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.riwayat}),
            h('span', {text:'Jejak Rekam & Riwayat Setoran'})
          ),
          h('button', {
            class:'tombol kecil garis',
            type:'button',
            onclick: () => { state.siswaTabAktif = 'setor'; tampilSiswa(p); }
          }, '+ Tambah Setoran')
        ),
        pillFilterRiwayat,
        listRiwayatCards.length
          ? h('div', null, listRiwayatCards)
          : h('div', {style:'text-align:center;padding:36px;color:var(--redup);background:#F8FAFC;border-radius:12px;border:1.5px dashed var(--garis)'},
              h('div', {style:'display:inline-flex;color:var(--redup);margin-bottom:8px', html: SB_ICONS.tahsin}),
              h('p', {style:'font-weight:600;margin:0'}, 'Belum ada riwayat setoran pada filter ini.')
            )
      )
    );
  };

  let kontenTab = null;
  if (tabAktif === 'peta') {
    kontenTab = renderTabPeta();
  } else if (tabAktif === 'setor') {
    kontenTab = renderTabSetor();
  } else if (tabAktif === 'riwayat') {
    kontenTab = renderTabRiwayat();
  } else if (tabAktif === 'tahfidz') {
    kontenTab = renderTabTahfidzSiswa(p);
  } else {
    // Ringkasan Kelulusan Paralel (Tahsin + Tahfidz)
    const tf = p.tahfidz && p.tahfidz.ringkasan ? p.tahfidz.ringkasan : null;
    const cardKelulusan = tf ? h('div', {class:'kelulusan-banner ' + (p.tahfidz.memenuhiSyaratKelulusan ? 'siap' : 'proses'), style:'margin-top:14px'},
      h('div', null,
        h('strong', {style:'font-size:.95rem;display:block'}, p.tahfidz.memenuhiSyaratKelulusan ? 'Memenuhi Syarat Kelulusan Tahsin & Tahfidz' : 'Progres Syarat Kelulusan MTsN 7 GK'),
        h('div', {style:'font-size:.82rem;opacity:.9;margin-top:3px'},
          'Tahsin: ' + (r.khatamIqro ? 'Lulus Iqro\' 6' : lv.label) +
          '  •  Tahfidz: ' + tf.lulusWajib + '/' + tf.targetWajib + ' Surah (Min. Al-Balad)' +
          (tf.juz1Terbuka ? '  •  Juz 1 Terbuka' : '')
        )
      ),
      h('button', {
        class:'tombol kecil',
        type:'button',
        style: p.tahfidz.memenuhiSyaratKelulusan ? 'background:rgba(255,255,255,.22);color:#fff;border:1px solid rgba(255,255,255,.5)' : '',
        onclick: () => { state.siswaTabAktif = 'tahfidz'; tampilSiswa(p); }
      }, 'Buka Tahfidz')
    ) : null;
    kontenTab = h('div', {class:'siswa-fade'},
      heroCard,
      cardKelulusan,
      bannerHariIni,
      cardPosisi,
      cardKeaktifan,
      shortcutGrid
    );
  }

  $('v-siswa').replaceChildren(h('article', {class:'halaman no-print', style:'max-width:900px;margin:0 auto;padding-top:6px'},
    kontenTab
  ));
  show('v-siswa'); window.scrollTo(0,0);
}


