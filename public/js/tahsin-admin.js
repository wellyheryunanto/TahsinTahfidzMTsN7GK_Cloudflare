// =====================================================================
//  TAMPILAN KEPALA MADRASAH / ADMIN (DASHBOARD EKSEKUTIF LENGKAP)
// =====================================================================

function tampilAdmin(p) {
  state.lastPaketAdmin = p;
  state.hariIni = p.hariIni; state.waktuSync = p.waktuSync || ''; state.ref = p.ref;
  const tabAktif = state.tabAdmin || 'monitoring';
  const isTahfidz = state.modeApp === 'tahfidz';

  // Sidebar: render menu & info user
  buatSidebar();
  renderMenuSidebar(MENU_ADMIN, tabAktif, (id) => switchTabAdmin(id, p));
  setSidebarUser(state.identitas ? state.identitas.Nama : 'Admin', 'Kepala Madrasah' + (isTahfidz ? ' • Tahfidz' : ''));
  setTopbarJudul((MENU_ADMIN.find(m => m.id === tabAktif)?.label || 'Panel Eksekutif Admin') + (isTahfidz && tabAktif === 'monitoring' ? ' — Tahfidz' : ''));
  document.body.classList.add('app-aktif');

  const totalSiswa = (p.siswa || []).length;
  const totalGuru = (p.guru || []).length;
  const isK9 = s => (s.tingkatKelas === 9) || /\bIX\b|(^|\D)9(\D|$)/i.test(s.kelas || '');
  const k9All = (p.siswa || []).filter(isK9);

  let adminHeroCard = null;
  if (isTahfidz) {
    const totalLulusBalad = (p.siswa || []).filter(s => s.lulusTahfidz).length;
    const totalJuz1 = (p.siswa || []).filter(s => s.tahfidz && s.tahfidz.juz1Terbuka).length;
    const totalMemenuhi = (p.siswa || []).filter(s => s.memenuhiSyaratKelulusan).length;
    const pctBalad = totalSiswa ? Math.round((totalLulusBalad / totalSiswa) * 100) : 0;
    const k9LulusT = k9All.filter(s => s.lulusTahfidz).length;
    const k9SisaT = k9All.length - k9LulusT;
    const pctK9T = k9All.length ? Math.round((k9LulusT / k9All.length) * 100) : 0;

    adminHeroCard = h('div', {class:'admin-hero-card no-print'},
      h('div', null,
        h('div', {style:'font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;opacity:.8;margin-bottom:4px'}, 'Sistem Informasi Tahfidz Al-Qur\'an — MTsN 7 Gunungkidul'),
        h('h1', {class:'admin-hero-nama', text: 'Panel Eksekutif Kepala Madrasah (Tahfidz)'}),
        h('div', {class:'admin-hero-tags'},
          h('span', {class:'admin-hero-tag'}, totalSiswa + ' Total Santri'),
          h('span', {class:'admin-hero-tag'}, totalGuru + ' Pembimbing'),
          h('span', {class:'admin-hero-tag'}, totalLulusBalad + ' Lulus Al-Balad (' + pctBalad + '%)'),
          h('span', {class:'admin-hero-tag'}, totalMemenuhi + ' Siap Lulus (Tahsin+Tahfidz)'),
          totalJuz1 > 0 ? h('span', {class:'admin-hero-tag'}, totalJuz1 + ' Juz 1 Terbuka') : null,
          h('span', {
            class:'admin-hero-tag',
            style: 'background:' + (pctK9T >= 80 ? 'rgba(16,185,129,.35)' : pctK9T >= 50 ? 'rgba(245,158,11,.35)' : 'rgba(239,68,68,.35)') +
                   ';border-color:rgba(255,255,255,.45);font-weight:800'
          }, 'Kelas 9 Lulus Al-Balad ' + pctK9T + '% (' + k9SisaT + ' sisa)')
        ),
        h('div', {style:'display:flex;align-items:center;gap:12px;margin-top:14px;font-size:.82rem;opacity:.9'},
          h('span', {text: 'Sinkronisasi terakhir: ' + (state.waktuSync || 'Baru saja')}),
          h('button', {
            class:'tautan', type:'button',
            style:'color:#FFFFFF;text-decoration:underline;font-weight:700;font-size:.82rem;cursor:pointer;padding:0',
            text:'Segarkan Data Admin',
            onclick: async () => {
              try {
                busy(true);
                const q = await run('apiPaketAdmin', state.identitas.NIP || state.identitas.ID_Guru, state.sandi);
                tampilAdmin(q);
              } catch (e) { toast(e.message); }
              finally { busy(false); }
            }
          })
        )
      )
    );
  } else {
    const totalKhatamIqro = (p.siswa || []).filter(s => s.khatamIqro).length;
    const totalQuran = (p.siswa || []).filter(s => s.level && s.level.tahap === 'quran').length;
    const pctKhatam = totalSiswa ? Math.round((totalKhatamIqro / totalSiswa) * 100) : 0;
    const k9Lulus = k9All.filter(s => s.khatamIqro || (s.level && s.level.tahap === 'quran')).length;
    const k9Masih = k9All.length - k9Lulus;
    const pctK9 = k9All.length ? Math.round((k9Lulus / k9All.length) * 100) : 0;

    adminHeroCard = h('div', {class:'admin-hero-card no-print'},
      h('div', null,
        h('div', {style:'font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;opacity:.8;margin-bottom:4px'}, 'Sistem Informasi Tahsin Al-Qur\'an — MTsN 7 Gunungkidul'),
        h('h1', {class:'admin-hero-nama', text: 'Panel Eksekutif Kepala Madrasah'}),
        h('div', {class:'admin-hero-tags'},
          h('span', {class:'admin-hero-tag'}, totalSiswa + ' Total Santri'),
          h('span', {class:'admin-hero-tag'}, totalGuru + ' Guru Pembimbing'),
          h('span', {class:'admin-hero-tag'}, totalKhatamIqro + ' Lulus Iqro (' + pctKhatam + '%)'),
          h('span', {class:'admin-hero-tag'}, totalQuran + ' Tilawah Al-Qur\'an'),
          h('span', {
            class:'admin-hero-tag',
            style: 'background:' + (pctK9 >= 80 ? 'rgba(16,185,129,.35)' : pctK9 >= 50 ? 'rgba(245,158,11,.35)' : 'rgba(239,68,68,.35)') +
                   ';border-color:rgba(255,255,255,.45);font-weight:800'
          }, 'Kelas 9 Lulus Iqro\' ' + pctK9 + '% (' + k9Masih + ' sisa)')
        ),
        h('div', {style:'display:flex;align-items:center;gap:12px;margin-top:14px;font-size:.82rem;opacity:.9'},
          h('span', {text: 'Sinkronisasi terakhir: ' + (state.waktuSync || 'Baru saja')}),
          h('button', {
            class:'tautan',
            type:'button',
            style:'color:#FFFFFF;text-decoration:underline;font-weight:700;font-size:.82rem;cursor:pointer;padding:0',
            text:'Segarkan Data Admin',
            onclick: async () => {
              try {
                busy(true);
                const q = await run('apiPaketAdmin', state.identitas.NIP || state.identitas.ID_Guru, state.sandi);
                tampilAdmin(q);
              } catch (e) { toast(e.message); }
              finally { busy(false); }
            }
          })
        )
      )
    );
  }

  const wadah = h('div', {id:'admin-konten', style:'margin-top:16px'});
  if (tabAktif === 'monitoring') {
    $('v-admin').replaceChildren(adminHeroCard, wadah);
  } else {
    $('v-admin').replaceChildren(wadah);
  }
  renderTabAdmin(tabAktif, p);
  show('v-admin'); window.scrollTo(0,0);
}

function switchTabAdmin(tab, p) {
  state.tabAdmin = tab;
  tampilAdmin(p);
}


function renderTabAdmin(tab, p) {
  const el = $('admin-konten');
  el.classList.remove('admin-konten-fade');
  requestAnimationFrame(() => el.classList.add('admin-konten-fade'));
  if (tab === 'monitoring') {
    if (state.modeApp === 'tahfidz') renderMonitoringAdminTahfidz(el, p);
    else renderMonitoringAdmin(el, p);
  }
  else if (tab === 'halaqah') renderHalaqahAdmin(el, p);
  else if (tab === 'plotting') renderPlottingAdmin(el, p);
  else if (tab === 'kelola') renderKelolaAdmin(el, p);
  else if (tab === 'cetak') renderCetakAdmin(el, p);
}

// Modal Antrean Kirim WA Batch (Bebas Pop-up Blocker & Gratis)
function bukaModalBatchWA(p, daftarNis) {
  const targetSiswa = p.siswa.filter(s => daftarNis.includes(s.nis))
    .sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama));
  if (!targetSiswa.length) return;

  let indexAntrean = 0;

  const renderAntrean = () => {
    if (indexAntrean >= targetSiswa.length) {
      $('modal').replaceChildren(h('div', {class:'lembar', style:'max-width:480px;text-align:center;padding:28px 20px'},
        h('div', {style:'display:inline-flex;color:var(--hijau);margin-bottom:10px', html:'<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'}),
        h('h2', {text:'Pengiriman WA Selesai!'}),
        h('p', {class:'petunjuk', style:'margin:10px 0 20px', text:'Seluruh ' + targetSiswa.length + ' wali siswa yang dipilih telah selesai diproses.'}),
        h('button', {class:'tombol blok-penuh', type:'button', text:'Selesai & Tutup', onclick: () => {
          state.terpilihPerhatianSet.clear();
          tutupModal();
          const el = $('admin-konten');
          if (el) renderMonitoringAdmin(el, p);
        }})));
      return;
    }

    const s = targetSiswa[indexAntrean];
    let nomor = String(s.noWali || '').replace(/\D/g, '');
    if (nomor.startsWith('0')) nomor = '62' + nomor.slice(1);
    else if (nomor.startsWith('8')) nomor = '62' + nomor;

    const isKelas9 = (s.alasan || '').toLowerCase().includes('kelas 9') || (s.alasan || '').toLowerCase().includes('kelas ix');
    let pesan = '';
    if (isKelas9) {
      pesan = 'Assalamu\'alaikum Bpk/Ibu wali dari ananda *' + s.nama + '* di MTsN 7 Gunungkidul. Mengingat ananda saat ini sudah berada di kelas 9 dan capaian tahsin masih di *' + s.level.label + '*, kami mohon kerja samanya untuk menambah intensitas membaca di rumah nggih agar target khatam Iqro\' tuntas sebelum kelulusan. Terima kasih atas perhatian dan dukungannya.';
    } else {
      pesan = 'Assalamu\'alaikum Bpk/Ibu wali dari ananda *' + s.nama + '* di MTsN 7 Gunungkidul. Semoga keluarga selalu sehat. Kami mengingatkan agar ananda dapat disempatkan menyetor bacaan tahsin di rumah nggih. Posisi bacaan ananda saat ini: *' + s.level.label + '*. Terima kasih atas dukungannya.';
    }

    const taPesan = h('textarea', {style:'font-size:.85rem;min-height:90px;margin-top:6px;width:100%'}, pesan);

    const barProgress = h('div', {style:'background:#E2E8F0;border-radius:6px;height:8px;margin:10px 0;overflow:hidden'},
      h('div', {style:'background:var(--hijau);height:100%;width:' + Math.round(((indexAntrean + 1) / targetSiswa.length) * 100) + '%;transition:width .2s'}));

    const infoNomor = nomor
      ? h('span', {style:'color:var(--hijau-tua);font-weight:700'}, 'WA: +' + nomor)
      : h('span', {style:'color:var(--merah);font-weight:700'}, 'Nomor WA Belum Ada');

    const isiModal = h('div', {class:'lembar', style:'max-width:540px'},
      h('div', {class:'lembar-atas'},
        h('div', null,
          h('h2', {text:'Kirim WA Wali Berurutan'}),
          h('div', {class:'kecil', text:'Antrean ' + (indexAntrean + 1) + ' dari ' + targetSiswa.length + ' Wali Siswa'})),
        h('button', {class:'tombol garis kecil', type:'button', text:'Tutup', onclick:tutupModal})),
      barProgress,
      h('div', {class:'panel', style:'background:var(--biru-50);border:1px solid var(--biru-100);margin:12px 0;padding:12px'},
        h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px'},
          h('strong', {style:'font-size:1.05rem', text:s.nama + ' (' + s.kelas + ')'}),
          infoNomor),
        h('div', {class:'kecil', style:'margin-top:4px'}, 'Pembimbing: ' + s.namaGuru + ' • Posisi: ' + s.level.label),
        s.alasan ? h('div', {class:'kecil', style:'color:var(--oranye-teks);font-weight:600;margin-top:4px'}, 'Catatan: ' + s.alasan) : null),
      h('div', {class:'bidang'},
        h('label', {class:'judul', text:'Teks Pesan (Dapat Disesuaikan):'}),
        taPesan),
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:8px'},
        h('button', {class:'tombol garis kecil', type:'button', text:'Lewati Siswa Ini ⏭', onclick: () => {
          indexAntrean++;
          renderAntrean();
        }}),
        h('button', {
          class:'tombol',
          type:'button',
          style:'background:var(--hijau);border-color:var(--hijau)',
          disabled: !nomor,
          onclick: () => {
            const finalPesan = taPesan.value || pesan;
            window.open('https://wa.me/' + nomor + '?text=' + encodeURIComponent(finalPesan), '_blank');
            indexAntrean++;
            renderAntrean();
          }
        }, 'Buka WA & Kirim (' + (indexAntrean + 1) + '/' + targetSiswa.length + ')'))
    );

    $('modal').replaceChildren(isiModal);
    $('modal').hidden = false;
    document.body.style.overflow = 'hidden';
  };

  renderAntrean();
}

// 1. Tab Monitoring Eksekutif
function buildPanelRincianKartu(siswaList, judulKartu, klsFilter, onTutup) {
  // Input pencarian
  const inCariKartu = h('input', {
    type:'search',
    placeholder:'Cari nama, kelas, NIS, pembimbing...',
    style:'font-size:.84rem;padding:6px 12px 6px 34px;height:35px;border:1px solid var(--garis);border-radius:20px;background:#FFF;width:100%;box-sizing:border-box;outline:none;transition:border-color .15s,box-shadow .15s'
  });
  inCariKartu.addEventListener('focus', () => {
    inCariKartu.style.borderColor = 'var(--biru)';
    inCariKartu.style.boxShadow = '0 0 0 3px rgba(37,99,235,.12)';
  });
  inCariKartu.addEventListener('blur', () => {
    inCariKartu.style.borderColor = 'var(--garis)';
    inCariKartu.style.boxShadow = 'none';
  });

  const wadahCari = h('div', {style:'position:relative;display:flex;align-items:center;min-width:200px;max-width:340px;flex:1'},
    h('span', {style:'position:absolute;left:11px;pointer-events:none;font-size:.85rem;color:var(--redup);line-height:1'}, ''),
    inCariKartu
  );

  const wadahList = h('div', {
    style:'max-height:320px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:4px;margin-top:10px'
  });
  const wadahStatus = h('div');

  const renderList = () => {
    const q = inCariKartu.value.trim().toLowerCase();
    const filtered = siswaList.filter(s => {
      if (!q) return true;
      const nama = String(s.nama || '').toLowerCase();
      const nis  = String(s.nis  || '').toLowerCase();
      const kls  = String(s.kelas || '').toLowerCase();
      const guru = String(s.namaGuru || '').toLowerCase();
      return nama.includes(q) || nis.includes(q) || kls.includes(q) || guru.includes(q);
    }).sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama));

    if (filtered.length === 0) {
      wadahList.replaceChildren(
        h('div', {style:'text-align:center;padding:24px 14px;background:#F8FAFC;border-radius:10px;border:1px dashed var(--garis);color:var(--redup)'},
          h('p', {style:'font-weight:600;margin-bottom:6px', text: q ? 'Tidak ditemukan siswa yang cocok.' : 'Tidak ada siswa pada kategori ini.'}),
          q ? h('button', {class:'tautan kecil', type:'button', style:'text-decoration:underline;color:var(--biru)', text:'Bersihkan Pencarian', onclick:() => { inCariKartu.value=''; renderList(); inCariKartu.focus(); }}) : null
        )
      );
    } else {
      const items = filtered.map(s =>
        h('div', {style:'display:flex;justify-content:space-between;align-items:center;background:#FFF;padding:9px 13px;border-radius:10px;border:1px solid var(--garis);flex-wrap:wrap;gap:6px'},
          h('div', null,
            h('div', {style:'display:flex;align-items:center;flex-wrap:wrap;gap:7px'},
              h('strong', {style:'cursor:pointer;color:var(--biru);text-decoration:underline', title:'Klik untuk melihat riwayat setoran & detail siswa', text:s.nama + ' (' + s.kelas + ')', onclick:() => bukaModalSiswa(s.nis)}),
              h('span', {class:'tag', text:s.level.label})),
            h('div', {class:'kecil', style:'margin-top:2px', text:'Pembimbing: ' + s.namaGuru + ' • Setor rumah: ' + s.tujuhHari + '/7 hari (' + STATUS_LABEL[s.status] + ')'})),
          h('button', {class:'tombol wa-sm', type:'button', text:'WA Wali', onclick:() => kirimWA(s.noWali, s.nama, s.status, s.level.label)})
        )
      );
      wadahList.replaceChildren(...items);
    }

    wadahStatus.replaceChildren(
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;padding-top:8px;border-top:1px dashed var(--garis)'},
        h('span', {class:'kecil', style:'font-weight:600'},
          'Menampilkan ' + filtered.length + ' dari ' + siswaList.length + ' siswa' + (klsFilter ? ' • Kelas ' + klsFilter : '')),
        filtered.length > 4 ? h('span', {class:'kecil', style:'color:var(--redup)'}, 'Gulir / scroll kotak di atas untuk melihat semua') : null
      )
    );
  };

  inCariKartu.addEventListener('input', debounce(renderList, 130));
  renderList();

  return h('div', {
    style:'margin-top:16px;background:#F8FAFC;border:1.5px solid var(--biru-100);border-radius:14px;padding:14px;animation:fadeInDown .18s ease'
  },
    h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px'},
      h('div', {style:'display:flex;align-items:center;gap:8px'},
        h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.cetak}),
        h('strong', {style:'font-size:1rem;color:var(--biru-tua)'},
          judulKartu + ' — ' + siswaList.length + ' Siswa' + (klsFilter ? ' • Kelas ' + klsFilter : ''))),
      h('button', {class:'tombol garis kecil', type:'button', text:'Tutup Rincian', onclick: onTutup})
    ),
    wadahCari,
    wadahList,
    wadahStatus
  );
}

function renderMonitoringAdmin(el, p) {
  // Filter Kelas — digunakan oleh semua elemen dashboard
  const daftarKelasSiswa = Array.from(new Set(p.siswa.map(s => s.kelas).filter(Boolean)))
    .sort(bandingKelas);

  const siswaGrafik = state.filterKelasGrafik
    ? p.siswa.filter(s => s.kelas === state.filterKelasGrafik)
    : p.siswa;

  // --- Hitung statistik kartu dari siswaGrafik (mengikuti filter kelas) ---
  const total       = siswaGrafik.length;
  const khatamIqro  = siswaGrafik.filter(s => s.khatamIqro).length;
  const khatamQuran = siswaGrafik.filter(s => s.khatamQuran).length;
  const quranMembaca= siswaGrafik.filter(s => s.level.tahap === 'quran').length;
  const aktif       = siswaGrafik.filter(s => s.tujuhHari > 0).length;
  const pctIqro     = total ? Math.round((khatamIqro  / total) * 100) : 0;
  const pctAktif    = total ? Math.round((aktif        / total) * 100) : 0;

  // KPI utama: % Kelas 9 sudah lulus Iqro' (syarat kelulusan MTs)
  const isKelas9Fn = s => (s.tingkatKelas === 9) || /\bIX\b|(^|\D)9(\D|$)/i.test(s.kelas || '');
  const kelas9All = siswaGrafik.filter(isKelas9Fn);
  const kelas9LulusIqro = kelas9All.filter(s => s.khatamIqro || (s.level && s.level.tahap === 'quran')).length;
  const kelas9MasihIqro = kelas9All.filter(s => s.level && s.level.tahap === 'iqro' && !s.khatamIqro).length;
  const pctKelas9LulusIqro = kelas9All.length ? Math.round((kelas9LulusIqro / kelas9All.length) * 100) : 0;

  const dist = [0, 0, 0, 0, 0, 0, 0];
  siswaGrafik.forEach(s => { dist[idxLangkah(s.level)]++; });
  const maksDist = Math.max(1, ...dist);

  // --- Bar Filter Kelas (dipindah ke paling atas) ---
  const selFilterKelasGrafik = h('select', {
    class: 'sel-ukuran-hal',
    style: 'width:auto;cursor:pointer',
    onchange: () => {
      state.filterKelasGrafik = selFilterKelasGrafik.value;
      state.batangGrafikTerpilih = null;
      state.kartuDashboardAktif = null;
      renderMonitoringAdmin(el, p);
    }
  },
    h('option', {value:'', text:'Semua Kelas (' + p.siswa.length + ' Siswa)', selected: !state.filterKelasGrafik}),
    daftarKelasSiswa.map(k => {
      const jmlK = p.siswa.filter(s => s.kelas === k).length;
      return h('option', {value:k, text:'Kelas ' + k + ' (' + jmlK + ' siswa)', selected: state.filterKelasGrafik === k});
    })
  );

  // Bar Filter Kelas — ditampilkan di atas kartu (paling atas dashboard)
  const barFilterKelas = h('div', {
    style:'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:18px;padding:8px 14px;background:#F8FAFC;border:1.5px solid var(--garis);border-radius:12px'
  },
    h('div', {style:'display:flex;align-items:center;gap:6px'},
      h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.kelola}),
      h('span', {class:'kecil', style:'font-weight:700;color:var(--ink)'}, 'Filter Kelas:')),
    h('div', {style:'display:flex;align-items:center;gap:8px;flex-wrap:nowrap'},
      selFilterKelasGrafik,
      state.filterKelasGrafik
        ? h('button', {
            class:'tombol garis kecil', type:'button',
            style:'font-size:.8rem;padding:5px 10px;white-space:nowrap;flex-shrink:0',
            text:'Reset',
            onclick: () => {
              state.filterKelasGrafik = '';
              state.batangGrafikTerpilih = null;
              state.kartuDashboardAktif = null;
              renderMonitoringAdmin(el, p);
            }
          })
        : null
    )
  );

  const kolGrafikList = dist.map((n, i) => {
    const aktifBatang = state.batangGrafikTerpilih === i;
    return h('div', {
      class:'kol-grafik' + (aktifBatang ? ' aktif' : ''),
      title:'Klik untuk melihat rincian ' + n + ' siswa di ' + LANGKAH[i],
      onclick: () => {
        state.batangGrafikTerpilih = (state.batangGrafikTerpilih === i ? null : i);
        state.kartuDashboardAktif = null;  // tutup panel kartu saat batang grafik diklik
        renderMonitoringAdmin(el, p);
      }
    },
      h('b', {style:'font-size:.9rem' + (aktifBatang ? ';color:var(--biru)' : ''), text:n}),
      h('div', {class:'area-batang'},
        h('div', {class:'batang-isi' + (i === 6 ? ' quran' : ''), style:'height:' + (n ? Math.max(8, (n / maksDist) * 100) : 0) + '%'}))
    );
  });

  // Panel Rincian Siswa pada Batang yang Diklik
  let panelRincianBatang = null;
  if (state.batangGrafikTerpilih !== null) {
    const idxB = state.batangGrafikTerpilih;
    const labelTahap = LANGKAH[idxB];
    const siswaBatang = siswaGrafik.filter(s => idxLangkah(s.level) === idxB)
      .sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama));

    panelRincianBatang = h('div', {
      style:'margin-top:16px;background:#F8FAFC;border:1.5px solid var(--biru-100);border-radius:12px;padding:14px'
    },
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px'},
        h('div', {style:'display:flex;align-items:center;gap:8px'},
          h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.monitoring}),
          h('strong', {style:'font-size:1rem;color:var(--biru-tua)', text:'Daftar Siswa di Tahap ' + labelTahap + ' (' + siswaBatang.length + ' Siswa' + (state.filterKelasGrafik ? ' • Kelas ' + state.filterKelasGrafik : '') + ')'})),
        h('button', {
          class:'tombol garis kecil',
          type:'button',
          text:'Tutup Rincian',
          onclick: () => {
            state.batangGrafikTerpilih = null;
            renderMonitoringAdmin(el, p);
          }
        })
      ),
      siswaBatang.length ? h('div', {style:'max-height:300px;overflow-y:auto;display:flex;flex-direction:column;gap:8px'},
        siswaBatang.map(s => h('div', {style:'display:flex;justify-content:space-between;align-items:center;background:#FFF;padding:8px 12px;border-radius:8px;border:1px solid var(--garis);flex-wrap:wrap;gap:6px'},
          h('div', null,
            h('div', {style:'display:flex;align-items:center;gap:6px'},
              h('strong', {style:'cursor:pointer;color:var(--biru);text-decoration:underline', title:'Klik untuk melihat riwayat setoran', text:s.nama + ' (' + s.kelas + ')', onclick:() => bukaModalSiswa(s.nis)}),
              h('span', {class:'tag', text:s.level.label})),
            h('div', {class:'kecil', text:'Pembimbing: ' + s.namaGuru + ' • Setor rumah: ' + s.tujuhHari + '/7 hari (' + STATUS_LABEL[s.status] + ')'})),
          h('button', {class:'tombol wa-sm', type:'button', text:'WA Wali', onclick:() => kirimWA(s.noWali, s.nama, s.status, s.level.label)})))
      ) : h('p', {class:'kecil', style:'text-align:center;padding:10px', text:'Tidak ada siswa pada tahap ini.'})
    );
  }

  // Tabel Rekap Kinerja Tim Guru (Opsi A: Menyesuaikan Filter Kelas pada Grafik)
  const klsFilter = state.filterKelasGrafik;
  const guruList = p.guru.map(g => {
    const muridKelas = klsFilter ? g.siswa.filter(s => s.kelas === klsFilter) : g.siswa;
    const jmlSiswa = muridKelas.length;
    const khatamI = muridKelas.filter(s => s.khatamIqro).length;
    const khatamQ = muridKelas.filter(s => s.khatamQuran).length;
    const jmlRutin = muridKelas.filter(s => s.status === 'aktif').length;
    const pctGuru = jmlSiswa ? Math.round((jmlRutin / jmlSiswa) * 100) : 0;
    return {
      guru: g,
      murid: muridKelas,
      jmlSiswa: jmlSiswa,
      khatamI: khatamI,
      khatamQ: khatamQ,
      jmlRutin: jmlRutin,
      pctGuru: pctGuru
    };
  }).filter(item => !klsFilter || item.jmlSiswa > 0);

  const barisGuru = guruList.length ? guruList.map(item => {
    const g = item.guru;
    return h('tr', null,
      h('td', null, h('strong', {text:g.nama}), h('div', {class:'kecil', text:'NIP: ' + (g.nip || '—')})),
      h('td', {style:'text-align:center'}, h('span', {class:'tag', text: item.jmlSiswa + ' Siswa'})),
      h('td', {style:'text-align:center'}, h('b', {style:'color:var(--emas)', text:item.khatamI})),
      h('td', {style:'text-align:center'}, h('b', {style:'color:var(--ungu)', text:item.khatamQ})),
      h('td', {style:'text-align:center'}, item.pctGuru + '% (' + item.jmlRutin + ' rutin)'),
      h('td', null, h('div', {style:'display:flex;flex-wrap:wrap;gap:4px'},
        item.murid.slice().sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama)).map(s => h('span', {class:'status ' + s.status, style:'font-size:.75rem;cursor:pointer', onclick:() => bukaModalSiswa(s.nis)}, s.nama.split(' ')[0])))));
  }) : [
    h('tr', null, h('td', {colspan:6, style:'text-align:center;padding:16px;color:var(--redup)'}, 'Tidak ada guru pembimbing yang membimbing siswa di kelas ini.'))
  ];

  const isKelas9Iqro = s => {
    const al = (s.alasan || '').toLowerCase();
    if (al.includes('kelas 9') || al.includes('kelas ix')) return true;
    const k = (s.kelas || '').toUpperCase().trim();
    const is9 = /\bIX\b/.test(k) || /(^|\D)9(\D|$)/.test(k);
    return is9 && s.level && s.level.tahap === 'iqro' && !s.khatamIqro;
  };

  p.siswa.forEach(s => {
    if (isKelas9Iqro(s)) {
      s.perhatian = true;
      const posLabel = s.level && s.level.label ? s.level.label : "Iqro'";
      const al = (s.alasan || '').toLowerCase();
      if (!al.includes('kelas 9') && !al.includes('kelas ix')) {
        s.alasan = s.alasan ? s.alasan + "; Kelas 9 masih di " + posLabel : "Kelas 9 masih di " + posLabel;
      }
    }
  });

  // Data Perhatian Khusus (Menyesuaikan Filter Kelas pada Grafik)
  const siswaPerhatianSemua = siswaGrafik.filter(s => s.perhatian);
  let panelPerhatian = null;

  if (siswaPerhatianSemua.length > 0) {
    const wadahFilterTabs = h('div', {style:'display:flex;flex-wrap:wrap;gap:6px;align-items:center'});
    const wadahAksiBatch = h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin:8px 0 10px;padding:6px 2px'});
    const wadahListSiswa = h('div', {
      style:'max-height:340px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:4px'
    });
    const wadahStatusJumlah = h('div');

    // Input Pencarian Modern Pill-Style dengan Ikon
    const inCariPerhatian = h('input', {
      type:'search',
      placeholder:'Cari nama siswa, kelas, NIS...',
      value: state.cariPerhatianAdmin || '',
      style:'font-size:.84rem;padding:6px 12px 6px 34px;height:35px;border:1px solid #FED7AA;border-radius:20px;background:#FFF;width:100%;box-sizing:border-box;outline:none;transition:border-color .15s, box-shadow .15s'
    });
    inCariPerhatian.addEventListener('focus', () => {
      inCariPerhatian.style.borderColor = 'var(--biru)';
      inCariPerhatian.style.boxShadow = '0 0 0 3px rgba(37,99,235,.12)';
    });
    inCariPerhatian.addEventListener('blur', () => {
      inCariPerhatian.style.borderColor = '#FED7AA';
      inCariPerhatian.style.boxShadow = 'none';
    });

    const wadahCari = h('div', {style:'position:relative;display:flex;align-items:center;min-width:210px;max-width:320px;flex:1'},
      h('span', {style:'position:absolute;left:11px;pointer-events:none;font-size:.85rem;color:var(--redup);line-height:1'}, ''),
      inCariPerhatian
    );

    const barToolbar = h('div', {
      style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin:12px 0;padding:8px 12px;background:#FFF;border:1px solid var(--oranye-100);border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,0.03)'
    },
      wadahFilterTabs,
      wadahCari
    );

    const updatePerhatian = () => {
      const filterAlasan = state.filterAlasanPerhatian || '';
      const q = (state.cariPerhatianAdmin || '').trim().toLowerCase();

      const countPasif = siswaPerhatianSemua.filter(s => {
        const al = (s.alasan || '').toLowerCase();
        return al.includes('hari') || al.includes('pasif') || al.includes('belum');
      }).length;
      const countKelas9 = siswaPerhatianSemua.filter(isKelas9Iqro).length;

      // Filter Data Siswa Perhatian
      const filtered = siswaPerhatianSemua.filter(s => {
        if (filterAlasan === 'pasif') {
          const al = (s.alasan || '').toLowerCase();
          if (!al.includes('hari') && !al.includes('pasif') && !al.includes('belum')) return false;
        } else if (filterAlasan === 'kelas9') {
          if (!isKelas9Iqro(s)) return false;
        }
        if (q) {
          const nama = String(s.nama || '').toLowerCase();
          const nis = String(s.nis || '').toLowerCase();
          const kls = String(s.kelas || '').toLowerCase();
          const guru = String(s.namaGuru || '').toLowerCase();
          const alasan = String(s.alasan || '').toLowerCase();
          if (!nama.includes(q) && !nis.includes(q) && !kls.includes(q) && !guru.includes(q) && !alasan.includes(q)) {
            return false;
          }
        }
        return true;
      }).sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama));

      // 1. Render Tab Filter Alasan
      wadahFilterTabs.replaceChildren(
        h('button', {
          type:'button',
          class:'pill-btn' + (filterAlasan === '' ? ' aktif' : ''),
          style:'font-size:.8rem;padding:4px 10px',
          text:'Semua (' + siswaPerhatianSemua.length + ')',
          onclick: () => { state.filterAlasanPerhatian = ''; updatePerhatian(); }
        }),
        h('button', {
          type:'button',
          class:'pill-btn' + (filterAlasan === 'pasif' ? ' aktif' : ''),
          style:'font-size:.8rem;padding:4px 10px',
          text:'Pasif > 7 Hari (' + countPasif + ')',
          onclick: () => { state.filterAlasanPerhatian = 'pasif'; updatePerhatian(); }
        }),
        h('button', {
          type:'button',
          class:'pill-btn' + (filterAlasan === 'kelas9' ? ' aktif' : ''),
          style:'font-size:.8rem;padding:4px 10px',
          text:'Kelas 9 di Iqro\' (' + countKelas9 + ')',
          onclick: () => { state.filterAlasanPerhatian = 'kelas9'; updatePerhatian(); }
        })
      );

      // 2. Render Kontrol Batch WA
      const terpilihSet = state.terpilihPerhatianSet;
      const semuaTercentang = filtered.length > 0 && filtered.every(s => terpilihSet.has(s.nis));

      const btnToggleSemua = h('button', {
        class:'tautan',
        type:'button',
        style:'font-size:.8rem;padding:0;text-decoration:underline',
        text: semuaTercentang ? 'Batal Centang' : 'Centang Semua (' + filtered.length + ' Siswa)',
        onclick: () => {
          filtered.forEach(s => {
            if (semuaTercentang) terpilihSet.delete(s.nis);
            else terpilihSet.add(s.nis);
          });
          updatePerhatian();
        }
      });

      const btnBatchWA = h('button', {
        class:'tombol wa-sm',
        type:'button',
        disabled: terpilihSet.size === 0,
        style: terpilihSet.size === 0 ? 'opacity:.55;cursor:not-allowed' : '',
        onclick: () => {
          if (terpilihSet.size === 0) return;
          bukaModalBatchWA(p, Array.from(terpilihSet));
        }
      }, 'Hubungi (' + terpilihSet.size + ') Wali via WA');

      wadahAksiBatch.replaceChildren(btnToggleSemua, btnBatchWA);

      // 3. Render Daftar Siswa (Format Scroll Bersih)
      if (filtered.length === 0) {
        wadahListSiswa.replaceChildren(
          h('div', {style:'text-align:center;padding:24px 14px;background:#FFF;border-radius:10px;border:1px dashed var(--oranye-100);color:var(--redup)'},
            h('p', {style:'font-weight:600;margin-bottom:6px', text: q ? 'Tidak ditemukan siswa yang cocok dengan "' + (state.cariPerhatianAdmin || '') + '"' : 'Tidak ada siswa pada filter ini.'}),
            q ? h('button', {
              class:'tautan kecil',
              type:'button',
              style:'text-decoration:underline;color:var(--biru)',
              text:'Bersihkan Pencarian',
              onclick: () => {
                inCariPerhatian.value = '';
                state.cariPerhatianAdmin = '';
                updatePerhatian();
                inCariPerhatian.focus();
              }
            }) : null
          )
        );
      } else {
        wadahListSiswa.replaceChildren(
          ...filtered.map(s => {
            const tercentang = terpilihSet.has(s.nis);
            const chk = h('input', {
              type:'checkbox',
              checked: tercentang,
              style:'width:18px;height:18px;cursor:pointer',
              onchange: () => {
                if (chk.checked) terpilihSet.add(s.nis);
                else terpilihSet.delete(s.nis);
                updatePerhatian();
              }
            });

            return h('div', {style:'display:flex;justify-content:space-between;align-items:center;background:#FFF;padding:10px 14px;border-radius:10px;border:1px solid var(--oranye-100);flex-wrap:wrap;gap:8px'},
              h('div', {style:'display:flex;align-items:center;gap:10px'},
                chk,
                h('div', null,
                  h('div', {style:'display:flex;align-items:center;flex-wrap:wrap;gap:8px'},
                    h('strong', {style:'cursor:pointer;color:var(--biru);text-decoration:underline', title:'Klik untuk melihat riwayat setoran & detail siswa', text:s.nama + ' (' + s.kelas + ')', onclick:() => bukaModalSiswa(s.nis)}),
                    h('span', {class:'tag', style:'font-weight:700;background:var(--emas-bg);color:var(--oranye-teks);border:1px solid #FCD34D;font-size:.78rem;padding:2px 8px'}, s.level && s.level.label ? s.level.label : 'Iqro')),
                  h('div', {class:'kecil', style:'margin-top:2px', text:'Pembimbing: ' + s.namaGuru + ' • ' + s.alasan}))),
              h('button', {class:'tombol wa-sm', type:'button', text:'WA Wali', onclick:() => kirimWA(s.noWali, s.nama, s.status, s.level.label)}));
          })
        );
      }

      // 4. Baris Status Jumlah & Petunjuk Scroll
      wadahStatusJumlah.replaceChildren(
        h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;padding-top:8px;border-top:1px dashed var(--oranye-100)'},
          h('span', {class:'kecil', style:'color:var(--oranye-teks);font-weight:600'},
            'Menampilkan ' + filtered.length + ' siswa perlu perhatian' + (klsFilter ? ' (Kelas ' + klsFilter + ')' : '')),
          filtered.length > 3 ? h('span', {class:'kecil', style:'color:var(--redup)'}, 'Gulir / scroll kotak di atas untuk melihat seluruh siswa') : null
        )
      );
    };

    inCariPerhatian.addEventListener('input', debounce(() => {
      state.cariPerhatianAdmin = inCariPerhatian.value;
      updatePerhatian();
    }, 140));

    const btnTutupPerhatian = h('button', {
      class: 'tombol garis kecil',
      type: 'button',
      style: 'font-weight:700;color:var(--oranye-teks);border-color:#FED7AA;background:#FFF;',
      text: 'Tutup Panel',
      onclick: () => {
        state.subTabMonitoring = null;
        renderMonitoringAdmin(el, p);
      }
    });

    panelPerhatian = h('div', {class:'panel', style:'margin-top:16px;border-left:4px solid var(--oranye-tua);background:var(--oranye-50)'},
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:6px'},
        h('div', {style:'display:flex;align-items:center;gap:10px;flex-wrap:wrap'},
          h('h2', {style:'color:var(--oranye-teks);margin:0', text:'Perhatian Khusus Kepala Madrasah'}),
          h('span', {class:'tag', style:'font-weight:700;background:var(--oranye-tua);color:#FFF;border-radius:12px;padding:3px 10px;font-size:.8rem'},
            siswaPerhatianSemua.length + ' Siswa' + (klsFilter ? ' • Kelas ' + klsFilter : ''))),
        btnTutupPerhatian),
      h('p', {class:'petunjuk', style:'color:var(--oranye-teks);margin:4px 0 0', text:'Siswa berikut memerlukan tindak lanjut akselerasi bersama guru pembimbingnya:'}),
      barToolbar,
      wadahAksiBatch,
      wadahListSiswa,
      wadahStatusJumlah
    );

    // Initial render konten
    updatePerhatian();
  } else {
    panelPerhatian = h('div', {class:'panel', style:'margin-top:16px;border-left:4px solid var(--hijau);background:var(--hijau-muda)'},
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px'},
        h('div', null,
          h('strong', {style:'color:var(--hijau-tua);font-size:1rem', text:'Tidak Ada Siswa Perlu Perhatian Khusus Saat Ini.'}),
          h('p', {class:'kecil', style:'color:var(--hijau-tua);margin:4px 0 0', text: (klsFilter ? 'Seluruh siswa di Kelas ' + klsFilter + ' aktif dan sesuai target.' : 'Seluruh siswa aktif menyetor dan tidak ada siswa kelas 9 yang tertinggal di tahapan Iqro\'.') })),
        h('button', {
          class: 'tombol garis kecil',
          type: 'button',
          style: 'font-weight:700;',
          text: 'Tutup Panel',
          onclick: () => {
            state.subTabMonitoring = null;
            renderMonitoringAdmin(el, p);
          }
        }))
    );
  }

  // Panel Rekapitulasi Tim Guru (Opsi A)
  const btnTutupGuru = h('button', {
    class: 'tombol garis kecil',
    type: 'button',
    style: 'font-weight:700;',
    text: 'Tutup Panel',
    onclick: () => {
      state.subTabMonitoring = null;
      renderMonitoringAdmin(el, p);
    }
  });

  const panelGuru = h('div', {class:'panel', style:'margin-top:16px;border-left:4px solid var(--biru);background:#FFF'},
    h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px'},
      h('div', null,
        h('div', {style:'display:flex;align-items:center;gap:10px;flex-wrap:wrap'},
          h('h2', {style:'margin:0;color:var(--biru-tua)', text:'Rekapitulasi Tim Guru Pembimbing'}),
          h('span', {class:'tag', style:'font-weight:700;background:var(--biru);color:#FFF;border-radius:12px;padding:3px 10px;font-size:.8rem'},
            guruList.length + ' Guru Pembimbing' + (klsFilter ? ' • Kelas ' + klsFilter : ''))),
        h('p', {class:'petunjuk', style:'margin:4px 0 0', text:'Pantau beban binaan, capaian kelulusan, dan keaktifan santri binaan tiap guru pembimbing' + (klsFilter ? ' (Khusus Kelas ' + klsFilter + ')' : '') + ':'})),
      btnTutupGuru
    ),
    h('div', {style:'overflow-x:auto'},
      h('table', {class:'tabel-data', style:'margin-top:8px'},
        h('thead', null, h('tr', null, ['Guru Pembimbing','Beban Binaan','Lulus Iqro 6','Al-Qur\'an','Keaktifan Rumah','Murid Binaan'].map(t => h('th', {text:t})))),
        h('tbody', null, barisGuru)))
  );

  // Bilah Menu Sub-Navigasi (Hanya Tombol Menu Rapi)
  const btnMenuPerhatian = h('button', {
    type: 'button',
    class: 'pill-btn' + (state.subTabMonitoring === 'perhatian' ? ' aktif' : ''),
    style: 'font-size:.9rem;padding:9px 18px;font-weight:700;display:inline-flex;align-items:center;gap:8px;border-radius:12px;cursor:pointer;transition:all .15s;' +
           (state.subTabMonitoring === 'perhatian' ? 'background:var(--oranye-tua);color:#FFF;border:1.5px solid var(--oranye-tua);box-shadow:0 2px 6px rgba(234,88,12,.3);' : 'background:#FFF;border:1.5px solid var(--oranye-100);color:var(--oranye-teks);box-shadow:0 1px 3px rgba(0,0,0,0.04);'),
    onclick: () => {
      state.subTabMonitoring = (state.subTabMonitoring === 'perhatian' ? null : 'perhatian');
      renderMonitoringAdmin(el, p);
    }
  },
    h('span', null, 'Perhatian Khusus'),
    h('span', {
      style: 'font-size:.78rem;padding:2px 8px;border-radius:10px;font-weight:700;' +
             (state.subTabMonitoring === 'perhatian' ? 'background:rgba(255,255,255,0.25);color:#FFF;' : 'background:var(--oranye-50);color:var(--oranye-teks);border:1px solid #FED7AA;')
    }, siswaPerhatianSemua.length + ' Siswa' + (klsFilter ? ' • ' + klsFilter : ''))
  );

  const btnMenuGuru = h('button', {
    type: 'button',
    class: 'pill-btn' + (state.subTabMonitoring === 'guru' ? ' aktif' : ''),
    style: 'font-size:.9rem;padding:9px 18px;font-weight:700;display:inline-flex;align-items:center;gap:8px;border-radius:12px;cursor:pointer;transition:all .15s;' +
           (state.subTabMonitoring === 'guru' ? 'background:var(--biru);color:#FFF;border:1.5px solid var(--biru);box-shadow:0 2px 6px rgba(37,99,235,.3);' : 'background:#FFF;border:1.5px solid var(--biru-100);color:var(--biru-tua);box-shadow:0 1px 3px rgba(0,0,0,0.04);'),
    onclick: () => {
      state.subTabMonitoring = (state.subTabMonitoring === 'guru' ? null : 'guru');
      renderMonitoringAdmin(el, p);
    }
  },
    h('span', null, 'Rekapitulasi Tim Guru'),
    h('span', {
      style: 'font-size:.78rem;padding:2px 8px;border-radius:10px;font-weight:700;' +
             (state.subTabMonitoring === 'guru' ? 'background:rgba(255,255,255,0.25);color:#FFF;' : 'background:var(--biru-50);color:var(--biru);border:1px solid var(--biru-100);')
    }, guruList.length + ' Guru' + (klsFilter ? ' • ' + klsFilter : ''))
  );

  const bilahMenuSub = h('div', {
    style: 'margin-top:20px;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;padding:14px 16px;background:#F8FAFC;border:1.5px dashed var(--garis);border-radius:14px'
  },
    h('span', {class:'kecil', style:'font-weight:700;color:var(--redup);text-transform:uppercase;letter-spacing:.5px;margin-right:4px'}, 'Menu Rincian' + (klsFilter ? ' (Kelas ' + klsFilter + '):' : ':')),
    btnMenuPerhatian,
    btnMenuGuru
  );

  // --- Definisi data per kartu ---
  const kartuDef = [
    {
      id: 'total',
      label: 'Total Siswa Binaan',
      sub: state.filterKelasGrafik ? 'Kelas ' + state.filterKelasGrafik : 'MTsN 7 Gunungkidul',
      nilai: total, satuan: '',
      warna: 'var(--biru)', warnaBg: '#EFF4FE',
      siswaFn: () => siswaGrafik.slice(),
      judul: 'Daftar Semua Siswa Binaan'
    },
    {
      id: 'iqro',
      label: "Lulus Iqro' 6 (Target Pokok)",
      sub: pctIqro + '% Capaian Target Madrasah',
      nilai: khatamIqro, satuan: ' Siswa',
      warna: 'var(--emas)', warnaBg: '#FFFBEB',
      siswaFn: () => siswaGrafik.filter(s => s.khatamIqro),
      judul: "Siswa Lulus Iqro' 6"
    },
    {
      id: 'quran',
      label: "Membaca Al-Qur'an",
      sub: khatamQuran + ' Siswa Sudah Khatam 30 Juz',
      nilai: quranMembaca, satuan: ' Siswa',
      warna: 'var(--ungu)', warnaBg: '#F0FDFA',
      siswaFn: () => siswaGrafik.filter(s => s.level.tahap === 'quran'),
      judul: "Siswa Membaca Al-Qur'an"
    },
    {
      id: 'aktif',
      label: 'Keaktifan Rumah (7 Hari)',
      sub: pctAktif + '% Aktif Menyetor di Rumah',
      nilai: aktif, satuan: ' Siswa',
      warna: 'var(--hijau)', warnaBg: '#F0FDF4',
      siswaFn: () => siswaGrafik.filter(s => s.tujuhHari > 0),
      judul: 'Siswa Aktif Menyetor di Rumah (7 Hari Terakhir)'
    }
  ];

  // --- Grid 4 Kartu Klik-able ---
  const gridKartu = h('div', {class:'kartu-stat-wrap'},
    kartuDef.map(kd => {
      const isAktif = state.kartuDashboardAktif === kd.id;
      const tooltipTeks = isAktif
        ? 'Klik untuk menutup rincian'
        : 'Klik untuk melihat ' + kd.nilai + ' siswa';
      return h('div', {
        class: 'kartu-stat' + (isAktif ? ' aktif' : ''),
        style: '--kartu-aksen:' + kd.warna + ';--kartu-bg:' + kd.warnaBg + ';',
        title: tooltipTeks,
        onclick: () => {
          state.kartuDashboardAktif = isAktif ? null : kd.id;
          state.batangGrafikTerpilih = null;
          renderMonitoringAdmin(el, p);
        }
      },
        h('div', {class:'kartu-stat-label', text: kd.label}),
        h('div', {class:'kartu-stat-nilai', text: kd.nilai + kd.satuan}),
        h('div', {style:'display:flex;align-items:center;justify-content:space-between;gap:8px'},
          h('span', {class:'kartu-stat-sub', text: kd.sub}),
          h('span', {
            style:'display:inline-flex;color:' + kd.warna + ';opacity:' + (isAktif ? '1' : '0.5') + ';transition:transform 150ms ease;transform:rotate(' + (isAktif ? '180deg' : '0deg') + ')',
            html:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
          }))
      );
    })
  );

  // --- Panel Rincian Kartu (muncul saat kartu diklik) ---
  let panelRincianKartu = null;
  if (state.kartuDashboardAktif) {
    const kd = kartuDef.find(x => x.id === state.kartuDashboardAktif);
    if (kd) {
      panelRincianKartu = buildPanelRincianKartu(
        kd.siswaFn(),
        kd.judul,
        state.filterKelasGrafik,
        () => { state.kartuDashboardAktif = null; renderMonitoringAdmin(el, p); }
      );
    }
  }

  const monitoringKids = [];
  monitoringKids.push(barFilterKelas);

  // KPI Kelas 9 sudah ringkas di hero admin — panel besar dihilangkan
  monitoringKids.push(gridKartu);
  if (panelRincianKartu) monitoringKids.push(panelRincianKartu);

  monitoringKids.push(
    h('div', {class:'panel', style:'margin-top:20px'},
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px'},
        h('h2', {text:'Peta Sebaran Kemampuan Bacaan Siswa'}),
        h('span', {class:'kecil', style:'color:var(--redup)'}, state.filterKelasGrafik ? 'Kelas ' + state.filterKelasGrafik : 'Semua Kelas')),
      h('p', {class:'petunjuk', text:'Klik salah satu batang grafik di bawah untuk melihat rincian siswa pada tahapan tersebut:'}),
      h('div', {class:'grafik-sebaran'}, kolGrafikList),
      h('div', {class:'label-grafik'},
        LANGKAH.map((t, i) => h('span', {
          style: 'cursor:pointer;font-weight:' + (state.batangGrafikTerpilih === i ? '800;color:var(--biru)' : 'normal'),
          text: i < 6 ? "Iqro' " + (i + 1) : "Al-Qur'an",
          onclick: () => {
            state.batangGrafikTerpilih = (state.batangGrafikTerpilih === i ? null : i);
            state.kartuDashboardAktif = null;  // tutup panel kartu saat label grafik diklik
            renderMonitoringAdmin(el, p);
          }
        }))),
      panelRincianBatang)
  );

  monitoringKids.push(bilahMenuSub);

  if (state.subTabMonitoring === 'perhatian' && panelPerhatian) {
    monitoringKids.push(panelPerhatian);
  } else if (state.subTabMonitoring === 'guru' && panelGuru) {
    monitoringKids.push(panelGuru);
  }

  // Fase 4: Monitoring pending > 3 hari
  const pendingLama = p.pendingLama || [];
  const totalPendingLama = p.totalPendingLama || pendingLama.length;
  if (totalPendingLama > 0) {
    const perGuruPending = {};
    pendingLama.forEach(pl => {
      const k = pl.namaGuru || pl.idGuru || 'Tanpa pembimbing';
      perGuruPending[k] = (perGuruPending[k] || 0) + 1;
    });
    monitoringKids.push(
      h('div', {class:'panel', style:'margin-top:20px;border:1.5px solid #FCD34D;background:#FFFBEB'},
        h('h2', {style:'color:#B45309;margin-bottom:8px'}, 'Antrean Verifikasi Tertunda > 3 Hari'),
        h('p', {class:'petunjuk', style:'color:#92400E'}, 'Total ' + totalPendingLama + ' setoran rumah masih Pending lebih dari 3 hari. Per guru:'),
        h('div', {style:'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px'},
          Object.keys(perGuruPending).map(nama =>
            h('span', {
              style:'padding:6px 12px;border-radius:10px;background:#FEF3C7;border:1px solid #FCD34D;font-weight:700;font-size:.85rem;color:#92400E'
            }, nama + ': ' + perGuruPending[nama])
          )
        ),
        h('div', {style:'margin-top:12px;max-height:220px;overflow:auto'},
          pendingLama.slice(0, 30).map(pl =>
            h('div', {style:'padding:8px 0;border-bottom:1px dashed #FDE68A;font-size:.88rem'},
              h('strong', null, pl.nama),
              h('span', {class:'kecil', style:'margin-left:6px'}, (pl.kelas || '') + ' • ' + pl.jarakHari + ' hari • ' +
                (pl.jenis === "Iqro'" ? ("Iqro' " + pl.jilid + ' hal.' + pl.halaman) : ((pl.surah || '') + ' ayat ' + (pl.ayat || ''))) +
                ' • Pembimbing: ' + (pl.namaGuru || '-'))
            )
          )
        )
      )
    );
  }

  el.replaceChildren(...monitoringKids);
}

// 2. Tab Plotting Bimbingan
function renderPlottingAdmin(el, p) {
  const siswaTanpaGuru = p.siswa.filter(s => !s.idGuru);

  // State chip siswa yang sedang terbuka (untuk assign guru inline)
  let chipSiswaTerbuka = null;
  const wadahChipSiswa = h('div', {style:'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px'});

  const renderChipSiswa = () => {
    const daftarSorted = siswaTanpaGuru.slice().sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama));
    wadahChipSiswa.replaceChildren(
      ...daftarSorted.map(s => {
        const isOpen = chipSiswaTerbuka === s.nis;
        const chip = h('div', {style:'display:inline-flex;flex-direction:column;gap:4px'});

        const btnChip = h('button', {
          type:'button',
          style:'display:inline-flex;align-items:center;gap:6px;background:#FFF;padding:5px 12px;border-radius:12px;border:1.5px solid ' + (isOpen ? 'var(--biru)' : 'var(--oranye-100)') + ';font-size:.85rem;font-weight:700;cursor:pointer;color:var(--ink);transition:border-color .15s',
          onclick: () => {
            chipSiswaTerbuka = isOpen ? null : s.nis;
            renderChipSiswa();
          }
        },
          h('span', {text: s.nama + ' (' + s.kelas + ')'}),
          h('span', {style:'font-size:.75rem;color:' + (isOpen ? 'var(--biru)' : 'var(--redup)')}, isOpen ? '▲' : '▼')
        );

        chip.appendChild(btnChip);

        if (isOpen) {
          const opsiGuruInline = [{ value:'', label:'-- Pilih Guru Pembimbing --', search:'pilih guru' }].concat(
            p.guru.map(g => ({ value: g.idGuru, label: g.nama + ' (' + g.jumlahSiswa + ' siswa)', search: g.nama + ' ' + g.idGuru }))
          );
          const selGuruInline = buatSearchSelect(opsiGuruInline, '', 'Cari guru pembimbing...', null, 'max-width:250px');

          const btnAssign = h('button', {
            class:'tombol kecil',
            type:'button',
            style:'min-height:36px;padding:0 12px;font-size:.82rem',
            text:'Tugaskan',
            onclick: async () => {
              const idG = selGuruInline.value;
              if (!idG) { toast('Pilih guru terlebih dahulu.'); return; }
              try {
                busy(true);
                // Ambil semua NIS yang sudah di guru ini, tambahkan NIS baru
                const guruTarget = p.guru.find(g => g.idGuru === idG);
                const nisLama = guruTarget ? (p.siswa.filter(s2 => s2.idGuru === idG).map(s2 => s2.nis)) : [];
                const nisKirim = Array.from(new Set([...nisLama, s.nis]));
                const res = await run('apiPlottingBimbingan', state.identitas.NIP || state.identitas.ID_Guru, state.sandi, idG, nisKirim);
                toast(s.nama + ' berhasil ditugaskan ke ' + (guruTarget ? guruTarget.nama : 'guru'));
                chipSiswaTerbuka = null;
                tampilAdmin(res);
              } catch (e) { toast(e.message); }
              finally { busy(false); }
            }
          });

          chip.appendChild(
            h('div', {style:'display:flex;gap:6px;align-items:center;padding:6px 8px;background:#EFF4FE;border-radius:10px;border:1px solid var(--biru-100)'},
              selGuruInline,
              btnAssign)
          );
        }

        return chip;
      })
    );
  };

  const bannerTanpaGuru = siswaTanpaGuru.length > 0
    ? h('div', {class:'panel', style:'background:var(--oranye-50);border-left:4px solid var(--oranye-tua);margin-bottom:16px;padding:14px'},
        h('div', {style:'display:flex;align-items:center;gap:8px'},
          h('strong', {style:'color:var(--oranye-teks);font-size:1rem', text:'Perhatian: ' + siswaTanpaGuru.length + ' Siswa Belum Memiliki Pembimbing Tahsin!'})),
        h('p', {class:'kecil', style:'margin:4px 0 8px;color:var(--oranye-teks)'}, 'Klik nama siswa di bawah untuk langsung menugaskan guru pembimbing:'),
        wadahChipSiswa)
    : h('div', {class:'panel', style:'background:var(--hijau-muda);border-left:4px solid var(--hijau);margin-bottom:16px;padding:12px 16px'},
        h('strong', {style:'color:var(--hijau-tua);font-size:.95rem', text:'Luar Biasa! Seluruh Siswa (' + p.siswa.length + ' Siswa) Telah Memiliki Guru Pembimbing.'}));

  if (siswaTanpaGuru.length > 0) renderChipSiswa();

  // Solusi 1: Perhitungan Distribusi Kuota Ideal Beban Guru
  const guruBertugas = p.guru.filter(g => (g.jumlahSiswa || 0) > 0);
  const totalSiswaTerplot = p.guru.reduce((acc, g) => acc + (g.jumlahSiswa || 0), 0);
  const rataRataAktif = guruBertugas.length ? Math.round(totalSiswaTerplot / guruBertugas.length) : 6;
  const targetIdealMin = Math.max(1, rataRataAktif - 1);
  const targetIdealMaks = rataRataAktif + 1;

  const getBebanGuru = (jml) => {
    if (jml < targetIdealMin) {
      return { id: 'longgar', label: 'Masih Longgar', warna: '#10B981', warnaBg: '#ECFDF5', border: '#A7F3D0' };
    }
    if (jml > targetIdealMaks) {
      return { id: 'padat', label: 'Beban Padat', warna: '#F59E0B', warnaBg: '#FFFBEB', border: '#FDE68A' };
    }
    return { id: 'ideal', label: 'Ideal', warna: '#2563EB', warnaBg: '#EFF6FF', border: '#BFDBFE' };
  };

  const opsiPlotGuru = [{ value:'', label:'-- Pilih Guru Pembimbing --', search:'pilih guru' }].concat(
    p.guru.map(g => {
      const b = getBebanGuru(g.jumlahSiswa);
      return { value: g.idGuru, label: g.nama + ' (' + g.jumlahSiswa + ' siswa \u2022 ' + b.label + ')', search: g.nama + ' ' + g.idGuru + ' ' + b.label };
    })
  );
  const selGuru = buatSearchSelect(opsiPlotGuru, '', 'Cari guru pembimbing...');
  selGuru.inpEl.id = 'plot-guru';

  // Panel Ringkasan Beban Bimbingan (Scroll Box Maks 200px + Filter Cepat)
  let filterBebanAktif = state.filterBebanPlotting || 'semua';
  const wadahKartuGuru = h('div', {
    style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;'
  });

  const renderKartuDistribusiGuru = () => {
    const listGuru = p.guru.filter(g => {
      const b = getBebanGuru(g.jumlahSiswa);
      if (filterBebanAktif === 'semua') return true;
      return b.id === filterBebanAktif;
    });

    wadahKartuGuru.replaceChildren(
      ...listGuru.map(g => {
        const beban = getBebanGuru(g.jumlahSiswa);
        const isTerpilih = selGuru.value === g.idGuru;
        const pct = targetIdealMaks ? Math.min(100, Math.round((g.jumlahSiswa / targetIdealMaks) * 100)) : 0;

        return h('div', {
          style: 'background:#FFF;padding:8px 12px;border-radius:10px;border:1.5px solid ' +
                 (isTerpilih ? 'var(--biru)' : 'var(--garis)') +
                 ';cursor:pointer;transition:border-color .15s,box-shadow .15s,transform .1s;user-select:none;' +
                 (isTerpilih ? 'box-shadow:0 3px 10px rgba(37,99,235,.15);transform:translateY(-1px);' : ''),
          title: 'Klik untuk memplot siswa ke ' + g.nama,
          onclick: () => {
            selGuru.value = g.idGuru;
            renderDaftarCentang();
            renderKartuDistribusiGuru();
            toast('Guru terpilih: ' + g.nama);
          }
        },
          h('div', {style:'display:flex;justify-content:space-between;align-items:center;margin-bottom:4px'},
            h('strong', {style:'font-size:.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:130px', text:g.nama}),
            h('span', {
              style:'font-size:.72rem;font-weight:700;padding:2px 8px;border-radius:999px;background:' + beban.warnaBg + ';color:' + beban.warna + ';border:1px solid ' + beban.border + ';display:inline-flex;align-items:center;gap:5px'
            },
              h('span', {style:'width:7px;height:7px;border-radius:50%;background:' + beban.warna + ';display:inline-block'}),
              h('span', {text: String(g.jumlahSiswa)})
            )
          ),
          h('div', {style:'display:flex;align-items:center;justify-content:space-between;font-size:.72rem;color:var(--redup)'},
            h('span', {text: beban.label}),
            h('span', {text: g.jumlahSiswa + ' santri'})
          ),
          h('div', {style:'background:#E2E8F0;height:4px;border-radius:2px;overflow:hidden;margin-top:5px'},
            h('div', {style:'height:100%;width:' + pct + '%;background:' + beban.warna + ';border-radius:2px'})
          )
        );
      })
    );
  };

  const countLonggar = p.guru.filter(g => getBebanGuru(g.jumlahSiswa).id === 'longgar').length;
  const countIdeal = p.guru.filter(g => getBebanGuru(g.jumlahSiswa).id === 'ideal').length;
  const countPadat = p.guru.filter(g => getBebanGuru(g.jumlahSiswa).id === 'padat').length;

  const wadahFilterBeban = h('div', {class:'pill-group', style:'margin:8px 0 10px'});
  const buatDotPill = (warna) => h('span', {
    style: 'display:inline-block;width:8px;height:8px;border-radius:50%;background:' + warna + ';margin-right:6px;vertical-align:middle'
  });

  const renderPillBeban = () => {
    wadahFilterBeban.replaceChildren(
      h('button', {
        class: 'pill-btn' + (filterBebanAktif === 'semua' ? ' aktif' : ''),
        type: 'button',
        onclick: () => { filterBebanAktif = 'semua'; state.filterBebanPlotting = 'semua'; renderPillBeban(); renderKartuDistribusiGuru(); }
      }, h('span', {text: 'Semua (' + p.guru.length + ')'})),
      h('button', {
        class: 'pill-btn' + (filterBebanAktif === 'longgar' ? ' aktif' : ''),
        type: 'button',
        onclick: () => { filterBebanAktif = 'longgar'; state.filterBebanPlotting = 'longgar'; renderPillBeban(); renderKartuDistribusiGuru(); }
      }, buatDotPill('#10B981'), h('span', {text: 'Masih Longgar (' + countLonggar + ')'})),
      h('button', {
        class: 'pill-btn' + (filterBebanAktif === 'ideal' ? ' aktif' : ''),
        type: 'button',
        onclick: () => { filterBebanAktif = 'ideal'; state.filterBebanPlotting = 'ideal'; renderPillBeban(); renderKartuDistribusiGuru(); }
      }, buatDotPill('#2563EB'), h('span', {text: 'Ideal (' + countIdeal + ')'})),
      h('button', {
        class: 'pill-btn' + (filterBebanAktif === 'padat' ? ' aktif' : ''),
        type: 'button',
        onclick: () => { filterBebanAktif = 'padat'; state.filterBebanPlotting = 'padat'; renderPillBeban(); renderKartuDistribusiGuru(); }
      }, buatDotPill('#F59E0B'), h('span', {text: 'Beban Padat (' + countPadat + ')'}))
    );
  };
  renderPillBeban();
  renderKartuDistribusiGuru();

  const panelDistribusiBeban = h('div', {
    class: 'panel',
    style: 'background:#F8FAFC;border:1.5px solid var(--garis);margin-bottom:16px;padding:14px 16px'
  },
    h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px'},
      h('div', null,
        h('strong', {style:'font-size:.95rem', text:'Distribusi Beban Bimbingan Guru (' + p.guru.length + ' Guru)'}),
        h('span', {class:'kecil', style:'margin-left:8px;color:var(--redup)', text:'Target ideal bimbingan: ~' + targetIdealMin + '-' + targetIdealMaks + ' santri/guru'})
      ),
      h('span', {class:'kecil', style:'color:var(--redup)', text:'Klik kartu guru untuk langsung memilihnya di formulir'})
    ),
    wadahFilterBeban,
    h('div', {style:'max-height:190px;overflow-y:auto;padding-right:4px'}, wadahKartuGuru)
  );

  const inCariPlot = h('input', {
    type:'search',
    placeholder:'Cari nama siswa, NIS, atau kelas...',
    style:'width:100%;max-width:280px;padding:7px 12px;border:1px solid var(--garis);border-radius:8px;font-size:.85rem'
  });

  const chkHanyaTanpaGuru = h('input', {type:'checkbox', id:'chk-filter-tanpa-guru', style:'margin-right:6px'});
  const labelFilter = h('label', {style:'display:inline-flex;align-items:center;font-size:.85rem;cursor:pointer'}, chkHanyaTanpaGuru, 'Hanya belum punya pembimbing');

  const areaSiswa = h('div', {style:'margin-top:16px'});
  const btnSimpan = h('button', {class:'tombol', type:'button', text:'Simpan Pembagian Bimbingan'});

  let idPilihSebelumnya = '';
  let terpilihSet = new Set();

  const badgeJumlah = h('span', {class:'tag', style:'font-weight:700', text: '0 Siswa Tercentang'});
  const wadahHeaderCentang = h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px'},
    h('div', {style:'display:flex;align-items:center;gap:8px'},
      h('strong', {text:'Centang siswa yang ingin dibimbing oleh guru ini:'}),
      badgeJumlah),
    h('div', {style:'display:flex;align-items:center;gap:12px;flex-wrap:wrap'},
      inCariPlot,
      labelFilter)
  );

  const wadahScrollCentang = h('div', {style:'max-height:380px;overflow-y:auto;border:1px solid var(--garis);padding:10px;border-radius:12px'});
  const pesanPilihGuruDulu = h('div', {style:'text-align:center;padding:24px;color:var(--redup);background:#F8FAFC;border-radius:10px;border:1px dashed var(--garis)'},
    h('p', {style:'margin:0;font-size:.9rem'}, 'Silakan pilih guru pembimbing di atas untuk mengatur siswa binaan.')
  );

  areaSiswa.replaceChildren(pesanPilihGuruDulu);

  const renderDaftarCentang = () => {
    const idPilih = selGuru.value;
    if (!idPilih) {
      areaSiswa.replaceChildren(pesanPilihGuruDulu);
      btnSimpan.disabled = true;
      return;
    }
    btnSimpan.disabled = false;

    if (idPilih !== idPilihSebelumnya) {
      idPilihSebelumnya = idPilih;
      terpilihSet = new Set(p.siswa.filter(s => s.idGuru === idPilih).map(s => s.nis));
    }

    const hanyaTanpa = chkHanyaTanpaGuru.checked;
    const qPlot = inCariPlot.value.trim().toLowerCase();

    const daftarTampil = p.siswa.filter(s => {
      if (hanyaTanpa && s.idGuru && !terpilihSet.has(s.nis)) return false;
      if (qPlot) {
        const cocok = s.nama.toLowerCase().includes(qPlot) ||
                      String(s.nis).includes(qPlot) ||
                      s.kelas.toLowerCase().includes(qPlot);
        if (!cocok) return false;
      }
      return true;
    }).sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama));

    badgeJumlah.textContent = terpilihSet.size + ' Siswa Tercentang';

    const cbList = daftarTampil.map(s => {
      const tercentang = terpilihSet.has(s.nis);
      let tagPembimbing = null;
      if (!s.idGuru) {
        tagPembimbing = h('span', {style:'background:var(--oranye-50);color:var(--oranye-teks);padding:2px 8px;border-radius:6px;font-size:.75rem;font-weight:700;border:1px solid var(--oranye-100);margin-left:8px'}, 'Belum Ada Pembimbing');
      } else if (s.idGuru !== idPilih) {
        tagPembimbing = h('span', {class:'kecil', style:'margin-left:8px;color:var(--redup)'}, '(saat ini: ' + s.namaGuru + ')');
      }

      const inpCb = h('input', {type:'checkbox', value:s.nis, checked:tercentang, class:'chk-binaan'});
      inpCb.onchange = () => {
        if (inpCb.checked) terpilihSet.add(s.nis);
        else terpilihSet.delete(s.nis);
        badgeJumlah.textContent = terpilihSet.size + ' Siswa Tercentang';
      };

      return h('label', {style:'display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--garis);cursor:pointer'},
        inpCb,
        h('div', null,
          h('strong', {text:s.nama + ' (' + s.kelas + ')'}),
          h('span', {class:'kecil', style:'margin-left:8px', text: 'NIS: ' + s.nis}),
          tagPembimbing));
    });

    if (cbList.length) {
      wadahScrollCentang.replaceChildren(...cbList);
    } else {
      wadahScrollCentang.replaceChildren(
        h('p', {class:'kecil', style:'text-align:center;padding:12px;color:var(--redup)', text:'Tidak ada siswa pada pencarian/filter ini.'})
      );
    }

    if (areaSiswa.firstChild !== wadahHeaderCentang) {
      areaSiswa.replaceChildren(wadahHeaderCentang, wadahScrollCentang);
    }
  };

  selGuru.addEventListener('change', renderDaftarCentang);
  chkHanyaTanpaGuru.addEventListener('change', renderDaftarCentang);
  inCariPlot.addEventListener('input', debounce(renderDaftarCentang, 120));

  btnSimpan.onclick = async () => {
    const idG = selGuru.value;
    if (!idG) { toast('Pilih guru terlebih dahulu.'); return; }
    try {
      busy(true);
      const res = await run('apiPlottingBimbingan', state.identitas.NIP || state.identitas.ID_Guru, state.sandi, idG, Array.from(terpilihSet));
      toast('Plotting bimbingan berhasil disimpan!');
      tampilAdmin(res);
    } catch (e) { toast(e.message); }
    finally { busy(false); }
  };

  el.replaceChildren(
    bannerTanpaGuru,
    panelDistribusiBeban,
    h('div', {class:'panel'},
      h('h2', {text:'Plotting / Pembagian Siswa ke Guru'}),
      h('p', {class:'petunjuk', text:'Atur kelompok bimbingan untuk mendampingi siswa secara intensif:'}),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'Pilih Guru'}), selGuru),
      areaSiswa,
      h('div', {class:'aksi'}, btnSimpan))
  );
}

// 3. Tab Kelola Guru & Siswa (dengan Live Search)
function renderKelolaAdmin(el, p) {
  const bukaFormGuru = (data) => {
    data = data || {};
    const inNip = h('input', {type:'text', value:data.NIP || '', placeholder:'18 Digit NIP (atau tanda - jika non-PNS)'});
    const inNama = h('input', {type:'text', required:true, value:data.Nama || '', placeholder:'Nama Lengkap Guru'});
    const inKontak = h('input', {type:'text', value:data.Kontak || '', placeholder:'Nomor WhatsApp'});
    const inSandi = h('input', {type:'text', value:data.Sandi || '123456', placeholder:'Sandi Login'});
    const inPeran = h('select', null,
      h('option', {value:'Guru', text:'Guru Pendamping', selected: data.Peran === 'Guru'}),
      h('option', {value:'Admin', text:'Kepala Madrasah / Admin', selected: data.Peran === 'Admin'}));
    const inAktif = h('select', null,
      h('option', {value:'Ya', text:'Aktif', selected: data.Aktif !== 'Tidak'}),
      h('option', {value:'Tidak', text:'Non-Aktif', selected: data.Aktif === 'Tidak'}));

    const f = h('form', {autocomplete:'off'},
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'NIP Guru'}), inNip),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'Nama Lengkap Guru'}), inNama),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'No. HP / WA'}), inKontak),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'Kata Sandi'}), inSandi),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'Peran'}), inPeran),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'Status'}), inAktif),
      h('div', {class:'aksi'}, h('button', {class:'tombol blok-penuh', type:'submit', text:'Simpan Guru'})));

    f.onsubmit = async ev => {
      ev.preventDefault();
      try {
        busy(true);
        const q = await run('apiSimpanGuru', state.identitas.NIP || state.identitas.ID_Guru, state.sandi, {
          idGuru: data.ID_Guru || '',
          nip: inNip.value,
          nama: inNama.value,
          kontak: inKontak.value,
          sandi: inSandi.value,
          peran: inPeran.value,
          aktif: inAktif.value
        });
        tutupModal();
        toast('Data guru disimpan');
        tampilAdmin(q);
      } catch (e) { toast(e.message); }
      finally { busy(false); }
    };

    $('modal').replaceChildren(h('div', {class:'lembar'},
      h('div', {class:'lembar-atas'},
        h('h2', {text: data.ID_Guru ? 'Edit Guru' : 'Tambah Guru Baru'}),
        h('button', {class:'tombol garis kecil', type:'button', text:'Tutup', onclick:tutupModal})),
      f));
    $('modal').hidden = false;
  };

  const bukaFormSiswa = (data) => {
    data = data || {};
    const inNis = h('input', {type:'text', required:true, value:data.nis || '', placeholder:'Nomor Induk Siswa'});
    if (data.nis) inNis.readOnly = true;
    const inNama = h('input', {type:'text', required:true, value:data.nama || '', placeholder:'Nama Lengkap'});
    const inKelas = h('input', {type:'text', required:true, value:data.kelas || '', placeholder:'Contoh: IX B'});
    const inWali = h('input', {type:'text', value:data.wali || '', placeholder:'Nama Orang Tua / Wali'});
    const inNoWali = h('input', {type:'text', value:data.noWali || '', placeholder:'Contoh: 081234567890'});
    const inPin = h('input', {type:'text', value: data.pin || '123456', placeholder:'PIN 6 Angka'});
    const inLevel = h('select', null,
      LANGKAH.map(l => h('option', {value:l, text:l, selected: (data.level && data.level.label && data.level.label.includes(l))})));

    const f = h('form', {autocomplete:'off'},
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'NIS'}), inNis),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'Nama Siswa'}), inNama),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'Kelas'}), inKelas),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'Nama Wali'}), inWali),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'No. WhatsApp Wali'}), inNoWali),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'PIN 6 Angka'}), inPin),
      h('div', {class:'bidang'}, h('label', {class:'judul', text:'Level Awal'}), inLevel),
      h('div', {class:'aksi'}, h('button', {class:'tombol blok-penuh', type:'submit', text:'Simpan Siswa'})));

    f.onsubmit = async ev => {
      ev.preventDefault();
      try {
        busy(true);
        const q = await run('apiSimpanSiswa', state.identitas.NIP || state.identitas.ID_Guru, state.sandi, {
          nis: inNis.value,
          nama: inNama.value,
          kelas: inKelas.value,
          wali: inWali.value,
          noWali: inNoWali.value,
          pin: inPin.value,
          levelAwal: inLevel.value,
          idGuru: data.idGuru || '',
          namaGuru: data.namaGuru || ''
        });
        tutupModal();
        toast('Data siswa disimpan');
        tampilAdmin(q);
      } catch (e) { toast(e.message); }
      finally { busy(false); }
    };

    $('modal').replaceChildren(h('div', {class:'lembar'},
      h('div', {class:'lembar-atas'},
        h('h2', {text: data.nis ? 'Edit Siswa' : 'Tambah Siswa Baru'}),
        h('button', {class:'tombol garis kecil', type:'button', text:'Tutup', onclick:tutupModal})),
      f));
    $('modal').hidden = false;
  };

  // 1. Live Search & Paginasi Guru
  const inCariGuru = h('input', {
    type:'search',
    placeholder:'Cari guru (Nama, NIP, ID, atau Kontak)...',
    value: state.cariGuruAdmin,
    style:'max-width:300px;min-height:38px;font-size:.9rem'
  });
  const selPerHalGuru = h('select', {class:'sel-ukuran-hal', style:'width:auto'},
    [10, 25, 50, 'semua'].map(n => h('option', {value:n, text: n === 'semua' ? 'Semua / hal' : n + ' / hal', selected: state.perHalGuru === n})));

  const wadahGuru = h('div');

  const renderTabelGuru = () => {
    const q = (state.cariGuruAdmin || '').trim().toLowerCase();
    const listSemua = p.semuaGuruRaw.filter(g =>
      !q ||
      (g.Nama && g.Nama.toLowerCase().includes(q)) ||
      (g.NIP && g.NIP.includes(q)) ||
      (g.ID_Guru && g.ID_Guru.toLowerCase().includes(q)) ||
      (g.Kontak && g.Kontak.includes(q)) ||
      (g.Peran && g.Peran.toLowerCase().includes(q))
    );

    const totalItem = listSemua.length;
    const perHal = state.perHalGuru;
    const totalHal = perHal === 'semua' ? 1 : Math.max(1, Math.ceil(totalItem / perHal));
    if (state.halGuruAdmin > totalHal) state.halGuruAdmin = totalHal;
    if (state.halGuruAdmin < 1) state.halGuruAdmin = 1;

    const barisData = irisData(listSemua, state.halGuruAdmin, perHal);

    const barisTr = barisData.length ? barisData.map(g => h('tr', null,
      h('td', {text:g.ID_Guru}),
      h('td', {text:g.NIP || '—'}),
      h('td', {text:g.Nama}),
      h('td', {text:g.Kontak || '—'}),
      h('td', {text:g.Peran}),
      h('td', null, h('button', {class:'tautan', type:'button', text:'Edit', onclick:() => bukaFormGuru(g)}))))
      : [h('tr', null, h('td', {colspan:6, style:'text-align:center;color:var(--redup)', text:'Tidak ada guru yang cocok.'}))];

    const paginasiEl = buatPaginasi(totalItem, state.halGuruAdmin, perHal, baru => {
      state.halGuruAdmin = baru;
      renderTabelGuru();
    });

    wadahGuru.replaceChildren(
      h('div', {class:'wadah-tabel'},
        h('table', {class:'tabel-data'},
          h('thead', null, h('tr', null, ['ID','NIP','Nama','Kontak','Peran','Aksi'].map(t => h('th', {text:t})))),
          h('tbody', null, barisTr)),
        paginasiEl)
    );
  };

  inCariGuru.addEventListener('input', debounce(() => {
    state.cariGuruAdmin = inCariGuru.value;
    state.halGuruAdmin = 1;
    renderTabelGuru();
  }, 160));
  selPerHalGuru.addEventListener('change', () => {
    state.perHalGuru = selPerHalGuru.value === 'semua' ? 'semua' : parseInt(selPerHalGuru.value, 10);
    state.halGuruAdmin = 1;
    renderTabelGuru();
  });

  // 2. Live Search, Filter & Paginasi Siswa
  const inCariSiswa = h('input', {
    type:'search',
    placeholder:'Cari siswa (Nama, NIS, atau Kelas)...',
    value: state.cariSiswaAdmin,
    style:'max-width:280px;min-height:38px;font-size:.9rem'
  });

  const daftarKelasUnik = Array.from(new Set(p.siswa.map(s => s.kelas).filter(Boolean))).sort(bandingKelas);
  const selFilterKelas = h('select', {class:'sel-ukuran-hal', style:'width:auto'},
    ...opsiDropdownKelas(daftarKelasUnik, state.filterKelasAdmin));

  const selFilterPembimbing = h('select', {class:'sel-ukuran-hal', style:'width:auto'},
    h('option', {value:'', text:'-- Semua Status Pembimbing --'}),
    h('option', {value:'ada', text:'Sudah Ada Pembimbing', selected: state.filterStatusPembimbing === 'ada'}),
    h('option', {value:'belum', text:'Belum Ada Pembimbing', selected: state.filterStatusPembimbing === 'belum'}));

  const selPerHalSiswa = h('select', {class:'sel-ukuran-hal', style:'width:auto'},
    [10, 25, 50, 'semua'].map(n => h('option', {value:n, text: n === 'semua' ? 'Semua / hal' : n + ' / hal', selected: state.perHalSiswa === n})));

  const wadahSiswa = h('div');

  const renderTabelSiswa = () => {
    const q = (state.cariSiswaAdmin || '').trim().toLowerCase();
    const kS = state.filterKelasAdmin;
    const pS = state.filterStatusPembimbing;

    const listSemua = p.siswa.filter(s => {
      if (kS && !cocokKelasFilter(s.kelas, kS)) return false;
      if (pS === 'ada' && !s.idGuru) return false;
      if (pS === 'belum' && s.idGuru) return false;
      if (!q) return true;
      return (s.nama && s.nama.toLowerCase().includes(q)) ||
             (s.nis && s.nis.includes(q)) ||
             (s.kelas && s.kelas.toLowerCase().includes(q)) ||
             (s.namaGuru && s.namaGuru.toLowerCase().includes(q));
    }).sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama));

    const totalItem = listSemua.length;
    const perHal = state.perHalSiswa;
    const totalHal = perHal === 'semua' ? 1 : Math.max(1, Math.ceil(totalItem / perHal));
    if (state.halSiswaAdmin > totalHal) state.halSiswaAdmin = totalHal;
    if (state.halSiswaAdmin < 1) state.halSiswaAdmin = 1;

    const barisData = irisData(listSemua, state.halSiswaAdmin, perHal);

    const barisTr = barisData.length ? barisData.map(s => h('tr', null,
      h('td', {text:s.nis}),
      h('td', null, h('strong', {style:'cursor:pointer;color:var(--biru);text-decoration:underline', title:'Klik untuk melihat jejak rekam riwayat setoran & progres Iqro', text:s.nama, onclick:() => bukaModalSiswa(s.nis)})),
      h('td', {text:s.kelas}),
      h('td', {text:s.wali || '—'}),
      h('td', {text:s.noWali || '—'}),
      h('td', null, s.idGuru
        ? h('span', {text:s.namaGuru})
        : h('span', {style:'background:var(--oranye-50);color:var(--oranye-teks);padding:2px 8px;border-radius:6px;font-size:.75rem;font-weight:700;border:1px solid var(--oranye-100)'}, 'Belum Ada Pembimbing')),
      h('td', null, h('button', {class:'tautan', type:'button', text:'Edit', onclick:() => bukaFormSiswa(s)}))))
      : [h('tr', null, h('td', {colspan:7, style:'text-align:center;color:var(--redup)', text:'Tidak ada siswa yang cocok.'}))];

    const paginasiEl = buatPaginasi(totalItem, state.halSiswaAdmin, perHal, baru => {
      state.halSiswaAdmin = baru;
      renderTabelSiswa();
    });

    wadahSiswa.replaceChildren(
      h('div', {class:'wadah-tabel'},
        h('table', {class:'tabel-data'},
          h('thead', null, h('tr', null, ['NIS','Nama','Kelas','Wali','No. WA','Pembimbing','Aksi'].map(t => h('th', {text:t})))),
          h('tbody', null, barisTr)),
        paginasiEl)
    );
  };

  inCariSiswa.addEventListener('input', debounce(() => {
    state.cariSiswaAdmin = inCariSiswa.value;
    state.halSiswaAdmin = 1;
    renderTabelSiswa();
  }, 160));
  selFilterKelas.addEventListener('change', () => {
    state.filterKelasAdmin = selFilterKelas.value;
    state.halSiswaAdmin = 1;
    renderTabelSiswa();
  });
  selFilterPembimbing.addEventListener('change', () => {
    state.filterStatusPembimbing = selFilterPembimbing.value;
    state.halSiswaAdmin = 1;
    renderTabelSiswa();
  });
  selPerHalSiswa.addEventListener('change', () => {
    state.perHalSiswa = selPerHalSiswa.value === 'semua' ? 'semua' : parseInt(selPerHalSiswa.value, 10);
    state.halSiswaAdmin = 1;
    renderTabelSiswa();
  });

  renderTabelGuru();
  renderTabelSiswa();

  // ---- Backup & Restore ----
  const statusBackup = h('p', {class:'kecil', style:'margin:8px 0 0;color:var(--redup)'}, 'Unduh salinan data (JSON) secara berkala. Restore akan menimpa data saat ini.');

  const btnBackup = h('button', {
    class: 'tombol kecil',
    type: 'button',
    text: 'Unduh Backup',
    onclick: async () => {
      try {
        busy(true);
        statusBackup.textContent = 'Menyiapkan backup...';
        const data = await run('apiBackupData', state.identitas.NIP || state.identitas.ID_Guru, state.sandi);
        const nama = 'backup-tahsin-' + String(data.dibuat || '').replace(/[:\s]/g, '-').slice(0, 19) + '.json';
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = nama;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        const r = data.ringkasan || {};
        statusBackup.textContent = 'Backup diunduh (Supabase): Guru ' + (r.Guru || 0) + ', Siswa ' + (r.Siswa || 0) + ', Setoran Tahsin ' + (r.Setoran || 0) + ', Tahfidz ' + (r.SetoranTahfidz || 0) + ', Catatan ' + (r.CatatanGuru || 0) + '.';
        toast('Backup berhasil diunduh');
      } catch (e) {
        statusBackup.textContent = 'Gagal backup: ' + (e.message || e);
        toast(e.message || 'Gagal backup');
      } finally {
        busy(false);
      }
    }
  });

  const inputRestore = h('input', {
    type: 'file',
    accept: 'application/json,.json',
    style: 'display:none'
  });

  const btnPilihRestore = h('button', {
    class: 'tombol kecil garis',
    type: 'button',
    text: 'Restore dari File...',
    onclick: () => inputRestore.click()
  });

  inputRestore.addEventListener('change', async () => {
    const file = inputRestore.files && inputRestore.files[0];
    inputRestore.value = '';
    if (!file) return;
    let payload;
    try {
      const teks = await file.text();
      payload = JSON.parse(teks);
    } catch (e) {
      toast('File bukan JSON valid');
      statusBackup.textContent = 'File tidak dapat dibaca sebagai JSON.';
      return;
    }
    if (!payload || payload.versi !== 1 || !payload.lembar) {
      toast('Format backup tidak dikenali');
      statusBackup.textContent = 'Format file bukan backup Tahsin v1.';
      return;
    }
    const r = payload.ringkasan || {};
    const ringkas =
      'Guru: ' + (r.Guru != null ? r.Guru : (payload.lembar.Guru && payload.lembar.Guru.baris ? payload.lembar.Guru.baris.length : '?')) +
      ' · Siswa: ' + (r.Siswa != null ? r.Siswa : (payload.lembar.Siswa && payload.lembar.Siswa.baris ? payload.lembar.Siswa.baris.length : '?')) +
      ' · Setoran: ' + (r.Setoran != null ? r.Setoran : (payload.lembar.Setoran && payload.lembar.Setoran.baris ? payload.lembar.Setoran.baris.length : '?'));
    const tgl = payload.dibuat || '(tidak diketahui)';

    if (!confirm(
      'PERINGATAN: Restore akan MENIMPA seluruh data Guru, Siswa, Setoran, dan CatatanGuru.\n\n' +
      'File: ' + file.name + '\nDibuat: ' + tgl + '\n' + ringkas + '\n\nLanjutkan?'
    )) return;

    const ketik = prompt('Ketik RESTORE (huruf besar) untuk konfirmasi akhir:');
    if (ketik !== 'RESTORE') {
      toast('Restore dibatalkan');
      return;
    }

    try {
      busy(true);
      statusBackup.textContent = 'Memulihkan data... mohon tunggu.';
      const res = await run('apiRestoreData', state.identitas.NIP || state.identitas.ID_Guru, state.sandi, payload);
      const rr = res.ringkasan || {};
      statusBackup.textContent = 'Restore selesai pada ' + (res.waktu || '') +
        '. Baris: Guru ' + (rr.Guru || 0) + ', Siswa ' + (rr.Siswa || 0) +
        ', Setoran ' + (rr.Setoran || 0) + ', Catatan ' + (rr.CatatanGuru || 0) + '.';
      toast('Restore berhasil');
      const q = await run('apiPaketAdmin', state.identitas.NIP || state.identitas.ID_Guru, state.sandi);
      tampilAdmin(q);
    } catch (e) {
      statusBackup.textContent = 'Gagal restore: ' + (e.message || e);
      toast(e.message || 'Gagal restore');
    } finally {
      busy(false);
    }
  });

  const panelBackup = h('div', {
    class: 'admin-section',
    style: 'margin-bottom:20px;border-color:#C7D2FE;background:linear-gradient(180deg,#EEF2FF 0%,#FFF 48%)'
  },
    h('div', {class: 'admin-section-head'},
      h('div', {class: 'admin-section-judul'},
        h('span', {class:'ikon', style:'display:inline-flex;color:var(--biru)', html:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>'}),
        h('span', {text: 'Backup & Restore Data'})
      )
    ),
    h('p', {class: 'petunjuk', style: 'margin:0 0 12px'},
      'Simpan salinan data secara berkala. Restore menimpa data di spreadsheet dengan isi file backup. Hanya Admin yang dapat menggunakan fitur ini.'
    ),
    h('div', {style: 'display:flex;flex-wrap:wrap;gap:10px;align-items:center'},
      btnBackup,
      btnPilihRestore,
      inputRestore
    ),
    statusBackup
  );

    el.replaceChildren(
    panelBackup,
    h('div', null,
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px'},
        h('h2', {text:'Daftar Guru (Total: ' + p.semuaGuruRaw.length + ' Guru)'}),
        h('button', {class:'tombol kecil', type:'button', text:'+ Tambah Guru', onclick:() => bukaFormGuru()})),
      h('div', {class:'baris-filter-tabel'},
        h('div', {class:'grup-filter-kiri'},
          inCariGuru,
          selPerHalGuru)),
      wadahGuru),
    h('div', {style:'margin-top:36px'},
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px'},
        h('h2', {text:'Daftar Siswa (Total: ' + p.siswa.length + ' Siswa)'}),
        h('button', {class:'tombol kecil', type:'button', text:'+ Tambah Siswa', onclick:() => bukaFormSiswa()})),
      h('div', {class:'baris-filter-tabel'},
        h('div', {class:'grup-filter-kiri'},
          inCariSiswa,
          selFilterKelas,
          selFilterPembimbing,
          selPerHalSiswa)),
      wadahSiswa)
  );
}

// 4. Tab Cetak Laporan (Resmi Kemenag + Unduh CSV)
function renderCetakAdmin(el, p) {
  const isTahfidz = state.modeApp === 'tahfidz';
  const selJenisLaporan = h('select', {id:'sel-jenis-laporan', style:'font-weight:700;border-color:var(--biru)'},
    h('option', {value:'sekarang', text:'1. Laporan Sekarang (Progres Terkini)'}),
    h('option', {value:'bulanan', text:'2. Laporan Rekapitulasi Bulanan'}),
    h('option', {value:'tahunan', text:'3. Laporan Rekapitulasi Tahunan / Semesteran'}),
    h('option', {value:'jenjang', text:'4. Laporan Statistik Jenjang & Keaktifan Madrasah'}),
    h('option', {value:'kelulusan', text:'5. Laporan Rekap Syarat Kelulusan (Tahsin + Tahfidz)'}),
    h('option', {value:'skl', text:'6. Cetak Surat Keterangan Lulus (SKL) Tahsin & Tahfidz'})
  );
  if (state.jenisLaporanAdmin) {
    selJenisLaporan.value = state.jenisLaporanAdmin;
  }

  const BULAN_OPTIONS = [
    { v: 1, t: 'Januari' }, { v: 2, t: 'Februari' }, { v: 3, t: 'Maret' },
    { v: 4, t: 'April' }, { v: 5, t: 'Mei' }, { v: 6, t: 'Juni' },
    { v: 7, t: 'Juli' }, { v: 8, t: 'Agustus' }, { v: 9, t: 'September' },
    { v: 10, t: 'Oktober' }, { v: 11, t: 'November' }, { v: 12, t: 'Desember' }
  ];

  const now = new Date();
  const curBulan = state.bulanLaporanAdmin || (now.getMonth() + 1);
  const curTahun = state.tahunLaporanAdmin || now.getFullYear();

  const selBulan = h('select', {id:'sel-bulan-laporan'},
    BULAN_OPTIONS.map(b => h('option', {value:b.v, text:b.t, selected: Number(curBulan) === b.v}))
  );

  const selTahun = h('select', {id:'sel-tahun-laporan'},
    [curTahun - 1, curTahun, curTahun + 1].map(y => h('option', {value:y, text:String(y), selected: Number(curTahun) === y}))
  );

  const wadahBulan = h('div', {style:'flex:1;min-width:140px'},
    h('label', {class:'judul', text:'Bulan'}),
    selBulan
  );

  const wadahTahun = h('div', {style:'flex:0.8;min-width:110px'},
    h('label', {class:'judul', text:'Tahun'}),
    selTahun
  );

  const curBlnNum = now.getMonth() + 1;
  const defaultTA = curBlnNum >= 7 ? curTahun + '/' + (curTahun + 1) : (curTahun - 1) + '/' + curTahun;
  const curTA = state.tahunAjaranLaporanAdmin || defaultTA;
  const defaultSmt = curBlnNum >= 7 ? 'ganjil' : 'genap';
  const curSmt = state.semesterLaporanAdmin || defaultSmt;

  const TA_OPTIONS = [
    (curTahun - 2) + '/' + (curTahun - 1),
    (curTahun - 1) + '/' + curTahun,
    curTahun + '/' + (curTahun + 1),
    (curTahun + 1) + '/' + (curTahun + 2)
  ];
  if (!TA_OPTIONS.includes(curTA)) TA_OPTIONS.push(curTA);

  const selTahunAjaran = h('select', {id:'sel-ta-laporan'},
    TA_OPTIONS.map(ta => h('option', {value:ta, text:'T.A. ' + ta, selected: curTA === ta}))
  );

  const selSemester = h('select', {id:'sel-semester-laporan'},
    h('option', {value:'ganjil', text:'Semester Ganjil (Juli - Des)', selected: curSmt === 'ganjil'}),
    h('option', {value:'genap', text:'Semester Genap (Jan - Jun)', selected: curSmt === 'genap'}),
    h('option', {value:'penuh', text:'1 Tahun Penuh (Juli - Jun)', selected: curSmt === 'penuh'})
  );

  const wadahTahunAjaran = h('div', {style:'flex:1;min-width:140px'},
    h('label', {class:'judul', text:'Tahun Ajaran'}),
    selTahunAjaran
  );

  const wadahSemester = h('div', {style:'flex:1.1;min-width:170px'},
    h('label', {class:'judul', text:'Semester / Periode'}),
    selSemester
  );
  const opsiGuruLap = [{ value:'', label:'-- Semua Guru Pembimbing --', search:'semua guru' }].concat(
    p.guru.map(g => ({ value: g.idGuru, label: g.nama, search: g.nama + ' ' + g.idGuru }))
  );
  const selGuru = buatSearchSelect(opsiGuruLap, '', 'Cari guru pembimbing...');

  const daftarKelasLaporan = p.siswa && p.siswa.length
    ? Array.from(new Set(p.siswa.map(s => s.kelas).filter(Boolean))).sort(bandingKelas)
    : [];

  const selKelas = h('select', {class:'sel-ukuran-hal'}, ...opsiDropdownKelas(daftarKelasLaporan, ''));

  const selJenjang = isTahfidz
    ? h('select', {class:'sel-ukuran-hal'},
        h('option', {value:'', text:'-- Semua Capaian Tahfidz --'}),
        h('option', {value:'belum', text:'Belum Mulai (0 Surah)'}),
        h('option', {value:'proses', text:'Proses (1–24 Surah)'}),
        h('option', {value:'lulus_balad', text:'Lulus Al-Balad (25–36 Surah)'}),
        h('option', {value:'khatam_juz30', text:'Khatam Juz 30 (37/37 • Juz 1 Terbuka)'}))
    : h('select', {class:'sel-ukuran-hal'},
        h('option', {value:'', text:'-- Semua Jenjang Bacaan --'}),
        h('option', {value:'iqro_semua', text:'Kelompok Iqro\' (Jilid 1 s.d 6)'}),
        h('option', {value:'iqro_1', text:'Iqro\' 1'}),
        h('option', {value:'iqro_2', text:'Iqro\' 2'}),
        h('option', {value:'iqro_3', text:'Iqro\' 3'}),
        h('option', {value:'iqro_4', text:'Iqro\' 4'}),
        h('option', {value:'iqro_5', text:'Iqro\' 5'}),
        h('option', {value:'iqro_6', text:'Iqro\' 6'}),
        h('option', {value:'quran', text:'Al-Qur\'an (Tahap Lanjutan)'}),
        h('option', {value:'khatam_quran', text:'Sudah Khatam Al-Qur\'an (30 Juz)'}));

  const selStatusKelulusan = h('select', {class:'sel-ukuran-hal'},
    h('option', {value:'', text:'-- Semua Status Kelulusan --'}),
    h('option', {value:'belum', text:'Perlu Percepatan (Belum Lulus)'}),
    h('option', {value:'lulus', text:'Memenuhi Syarat Kelulusan'})
  );

  const wadahJenjang = h('div', {style:'flex:1;min-width:190px'},
    h('label', {class:'judul', text: isTahfidz ? 'Capaian Tahfidz' : 'Jenjang Bacaan Siswa'}),
    selJenjang
  );
  const wadahStatusKelulusan = h('div', {style:'flex:1;min-width:190px;display:none'},
    h('label', {class:'judul', text:'Filter Status Kelulusan'}),
    selStatusKelulusan
  );

  const syncWadahPeriode = () => {
    const j = selJenisLaporan.value;
    const isBulan = j === 'bulanan';
    const isTahun = j === 'tahunan';
    const isJenjang = j === 'jenjang';
    const isKelulusan = (j === 'kelulusan' || j === 'skl');
    wadahBulan.style.display = isBulan ? '' : 'none';
    wadahTahun.style.display = isBulan ? '' : 'none';
    wadahTahunAjaran.style.display = isTahun ? '' : 'none';
    wadahSemester.style.display = isTahun ? '' : 'none';
    wadahJenjang.style.display = (isJenjang || isKelulusan) ? 'none' : '';
    wadahStatusKelulusan.style.display = (j === 'kelulusan') ? '' : 'none';
  };
  const syncWadahBulanTahun = syncWadahPeriode;
  syncWadahPeriode();

  const areaCetak = h('div', {class:'area-cetak', style:'margin-top:20px'});
  const badgeJumlahLaporan = h('span', {
    class:'tag',
    style:'font-weight:700;font-size:.85rem;margin-left:6px',
    text:'Memuat data...'
  });
  let dataTerakhirLaporan = null;

  const muatDataLaporan = async () => {
    const jenisLap = selJenisLaporan.value;
    badgeJumlahLaporan.textContent = 'Memuat...';
    const idUser = state.identitas.NIP || state.identitas.ID_Guru;
    try {
      busy(true);
      if (jenisLap === 'kelulusan' || jenisLap === 'skl') {
        const res = await run('apiDataLaporanKelulusan', idUser, state.sandi, {
          idGuru: selGuru.value,
          kelas: selKelas.value,
          statusKelulusan: jenisLap === 'skl' ? 'lulus' : selStatusKelulusan.value
        });
        dataTerakhirLaporan = res;
        const jml = res.siswa ? res.siswa.length : 0;
        badgeJumlahLaporan.textContent = jml + (jenisLap === 'skl' ? ' siswa siap cetak SKL' : ' siswa masuk rekap kelulusan');
        badgeJumlahLaporan.style.background = jml > 0 ? 'var(--hijau-100)' : 'var(--oranye-50)';
        badgeJumlahLaporan.style.color = jml > 0 ? 'var(--hijau)' : 'var(--oranye-teks)';
        if (jenisLap === 'skl') tampilLembarCetakSKL(areaCetak, res);
        else tampilLembarCetakKelulusan(areaCetak, res);
      } else if (isTahfidz) {
        if (jenisLap === 'jenjang') {
          const res = await run('apiDataLaporanStatistikTahfidz', idUser, state.sandi, { idGuru: selGuru.value, kelas: selKelas.value });
          dataTerakhirLaporan = res;
          badgeJumlahLaporan.textContent = (res.totalSiswa || 0) + ' siswa masuk statistik tahfidz';
          tampilLembarCetakStatistikTahfidz(areaCetak, res);
        } else if (jenisLap === 'tahunan') {
          const res = await run('apiDataLaporanTahunanTahfidz', idUser, state.sandi, { idGuru: selGuru.value, kelas: selKelas.value, tahunAjaran: selTahunAjaran.value, semester: selSemester.value });
          dataTerakhirLaporan = res;
          badgeJumlahLaporan.textContent = (res.siswa ? res.siswa.length : 0) + ' siswa masuk rekap semester tahfidz';
          tampilLembarCetakTahunanTahfidz(areaCetak, res);
        } else if (jenisLap === 'bulanan') {
          const res = await run('apiDataLaporanBulananTahfidz', idUser, state.sandi, { idGuru: selGuru.value, kelas: selKelas.value, bulan: selBulan.value, tahun: selTahun.value });
          dataTerakhirLaporan = res;
          badgeJumlahLaporan.textContent = (res.siswa ? res.siswa.length : 0) + ' siswa masuk rekap bulanan tahfidz';
          tampilLembarCetakBulananTahfidz(areaCetak, res);
        } else {
          const res = await run('apiDataLaporanTahfidz', idUser, state.sandi, { idGuru: selGuru.value, kelas: selKelas.value, jenjang: selJenjang.value });
          dataTerakhirLaporan = res;
          badgeJumlahLaporan.textContent = (res.siswa ? res.siswa.length : 0) + ' siswa masuk laporan tahfidz';
          tampilLembarCetakTahfidz(areaCetak, res);
        }
      } else if (jenisLap === 'jenjang') {
        const res = await run('apiDataLaporanStatistik', idUser, state.sandi, {
          idGuru: selGuru.value,
          kelas: selKelas.value
        });
        dataTerakhirLaporan = res;
        const jml = res.totalSiswa || 0;
        badgeJumlahLaporan.textContent = jml + ' siswa masuk analisis statistik';
        badgeJumlahLaporan.style.background = jml > 0 ? 'var(--hijau-100)' : 'var(--oranye-50)';
        badgeJumlahLaporan.style.color = jml > 0 ? 'var(--hijau)' : 'var(--oranye-teks)';
        tampilLembarCetakStatistik(areaCetak, res);
      } else if (jenisLap === 'tahunan') {
        const res = await run('apiDataLaporanTahunan', idUser, state.sandi, {
          idGuru: selGuru.value,
          kelas: selKelas.value,
          jenjang: selJenjang.value,
          tahunAjaran: selTahunAjaran.value,
          semester: selSemester.value
        });
        dataTerakhirLaporan = res;
        const jml = res.siswa ? res.siswa.length : 0;
        badgeJumlahLaporan.textContent = jml + ' siswa masuk rekap semesteran/tahunan';
        badgeJumlahLaporan.style.background = jml > 0 ? 'var(--hijau-100)' : 'var(--oranye-50)';
        badgeJumlahLaporan.style.color = jml > 0 ? 'var(--hijau)' : 'var(--oranye-teks)';
        tampilLembarCetakTahunan(areaCetak, res);
      } else if (jenisLap === 'bulanan') {
        const res = await run('apiDataLaporanBulanan', idUser, state.sandi, {
          idGuru: selGuru.value,
          kelas: selKelas.value,
          jenjang: selJenjang.value,
          bulan: selBulan.value,
          tahun: selTahun.value
        });
        dataTerakhirLaporan = res;
        const jml = res.siswa ? res.siswa.length : 0;
        badgeJumlahLaporan.textContent = jml + ' siswa masuk rekap bulanan';
        badgeJumlahLaporan.style.background = jml > 0 ? 'var(--hijau-100)' : 'var(--oranye-50)';
        badgeJumlahLaporan.style.color = jml > 0 ? 'var(--hijau)' : 'var(--oranye-teks)';
        tampilLembarCetakBulanan(areaCetak, res);
      } else {
        const res = await run('apiDataLaporan', idUser, state.sandi, {
          idGuru: selGuru.value,
          kelas: selKelas.value,
          jenjang: selJenjang.value
        });
        dataTerakhirLaporan = res;
        const jml = res.siswa ? res.siswa.length : 0;
        badgeJumlahLaporan.textContent = jml + ' siswa akan masuk laporan';
        badgeJumlahLaporan.style.background = jml > 0 ? 'var(--hijau-100)' : 'var(--oranye-50)';
        badgeJumlahLaporan.style.color = jml > 0 ? 'var(--hijau)' : 'var(--oranye-teks)';
        tampilLembarCetak(areaCetak, res);
      }
    } catch (e) {
      toast(e.message);
      badgeJumlahLaporan.textContent = 'Gagal memuat';
    } finally {
      busy(false);
    }
  };

  const unduhFileCsv = (csvStr, namaFile, pesan) => {
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = namaFile;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast(pesan || 'File CSV berhasil diunduh!');
  };

  const unduhCSV = () => {
    const jenis = selJenisLaporan.value;
    if (jenis === 'kelulusan') {
      if (!dataTerakhirLaporan || !dataTerakhirLaporan.siswa || !dataTerakhirLaporan.siswa.length) {
        toast('Tidak ada data kelulusan untuk diunduh.');
        return;
      }
      let csv = '\uFEFFNo,NIS,Nama Siswa,Kelas,Pembimbing,Tahsin,Tahfidz,Status Kelulusan\n';
      dataTerakhirLaporan.siswa.forEach((s, idx) => {
        const tahsinTxt = s.lulusTahsin ? "Lulus Iqro' 6" : (s.tahsinLabel || '-');
        const tahfidzTxt = s.tahfidzWajib + '/25 Surah (' + s.tahfidzJuz30 + '/37 Juz 30)';
        csv += [
          idx + 1,
          '="' + s.nis + '"',
          '"' + String(s.nama || '').replace(/"/g, '""') + '"',
          '"' + (s.kelas || '') + '"',
          '"' + String(s.namaGuru || '-').replace(/"/g, '""') + '"',
          '"' + tahsinTxt.replace(/"/g, '""') + '"',
          '"' + tahfidzTxt + '"',
          '"' + (s.memenuhiSyarat ? 'LULUS' : 'BELUM LULUS') + '"'
        ].join(',') + '\n';
      });
      unduhFileCsv(csv, 'Laporan_Kelulusan_MTsN7_' + state.hariIni + '.csv', 'File CSV Kelulusan berhasil diunduh!');
      return;
    }

    if (isTahfidz) {
      if (!dataTerakhirLaporan) {
        toast('Data laporan Tahfidz belum dimuat.');
        return;
      }
      if (jenis === 'jenjang') {
        const rj = dataTerakhirLaporan.rekapJenjang || [];
        if (!rj.length) { toast('Tidak ada data statistik Tahfidz.'); return; }
        let csv = '\uFEFF=== STATISTIK JENJANG HAFALAN TAHFIDZ MTsN 7 GUNUNGKIDUL ===\n';
        csv += 'Tanggal: ' + (dataTerakhirLaporan.hariIni || '-') + ',Total Santri: ' + (dataTerakhirLaporan.totalSiswa || 0) + '\n\n';
        csv += 'No,Jenjang Hafalan,Kelas 7,Kelas 8,Kelas 9,Total Siswa\n';
        rj.forEach((r, idx) => {
          csv += [idx + 1, '"' + r.label + '"', r.k7 || 0, r.k8 || 0, r.k9 || 0, r.total || 0].join(',') + '\n';
        });
        const sp = dataTerakhirLaporan.siswaPerhatian || [];
        if (sp.length) {
          csv += '\n=== SANTRI PERLU PERCEPATAN TAHFIDZ ===\n';
          csv += 'No,NIS,Nama,Kelas,Pembimbing,Capaian,Alasan\n';
          sp.forEach((p, idx) => {
            csv += [idx + 1, '="' + p.nis + '"', '"' + p.nama.replace(/"/g, '""') + '"', '"' + p.kelas + '"', '"' + p.namaGuru.replace(/"/g, '""') + '"', '"' + p.posisi + '"', '"' + p.alasan.replace(/"/g, '""') + '"'].join(',') + '\n';
          });
        }
        unduhFileCsv(csv, 'Statistik_Tahfidz_MTsN7_' + state.hariIni + '.csv', 'File CSV Statistik Tahfidz berhasil diunduh!');
        return;
      }
      const listTf = dataTerakhirLaporan.siswa || [];
      if (!listTf.length) { toast('Tidak ada data laporan Tahfidz untuk diunduh.'); return; }
      if (jenis === 'bulanan') {
        let csv = '\uFEFFNo,NIS,Nama Siswa,Kelas,Pembimbing,Awal Bulan,Akhir Bulan,Tambah Surah,Ziyadah,Murojaah,Kelancaran\n';
        listTf.forEach((s, idx) => {
          csv += [idx + 1, '="' + s.nis + '"', '"' + s.nama.replace(/"/g, '""') + '"', '"' + s.kelas + '"', '"' + s.namaGuru.replace(/"/g, '""') + '"', s.wajibAwal + '/25', s.wajibAkhir + '/25', '+' + s.tambahanSurah, s.ziyadahCount, s.murojaahCount, '"' + (s.kelancaranDominan || '-') + '"'].join(',') + '\n';
        });
        unduhFileCsv(csv, 'Rekap_Bulanan_Tahfidz_MTsN7_' + state.hariIni + '.csv', 'File CSV Bulanan Tahfidz berhasil diunduh!');
        return;
      }
      if (jenis === 'tahunan') {
        let csv = '\uFEFFNo,NIS,Nama Siswa,Kelas,Pembimbing,Awal Periode,Akhir Periode,Tambah Surah,Total Setoran,Predikat\n';
        listTf.forEach((s, idx) => {
          csv += [idx + 1, '="' + s.nis + '"', '"' + s.nama.replace(/"/g, '""') + '"', '"' + s.kelas + '"', '"' + s.namaGuru.replace(/"/g, '""') + '"', s.juz30Awal + '/37', s.juz30Akhir + '/37', '+' + s.tambahanSurah, s.totalSetoran, '"' + (s.predikat || '-') + '"'].join(',') + '\n';
        });
        unduhFileCsv(csv, 'Rekap_Tahunan_Tahfidz_MTsN7_' + state.hariIni + '.csv', 'File CSV Tahunan Tahfidz berhasil diunduh!');
        return;
      }
      let csv = '\uFEFFNo,NIS,Nama Siswa,Kelas,Pembimbing,Wajib (Al-Balad),Juz 30,Setoran Terakhir,Status\n';
      listTf.forEach((s, idx) => {
        const trk = s.terakhir ? ('QS ' + s.terakhir.namaSurah + ' (' + s.terakhir.ayatAwal + '-' + s.terakhir.ayatAkhir + ')') : '-';
        csv += [idx + 1, '="' + s.nis + '"', '"' + s.nama.replace(/"/g, '""') + '"', '"' + s.kelas + '"', '"' + s.namaGuru.replace(/"/g, '""') + '"', s.lulusWajib + '/25', s.lulusJuz30 + '/37', '"' + trk + '"', '"' + (s.lulusTahfidz ? 'LULUS AL-BALAD' : 'PERCEPATAN') + '"'].join(',') + '\n';
      });
      unduhFileCsv(csv, 'Laporan_Progres_Tahfidz_MTsN7_' + state.hariIni + '.csv', 'File CSV Progres Tahfidz berhasil diunduh!');
      return;
    }

    if (selJenisLaporan.value === 'bulanan') {
      if (!dataTerakhirLaporan || !dataTerakhirLaporan.siswa || !dataTerakhirLaporan.siswa.length) {
        toast('Tidak ada data rekap bulanan untuk diunduh.');
        return;
      }
      let csv = '\uFEFFNo,NIS,Nama Siswa,Kelas,Guru Pembimbing,Posisi Awal Bulan,Posisi Akhir Bulan,Peningkatan Progres,Setoran Rumah (Frekuensi),Setoran Rumah (Hari),Setoran Madrasah,Kelancaran Dominan\n';
      dataTerakhirLaporan.siswa.forEach((s, idx) => {
        csv += [
          idx + 1,
          '"' + s.nis + '"',
          '"' + s.nama.replace(/"/g, '""') + '"',
          '"' + s.kelas + '"',
          '"' + (s.namaGuru || '—').replace(/"/g, '""') + '"',
          '"' + (s.posAwal && s.posAwal.label ? s.posAwal.label : '—').replace(/"/g, '""') + '"',
          '"' + (s.posAkhir && s.posAkhir.label ? s.posAkhir.label : '—').replace(/"/g, '""') + '"',
          '"' + (s.progres || 'Tetap').replace(/"/g, '""') + '"',
          s.setorRumahCount + ' kali',
          s.setorRumahHari + ' hari',
          s.setorMadrasahCount + ' kali',
          '"' + s.kelancaranDominan + '"'
        ].join(',') + '\n';
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Laporan_Tahsin_Bulanan_' + (dataTerakhirLaporan.namaBulan || 'Bulan') + '_' + (dataTerakhirLaporan.tahun || '') + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast('File CSV Rekap Bulanan berhasil diunduh!');
      return;
    }
    if (selJenisLaporan.value === 'tahunan') {
      if (!dataTerakhirLaporan || !dataTerakhirLaporan.siswa || !dataTerakhirLaporan.siswa.length) {
        toast('Tidak ada data rekap tahunan/semesteran untuk diunduh.');
        return;
      }
      let csv = '\uFEFFNo,NIS,Nama Siswa,Kelas,Guru Pembimbing,Posisi Awal Periode,Posisi Akhir Periode,Peningkatan Progres,Setoran Rumah (Frekuensi),Setoran Rumah (Hari),Setoran Madrasah,Capaian Lencana,Predikat Rapor\n';
      dataTerakhirLaporan.siswa.forEach((s, idx) => {
        csv += [
          idx + 1,
          '"' + s.nis + '"',
          '"' + s.nama.replace(/"/g, '""') + '"',
          '"' + s.kelas + '"',
          '"' + (s.namaGuru || '—').replace(/"/g, '""') + '"',
          '"' + (s.posAwal && s.posAwal.label ? s.posAwal.label : '—').replace(/"/g, '""') + '"',
          '"' + (s.posAkhir && s.posAkhir.label ? s.posAkhir.label : '—').replace(/"/g, '""') + '"',
          '"' + (s.progres || 'Tetap').replace(/"/g, '""') + '"',
          s.setorRumahCount + ' kali',
          s.setorRumahHari + ' hari',
          s.setorMadrasahCount + ' kali',
          '"' + s.capaianLencana + '"',
          '"' + s.predikatRapor + '"'
        ].join(',') + '\n';
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const taBersih = (dataTerakhirLaporan.tahunAjaran || 'TA').replace(/\//g, '-');
      a.download = 'Laporan_Tahsin_Semester_' + (dataTerakhirLaporan.semester || '') + '_' + taBersih + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast('File CSV Rekap Tahunan/Semesteran berhasil diunduh!');
      return;
    }
    if (selJenisLaporan.value === 'jenjang') {
      if (!dataTerakhirLaporan || !dataTerakhirLaporan.rekapJenjang) {
        toast('Tidak ada data statistik untuk diunduh.');
        return;
      }
      let csv = '\uFEFF=== DISTRIBUSI SANTRI PER JENJANG BACAAN ===\n';
      csv += 'Jenjang Bacaan,Kelas 7,Kelas 8,Kelas 9,Total Siswa,Persentase (%)\n';
      const tot = dataTerakhirLaporan.totalSiswa || 1;
      let totK7Csv = 0, totK8Csv = 0, totK9Csv = 0, totSemuaCsv = 0;
      dataTerakhirLaporan.rekapJenjang.forEach(r => {
        totK7Csv += (r.k7 || 0);
        totK8Csv += (r.k8 || 0);
        totK9Csv += (r.k9 || 0);
        totSemuaCsv += (r.total || 0);
        const pct = Math.round((r.total / tot) * 100);
        csv += ['"' + r.label + '"', r.k7, r.k8, r.k9, r.total, pct + '%'].join(',') + '\n';
      });
      csv += ['"Total Keseluruhan"', totK7Csv, totK8Csv, totK9Csv, totSemuaCsv, (totSemuaCsv ? '100%' : '0%')].join(',') + '\n';
      const sk = dataTerakhirLaporan.statusKeaktifan || {};
      csv += 'Kategori Keaktifan,Deskripsi,Jumlah Siswa,Persentase (%)\n';
      csv += ['"Aktif"', '"Setor 3 Hari Terakhir"', sk.aktif || 0, Math.round(((sk.aktif || 0) / tot) * 100) + '%'].join(',') + '\n';
      csv += ['"Kurang Aktif"', '"Setor 4-7 Hari Terakhir"', sk.kurang || 0, Math.round(((sk.kurang || 0) / tot) * 100) + '%'].join(',') + '\n';
      csv += ['"Pasif"', '"> 7 Hari Tanpa Setoran"', sk.pasif || 0, Math.round(((sk.pasif || 0) / tot) * 100) + '%'].join(',') + '\n';
      csv += ['"Belum Pernah"', '"Belum Pernah Setor Mandiri"', sk.belum || 0, Math.round(((sk.belum || 0) / tot) * 100) + '%'].join(',') + '\n';
      const totKeaktifanCsv = (sk.aktif || 0) + (sk.kurang || 0) + (sk.pasif || 0) + (sk.belum || 0);
      csv += ['"Total Keseluruhan"', '"Seluruh Santri Terdata"', totKeaktifanCsv, (totKeaktifanCsv ? '100%' : '0%')].join(',') + '\n';

      if (dataTerakhirLaporan.siswaAktif && dataTerakhirLaporan.siswaAktif.length) {
        csv += '\n=== III. DAFTAR SANTRI TERPANTAU AKTIF MANDIRI (7 HARI TERAKHIR) ===\n';
        csv += 'No,NIS,Nama Siswa,Kelas,Guru Pembimbing,Posisi Bacaan,Keaktifan (7 Hari),Setoran Terakhir,Status Keaktifan\n';
        dataTerakhirLaporan.siswaAktif.forEach((sa, idx) => {
          let txtTerakhir = '-';
          if (sa.terakhir) {
            if (sa.jarak === 0) txtTerakhir = 'Hari ini (' + sa.terakhir + ')';
            else if (sa.jarak === 1) txtTerakhir = 'Kemarin (' + sa.terakhir + ')';
            else if (sa.jarak !== null && sa.jarak !== undefined) txtTerakhir = sa.jarak + ' hari lalu (' + sa.terakhir + ')';
            else txtTerakhir = sa.terakhir;
          }
          const lblStatus = sa.status === 'aktif' ? 'Aktif' : 'Kurang Aktif';
          csv += [
            idx + 1,
            '"' + sa.nis + '"',
            '"' + sa.nama.replace(/"/g, '""') + '"',
            '"' + sa.kelas + '"',
            '"' + (sa.namaGuru || '-').replace(/"/g, '""') + '"',
            '"' + sa.posisi.replace(/"/g, '""') + '"',
            '"' + sa.tujuhHari + ' dari 7 hari"',
            '"' + txtTerakhir + '"',
            '"' + lblStatus + '"'
          ].join(',') + '\n';
        });
      }

      if (dataTerakhirLaporan.siswaPerhatian && dataTerakhirLaporan.siswaPerhatian.length) {
        csv += '\n=== IV. DAFTAR SANTRI MEMERLUKAN BIMBINGAN KHUSUS (EARLY WARNING SYSTEM) ===\n';
        csv += 'No,NIS,Nama Siswa,Kelas,Guru Pembimbing,No Kontak Wali,Posisi Bacaan,Keaktifan (7 Hari),Alasan / Fokus Pendampingan\n';
        dataTerakhirLaporan.siswaPerhatian.forEach((sp, idx) => {
          csv += [
            idx + 1,
            '"' + sp.nis + '"',
            '"' + sp.nama.replace(/"/g, '""') + '"',
            '"' + sp.kelas + '"',
            '"' + (sp.namaGuru || '-').replace(/"/g, '""') + '"',
            '"' + (sp.noWali || '-') + '"',
            '"' + sp.posisi.replace(/"/g, '""') + '"',
            '"' + sp.tujuhHari + ' dari 7 hari"',
            '"' + sp.alasan.replace(/"/g, '""') + '"'
          ].join(',') + '\n';
        });
      }

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Laporan_Statistik_Tahsin_MTsN7_' + state.hariIni + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast('File CSV Statistik Jenjang & Keaktifan berhasil diunduh!');
      return;
    }
        if (selJenisLaporan.value !== 'sekarang') {
      toast('Fitur unduh untuk laporan ini akan disesuaikan setelah struktur laporannya ditentukan.');
      return;
    }
    if (!dataTerakhirLaporan || !dataTerakhirLaporan.siswa.length) {
      toast('Tidak ada data untuk diunduh.');
      return;
    }
    let csv = '\uFEFF=== LAPORAN PROGRES TERKINI TAHSIN AL-QUR\'AN MTsN 7 GUNUNGKIDUL ===\n';
    csv += 'Tanggal Unduh: ' + (state.hariIni || '-') + ',Total Santri: ' + dataTerakhirLaporan.siswa.length + ' Siswa\n\n';
    csv += 'No,NIS,Nama Siswa,Kelas,Guru Pembimbing,Posisi Bacaan Terakhir,Keaktifan Rumah (7 Hari),Status\n';
    dataTerakhirLaporan.siswa.forEach((s, idx) => {
      let cap = s.level.label;
      if (s.khatamQuran) cap += ' (Khatam Al-Qur\'an)';
      else if (s.khatamIqro) cap += ' (Khatam Iqro\')';
      csv += [
        idx + 1,
        '="' + s.nis + '"',
        '"' + s.nama.replace(/"/g, '""') + '"',
        '"' + s.kelas + '"',
        '"' + (s.namaGuru || 'Belum Ditugaskan').replace(/"/g, '""') + '"',
        '"' + cap.replace(/"/g, '""') + '"',
        '"' + s.tujuhHari + ' dari 7 hari"',
        '"' + (STATUS_LABEL[s.status] || s.status) + '"'
      ].join(',') + '\n';
    });
    csv += '\n"TOTAL SANTRI TERDATA",' + dataTerakhirLaporan.siswa.length + ',"","","","","",""\n';

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Laporan_Tahsin_MTsN7_' + state.hariIni + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('File CSV berhasil diunduh!');
  };

  selJenisLaporan.addEventListener('change', () => {
    state.jenisLaporanAdmin = selJenisLaporan.value;
    syncWadahBulanTahun();
    muatDataLaporan();
  });
  selBulan.addEventListener('change', () => {
    state.bulanLaporanAdmin = parseInt(selBulan.value, 10);
    muatDataLaporan();
  });
  selTahun.addEventListener('change', () => {
    state.tahunLaporanAdmin = parseInt(selTahun.value, 10);
    muatDataLaporan();
  });

  selTahunAjaran.addEventListener('change', () => {
    state.tahunAjaranLaporanAdmin = selTahunAjaran.value;
    muatDataLaporan();
  });
  selSemester.addEventListener('change', () => {
    state.semesterLaporanAdmin = selSemester.value;
    muatDataLaporan();
  });
  const kartuCetakDef = [
    { id: 'sekarang',  ikon: SB_ICONS.cetak,      judul: 'Progres Terkini',       sub: isTahfidz ? 'Leger capaian Al-Balad & Juz 30 real-time' : 'Leger capaian dan posisi bacaan real-time' },
    { id: 'bulanan',   ikon: SB_ICONS.riwayat,    judul: 'Rekap Bulanan',         sub: isTahfidz ? 'Setoran Ziyadah/Muroja\'ah & surah lulus bulanan' : 'Laporan keaktifan & setoran santri per bulan' },
    { id: 'tahunan',   ikon: SB_ICONS.tahsin,     judul: 'Semesteran / Tahunan',  sub: isTahfidz ? 'Ketuntasan hafalan per semester & predikat' : 'Laporan ketuntasan semester dan buku induk' },
    { id: 'jenjang',   ikon: SB_ICONS.dashboard,  judul: 'Statistik Jenjang',     sub: isTahfidz ? 'Sebaran capaian hafalan per tingkat kelas' : 'Sebaran jenjang Iqro 1-6 & Al-Qur\'an 30 Juz' },
    { id: 'kelulusan', ikon: SB_ICONS.monitoring, judul: 'Syarat Kelulusan',      sub: 'Rekap gabungan Tahsin (Iqro\' 6) + Tahfidz (Al-Balad)' },
    { id: 'skl',       ikon: SB_ICONS.setor,      judul: 'Cetak SKL Resmi',       sub: 'Surat Keterangan Lulus Tahsin & Tahfidz Kemenag' }
  ];

  const updateKartuCetakAktif = () => {
    document.querySelectorAll('.kartu-cetak').forEach(k => {
      k.classList.toggle('aktif', k.getAttribute('data-id') === selJenisLaporan.value);
    });
  };

  const kartuCetakGrid = h('div', {class:'grid-cetak', style:'margin-top:14px;margin-bottom:14px'},
    kartuCetakDef.map(c => h('div', {
      class: 'kartu-cetak' + (selJenisLaporan.value === c.id ? ' aktif' : ''),
      'data-id': c.id,
      onclick: () => {
        selJenisLaporan.value = c.id;
        state.jenisLaporanAdmin = c.id;
        syncWadahPeriode();
        updateKartuCetakAktif();
        muatDataLaporan();
      }
    },
      h('div', {class:'kartu-cetak-ikon', style:'display:inline-flex;color:var(--biru)', html: c.ikon}),
      h('div', {class:'kartu-cetak-judul'}, c.judul),
      h('div', {class:'kartu-cetak-sub'}, c.sub)
    ))
  );

  selJenisLaporan.addEventListener('change', () => {
    state.jenisLaporanAdmin = selJenisLaporan.value;
    syncWadahPeriode();
    updateKartuCetakAktif();
    muatDataLaporan();
  });

  selGuru.addEventListener('change', muatDataLaporan);
  selKelas.addEventListener('change', muatDataLaporan);
  selJenjang.addEventListener('change', muatDataLaporan);
  selStatusKelulusan.addEventListener('change', muatDataLaporan);

  el.replaceChildren(
    h('div', {class:'panel saring-laporan no-print'},
      h('div', {style:'display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:4px'},
        h('h2', {text: isTahfidz ? 'Cetak & Ekspor Laporan Tahfidz' : 'Cetak & Ekspor Laporan Tahsin'}),
        badgeJumlahLaporan),
      h('p', {class:'petunjuk', text:'Pilih jenis laporan di bawah ini untuk melihat pratinjau dokumen resmi dan mencetak PDF / mengunduh data CSV:'}),
      kartuCetakGrid,
      h('div', {style:'display:flex;flex-wrap:wrap;gap:12px;margin-top:14px;align-items:flex-end'},
        h('div', {style:'display:none'}, selJenisLaporan),
        wadahBulan,
        wadahTahun,
        wadahTahunAjaran,
        wadahSemester,
        h('div', {style:'flex:1;min-width:180px'}, h('label', {class:'judul', text:'Guru Pembimbing'}), selGuru),
        h('div', {style:'flex:1;min-width:140px'}, h('label', {class:'judul', text:'Kelas'}), selKelas),
        wadahJenjang,
        wadahStatusKelulusan,
        h('div', {style:'display:flex;gap:8px'},
          h('button', {class:'tombol', type:'button', text:'Cetak / PDF', onclick:() => window.print()}),
          h('button', {class:'tombol hijau', type:'button', text:'Unduh CSV', onclick:unduhCSV})))),
    areaCetak
  );
  muatDataLaporan();

}

function tampilLembarCetakTahunan(el, res) {
  const total = res.siswa.length;
  const ring = res.ringkasan || {};
  const totalSetor = ring.totalSetoranPeriode || 0;
  const setorRumah = ring.totalSetoranRumah || 0;
  const setorMadrasah = ring.totalSetoranMadrasah || 0;
  const siswaAktif = ring.jumlahSiswaAktif || 0;
  const pctAktif = total ? Math.round((siswaAktif / total) * 100) : 0;
  const lulusIqro = ring.jumlahKhatamIqro || 0;
  const lulusQuran = ring.jumlahKhatamQuran || 0;

  const baris = res.siswa.length ? res.siswa.map((s, i) => {
    let ketAwal = s.posAwal && s.posAwal.label ? s.posAwal.label : '—';
    let ketAkhir = s.posAkhir && s.posAkhir.label ? s.posAkhir.label : '—';

    let badgeProgres = s.progres || 'Tetap';
    let txtRumah = s.setorRumahCount > 0 ? (s.setorRumahCount + 'x (' + s.setorRumahHari + ' hari)') : '—';
    let txtMadrasah = s.setorMadrasahCount > 0 ? (s.setorMadrasahCount + 'x hadir') : '—';

    return h('tr', null,
      h('td', {style:'text-align:center', text: i + 1}),
      h('td', {text: s.nis}),
      h('td', {text: s.nama}),
      h('td', {style:'text-align:center', text: s.kelas}),
      h('td', {text: s.namaGuru}),
      h('td', {text: ketAwal}),
      h('td', {text: ketAkhir}),
      h('td', {style:'font-weight:700', text: badgeProgres}),
      h('td', {style:'text-align:center', text: txtRumah}),
      h('td', {style:'text-align:center', text: txtMadrasah}),
      h('td', {style:'text-align:center;font-weight:700', text: s.capaianLencana}),
      h('td', {style:'text-align:center;font-weight:700', text: s.predikatRapor}));
  }) : [
    h('tr', null, h('td', {colspan:12, style:'text-align:center;padding:16px;color:var(--redup)'}, 'Tidak ada data siswa yang sesuai dengan filter periode semesteran/tahunan ini.'))
  ];

  const namaPembimbingCetak = res.namaPembimbing || 'Guru dan GTK MTsN 7 Gunungkidul';
  const nipPembimbingCetak = res.nipPembimbing || '';
  const jabatanCetak = res.jabatanPembimbing || 'Guru Pembimbing Tahsin';

  const jenjangLabelMap = {
    'iqro_semua': "Kelompok Iqro' (Jilid 1 s.d 6)",
    'iqro_1': "Iqro' 1",
    'iqro_2': "Iqro' 2",
    'iqro_3': "Iqro' 3",
    'iqro_4': "Iqro' 4",
    'iqro_5': "Iqro' 5",
    'iqro_6': "Iqro' 6",
    'quran': "Al-Qur'an (Tahap Lanjutan)",
    'khatam_quran': "Khatam Al-Qur'an (30 Juz)"
  };

  let infoFilter = 'T.A. ' + res.tahunAjaran + ' • ' + res.labelSemester + ' • Pencetak: ' + res.guruPencetak;
  if (res.filter && res.filter.kelas) {
    infoFilter += ' • Kelas: ' + labelFilterKelas(res.filter.kelas);
  }
  if (res.filter && res.filter.jenjang && jenjangLabelMap[res.filter.jenjang]) {
    infoFilter += ' • Jenjang: ' + jenjangLabelMap[res.filter.jenjang];
  }

  el.replaceChildren(
    h('div', {class:'kop-madrasah'},
      h('img', {class:'kop-logo', src:LOGO_KEMENAG, alt:'Logo Kemenag'}),
      h('div', {class:'kop-teks'},
        h('h2', {text:'KEMENTERIAN AGAMA REPUBLIK INDONESIA'}),
        h('h3', {text:'KANTOR KEMENTERIAN AGAMA KABUPATEN GUNUNGKIDUL'}),
        h('h2', {text:'MADRASAH TSANAWIYAH NEGERI 7 GUNUNGKIDUL'}),
        h('p', {text:'Blembeman, Natah, Nglipar, Gunungkidul, Daerah Istimewa Yogyakarta'}),
        h('p', {text:'email : mtsnglipar@gmail.com ; Telepon : (0274) 2903842 ; KodePos 55852'}))),
    h('div', {class:'judul-laporan', text:'LAPORAN REKAPITULASI TAHUNAN / SEMESTERAN TAHSIN AL-QUR\'AN & IQRO\''}),
    h('div', {class:'info-pencetak'}, infoFilter),
    h('table', {class:'tabel-mini-rekap'},
      h('thead', null, h('tr', null,
        ['Total Siswa Terdata','Keaktifan Periode Ini','Total Setoran Periode Ini','Kelulusan Periode Ini'].map(t => h('th', {text:t})))),
      h('tbody', null, h('tr', null,
        h('td', {text: total + ' Siswa'}),
        h('td', {text: siswaAktif + ' Siswa Aktif (' + pctAktif + '%)'}),
        h('td', {text: totalSetor + ' Setoran (' + setorRumah + ' • ' + setorMadrasah + ')'}),
        h('td', {text: (lulusIqro > 0 ? lulusIqro + ' Iqro 6 ' : '') + (lulusQuran > 0 ? lulusQuran + ' Qur\'an' : (lulusIqro === 0 ? '0 Siswa' : ''))})))),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['No','NIS','Nama Siswa','Kelas','Pembimbing','Posisi Awal Periode','Posisi Akhir Periode','Peningkatan','Setoran Rumah','Halaqah Madrasah','Capaian Lencana','Predikat'].map(t => h('th', {text:t})))),
      h('tbody', null, baris)),
    h('div', {class:'catatan-kaki-rekap'},
      h('div', {class:'catatan-kaki-judul', text:'CATATAN & KRITERIA PENILAIAN LAPORAN TAHSIN'}),
      h('div', {class:'catatan-kaki-grid'},
        h('div', {class:'catatan-kaki-kolom'},
          h('p', {class:'catatan-kaki-subjudul', text:'Keterangan Capaian Lencana:'}),
          h('ul', null,
            h('li', null, h('strong', {text:'Khatam Al-Qur\'an'}), ': Telah menyelesaikan tilawah 30 Juz Al-Qur\'an (s.d. Surah An-Nas ayat 6).'),
            h('li', null, h('strong', {text:'Lulus Iqro\' 6'}), ': Telah menyelesaikan kurikulum dasar Iqro\' (Jilid 1\u20136) dan naik ke Al-Qur\'an.'),
            h('li', null, h('strong', {text:'Tilawah Al-Qur\'an'}), ': Sedang dalam proses pembacaan dan pemantapan Al-Qur\'an (Juz 1 s.d. 30).'),
            h('li', null, h('strong', {text:'Pembinaan Iqro\''}), ': Sedang dalam bimbingan pengenalan huruf dan kaidah tajwid dasar (Iqro\' Jilid 1\u20136).')
          )
        ),
        h('div', {class:'catatan-kaki-kolom'},
          h('p', {class:'catatan-kaki-subjudul', text:'Kriteria Predikat Rapor Tahsin:'}),
          h('ul', null,
            h('li', null, h('strong', {text:'A (Sangat Baik)'}), ': Khatam Al-Qur\'an, atau keaktifan setoran \u2265 25x dlm semester dgn kualitas dominan Lancar.'),
            h('li', null, h('strong', {text:'B (Baik)'}), ': Lulus Iqro\' 6, atau keaktifan setoran \u2265 15x dlm semester berjalan.'),
            h('li', null, h('strong', {text:'C (Cukup)'}), ': Keaktifan setoran mencapai 5 s.d. 14x dlm semester berjalan.'),
            h('li', null, h('strong', {text:'D (Perlu Bimbingan)'}), ': Keaktifan setoran kurang dari 5x selama semester berjalan.')
          )
        )
      )
    ),
    h('div', {class:'tanda-tangan'},
      h('div', {class:'kol-ttd'},
        h('p', {text:'Mengetahui,'}),
        h('p', {text:'Kepala MTsN 7 Gunungkidul'}),
        h('div', {style:'height:60px'}),
        h('p', {style:'font-weight:700;text-decoration:underline', text:'DEDY MUSTADJAB, S.Pd.I, M.A.'}),
        h('p', {text:'NIP. 198111052005011003'})),
      h('div', {class:'kol-ttd'},
        h('p', {text:'Gunungkidul, ' + fmtTglResmi(res.hariIni)}),
        h('p', {text:jabatanCetak}),
        h('div', {style:'height:60px'}),
        h('p', {style:'font-weight:700;text-decoration:underline', text:namaPembimbingCetak}),
        nipPembimbingCetak && nipPembimbingCetak !== '-' ? h('p', {text:'NIP. ' + nipPembimbingCetak}) : null))
  );
}

function tampilLembarCetakBulanan(el, res) {
  const total = res.siswa.length;
  const ring = res.ringkasan || {};
  const totalSetor = ring.totalSetoranBulan || 0;
  const setorRumah = ring.totalSetoranRumah || 0;
  const setorMadrasah = ring.totalSetoranMadrasah || 0;
  const siswaAktif = ring.jumlahSiswaAktifBulan || 0;
  const pctAktif = total ? Math.round((siswaAktif / total) * 100) : 0;
  const lulusIqro = ring.jumlahKhatamIqroBulan || 0;
  const lulusQuran = ring.jumlahKhatamQuranBulan || 0;

  const baris = res.siswa.length ? res.siswa.map((s, i) => {
    let ketAwal = s.posAwal && s.posAwal.label ? s.posAwal.label : '—';
    let ketAkhir = s.posAkhir && s.posAkhir.label ? s.posAkhir.label : '—';

    let badgeProgres = s.progres || 'Tetap';
    if (s.khatamQuranBulan) badgeProgres = badgeProgres;
    else if (s.khatamIqroBulan) badgeProgres = badgeProgres;

    let txtRumah = s.setorRumahCount > 0 ? (s.setorRumahCount + 'x (' + s.setorRumahHari + ' hari)') : '—';
    let txtMadrasah = s.setorMadrasahCount > 0 ? (s.setorMadrasahCount + 'x hadir') : '—';

    return h('tr', null,
      h('td', {style:'text-align:center', text: i + 1}),
      h('td', {text: s.nis}),
      h('td', {text: s.nama}),
      h('td', {style:'text-align:center', text: s.kelas}),
      h('td', {text: s.namaGuru}),
      h('td', {text: ketAwal}),
      h('td', {text: ketAkhir}),
      h('td', {style:'font-weight:700', text: badgeProgres}),
      h('td', {style:'text-align:center', text: txtRumah}),
      h('td', {style:'text-align:center', text: txtMadrasah}),
      h('td', {style:'text-align:center', text: s.kelancaranDominan}));
  }) : [
    h('tr', null, h('td', {colspan:11, style:'text-align:center;padding:16px;color:var(--redup)'}, 'Tidak ada data siswa yang sesuai dengan filter periode bulanan ini.'))
  ];

  const namaPembimbingCetak = res.namaPembimbing || 'Guru dan GTK MTsN 7 Gunungkidul';
  const nipPembimbingCetak = res.nipPembimbing || '';
  const jabatanCetak = res.jabatanPembimbing || 'Guru Pembimbing Tahsin';

  const jenjangLabelMap = {
    'iqro_semua': "Kelompok Iqro' (Jilid 1 s.d 6)",
    'iqro_1': "Iqro' 1",
    'iqro_2': "Iqro' 2",
    'iqro_3': "Iqro' 3",
    'iqro_4': "Iqro' 4",
    'iqro_5': "Iqro' 5",
    'iqro_6': "Iqro' 6",
    'quran': "Al-Qur'an (Tahap Lanjutan)",
    'khatam_quran': "Khatam Al-Qur'an (30 Juz)"
  };

  let infoFilter = 'Periode: ' + res.namaBulan + ' ' + res.tahun + ' • Pencetak: ' + res.guruPencetak;
  if (res.filter && res.filter.kelas) {
    infoFilter += ' • Kelas: ' + labelFilterKelas(res.filter.kelas);
  }
  if (res.filter && res.filter.jenjang && jenjangLabelMap[res.filter.jenjang]) {
    infoFilter += ' • Jenjang: ' + jenjangLabelMap[res.filter.jenjang];
  }

  el.replaceChildren(
    h('div', {class:'kop-madrasah'},
      h('img', {class:'kop-logo', src:LOGO_KEMENAG, alt:'Logo Kemenag'}),
      h('div', {class:'kop-teks'},
        h('h2', {text:'KEMENTERIAN AGAMA REPUBLIK INDONESIA'}),
        h('h3', {text:'KANTOR KEMENTERIAN AGAMA KABUPATEN GUNUNGKIDUL'}),
        h('h2', {text:'MADRASAH TSANAWIYAH NEGERI 7 GUNUNGKIDUL'}),
        h('p', {text:'Blembeman, Natah, Nglipar, Gunungkidul, Daerah Istimewa Yogyakarta'}),
        h('p', {text:'email : mtsnglipar@gmail.com ; Telepon : (0274) 2903842 ; KodePos 55852'}))),
    h('div', {class:'judul-laporan', text:'LAPORAN REKAPITULASI BULANAN TAHSIN AL-QUR\'AN & IQRO\''}),
    h('div', {class:'info-pencetak'}, infoFilter),
    h('table', {class:'tabel-mini-rekap'},
      h('thead', null, h('tr', null,
        ['Total Siswa Terdata','Keaktifan Bulan Ini','Total Setoran Masuk','Lulus / Khatam Bulan Ini'].map(t => h('th', {text:t})))),
      h('tbody', null, h('tr', null,
        h('td', {text: total + ' Siswa'}),
        h('td', {text: siswaAktif + ' Siswa Aktif (' + pctAktif + '%)'}),
        h('td', {text: totalSetor + ' Setoran (' + setorRumah + ' • ' + setorMadrasah + ')'}),
        h('td', {text: (lulusIqro > 0 ? lulusIqro + ' Iqro 6 ' : '') + (lulusQuran > 0 ? lulusQuran + ' Qur\'an' : (lulusIqro === 0 ? '0 Siswa' : ''))})))),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['No','NIS','Nama Siswa','Kelas','Pembimbing','Posisi Awal Bulan','Posisi Akhir Bulan','Peningkatan','Setoran Rumah','Halaqah Madrasah','Kelancaran'].map(t => h('th', {text:t})))),
      h('tbody', null, baris)),
    h('div', {class:'tanda-tangan'},
      h('div', {class:'kol-ttd'},
        h('p', {text:'Mengetahui,'}),
        h('p', {text:'Kepala MTsN 7 Gunungkidul'}),
        h('div', {style:'height:60px'}),
        h('p', {style:'font-weight:700;text-decoration:underline', text:'DEDY MUSTADJAB, S.Pd.I, M.A.'}),
        h('p', {text:'NIP. 198111052005011003'})),
      h('div', {class:'kol-ttd'},
        h('p', {text:'Gunungkidul, ' + fmtTglResmi(res.hariIni)}),
        h('p', {text:jabatanCetak}),
        h('div', {style:'height:60px'}),
        h('p', {style:'font-weight:700;text-decoration:underline', text:namaPembimbingCetak}),
        nipPembimbingCetak && nipPembimbingCetak !== '-' ? h('p', {text:'NIP. ' + nipPembimbingCetak}) : null))
  );
}

function tampilLembarCetakStatistik(el, res) {
  const tot = res.totalSiswa || 0;
  const pctQuran = tot ? Math.round((res.totalQuran / tot) * 100) : 0;
  const pctIqro = tot ? Math.round((res.totalIqro / tot) * 100) : 0;
  const pctKhatam = tot ? Math.round((res.totalKhatam / tot) * 100) : 0;
  const sk = res.statusKeaktifan || {};
  const pctAktif = tot ? Math.round(((sk.aktif || 0) / tot) * 100) : 0;

  let totK7 = 0, totK8 = 0, totK9 = 0, totSemua = 0;
  const barisJenjang = (res.rekapJenjang || []).map((r, i) => {
    totK7 += (r.k7 || 0);
    totK8 += (r.k8 || 0);
    totK9 += (r.k9 || 0);
    totSemua += (r.total || 0);
    const pct = tot ? Math.round((r.total / tot) * 100) : 0;
    return h('tr', null,
      h('td', {style:'text-align:center', text: i + 1}),
      h('td', {style:'font-weight:700', text: r.label}),
      h('td', {style:'text-align:center', text: r.k7 + ' siswa'}),
      h('td', {style:'text-align:center', text: r.k8 + ' siswa'}),
      h('td', {style:'text-align:center', text: r.k9 + ' siswa'}),
      h('td', {style:'text-align:center;font-weight:700', text: r.total + ' siswa'}),
      h('td', {style:'text-align:center;font-weight:700', text: pct + '%'})
    );
  });
  barisJenjang.push(
    h('tr', {style:'background:#F1F5F9;font-weight:800'},
      h('td', {style:'text-align:center', text:'\u2014'}),
      h('td', {text:'Total Keseluruhan'}),
      h('td', {style:'text-align:center', text: totK7 + ' siswa'}),
      h('td', {style:'text-align:center', text: totK8 + ' siswa'}),
      h('td', {style:'text-align:center', text: totK9 + ' siswa'}),
      h('td', {style:'text-align:center', text: totSemua + ' siswa'}),
      h('td', {style:'text-align:center', text: (totSemua ? 100 : 0) + '%'})
    )
  );
  const barisKeaktifan = [
    { label: 'Aktif', ket: 'Menyetorkan bacaan mandiri dalam rentang 3 hari terakhir', jml: sk.aktif || 0 },
    { label: 'Kurang Aktif', ket: 'Setoran terakhir berada di antara 4 sampai 7 hari yang lalu', jml: sk.kurang || 0 },
    { label: 'Pasif', ket: 'Lebih dari 7 hari tanpa menyetorkan bacaan mandiri dari rumah', jml: sk.pasif || 0 },
    { label: 'Belum Pernah', ket: 'Belum pernah melakukan setoran mandiri dari rumah', jml: sk.belum || 0 }
  ].map(k => {
    const pct = tot ? Math.round((k.jml / tot) * 100) : 0;
    return h('tr', null,
      h('td', {style:'font-weight:700', text: k.label}),
      h('td', {text: k.ket}),
      h('td', {style:'text-align:center;font-weight:700', text: k.jml + ' siswa'}),
      h('td', {style:'text-align:center;font-weight:700', text: pct + '%'})
    );
  });
  barisKeaktifan.push(
    h('tr', {style:'background:#F1F5F9;font-weight:800'},
      h('td', {text:'Total'}),
      h('td', {text:'Seluruh Santri Terdata'}),
      h('td', {style:'text-align:center', text: tot + ' siswa'}),
      h('td', {style:'text-align:center', text: (tot ? 100 : 0) + '%'})
    )
  );

  const sa = res.siswaAktif || [];
  const barisAktif = sa.length ? sa.map((s, i) => {
    let badgeStatus;
    if (s.status === 'aktif') {
      badgeStatus = h('span', {style:'color:#15803d;font-weight:700'}, 'Aktif');
    } else {
      badgeStatus = h('span', {style:'color:#b45309;font-weight:700'}, 'Kurang Aktif');
    }

    let txtTerakhir = '\u2014';
    if (s.terakhir) {
      if (s.jarak === 0) txtTerakhir = 'Hari ini (' + s.terakhir + ')';
      else if (s.jarak === 1) txtTerakhir = 'Kemarin (' + s.terakhir + ')';
      else if (s.jarak !== null && s.jarak !== undefined) txtTerakhir = s.jarak + ' hari lalu (' + s.terakhir + ')';
      else txtTerakhir = s.terakhir;
    }

    return h('tr', null,
      h('td', {style:'text-align:center', text: i + 1}),
      h('td', {text: s.nis}),
      h('td', {style:'font-weight:700', text: s.nama}),
      h('td', {style:'text-align:center', text: s.kelas}),
      h('td', {text: s.namaGuru}),
      h('td', {text: s.posisi}),
      h('td', {style:'text-align:center;font-weight:600', text: s.tujuhHari + ' dari 7 hari'}),
      h('td', {style:'text-align:center', text: txtTerakhir}),
      h('td', {style:'text-align:center'}, badgeStatus)
    );
  }) : [
    h('tr', null, h('td', {colspan:9, style:'text-align:center;padding:14px;color:var(--redup)'}, 'Belum ada santri dengan catatan setoran mandiri aktif dalam rentang 7 hari terakhir.'))
  ];

  const sp = res.siswaPerhatian || [];
  const barisPerhatian = sp.length ? sp.map((p, i) => {
    return h('tr', null,
      h('td', {style:'text-align:center', text: i + 1}),
      h('td', {text: p.nis}),
      h('td', {style:'font-weight:700', text: p.nama}),
      h('td', {style:'text-align:center', text: p.kelas}),
      h('td', {text: p.namaGuru}),
      h('td', {text: p.posisi}),
      h('td', {style:'text-align:center', text: p.tujuhHari + ' dari 7 hari'}),
      h('td', {style:'color:#b91c1c;font-weight:600', text: p.alasan})
    );
  }) : [
    h('tr', null, h('td', {colspan:8, style:'text-align:center;padding:14px;color:var(--hijau);font-weight:700'}, 'Alhamdulillah, seluruh santri berada dalam progres pembinaan yang baik (tidak ada siswa dalam kriteria perhatian khusus).'))
  ];

  let infoFilter = 'Tanggal: ' + fmtTglResmi(res.hariIni) + ' \u2022 Pencetak: ' + res.guruPencetak;
  if (res.filter && res.filter.kelas) infoFilter += ' \u2022 Kelas: ' + res.filter.kelas;

  const namaPembimbingCetak = res.namaPembimbing || 'Guru dan GTK MTsN 7 Gunungkidul';
  const nipPembimbingCetak = res.nipPembimbing || '';
  const jabatanCetak = res.jabatanPembimbing || 'Guru Pembimbing Tahsin';

  el.replaceChildren(
    h('div', {class:'kop-madrasah'},
      h('img', {class:'kop-logo', src:LOGO_KEMENAG, alt:'Logo Kemenag'}),
      h('div', {class:'kop-teks'},
        h('h2', {text:'KEMENTERIAN AGAMA REPUBLIK INDONESIA'}),
        h('h3', {text:'KANTOR KEMENTERIAN AGAMA KABUPATEN GUNUNGKIDUL'}),
        h('h2', {text:'MADRASAH TSANAWIYAH NEGERI 7 GUNUNGKIDUL'}),
        h('p', {text:'Blembeman, Natah, Nglipar, Gunungkidul, Daerah Istimewa Yogyakarta'}),
        h('p', {text:'email : mtsnglipar@gmail.com ; Telepon : (0274) 2903842 ; KodePos 55852'}))),
    h('div', {class:'judul-laporan', text:'LAPORAN STATISTIK JENJANG BACAAN & KEAKTIFAN SANTRI TAHSIN'}),
    h('div', {class:'info-pencetak'}, infoFilter),
    h('table', {class:'tabel-mini-rekap'},
      h('thead', null, h('tr', null,
        ['Total Santri Terdata','Pembinaan Iqro\'','Tahap Al-Qur\'an','Sudah Khatam 30 Juz'].map(t => h('th', {text:t})))),
      h('tbody', null, h('tr', null,
        h('td', {text: tot + ' Siswa'}),
        h('td', {text: res.totalIqro + ' Siswa (' + pctIqro + '%)'}),
        h('td', {text: res.totalQuran + ' Siswa (' + pctQuran + '%)'}),
        h('td', {text: res.totalKhatam + ' Siswa (' + pctKhatam + '%)'})))),
    
    h('h3', {style:'margin-top:16px;margin-bottom:6px;font-size:1rem;font-weight:800;color:var(--biru-tua)'}, 'I. Distribusi Santri Berdasarkan Jenjang Bacaan & Tingkat Kelas'),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['No','Jenjang Bacaan Santri','Kelas 7','Kelas 8','Kelas 9','Total Siswa','Persentase'].map(t => h('th', {text:t})))),
      h('tbody', null, barisJenjang)),
    
    h('h3', {style:'margin-top:20px;margin-bottom:6px;font-size:1rem;font-weight:800;color:var(--biru-tua)'}, 'II. Rekapitulasi Status Keaktifan Setoran Mandiri (Rumah 7 Hari Terakhir)'),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['Kategori Keaktifan','Parameter / Keterangan','Jumlah Santri','Persentase'].map(t => h('th', {text:t})))),
      h('tbody', null, barisKeaktifan)),

    h('h3', {style:'margin-top:20px;margin-bottom:6px;font-size:1rem;font-weight:800;color:var(--biru-tua)'}, 'III. Daftar Santri yang Terpantau Aktif Mandiri (Rumah 7 Hari Terakhir)'),
    h('p', {style:'font-size:0.8rem;color:var(--redup);margin-bottom:6px'}, 'Memuat seluruh santri yang berpartisipasi menyetorkan bacaan dari rumah dalam 7 hari terakhir: Kategori Aktif (setor 1\u20133 hari terakhir) dan Kurang Aktif (setor 4\u20137 hari terakhir).'),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['No','NIS','Nama Santri','Kelas','Pembimbing','Posisi Bacaan','Keaktifan (7 Hari)','Setoran Terakhir','Status Keaktifan'].map(t => h('th', {text:t})))),
      h('tbody', null, barisAktif)),

    h('h3', {style:'margin-top:20px;margin-bottom:6px;font-size:1rem;font-weight:800;color:var(--biru-tua)'}, 'IV. Daftar Santri yang Memerlukan Bimbingan Khusus (Early Warning System)'),
    h('p', {style:'font-size:0.8rem;color:var(--redup);margin-bottom:6px'}, 'Meliputi santri Kelas 9 yang masih berada di jenjang Iqro, santri pasif (> 7 hari tanpa setoran), atau yang belum pernah menyetorkan bacaan mandiri dari rumah.'),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['No','NIS','Nama Santri','Kelas','Pembimbing','Posisi Bacaan','Keaktifan (7 Hari)','Fokus / Alasan Pendampingan'].map(t => h('th', {text:t})))),
      h('tbody', null, barisPerhatian)),

    h('div', {class:'tanda-tangan'},
      h('div', {class:'kol-ttd'},
        h('p', {text:'Mengetahui,'}),
        h('p', {text:'Kepala MTsN 7 Gunungkidul'}),
        h('div', {style:'height:60px'}),
        h('p', {style:'font-weight:700;text-decoration:underline', text:'DEDY MUSTADJAB, S.Pd.I, M.A.'}),
        h('p', {text:'NIP. 198111052005011003'})),
      h('div', {class:'kol-ttd'},
        h('p', {text:'Gunungkidul, ' + fmtTglResmi(res.hariIni)}),
        h('p', {text:jabatanCetak}),
        h('div', {style:'height:60px'}),
        h('p', {style:'font-weight:700;text-decoration:underline', text:namaPembimbingCetak}),
        nipPembimbingCetak && nipPembimbingCetak !== '-' ? h('p', {text:'NIP. ' + nipPembimbingCetak}) : null))
  );
}

function tampilLembarCetak(el, res) {
  const total = res.siswa.length;
  const khatamIqro = res.siswa.filter(s => s.khatamIqro).length;
  const quranCount = res.siswa.filter(s => s.level.tahap === 'quran').length;
  const rutinCount = res.siswa.filter(s => s.status === 'aktif').length;
  const pctIqro = total ? Math.round((khatamIqro / total) * 100) : 0;

  const baris = res.siswa.length ? res.siswa.map((s, i) => {
    let ketCapaian = s.level.label;
    if (s.khatamQuran) ketCapaian += ' (Khatam Al-Qur\'an)';
    else if (s.khatamIqro) ketCapaian += ' (Khatam Iqro\')';

    return h('tr', null,
      h('td', {style:'text-align:center', text: i + 1}),
      h('td', {text: s.nis}),
      h('td', {text: s.nama}),
      h('td', {style:'text-align:center', text: s.kelas}),
      h('td', {text: s.namaGuru}),
      h('td', {text: ketCapaian}),
      h('td', {style:'text-align:center', text: s.tujuhHari + ' dari 7 hari'}),
      h('td', {style:'text-align:center', text: STATUS_LABEL[s.status]}));
  }) : [
    h('tr', null, h('td', {colspan:8, style:'text-align:center;padding:16px;color:var(--redup)'}, 'Tidak ada data siswa yang sesuai dengan filter yang dipilih.'))
  ];

  const namaPembimbingCetak = res.namaPembimbing || 'Guru dan GTK MTsN 7 Gunungkidul';
  const nipPembimbingCetak = res.nipPembimbing || '';
  const jabatanCetak = res.jabatanPembimbing || 'Guru Pembimbing Tahsin';

  const jenjangLabelMap = {
    'iqro_semua': "Kelompok Iqro' (Jilid 1 s.d 6)",
    'iqro_1': "Iqro' 1",
    'iqro_2': "Iqro' 2",
    'iqro_3': "Iqro' 3",
    'iqro_4': "Iqro' 4",
    'iqro_5': "Iqro' 5",
    'iqro_6': "Iqro' 6",
    'quran': "Al-Qur'an (Tahap Lanjutan)",
    'khatam_quran': "Khatam Al-Qur'an (30 Juz)"
  };

  let infoFilter = 'Pencetak: ' + res.guruPencetak;
  if (res.filter && res.filter.kelas) {
    infoFilter += ' • Kelas: ' + labelFilterKelas(res.filter.kelas);
  }
  if (res.filter && res.filter.jenjang && jenjangLabelMap[res.filter.jenjang]) {
    infoFilter += ' • Jenjang: ' + jenjangLabelMap[res.filter.jenjang];
  }

  el.replaceChildren(
    h('div', {class:'kop-madrasah'},
      h('img', {class:'kop-logo', src:LOGO_KEMENAG, alt:'Logo Kemenag'}),
      h('div', {class:'kop-teks'},
        h('h2', {text:'KEMENTERIAN AGAMA REPUBLIK INDONESIA'}),
        h('h3', {text:'KANTOR KEMENTERIAN AGAMA KABUPATEN GUNUNGKIDUL'}),
        h('h2', {text:'MADRASAH TSANAWIYAH NEGERI 7 GUNUNGKIDUL'}),
        h('p', {text:'Blembeman, Natah, Nglipar, Gunungkidul, Daerah Istimewa Yogyakarta'}),
        h('p', {text:'email : mtsnglipar@gmail.com ; Telepon : (0274) 2903842 ; KodePos 55852'}))),
    h('div', {class:'judul-laporan', text:'LAPORAN PEMANTAUAN TAHSIN AL-QUR\'AN & IQRO\''}),
    h('div', {class:'info-pencetak'}, infoFilter),
    h('table', {class:'tabel-mini-rekap'},
      h('thead', null, h('tr', null,
        ['Total Siswa Terdata','Lulus Target Pokok (Iqro\' 6)','Membaca Al-Qur\'an (Lanjutan)'].map(t => h('th', {text:t})))),
      h('tbody', null, h('tr', null,
        h('td', {text: total + ' Siswa'}),
        h('td', {text: khatamIqro + ' Siswa (' + pctIqro + '%)'}),
        h('td', {text: quranCount + ' Siswa'})))),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['No','NIS','Nama Siswa','Kelas','Pembimbing','Posisi Bacaan Terakhir','Keaktifan Rumah','Status'].map(t => h('th', {text:t})))),
      h('tbody', null, baris)),
    h('div', {class:'tanda-tangan'},
      h('div', {class:'kol-ttd'},
        h('p', {text:'Mengetahui,'}),
        h('p', {text:'Kepala MTsN 7 Gunungkidul'}),
        h('div', {style:'height:60px'}),
        h('p', {style:'font-weight:700;text-decoration:underline', text:'DEDY MUSTADJAB, S.Pd.I, M.A.'}),
        h('p', {text:'NIP. 198111052005011003'})),
      h('div', {class:'kol-ttd'},
        h('p', {text:'Gunungkidul, ' + fmtTglResmi(res.hariIni)}),
        h('p', {text:jabatanCetak}),
        h('div', {style:'height:60px'}),
        h('p', {style:'font-weight:700;text-decoration:underline', text:namaPembimbingCetak}),
        nipPembimbingCetak && nipPembimbingCetak !== '-' ? h('p', {text:'NIP. ' + nipPembimbingCetak}) : null))
  );
}


