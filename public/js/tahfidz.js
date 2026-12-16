// ============================================================
// MODUL UI TAHFIDZ (Siswa, Guru, Admin — Juz 30 + Unlock Juz 1)
// ============================================================

function renderGridTahfidz30_(ring, onPilihSurah) {
  const wajib = (ring.gridJuz30 || []).filter(x => x.wajib);
  const pelengkap = (ring.gridJuz30 || []).filter(x => !x.wajib);

  const buatKartu = (item) => {
    const labelSt = item.status === 'lulus' ? 'Lulus'
      : item.status === 'cicilan' ? 'Ayat ' + item.ayatTertinggi + '/' + item.maksAyat
      : item.status === 'pending' ? 'Siap Disimak'
      : item.status === 'revisi' ? 'Ulangi'
      : 'Belum';
    return h('button', {
      type: 'button',
      class: 'tahfidz-card ' + item.status,
      onclick: () => onPilihSurah && onPilihSurah(30, item.no, item.maksAyat)
    },
      h('div', {class:'t-no'},
        h('span', {text: 'QS ' + item.no}),
        h('span', {text: item.maksAyat + ' ay'})
      ),
      h('div', {class:'t-nama', text: item.nama}),
      h('div', {class:'t-sub', text: labelSt})
    );
  };

  return h('div', null,
    h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-top:8px'},
      h('strong', {style:'font-size:.88rem;color:#065F46'}, 'Target Minimal Kelulusan: An-Nas s.d. Al-Balad (' + ring.lulusWajib + '/25 Surah)'),
      h('span', {class:'kecil', style:'color:var(--redup)'}, 'Klik kotak surah untuk langsung memilih')
    ),
    h('div', {class:'tahfidz-grid'}, wajib.map(buatKartu)),
    h('div', {style:'margin-top:16px;padding-top:12px;border-top:1.5px dashed var(--garis-kuat)'},
      h('strong', {style:'font-size:.88rem;color:var(--ink)'}, 'Pelengkap Khatam Juz 30: Al-Fajr s.d. An-Naba\' (' + (ring.lulusJuz30 - ring.lulusWajib) + '/12 Surah)'),
      h('div', {class:'tahfidz-grid'}, pelengkap.map(buatKartu))
    ),
    ring.juz1Terbuka
      ? h('div', {style:'margin-top:16px;padding:12px 14px;border-radius:12px;background:#ECFDF5;border:1.5px solid #10B981'},
          h('strong', {style:'color:#065F46;display:block;margin-bottom:6px'}, 'Khatam Juz 30! Juz 1 Sudah Terbuka (Setor Per Ayat)'),
          h('div', {style:'display:flex;gap:8px;flex-wrap:wrap'},
            (ring.juz1Progress || []).map(j1 => h('button', {
              type:'button',
              class:'tahfidz-card ' + j1.status,
              style:'min-width:170px',
              onclick: () => onPilihSurah && onPilihSurah(1, j1.no, j1.maksAyat)
            },
              h('div', {class:'t-no'}, h('span', {text:'Juz 1 • QS ' + j1.no}), h('span', {text:'1-' + j1.maksAyat})),
              h('div', {class:'t-nama', text: j1.nama}),
              h('div', {class:'t-sub', text: j1.status === 'lulus' ? 'Tuntas' : 'Ayat ' + j1.ayatTertinggi + '/' + j1.maksAyat})
            ))
          )
        )
      : h('div', {style:'margin-top:14px;padding:10px 14px;border-radius:10px;background:#F8FAFC;border:1px dashed #CBD5E1;color:#64748B;font-size:.82rem'},
          'Juz 1 (Al-Fatihah & Al-Baqarah 1–141) akan otomatis terbuka setelah seluruh 37 surah Juz 30 tuntas disahkan guru (' + ring.lulusJuz30 + '/37).'
        )
  );
}

function renderTabTahfidzSiswa(p) {
  const tf = p.tahfidz || { ringkasan: { gridJuz30: [], lulusWajib: 0, targetWajib: 25, lulusJuz30: 0, totalJuz30: 37, saranSurah: { juz: 30, no: 114, maksAyat: 6 } }, riwayat: [], ref: { juz30: [], juz1: [] } };
  const ring = tf.ringkasan;
  const refT = tf.ref || { juz30: [], juz1: [] };

  const banner = h('div', {class:'kelulusan-banner ' + (tf.memenuhiSyaratKelulusan ? 'siap' : 'proses')},
    h('div', null,
      h('strong', {style:'font-size:1.02rem;display:block'},
        tf.memenuhiSyaratKelulusan
          ? 'Alhamdulillah! Memenuhi Syarat Kelulusan (Tahsin & Tahfidz)'
          : 'Tahfidz Juz 30 — Target Minimal Al-Balad'
      ),
      h('div', {style:'font-size:.84rem;opacity:.92;margin-top:4px'},
        'Tahsin: ' + (tf.lulusTahsin ? 'Lulus Iqro\' 6' : 'Belum Khatam Iqro\' 6') +
        '  •  Tahfidz Wajib: ' + ring.lulusWajib + '/25 Surah (' + ring.persenWajib + '%)' +
        '  •  Khatam Juz 30: ' + ring.lulusJuz30 + '/37'
      )
    ),
    h('div', {style:'text-align:right'},
      h('div', {style:'font-size:1.4rem;font-weight:800'}, ring.lulusWajib + ' / 25'),
      h('div', {style:'font-size:.75rem;opacity:.85'}, 'Surah Lulus')
    )
  );

  // Form Setor Tahfidz Mandiri (Rumah)
  const saran = ring.saranSurah || { juz: 30, no: 114, maksAyat: 6 };
  const selJuz = h('select', {class:'input'},
    h('option', {value:'30'}, 'Juz 30 (An-Nas s.d. An-Naba\')'),
    ring.juz1Terbuka ? h('option', {value:'1'}, 'Juz 1 (Terbuka • Per Ayat)') : null
  );
  selJuz.value = String(saran.juz || 30);

  const selSurah = buatSearchSelect([], '', 'Cari surah...');
  const inpAyatAwal = h('input', {type:'number', class:'input', min:1, value: saran.ayatMulai || 1});
  const inpAyatAkhir = h('input', {type:'number', class:'input', min:1, value: saran.maksAyat || 6});
  const selTipe = h('select', {class:'input'},
    h('option', {value:'Ziyadah'}, 'Ziyadah (Hafalan Baru)'),
    h('option', {value:'Murojaah'}, 'Muroja\'ah (Mengulang)')
  );
  const selKel = h('select', {class:'input'},
    h('option', {value:'Lancar'}, 'Lancar (Siap Disimak)'),
    h('option', {value:'Mutqin'}, 'Mutqin (Sangat Lancar)'),
    h('option', {value:'Perlu diulang'}, 'Perlu diulang')
  );
  const selPend = h('select', {class:'input'},
    ['Ayah', 'Ibu', 'Kakak', 'Wali lain', 'Mandiri'].map(x => h('option', {value:x, text:x}))
  );
  const inpTgl = h('input', {type:'date', class:'input', value: p.hariIni || state.hariIni || ''});
  const inpCat = h('input', {type:'text', class:'input', placeholder:'Catatan opsional (misal: siap tes di madrasah)'});

  const isiDaftarSurah = (juzVal, pilihNo) => {
    const daftar = Number(juzVal) === 1 ? (refT.juz1 || []) : (refT.juz30 || []);
    const ops = daftar.map(s => ({ value: String(s.no), label: s.no + '. ' + s.nama + ' (' + s.maksAyat + ' ayat)', search: s.no + ' ' + s.nama }));
    const targetNo = (pilihNo && daftar.some(s => String(s.no) === String(pilihNo))) ? String(pilihNo) : (ops[0] ? ops[0].value : '');
    selSurah.setOptions(ops, targetNo);
    const aktifS = daftar.find(s => String(s.no) === selSurah.value) || daftar[0];
    if (aktifS) {
      inpAyatAwal.max = aktifS.maksAyat;
      inpAyatAkhir.max = aktifS.maksAyat;
      inpAyatAwal.value = Number(juzVal) === 1 ? (saran.ayatMulai || 1) : 1;
      inpAyatAkhir.value = aktifS.maksAyat;
    }
  };
  selJuz.onchange = () => isiDaftarSurah(selJuz.value);
  selSurah.addEventListener('change', () => {
    const daftar = Number(selJuz.value) === 1 ? (refT.juz1 || []) : (refT.juz30 || []);
    const aktifS = daftar.find(s => String(s.no) === selSurah.value);
    if (aktifS) {
      inpAyatAwal.max = aktifS.maksAyat;
      inpAyatAkhir.max = aktifS.maksAyat;
      inpAyatAwal.value = 1;
      inpAyatAkhir.value = aktifS.maksAyat;
    }
  });
  isiDaftarSurah(selJuz.value, saran.no);

  const formCard = h('div', {class:'siswa-card-section', style:'margin-top:16px'},
    h('h2', {class:'siswa-card-title'}, h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.setor}), h('span', null, 'Kirim Setoran Hafalan / Muroja\'ah dari Rumah')),
    h('div', {class:'grid-2', style:'gap:10px'},
      h('div', null, h('label', {class:'label'}, 'Juz'), selJuz),
      h('div', null, h('label', {class:'label'}, 'Jenis Setoran'), selTipe),
      h('div', null, h('label', {class:'label'}, 'Surah (Target Kelulusan)'), selSurah),
      h('div', {style:'display:grid;grid-template-columns:1fr 1fr;gap:8px'},
        h('div', null, h('label', {class:'label'}, 'Ayat Awal'), inpAyatAwal),
        h('div', null, h('label', {class:'label'}, 'Ayat Akhir'), inpAyatAkhir)
      ),
      h('div', null, h('label', {class:'label'}, 'Kelancaran'), selKel),
      h('div', null, h('label', {class:'label'}, 'Disimak Oleh'), selPend),
      h('div', null, h('label', {class:'label'}, 'Tanggal'), inpTgl),
      h('div', null, h('label', {class:'label'}, 'Catatan'), inpCat)
    ),
    h('div', {style:'margin-top:12px;display:flex;justify-content:flex-end'},
      h('button', {
        type:'button',
        class:'tombol',
        onclick: async () => {
          try {
            busy(true);
            const q = await run('apiSimpanSetoranTahfidz', state.identitas.nis, state.identitas.pin, {
              tanggal: inpTgl.value,
              tipe: selTipe.value,
              juz: Number(selJuz.value),
              nomorSurah: Number(selSurah.value),
              ayatAwal: Number(inpAyatAwal.value),
              ayatAkhir: Number(inpAyatAkhir.value),
              kelancaran: selKel.value,
              pendamping: selPend.value,
              catatan: inpCat.value
            });
            toast('Setoran tahfidz terkirim! Menunggu simakan/verifikasi guru.');
            tampilSiswa(q);
          } catch (e) { toast(e.message); }
          finally { busy(false); }
        }
      }, 'Kirim Setoran Tahfidz')
    )
  );

  // Riwayat Tahfidz
  const riwList = (tf.riwayat || []).map(x => {
    const st = x.statusVerifikasi || 'Disetujui';
    const isPending = st.toLowerCase() === 'pending' || st.toLowerCase() === 'menunggu';
    const badge = isPending
      ? h('span', {class:'badge-status', style:'background:#FEF3C7;color:#92400E'}, 'Menunggu Tes Guru')
      : st === 'Revisi'
      ? h('span', {class:'badge-status', style:'background:#FEE2E2;color:#991B1B'}, 'Perlu Diulang')
      : h('span', {class:'badge-status', style:'background:#DCFCE7;color:#166534'}, x.tuntasSurah ? 'Lulus Surah' : 'Disetujui');
    return h('div', {class:'siswa-riwayat-card'},
      h('div', {class:'siswa-riwayat-tgl'}, h('strong', {text: tglPendek(x.tanggal)}), h('small', {text: x.sumber})),
      h('div', {style:'flex:1'},
        h('div', {style:'display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px'},
          h('strong', {text: 'Juz ' + x.juz + ' • QS ' + x.namaSurah + ' (' + x.ayatAwal + '–' + x.ayatAkhir + ')'}),
          badge
        ),
        h('div', {class:'kecil', style:'color:var(--redup);margin-top:3px'},
          x.tipe + ' • ' + x.kelancaran + ' (' + x.pendamping + ')'
        ),
        x.catatanGuru ? h('div', {class:'kecil', style:'margin-top:4px;color:#065F46'}, 'Catatan Guru: "' + x.catatanGuru + '"') : null,
        (isPending && x.sumber === 'Rumah') ? h('button', {
          type:'button',
          class:'tombol kecil garis',
          style:'margin-top:6px;color:#DC2626;border-color:#FCA5A5',
          onclick: async () => {
            if (!confirm('Batalkan setoran tahfidz ini?')) return;
            try {
              busy(true);
              const q = await run('apiHapusSetoranTahfidzPending', state.identitas.nis, state.identitas.pin, x.waktu);
              toast('Setoran dibatalkan.');
              tampilSiswa(q);
            } catch (e) { toast(e.message); }
            finally { busy(false); }
          }
        }, 'Batalkan') : null
      )
    );
  });

  const gridCard = h('div', {class:'siswa-card-section'},
    h('h2', {class:'siswa-card-title'}, h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.peta}), h('span', null, 'Peta Hafalan Juz 30')),
    renderGridTahfidz30_(ring, (juzPick, noPick) => {
      selJuz.value = String(juzPick);
      isiDaftarSurah(juzPick, noPick);
      formCard.scrollIntoView({ behavior: 'smooth' });
    })
  );

  const riwCard = h('div', {class:'siswa-card-section', style:'margin-top:16px'},
    h('h2', {class:'siswa-card-title'}, h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.riwayat}), h('span', null, 'Riwayat Setoran Tahfidz')),
    riwList.length ? h('div', null, riwList) : h('p', {class:'kecil', style:'color:var(--redup)'}, 'Belum ada setoran tahfidz.')
  );

  return h('div', {class:'siswa-fade'}, banner, gridCard, formCard, riwCard);
}

function renderTabTahfidzGuru(p) {
  const daftar = p.daftar || [];
  const refT = p.refTahfidz || { juz30: [], juz1: [] };
  const wadahAntrean = h('div', {style:'margin-top:10px'}, h('p', {class:'kecil', style:'color:var(--redup)'}, 'Memuat antrean tahfidz...'));

  const muatAntrean = async () => {
    try {
      const res = await run('apiAntreanVerifikasiTahfidz', state.identitas.ID_Guru || state.identitas.NIP, state.sandi);
      const list = res.antrean || [];
      if (!list.length) {
        wadahAntrean.replaceChildren(h('p', {class:'kecil', style:'color:var(--redup);padding:10px 0'}, 'Tidak ada antrean setoran tahfidz dari rumah.'));
        return;
      }
      wadahAntrean.replaceChildren(h('div', {style:'display:grid;gap:8px'},
        list.map(it => h('div', {style:'padding:10px 12px;border:1.5px solid #FDE68A;background:#FFFBEB;border-radius:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px'},
          h('div', null,
            h('strong', {text: it.nama + ' (' + it.kelas + ')'}),
            h('div', {class:'kecil'}, 'Juz ' + it.juz + ' • QS ' + it.namaSurah + ' Ayat ' + it.ayatAwal + '–' + it.ayatAkhir + ' (' + it.tipe + ' • ' + it.kelancaran + ')'),
            it.catatanSantri ? h('div', {class:'kecil', style:'font-style:italic'}, '"' + it.catatanSantri + '"') : null
          ),
          h('div', {style:'display:flex;gap:6px'},
            h('button', {
              type:'button', class:'tombol kecil', style:'background:#059669',
              onclick: async () => {
                try {
                  busy(true);
                  const r = await run('apiVerifikasiSetoranTahfidz', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, [{ waktu: it.waktu, aksi: 'setuju', tuntasSurah: true }]);
                  toast('Setoran tahfidz disahkan!');
                  if (r.paket) tampilGuru(r.paket);
                } catch (e) { toast(e.message); }
                finally { busy(false); }
              }
            }, 'Sahkan Lulus'),
            h('button', {
              type:'button', class:'tombol kecil garis', style:'color:#DC2626;border-color:#FCA5A5',
              onclick: async () => {
                const cat = prompt('Catatan perbaikan untuk santri:', 'Perlu diulang kelancarannya');
                if (cat === null) return;
                try {
                  busy(true);
                  const r = await run('apiVerifikasiSetoranTahfidz', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, [{ waktu: it.waktu, aksi: 'revisi', catatanGuru: cat }]);
                  toast('Dikembalikan untuk muroja\'ah.');
                  if (r.paket) tampilGuru(r.paket);
                } catch (e) { toast(e.message); }
                finally { busy(false); }
              }
            }, 'Minta Ulangi')
          )
        ))
      ));
    } catch (e) {
      wadahAntrean.replaceChildren(h('p', {class:'kecil', style:'color:#DC2626'}, e.message));
    }
  };
  muatAntrean();

  // Form Setor Tahfidz Madrasah (Cepat dengan saran surah otomatis)
  const opsiSiswaCepat = daftar.map(s => ({
    value: s.nis,
    label: s.nama + ' (' + s.kelas + ') • ' + (s.tahfidz ? s.tahfidz.lulusWajib : 0) + '/25',
    search: s.nama + ' ' + s.kelas + ' ' + s.nis
  }));
  const selSiswa = buatSearchSelect(opsiSiswaCepat, daftar[0] ? daftar[0].nis : '', 'Cari nama atau kelas santri...');
  const selJuz = h('select', {class:'input'}, h('option', {value:'30'}, 'Juz 30'));
  const selSurah = buatSearchSelect([], '', 'Cari surah...');
  const inpAw = h('input', {type:'number', class:'input', min:1, value:1});
  const inpAk = h('input', {type:'number', class:'input', min:1, value:6});
  const chkTuntas = h('input', {type:'checkbox', checked:true});
  const selTipe = h('select', {class:'input'}, h('option', {value:'Ziyadah'}, 'Ziyadah'), h('option', {value:'Murojaah'}, 'Muroja\'ah'));
  const selKel = h('select', {class:'input'}, h('option', {value:'Mutqin'}, 'Mutqin (Lulus)'), h('option', {value:'Lancar'}, 'Lancar'), h('option', {value:'Perlu diulang'}, 'Perlu diulang'));
  const inpCat = h('input', {type:'text', class:'input', placeholder:'Catatan simakan (opsional)'});

  const sinkronSiswa = () => {
    const s = daftar.find(x => x.nis === selSiswa.value);
    const rt = s && s.tahfidz ? s.tahfidz : { juz1Terbuka: false, saranSurah: { juz: 30, no: 114, maksAyat: 6 } };
    selJuz.innerHTML = '<option value="30">Juz 30 (An-Nas s.d. An-Naba\')</option>' + (rt.juz1Terbuka ? '<option value="1">Juz 1 (Terbuka)</option>' : '');
    const saran = rt.saranSurah || { juz: 30, no: 114, maksAyat: 6 };
    selJuz.value = String(saran.juz || 30);
    const listS = Number(selJuz.value) === 1 ? (refT.juz1 || []) : (refT.juz30 || []);
    const opsS = listS.map(item => ({ value: String(item.no), label: item.no + '. ' + item.nama + ' (' + item.maksAyat + ' ay)', search: item.no + ' ' + item.nama }));
    selSurah.setOptions(opsS, String(saran.no || 114));
    const cur = listS.find(item => String(item.no) === selSurah.value) || listS[0];
    if (cur) {
      inpAw.max = cur.maksAyat; inpAk.max = cur.maksAyat;
      inpAw.value = saran.ayatMulai || 1; inpAk.value = cur.maksAyat;
    }
  };
  selSiswa.addEventListener('change', sinkronSiswa);
  selJuz.onchange = () => {
    const listS = Number(selJuz.value) === 1 ? (refT.juz1 || []) : (refT.juz30 || []);
    const opsS = listS.map(item => ({ value: String(item.no), label: item.no + '. ' + item.nama + ' (' + item.maksAyat + ' ay)', search: item.no + ' ' + item.nama }));
    selSurah.setOptions(opsS, opsS[0] ? opsS[0].value : '');
    const cur = listS[0];
    if (cur) { inpAw.max = cur.maksAyat; inpAk.max = cur.maksAyat; inpAw.value = 1; inpAk.value = cur.maksAyat; }
  };
  selSurah.addEventListener('change', () => {
    const listS = Number(selJuz.value) === 1 ? (refT.juz1 || []) : (refT.juz30 || []);
    const cur = listS.find(item => String(item.no) === selSurah.value);
    if (cur) { inpAw.max = cur.maksAyat; inpAk.max = cur.maksAyat; inpAw.value = 1; inpAk.value = cur.maksAyat; }
  });
  if (daftar.length) sinkronSiswa();

  const formMadrasah = h('div', {class:'panel', style:'margin-top:16px'},
    h('h3', {style:'margin:0 0 12px'}, 'Input Cepat Simakan Tahfidz di Madrasah'),
    h('div', {class:'grid-2', style:'gap:10px'},
      h('div', null, h('label', {class:'label'}, 'Pilih Santri (Saran Surah Otomatis)'), selSiswa),
      h('div', null, h('label', {class:'label'}, 'Juz'), selJuz),
      h('div', null, h('label', {class:'label'}, 'Surah'), selSurah),
      h('div', {style:'display:grid;grid-template-columns:1fr 1fr;gap:8px'},
        h('div', null, h('label', {class:'label'}, 'Ayat Awal'), inpAw),
        h('div', null, h('label', {class:'label'}, 'Ayat Akhir'), inpAk)
      ),
      h('div', null, h('label', {class:'label'}, 'Tipe'), selTipe),
      h('div', null, h('label', {class:'label'}, 'Kelancaran'), selKel),
      h('div', null, h('label', {class:'label'}, 'Catatan'), inpCat),
      h('div', {style:'display:flex;align-items:center;gap:8px;padding-top:22px'}, chkTuntas, h('span', {class:'kecil', style:'font-weight:700'}, 'Tandai Surah Ini Lulus/Tuntas'))
    ),
    h('div', {style:'margin-top:12px;display:flex;justify-content:flex-end'},
      h('button', {
        type:'button', class:'tombol',
        onclick: async () => {
          if (!selSiswa.value) return;
          try {
            busy(true);
            await run('apiSetoranTahfidzMadrasah', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, selSiswa.value, {
              tanggal: p.hariIni || state.hariIni,
              tipe: selTipe.value,
              juz: Number(selJuz.value),
              nomorSurah: Number(selSurah.value),
              ayatAwal: Number(inpAw.value),
              ayatAkhir: Number(inpAk.value),
              tuntasSurah: chkTuntas.checked,
              kelancaran: selKel.value,
              catatan: inpCat.value
            });
            const q = await run('apiPaketGuru', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, false);
            toast('Simakan tahfidz tersimpan!');
            tampilGuru(q);
          } catch (e) { toast(e.message); }
          finally { busy(false); }
        }
      }, 'Simpan Simakan Tahfidz')
    )
  );

  const tabelProgres = h('div', {class:'panel', style:'margin-top:16px'},
    h('h3', {style:'margin:0 0 10px'}, 'Progres Kelulusan Binaan (Tahsin + Tahfidz)'),
    h('div', {style:'overflow-x:auto'},
      h('table', {class:'tabel'},
        h('thead', null, h('tr', null, h('th', null, 'Nama'), h('th', null, 'Kelas'), h('th', null, 'Tahsin'), h('th', null, 'Tahfidz (Min. Al-Balad)'), h('th', null, 'Kelulusan'), h('th', null, 'Aksi'))),
        h('tbody', null, daftar.map(s => {
          const rt = s.tahfidz || { lulusWajib: 0, lulusJuz30: 0, juz1Terbuka: false };
          const kurang = Math.max(0, 25 - rt.lulusWajib);
          const waTeks = 'Assalamu\'alaikum Wali dari ' + s.nama + '. Progres Tahfidz saat ini ' + rt.lulusWajib + '/25 surah (kurang ' + kurang + ' surah menuju batas kelulusan Al-Balad). Mohon dukungan muroja\'ah di rumah.';
          return h('tr', null,
            h('td', null, h('strong', {text: s.nama})),
            h('td', {text: s.kelas}),
            h('td', {text: s.lulusTahsin ? 'Lulus Iqro\' 6' : s.level.label}),
            h('td', {text: rt.lulusWajib + '/25 Surah' + (rt.juz1Terbuka ? ' (Juz 1)' : '')}),
            h('td', null, s.memenuhiSyaratKelulusan
              ? h('span', {class:'badge-status badge-aktif'}, 'Memenuhi Syarat')
              : h('span', {class:'badge-status badge-kurang'}, 'Perlu Percepatan')),
            h('td', null, s.noWali ? h('a', {
              class:'tombol kecil garis', target:'_blank',
              href:'https://wa.me/' + normWa(s.noWali) + '?text=' + encodeURIComponent(waTeks)
            }, 'WA') : '-')
          );
        }))
      )
    )
  );

  return h('div', {class:'guru-fade'},
    h('div', {class:'panel'}, h('h3', {style:'margin:0'}, 'Antrean Verifikasi Tahfidz Daring'), wadahAntrean),
    formMadrasah,
    tabelProgres
  );
}

function renderTahfidzAdmin(el, p) {
  const siswa = p.siswa || [];
  const total = siswa.length;
  const lulusTahsin = siswa.filter(s => s.lulusTahsin).length;
  const lulusTahfidz = siswa.filter(s => s.lulusTahfidz).length;
  const lulusKeduanya = siswa.filter(s => s.memenuhiSyaratKelulusan).length;
  const bukaJuz1 = siswa.filter(s => s.tahfidz && s.tahfidz.juz1Terbuka).length;

  let filterStatus = state.adminTahfidzStatus || 'belum';
  let filterKelas = state.adminTahfidzKelas || '';
  const kelasUnik = [...new Set(siswa.map(s => s.kelas).filter(Boolean))].sort();

  const selKelas = h('select', {class:'sel-ukuran-hal', style:'max-width:180px'},
    h('option', {value:''}, 'Semua Kelas'),
    kelasUnik.map(k => h('option', {value:k, text:k}))
  );
  selKelas.value = filterKelas;

  const selStatus = h('select', {class:'sel-ukuran-hal', style:'max-width:260px'},
    h('option', {value:'belum'}, 'Perlu Percepatan (Belum Lulus)'),
    h('option', {value:'lulus'}, 'Memenuhi Syarat Kelulusan'),
    h('option', {value:'semua'}, 'Semua Siswa (' + total + ')')
  );
  selStatus.value = filterStatus;

  const wadahTabel = h('div', {style:'overflow-x:auto;margin-top:12px'});
  const renderRows = () => {
    const rows = siswa.filter(s => {
      if (filterKelas && s.kelas !== filterKelas) return false;
      if (filterStatus === 'belum' && s.memenuhiSyaratKelulusan) return false;
      if (filterStatus === 'lulus' && !s.memenuhiSyaratKelulusan) return false;
      return true;
    });
    wadahTabel.replaceChildren(
      h('table', {class:'tabel'},
        h('thead', null, h('tr', null, h('th', null, 'No'), h('th', null, 'Nama'), h('th', null, 'Kelas'), h('th', null, 'Pembimbing'), h('th', null, 'Tahsin'), h('th', null, 'Tahfidz (Al-Balad)'), h('th', null, 'Juz 30'), h('th', null, 'Status Kelulusan'))),
        h('tbody', null, rows.map((s, i) => {
          const rt = s.tahfidz || { lulusWajib: 0, lulusJuz30: 0, juz1Terbuka: false };
          return h('tr', null,
            h('td', {text: String(i + 1)}),
            h('td', null, h('strong', {text: s.nama})),
            h('td', {text: s.kelas}),
            h('td', {text: s.namaGuru || '-'}),
            h('td', {text: s.lulusTahsin ? 'Lulus Iqro\' 6' : s.level.label}),
            h('td', {text: rt.lulusWajib + '/25'}),
            h('td', {text: rt.lulusJuz30 + '/37' + (rt.juz1Terbuka ? ' ' : '')}),
            h('td', null, s.memenuhiSyaratKelulusan
              ? h('span', {class:'badge-status badge-aktif'}, 'Memenuhi Syarat')
              : h('span', {class:'badge-status badge-kurang'}, 'Percepatan'))
          );
        }))
      )
    );
  };
  selKelas.addEventListener('change', () => { filterKelas = state.adminTahfidzKelas = selKelas.value; renderRows(); });
  selStatus.onchange = () => { filterStatus = state.adminTahfidzStatus = selStatus.value; renderRows(); };
  renderRows();

  el.replaceChildren(
    h('div', {class:'grid-4', style:'gap:12px;margin-bottom:14px'},
      h('div', {class:'kartu-stat'}, h('div', {class:'kartu-stat-label'}, 'Memenuhi Syarat'), h('div', {class:'kartu-stat-nilai'}, String(lulusKeduanya)), h('div', {class:'kartu-stat-sub'}, 'Tahsin + Tahfidz tuntas')),
      h('div', {class:'kartu-stat'}, h('div', {class:'kartu-stat-label'}, 'Lulus Tahsin'), h('div', {class:'kartu-stat-nilai'}, String(lulusTahsin)), h('div', {class:'kartu-stat-sub'}, 'Khatam Iqro\' 6')),
      h('div', {class:'kartu-stat'}, h('div', {class:'kartu-stat-label'}, 'Lulus Tahfidz'), h('div', {class:'kartu-stat-nilai'}, String(lulusTahfidz)), h('div', {class:'kartu-stat-sub'}, '25/25 (An-Nas → Al-Balad)')),
      h('div', {class:'kartu-stat'}, h('div', {class:'kartu-stat-label'}, 'Juz 1 Terbuka'), h('div', {class:'kartu-stat-nilai'}, String(bukaJuz1)), h('div', {class:'kartu-stat-sub'}, 'Khatam 37/37 Juz 30'))
    ),
    h('div', {class:'panel'},
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px'},
        h('h3', {style:'margin:0'}, 'Monitoring Percepatan Kelulusan (Tahsin + Tahfidz)'),
        h('div', {style:'display:flex;gap:8px;flex-wrap:wrap'}, selKelas, selStatus)
      ),
      wadahTabel
    )
  );
}

function pilihModeAppLogin(mode) {
  state.modeApp = (mode === 'tahfidz') ? 'tahfidz' : 'tahsin';
  try { localStorage.setItem('tahsin_mode_app', state.modeApp); } catch(e) {}
  const seg = document.getElementById('seg-ctrl-app');
  if (seg) seg.dataset.idx = state.modeApp === 'tahfidz' ? '1' : '0';
  const b1 = document.getElementById('app-btn-tahsin');
  const b2 = document.getElementById('app-btn-tahfidz');
  if (b1) b1.classList.toggle('aktif', state.modeApp === 'tahsin');
  if (b2) b2.classList.toggle('aktif', state.modeApp === 'tahfidz');
  const lbl = state.modeApp === 'tahfidz' ? "Tahfidz Al-Qur'an" : "Tahsin Al-Qur'an";
  document.querySelectorAll('.lmh-nama, .lk-judul').forEach(el => {
    if (el.textContent !== lbl) {
      el.textContent = lbl;
      el.classList.remove('login-panel-swap');
      void el.offsetWidth;
      el.classList.add('login-panel-swap');
    }
  });
}

(function initModeAppLogin(){
  pilihModeAppLogin(state.modeApp);
})();

function switchModeApp() {
  const baru = state.modeApp === 'tahfidz' ? 'tahsin' : 'tahfidz';
  pilihModeAppLogin(baru);
  const titleEl = document.getElementById('sb-app-title');
  if (titleEl) titleEl.textContent = baru === 'tahfidz' ? "Tahfidz Al-Qur'an" : "Tahsin Al-Qur'an";
  if (state.peran === 'guru' && state.lastPaketGuru) {
    state.guruTabAktif = 'dashboard';
    tampilGuru(state.lastPaketGuru);
  } else if (state.peran === 'siswa' && state.lastPaketSiswa) {
    state.siswaTabAktif = 'progres';
    tampilSiswa(state.lastPaketSiswa);
  } else if (state.peran === 'admin' && state.lastPaketAdmin) {
    state.tabAdmin = state.tabAdmin || 'monitoring';
    tampilAdmin(state.lastPaketAdmin);
  }
  toast('Beralih ke aplikasi ' + (baru === 'tahfidz' ? 'Tahfidz' : 'Tahsin'));
}

// ============================================================
// TAMPILAN GURU MODE TAHFIDZ (UI & UX IDENTIK DENGAN TAHSIN)
// ============================================================

function tampilGuruTahfidz(p) {
  const g = state.identitas || {};
  const tabAktif = state.guruTabAktif || 'dashboard';
  const refT = p.refTahfidz || { juz30: [], juz1: [] };

  const totalBinaan = p.daftar.length;
  const jumlahLulusBalad = p.daftar.filter(s => s.lulusTahfidz).length;
  const jumlahJuz1 = p.daftar.filter(s => s.tahfidz && s.tahfidz.juz1Terbuka).length;
  const jumlahPerluPercepatan = totalBinaan - jumlahLulusBalad;
  const jumlahKelas9Belum = p.daftar.filter(s => {
    const k9 = (s.tingkatKelas === 9) || /\bIX\b|(^|\D)9(\D|$)/i.test(s.kelas || '');
    return k9 && !s.lulusTahfidz;
  }).length;
  const totalPendingTahfidz = Number(p.totalPendingTahfidz) || p.daftar.reduce((a, s) => a + (s.tahfidz ? Number(s.tahfidz.jumlahPending) || 0 : 0), 0);

  const menuGuruDinamis = MENU_GURU.map(m => {
    if (m.id === 'verifikasi' && totalPendingTahfidz > 0) {
      return { id: m.id, ikon: m.ikon, label: 'Verifikasi (' + totalPendingTahfidz + ')' };
    }
    return m;
  });
  buatSidebar();
  renderMenuSidebar(menuGuruDinamis, tabAktif, (id) => { state.guruTabAktif = id; tampilGuru(p); });
  setSidebarUser(g.Nama || 'Guru', 'Guru Pembimbing • Tahfidz');

  if (tabAktif === 'halaqah') setTopbarJudul('Setoran Cepat Halaqah Tahfidz');
  else if (tabAktif === 'binaan') setTopbarJudul('Daftar Siswa Binaan (Tahfidz)');
  else if (tabAktif === 'verifikasi') setTopbarJudul('Verifikasi Tahfidz Daring');
  else setTopbarJudul('Dashboard Guru Pembimbing — Tahfidz');
  document.body.classList.add('app-aktif');

  const GURU_ARROW_TF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  const heroCardGuru = h('div', {class:'guru-hero-card'},
    h('div', null,
      h('div', {style:'font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;opacity:.8;margin-bottom:4px'}, 'Panel Guru Pembimbing Halaqah • Mode Tahfidz'),
      h('h1', {class:'guru-hero-nama', text: 'Bimbingan Tahfidz — ' + (g.Nama || 'Guru')}),
      h('div', {class:'guru-hero-tags'},
        h('span', {class:'guru-hero-tag'}, 'ID: ' + (g.ID_Guru || '-')),
        h('span', {class:'guru-hero-tag'}, 'Binaan: ' + totalBinaan + ' Siswa'),
        h('span', {class:'guru-hero-tag'}, 'Lulus Al-Balad: ' + jumlahLulusBalad + '/' + totalBinaan),
        jumlahJuz1 > 0 ? h('span', {class:'guru-hero-tag'}, 'Juz 1 Terbuka: ' + jumlahJuz1) : null,
        totalPendingTahfidz > 0 ? h('span', {class:'guru-hero-tag', style:'background:rgba(217,119,6,0.35);border-color:rgba(251,191,36,0.55)'}, 'Pending: ' + totalPendingTahfidz) : null,
        jumlahKelas9Belum > 0 ? h('span', {class:'guru-hero-tag', style:'background:rgba(220,38,38,0.4);border-color:rgba(248,113,113,0.65)'}, 'Kelas 9 Belum Al-Balad: ' + jumlahKelas9Belum) : null
      ),
      h('div', {style:'display:flex;align-items:center;gap:12px;margin-top:14px;font-size:.82rem;opacity:.9'},
        h('span', {text: 'Terakhir sinkron: ' + (state.waktuSync || 'Baru saja')}),
        h('button', {
          class:'tautan', type:'button',
          style:'color:#FFFFFF;text-decoration:underline;font-weight:700;font-size:.82rem;cursor:pointer;padding:0',
          text:'Segarkan Data',
          onclick: segarkanManual
        })
      )
    )
  );

  const shortcutGridGuru = h('div', {class:'siswa-shortcut-grid'},
    h('div', {class:'siswa-shortcut-card aksen-hijau', onclick: () => { state.guruTabAktif = 'halaqah'; tampilGuru(p); }},
      h('div', {class:'siswa-shortcut-ikon', html: SB_ICONS.halaqah}),
      h('div', {class:'siswa-shortcut-body'},
        h('h4', {text:'Setoran Cepat Halaqah Tahfidz'}),
        h('p', {text:'Input simakan hafalan Juz 30/Juz 1 serentak untuk seluruh murid binaan.'})
      ),
      h('span', {class:'siswa-shortcut-arrow', html: GURU_ARROW_TF})
    ),
    h('div', {class:'siswa-shortcut-card aksen-biru', onclick: () => { state.guruTabAktif = 'verifikasi'; tampilGuru(p); }},
      h('div', {class:'siswa-shortcut-ikon', html: SB_ICONS.verifikasi}),
      h('div', {class:'siswa-shortcut-body'},
        h('h4', {text:'Verifikasi Tahfidz Daring' + (totalPendingTahfidz ? ' (' + totalPendingTahfidz + ')' : '')}),
        h('p', {text:'Simak & sahkan setoran hafalan/muroja\'ah yang dikirim santri dari rumah.'})
      ),
      h('span', {class:'siswa-shortcut-arrow', html: GURU_ARROW_TF})
    )
  );

  const fT = state.filterGuruTahfidz || '';
  const pillGroup = h('div', {class:'pill-group'},
    h('button', {class:'pill-btn' + (fT === '' ? ' aktif' : ''), type:'button', text:'Semua (' + totalBinaan + ')', onclick:() => { state.filterGuruTahfidz = ''; tampilGuru(p); }}),
    h('button', {class:'pill-btn' + (fT === 'percepatan' ? ' aktif' : ''), type:'button', text:'Perlu Percepatan (' + jumlahPerluPercepatan + ')', onclick:() => { state.filterGuruTahfidz = 'percepatan'; tampilGuru(p); }}),
    h('button', {class:'pill-btn' + (fT === 'kelas9' ? ' aktif' : ''), type:'button', text:'Kelas 9 Belum Lulus (' + jumlahKelas9Belum + ')', onclick:() => { state.filterGuruTahfidz = 'kelas9'; tampilGuru(p); }}),
    h('button', {class:'pill-btn' + (fT === 'lulus' ? ' aktif' : ''), type:'button', text:'Lulus Al-Balad (' + jumlahLulusBalad + ')', onclick:() => { state.filterGuruTahfidz = 'lulus'; tampilGuru(p); }}),
    h('button', {class:'pill-btn' + (fT === 'juz1' ? ' aktif' : ''), type:'button', text:'Juz 1 Terbuka (' + jumlahJuz1 + ')', onclick:() => { state.filterGuruTahfidz = 'juz1'; tampilGuru(p); }})
  );

  const daftarTersaring = p.daftar.filter(s => {
    const rt = s.tahfidz || { juz1Terbuka: false };
    if (fT === 'percepatan') return !s.lulusTahfidz;
    if (fT === 'lulus') return !!s.lulusTahfidz;
    if (fT === 'juz1') return !!rt.juz1Terbuka;
    if (fT === 'kelas9') {
      const k9 = (s.tingkatKelas === 9) || /\bIX\b|(^|\D)9(\D|$)/i.test(s.kelas || '');
      return k9 && !s.lulusTahfidz;
    }
    return true;
  });

  const kartuList = daftarTersaring.map(s => {
    const rt = s.tahfidz || { lulusWajib: 0, targetWajib: 25, persenWajib: 0, lulusJuz30: 0, totalJuz30: 37, juz1Terbuka: false, jumlahPending: 0, saranSurah: { nama: 'An-Nas' }, terakhir: null };
    const warnaBorder = s.lulusTahfidz ? 'var(--hijau)' : rt.lulusWajib > 0 ? 'var(--biru)' : 'var(--garis-kuat)';
    const badgeCls = s.lulusTahfidz ? 'badge-status badge-aktif' : 'badge-status badge-kurang';
    const badgeTxt = s.lulusTahfidz ? 'Lulus Al-Balad' : rt.lulusWajib + '/25 Surah';
    const kurang = Math.max(0, 25 - rt.lulusWajib);
    const waTeks = 'Assalamu\'alaikum Bpk/Ibu wali dari ananda *' + s.nama + '*. Progres Tahfidz saat ini *' + rt.lulusWajib + '/25 surah* (kurang ' + kurang + ' surah menuju batas minimal kelulusan Al-Balad). Mohon dukungan muroja\'ah di rumah nggih.';

    return h('div', {class:'kartu-siswa', style:'border-top-color:' + warnaBorder},
      h('div', {class:'ks-atas'},
        h('div', null,
          h('strong', {style:'font-size:1.05rem;color:var(--ink);display:block', text:s.nama}),
          h('span', {class:'kecil', style:'color:var(--redup)', text:'Kelas ' + s.kelas + ' • NIS ' + s.nis})
        ),
        h('span', {class:badgeCls, text:badgeTxt})
      ),
      h('div', {style:'margin:10px 0'},
        h('div', {style:'display:flex;justify-content:space-between;font-size:.82rem;margin-bottom:4px'},
          h('span', {style:'font-weight:700;color:var(--ink)'}, 'Juz 30: ' + rt.lulusJuz30 + '/37 Surah'),
          h('span', {style:'font-weight:700;color:var(--biru)'}, rt.persenWajib + '% Wajib')
        ),
        h('div', {class:'mini-bar', style:'width:100%'}, h('i', {style:'width:' + Math.min(100, rt.persenWajib) + '%'})),
        rt.juz1Terbuka ? h('div', {style:'margin-top:6px'}, h('span', {class:'lencana quran', style:'font-size:.72rem'}, 'Khatam Juz 30 • Juz 1 Terbuka')) : null,
        rt.jumlahPending > 0 ? h('div', {style:'margin-top:6px'}, h('span', {class:'badge-status', style:'background:#FEF3C7;color:#92400E;font-size:.74rem'}, rt.jumlahPending + ' menunggu verifikasi')) : null
      ),
      h('div', {class:'kecil', style:'color:var(--redup);margin-bottom:10px'},
        rt.terakhir
          ? 'Terakhir: Juz ' + rt.terakhir.juz + ' • QS ' + rt.terakhir.namaSurah + ' (' + rt.terakhir.ayatAwal + '–' + rt.terakhir.ayatAkhir + ')'
          : 'Saran mulai: QS ' + (rt.saranSurah ? rt.saranSurah.nama : 'An-Nas')
      ),
      h('div', {style:'display:flex;gap:8px'},
        h('button', {class:'tombol kecil', type:'button', style:'flex:1', text:'Detail & Simak', onclick: () => bukaModalSiswaTahfidz(s.nis)}),
        s.noWali ? h('a', {class:'tombol kecil garis', target:'_blank', href:'https://wa.me/' + normWa(s.noWali) + '?text=' + encodeURIComponent(waTeks), text:'WA Wali'}) : null
      )
    );
  });

  // TAB: DAFTAR BINAAN (UI & CSS 100% identik dengan Tahsin)
  const renderTabBinaanTahfidz = () => {
    let kataKunci = (state.cariBinaan || '').toLowerCase().trim();
    const wadahTbody = h('tbody');

    const updateRows = () => {
      wadahTbody.innerHTML = '';
      const filtered = p.daftar.filter(s => {
        if (!kataKunci) return true;
        return (s.nama || '').toLowerCase().includes(kataKunci) ||
          (s.kelas || '').toLowerCase().includes(kataKunci) ||
          String(s.nis || '').toLowerCase().includes(kataKunci);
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
        const rt = s.tahfidz || { lulusWajib: 0, persenWajib: 0, lulusJuz30: 0, juz1Terbuka: false, terakhir: null };
        const badgeCls = s.lulusTahfidz ? 'badge-status badge-aktif' : 'badge-status badge-kurang';
        const kurang = Math.max(0, 25 - rt.lulusWajib);
        const waTeks = 'Assalamu\'alaikum Bpk/Ibu wali dari ananda *' + s.nama + '*. Progres Tahfidz saat ini *' + rt.lulusWajib + '/25 surah* (kurang ' + kurang + ' surah menuju batas kelulusan Al-Balad). Mohon dukungan muroja\'ah di rumah nggih.';

        const row = h('tr', null,
          h('td', {style:'text-align:center;color:var(--redup);font-weight:600;font-size:.85rem'}, String(idx + 1)),
          h('td', null,
            h('strong', {style:'color:var(--ink);font-size:.95rem', text:s.nama}),
            h('div', {class:'kecil', style:'color:var(--redup);margin-top:2px'},
              h('span', {text:'NIS: ' + s.nis}),
              s.noWali ? h('span', {style:'margin-left:8px', text:'• WA: ' + s.noWali}) : null
            )
          ),
          h('td', {style:'text-align:center'},
            h('span', {style:'display:inline-block;padding:2px 8px;background:var(--biru-50);color:var(--biru-tua);font-weight:700;border-radius:6px;font-size:.85rem'}, s.kelas)
          ),
          h('td', null,
            h('div', {style:'font-weight:700;color:var(--ink);font-size:.9rem'}, rt.lulusWajib + '/25 Surah (Al-Balad)'),
            rt.juz1Terbuka ? h('div', {style:'margin-top:3px'}, h('span', {class:'lencana iqro', style:'font-size:.7rem;padding:1px 6px'}, 'Juz 1 Terbuka')) : null,
            h('div', {class:'mini-bar', style:'width:90px;margin-top:4px'}, h('i', {style:'width:' + Math.min(100, rt.persenWajib) + '%'}))
          ),
          h('td', {style:'text-align:center'},
            h('span', {class:badgeCls}, s.lulusTahfidz ? 'Lulus Al-Balad' : 'Percepatan')
          ),
          h('td', {style:'text-align:center;font-size:.85rem'},
            h('strong', {text: rt.lulusJuz30 + '/37'}),
            h('span', {class:'kecil', style:'display:block;color:var(--redup)'}, 'Juz 30')
          ),
          h('td', {style:'font-size:.82rem;color:var(--redup);white-space:nowrap'},
            rt.terakhir ? ('QS ' + rt.terakhir.namaSurah + ' (' + rt.terakhir.ayatAwal + '–' + rt.terakhir.ayatAkhir + ')') : 'Belum pernah'
          ),
          h('td', {style:'white-space:nowrap'},
            h('div', {style:'display:flex;gap:6px'},
              h('button', {
                class:'tombol kecil garis',
                type:'button',
                text:'Simak',
                onclick: () => bukaModalSiswaTahfidz(s.nis)
              }),
              s.noWali ? h('a', {
                class:'tombol wa-sm',
                target:'_blank',
                href:'https://wa.me/' + normWa(s.noWali) + '?text=' + encodeURIComponent(waTeks),
                text:'WA'
              }) : null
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
        h('span', null, h('strong', {style:'color:var(--hijau)'}, String(jumlahLulusBalad)), ' Lulus Al-Balad'),
        h('span', null, h('strong', {style:'color:var(--oranye-tua)'}, String(jumlahPerluPercepatan)), ' Percepatan')
      )
    );

    updateRows();

    const headerBinaan = h('div', {class:'guru-header-bar'},
      h('div', null,
        h('h1', {class:'guru-user-title', text:'Daftar Siswa Binaan — ' + (g.Nama || 'Guru')}),
        h('div', {class:'guru-user-sub'},
          h('span', {style:'font-weight:600;color:var(--ink)'}, 'Total ' + totalBinaan + ' Siswa Binaan (Mode Tahfidz)'),
          h('span', {style:'color:var(--garis-kuat)'}, '•'),
          h('span', {class:'kecil', style:'color:var(--redup)', text:'Terakhir sinkron: ' + (state.waktuSync || 'Baru saja')})
        )
      ),
      h('button', {
        class:'tombol kecil garis',
        type:'button',
        onclick: () => { state.guruTabAktif = 'dashboard'; tampilGuru(p); }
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
            h('th', null, 'Capaian Tahfidz'),
            h('th', {style:'text-align:center;width:120px'}, 'Status'),
            h('th', {style:'text-align:center;width:85px'}, 'Juz 30'),
            h('th', {style:'width:130px'}, 'Terakhir'),
            h('th', {style:'width:140px'}, 'Aksi')
          )),
          wadahTbody
        )
      )
    );
  };

  // TAB: SETORAN CEPAT HALAQAH TAHFIDZ (Tanpa tanggal, tanpa dropdown Juz, tombol Simpan di bawah seperti Tahsin)
  const renderHalaqahTahfidz = () => {
    let _hadirCount = 0;
    let _absenCount = 0;
    const spanHadir = h('span', {style:'display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;background:#dcfce7;color:#15803d;font-size:.78rem;font-weight:700'});
    const spanAbsen = h('span', {style:'display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;background:#fee2e2;color:#b91c1c;font-size:.78rem;font-weight:700'});
    let btnSimpanSemua = null;
    const listRow = [];
    const updateCounter = () => {
      _hadirCount = 0; _absenCount = 0;
      listRow.forEach(r => { if (r._isHadir === true) _hadirCount++; else if (r._isHadir === false) _absenCount++; });
      spanHadir.textContent = 'Hadir: ' + _hadirCount;
      spanAbsen.textContent = 'Absen: ' + _absenCount;
      if (btnSimpanSemua) btnSimpanSemua.textContent = 'Simpan (' + _hadirCount + ' hadir)';
    };

    p.daftar.forEach((s) => {
      const rt = s.tahfidz || { lulusWajib: 0, juz1Terbuka: false, saranSurah: { juz: 30, no: 114, maksAyat: 6 } };
      const saran = rt.saranSurah || { juz: 30, no: 114, maksAyat: 6 };

      // Gabungkan pilihan surah: Juz 30 selalu ada; Juz 1 otomatis ikut muncul hanya jika Juz 30 sudah selesai
      const semuaPilihan = [];
      if (rt.juz1Terbuka) {
        (refT.juz1 || []).forEach(it => semuaPilihan.push({ juz: 1, no: it.no, nama: 'Juz 1: ' + it.nama, maksAyat: it.maksAyat }));
      }
      (refT.juz30 || []).forEach(it => semuaPilihan.push({ juz: 30, no: it.no, nama: it.no + '. ' + it.nama, maksAyat: it.maksAyat }));

      const targetVal = (saran.juz || 30) + ':' + (saran.no || 114);
      const initVal = semuaPilihan.some(it => (it.juz + ':' + it.no) === targetVal) ? targetVal : (semuaPilihan[0] ? (semuaPilihan[0].juz + ':' + semuaPilihan[0].no) : '30:114');
      const opsiSurahHal = semuaPilihan.map(it => ({ value: it.juz + ':' + it.no, label: it.nama, search: it.nama + ' ' + it.no }));
      const selSurah = buatSearchSelect(opsiSurahHal, initVal, 'Cari surah...', null, 'max-width:210px');
      const getCurSurah = () => {
        const [jz, no] = (selSurah.value || '30:114').split(':').map(Number);
        return semuaPilihan.find(it => it.juz === jz && it.no === no) || semuaPilihan[0] || { juz: 30, no: 114, maksAyat: 6 };
      };
      const curInit = getCurSurah();
      inpAw.max = curInit.maksAyat; inpAk.max = curInit.maksAyat;
      inpAw.value = saran.ayatMulai || 1; inpAk.value = curInit.maksAyat;

      selSurah.addEventListener('change', () => {
        const cur = getCurSurah();
        inpAw.max = cur.maksAyat; inpAk.max = cur.maksAyat;
        inpAw.value = 1; inpAk.value = cur.maksAyat;
      });

      let kelVal = 'Mutqin';
      const kelDefs = [
        {v:'Mutqin', t:'Mutqin', bg:'#16a34a'},
        {v:'Lancar', t:'Lancar', bg:'#2563eb'},
        {v:'Perlu diulang', t:'Ulang', bg:'#dc2626'}
      ];
      const kelBtns = kelDefs.map(opt => {
        const b = h('button', {type:'button', text:opt.t});
        b.onclick = () => {
          kelVal = opt.v;
          kelBtns.forEach(x => {
            const on = x.textContent === opt.t;
            x.style.background = on ? opt.bg : 'var(--putih)';
            x.style.color = on ? '#fff' : 'var(--redup)';
            x.style.borderColor = on ? opt.bg : 'var(--garis)';
          });
        };
        return b;
      });
      kelBtns[0].style.background = '#16a34a'; kelBtns[0].style.color = '#fff'; kelBtns[0].style.borderColor = '#16a34a';
      const kelWrap = h('div', {class:'halaqah-kel'}, ...kelBtns);

      const inpCat = h('input', {type:'text', placeholder:'Catatan (opsional)'});
      const catWrap = h('div', {class:'halaqah-cat-wrap'}, inpCat);
      let catOpen = false;
      const catBtn = h('button', {type:'button', class:'halaqah-cat-btn', text:'Catatan'});
      catBtn.onclick = () => { catOpen = !catOpen; catWrap.style.maxHeight = catOpen ? '48px' : '0'; catWrap.style.opacity = catOpen ? '1' : '0'; };

      const namaRow = h('div', {class:'halaqah-nama'},
        h('strong', {text: s.nama}),
        h('span', {class:'halaqah-kls', text: s.kelas}),
        h('span', {class:'halaqah-pos', text: rt.lulusWajib + '/25'})
      );
      const controls = h('div', {class:'halaqah-controls tf-halaqah-controls'},
        selSurah,
        h('div', {class:'tf-halaqah-ayat'},
          h('span', null, 'Ay:'), inpAw, h('span', null, '–'), inpAk
        ),
        h('label', {class:'tf-tuntas-lbl'}, chkTuntas, 'Tuntas')
      );
      const bodyEl = h('div', {class:'halaqah-body'}, namaRow, controls, kelWrap, catBtn, catWrap);
      const rowDiv = h('div', {class:'halaqah-row'});
      rowDiv.append(h('div', {class:'halaqah-row-inner'}, chk, bodyEl));
      rowDiv._isHadir = true;
      rowDiv.chkSiswa = chk;
      chk.onchange = () => {
        rowDiv._isHadir = chk.checked;
        rowDiv.classList.toggle('is-absen', !chk.checked);
        bodyEl.style.opacity = chk.checked ? '1' : '0.4';
        bodyEl.style.pointerEvents = chk.checked ? '' : 'none';
        updateCounter();
      };
      rowDiv.getPayload = () => {
        const cur = getCurSurah();
        return {
          nis: s.nis,
          terpilih: chk.checked,
          tanggal: p.hariIni || state.hariIni,
          tipe: 'Ziyadah',
          juz: cur.juz,
          nomorSurah: cur.no,
          ayatAwal: Number(inpAw.value),
          ayatAkhir: Number(inpAk.value),
          tuntasSurah: chkTuntas.checked,
          kelancaran: kelVal,
          catatan: inpCat.value
        };
      };
      listRow.push(rowDiv);
    });

    const btnSemuaBatal = h('button', {
      type:'button', class:'tautan',
      style:'font-size:.75rem;text-decoration:underline;cursor:pointer',
      text:'Semua / Batal',
      onclick: () => {
        const aktifChks = listRow.map(r => r.chkSiswa).filter(Boolean);
        const allChecked = aktifChks.every(c => c.checked);
        aktifChks.forEach(c => { c.checked = !allChecked; c.dispatchEvent(new Event('change')); });
      }
    });

    btnSimpanSemua = h('button', {
      type:'button', class:'tombol blok-penuh',
      onclick: async () => {
        const daftarKirim = listRow.map(r => r.getPayload()).filter(x => x.terpilih);
        if (!daftarKirim.length) { toast('Pilih minimal satu siswa untuk disimpan.'); return; }
        try {
          busy(true);
          const q = await run('apiBatchSetoranTahfidzMadrasah', state.identitas.ID_Guru || state.identitas.NIP, state.sandi, daftarKirim);
          toast('Tersimpan: ' + daftarKirim.length + ' hadir');
          state.guruTabAktif = 'dashboard';
          tampilGuru(q);
        } catch (e) { toast(e.message); }
        finally { busy(false); }
      }
    });
    updateCounter();

    return h('div', {class:'guru-fade'},
      heroCardGuru,
      h('div', {class:'halaqah-panel'},
        h('div', {class:'panel'},
          h('div', {class:'halaqah-head'},
            h('h2', {text:'Setoran Halaqah Tahfidz'}),
            h('span', {class:'kecil', text: listRow.length + ' siswa binaan'})
          ),
          h('div', {class:'halaqah-toolbar'},
            spanHadir, spanAbsen,
            h('span', {style:'margin-left:auto'}, btnSemuaBatal)
          ),
          h('div', null, ...listRow),
          h('div', {class:'halaqah-aksi aksi'}, btnSimpanSemua)
        )
      )
    );
  };

  // TAB: VERIFIKASI DARING TAHFIDZ (Identik UX dengan renderTabVerifikasi Tahsin)
  const renderVerifikasiTahfidz = async () => {
    const wadah = h('div', {class:'guru-fade'},
      heroCardGuru,
      h('div', {class:'panel', style:'margin-top:16px'}, h('p', {class:'kecil', style:'color:var(--redup)'}, 'Memuat antrean verifikasi tahfidz...'))
    );
    $('v-guru').replaceChildren(wadah);
    show('v-guru');
    try {
      const res = await run('apiAntreanVerifikasiTahfidz', g.ID_Guru || g.NIP, state.sandi);
      const list = res.antrean || [];
      const isiPanel = list.length
        ? h('div', {style:'display:grid;gap:10px'}, list.map(it =>
            h('div', {style:'padding:12px 14px;border:1.5px solid #FDE68A;background:#FFFBEB;border-radius:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px'},
              h('div', null,
                h('strong', {style:'font-size:1rem', text: it.nama + ' (' + it.kelas + ')'}),
                h('div', {class:'kecil', style:'margin-top:2px'}, tglPendek(it.tanggal) + ' • Juz ' + it.juz + ' • QS ' + it.namaSurah + ' Ayat ' + it.ayatAwal + '–' + it.ayatAkhir + ' (' + it.tipe + ' • ' + it.kelancaran + ')'),
                it.catatanSantri ? h('div', {class:'kecil', style:'font-style:italic;margin-top:3px'}, '"' + it.catatanSantri + '"') : null
              ),
              h('div', {style:'display:flex;gap:8px'},
                h('button', {
                  type:'button', class:'tombol kecil', style:'background:#059669',
                  onclick: async () => {
                    try {
                      busy(true);
                      const r = await run('apiVerifikasiSetoranTahfidz', g.ID_Guru || g.NIP, state.sandi, [{ waktu: it.waktu, aksi: 'setuju', tuntasSurah: true }]);
                      toast('Setoran tahfidz disahkan!');
                      if (r.paket) tampilGuru(r.paket);
                    } catch (e) { toast(e.message); }
                    finally { busy(false); }
                  }
                }, 'Sahkan Lulus'),
                h('button', {
                  type:'button', class:'tombol kecil garis', style:'color:#DC2626;border-color:#FCA5A5',
                  onclick: async () => {
                    const cat = prompt('Catatan perbaikan untuk santri:', 'Perlu diulang kelancarannya');
                    if (cat === null) return;
                    try {
                      busy(true);
                      const r = await run('apiVerifikasiSetoranTahfidz', g.ID_Guru || g.NIP, state.sandi, [{ waktu: it.waktu, aksi: 'revisi', catatanGuru: cat }]);
                      toast('Dikembalikan untuk muroja\'ah.');
                      if (r.paket) tampilGuru(r.paket);
                    } catch (e) { toast(e.message); }
                    finally { busy(false); }
                  }
                }, 'Minta Ulangi')
              )
            )
          ))
        : h('div', {style:'text-align:center;padding:32px;color:var(--redup)'}, 'Tidak ada antrean verifikasi tahfidz dari rumah.');

      wadah.replaceChildren(
        heroCardGuru,
        h('div', {class:'panel', style:'margin-top:16px'},
          h('h3', {style:'margin:0 0 12px'}, 'Antrean Verifikasi Tahfidz Daring (' + list.length + ')'),
          isiPanel
        )
      );
    } catch (e) {
      toast(e.message);
    }
  };

  if (tabAktif === 'binaan') {
    $('v-guru').replaceChildren(renderTabBinaanTahfidz());
  } else if (tabAktif === 'halaqah') {
    $('v-guru').replaceChildren(renderHalaqahTahfidz());
  } else if (tabAktif === 'verifikasi') {
    renderVerifikasiTahfidz();
    window.scrollTo(0,0);
    return;
  } else {
    $('v-guru').replaceChildren(
      h('div', {class:'guru-fade'},
        heroCardGuru,
        shortcutGridGuru,
        pillGroup,
        kartuList.length
          ? h('div', {class:'grid-kartu', style:'margin-top:12px'}, kartuList)
          : h('div', {style:'text-align:center;padding:36px;color:var(--redup);background:var(--putih);border-radius:16px;border:1.5px dashed var(--garis);margin-top:12px'}, 'Tidak ada siswa pada filter ini.')
      )
    );
  }
  show('v-guru');
  window.scrollTo(0,0);
}

async function bukaModalSiswaTahfidz(nis, autoMultiAdmin) {
  try {
    busy(true);
    const idGuru = state.identitas.ID_Guru || 'ADM01';
    const p = await run('apiDetailSiswa', idGuru, state.sandi, nis);
    tampilModalSiswaTahfidz(p, !!autoMultiAdmin);
  } catch (e) { toast(e.message); }
  finally { busy(false); }
}

function tampilModalSiswaTahfidz(p, autoMultiAdmin) {
  const idGuru = state.identitas.ID_Guru || 'ADM01';
  const tf = p.tahfidz || { ringkasan: { gridJuz30: [], lulusWajib: 0, targetWajib: 25, lulusJuz30: 0, totalJuz30: 37, saranSurah: { juz: 30, no: 114, maksAyat: 6 } }, riwayat: [], ref: { juz30: [], juz1: [] } };
  const ring = tf.ringkasan;
  const refT = tf.ref || { juz30: [], juz1: [] };
  const saran = ring.saranSurah || { juz: 30, no: 114, maksAyat: 6 };

  const semuaPilihan = [];
  if (ring.juz1Terbuka) {
    (refT.juz1 || []).forEach(it => semuaPilihan.push({ juz: 1, no: it.no, nama: 'Juz 1 • ' + it.nama + ' (' + it.maksAyat + ' ay)', maksAyat: it.maksAyat }));
  }
  (refT.juz30 || []).forEach(it => semuaPilihan.push({ juz: 30, no: it.no, nama: it.no + '. ' + it.nama + ' (' + it.maksAyat + ' ay)', maksAyat: it.maksAyat }));

  const initKey = (saran.juz || 30) + ':' + (saran.no || 114);
  const defKey = semuaPilihan.some(it => (it.juz + ':' + it.no) === initKey) ? initKey : (semuaPilihan[0] ? (semuaPilihan[0].juz + ':' + semuaPilihan[0].no) : '30:114');
  const selSurah = buatSearchSelect(
    semuaPilihan.map(it => ({ value: it.juz + ':' + it.no, label: it.nama, search: it.nama + ' ' + it.no })),
    defKey,
    'Cari nomor atau nama surah...'
  );

  const getCur = () => {
    const [jz, no] = (selSurah.value || '30:114').split(':').map(Number);
    return semuaPilihan.find(it => it.juz === jz && it.no === no) || semuaPilihan[0] || { juz: 30, no: 114, maksAyat: 6 };
  };

  const inpAw = _autoSelectNum(h('input', {type:'number', class:'input', min:1}));
  const inpAk = _autoSelectNum(h('input', {type:'number', class:'input', min:1}));
  const syncAyat = (awalDefault) => {
    const cur = getCur();
    inpAw.max = cur.maksAyat; inpAk.max = cur.maksAyat;
    inpAw.value = awalDefault || 1;
    inpAk.value = cur.maksAyat;
  };
  syncAyat(saran.ayatMulai || 1);
  selSurah.addEventListener('change', () => { syncAyat(1); updateInfoMaks(); });

  const chkTuntas = h('input', {type:'checkbox', checked:true});
  const selTipeVal = { v: 'Ziyadah' };
  const selKelVal = { v: 'Mutqin' };
  const mkChipGroup = (name, opts, stateObj) => h('div', {class:'pilihan'},
    opts.map((o, idx) => {
      const inp = h('input', {type:'radio', name, value:o.v, checked: idx === 0});
      inp.onchange = () => { if (inp.checked) stateObj.v = o.v; };
      return h('label', {class:'chip'}, inp, h('span', {text: o.l}));
    })
  );
  const mkAyatStepper = (inp) => {
    const step = (d) => {
      const maks = Number(inp.max) || 286;
      const curV = Number(inp.value) || 1;
      inp.value = Math.max(1, Math.min(maks, curV + d));
    };
    return h('div', {class:'tf-ayat-step'},
      h('button', {type:'button', 'aria-label':'Kurangi ayat', text:'\u2212', onclick: () => step(-1)}),
      inp,
      h('button', {type:'button', 'aria-label':'Tambah ayat', text:'+', onclick: () => step(1)})
    );
  };
  const infoMaksAyat = h('span', {class:'kecil', style:'color:var(--redup);font-weight:600'});
  const updateInfoMaks = () => {
    const cur = getCur();
    infoMaksAyat.textContent = 'Maks ' + cur.maksAyat + ' ayat';
  };
  updateInfoMaks();

  const inpTgl = h('input', {type:'date', class:'input', value: p.hariIni || state.hariIni || ''});
  const inpCat = h('input', {type:'text', class:'input', placeholder:'Catatan simakan (opsional)'});

  const panelSimakan = h('div', {class:'siswa-card-section', style:'margin-top:14px;margin-bottom:0'},
    h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px'},
      h('h3', {style:'margin:0;font-size:1.05rem;font-weight:800;color:var(--ink)'}, 'Catat Simakan Tahfidz Madrasah'),
      h('span', {class:'sumber-tag madrasah', text:'Madrasah'})
    ),
    h('div', {class:'tf-form-grid'},
      h('div', {class:'tf-full'}, h('label', {class:'label'}, 'Surah'), selSurah),
      h('div', {class:'tf-full'},
        h('label', {class:'label'}, 'Rentang Ayat'),
        h('div', {class:'tf-ayat-bar'},
          mkAyatStepper(inpAw),
          h('span', {style:'color:var(--redup);font-weight:700'}, 's.d.'),
          mkAyatStepper(inpAk),
          h('button', {
            type:'button', class:'tombol kecil garis',
            style:'min-height:44px',
            text:'Semua Ayat',
            onclick: () => { const cur = getCur(); inpAw.value = 1; inpAk.value = cur.maksAyat; }
          }),
          infoMaksAyat
        )
      ),
      h('div', null, h('label', {class:'label'}, 'Jenis Setoran'), mkChipGroup('tf_mad_tipe', [{v:'Ziyadah',l:'Ziyadah'},{v:'Murojaah',l:'Muroja\'ah'}], selTipeVal)),
      h('div', null, h('label', {class:'label'}, 'Kelancaran'), mkChipGroup('tf_mad_kel', [{v:'Mutqin',l:'Mutqin'},{v:'Lancar',l:'Lancar'},{v:'Perlu diulang',l:'Ulangi'}], selKelVal)),
      h('div', null, h('label', {class:'label'}, 'Tanggal'), inpTgl),
      h('div', null, h('label', {class:'label'}, 'Status Surah'), h('label', {class:'tf-tuntas-box'}, chkTuntas, 'Tuntas Surah Ini')),
      h('div', {class:'tf-full'}, h('label', {class:'label'}, 'Catatan'), inpCat)
    ),
    h('div', {style:'margin-top:16px;display:flex;justify-content:flex-end'},
      h('button', {
        type:'button', class:'tombol',
        onclick: async () => {
          const cur = getCur();
          try {
            busy(true);
            const q = await run('apiSetoranTahfidzMadrasah', idGuru, state.sandi, p.siswa.nis, {
              tanggal: inpTgl.value, tipe: selTipeVal.v, juz: cur.juz,
              nomorSurah: cur.no, ayatAwal: Number(inpAw.value), ayatAkhir: Number(inpAk.value),
              tuntasSurah: chkTuntas.checked, kelancaran: selKelVal.v, catatan: inpCat.value
            });
            state.dirty = true;
            _markDoneToday('tahfidz', inpTgl.value || p.hariIni || state.hariIni || '', [p.siswa.nis]);
            toast('Simakan tahfidz tersimpan');
            tampilModalSiswaTahfidz(q);
          } catch (e) { toast(e.message); }
          finally { busy(false); }
        }
      }, 'Simpan Simakan')
    )
  );

  const isAdmin = state.peran === 'admin';
  let modeMulti = !!(isAdmin && autoMultiAdmin);
  const terpilihSet = new Set();

  const wadahGridPeta = h('div');
  const wadahBarMulti = h('div', {style:'margin-top:12px;padding:12px;border-radius:12px;background:#EFF6FF;border:1.5px solid #93C5FD;display:' + (modeMulti ? 'block' : 'none')});

  const opsiSampai = (refT.juz30 || []).map(it => ({
    value: String(it.no),
    label: it.no + '. ' + it.nama,
    search: it.no + ' ' + it.nama
  }));
  const pilihSampaiBatas = (batasNo) => {
    const batas = Number(batasNo) || 90;
    (ring.gridJuz30 || []).forEach(it => { if (it.no >= batas && it.status !== 'lulus') terpilihSet.add(it.no); });
    refreshGridDanTombol();
  };
  const selSampai = buatSearchSelect(opsiSampai, '90', 'Cari surah batas...', (val) => pilihSampaiBatas(val), 'max-width:195px');

  const selKelMulti = h('select', {class:'input', style:'max-width:150px;height:34px;padding:4px 8px;font-size:.82rem'},
    h('option', {value:'Mutqin'}, 'Mutqin (Lulus)'),
    h('option', {value:'Lancar'}, 'Lancar')
  );
  const inpCatMulti = h('input', {type:'text', class:'input', style:'height:34px;font-size:.82rem', placeholder:'Catatan (misal: rekap catatan manual guru)'});
  const btnSimpanMulti = h('button', {type:'button', class:'tombol kecil', text:'Simpan (0 Surah)'});

  const refreshGridDanTombol = () => {
    btnSimpanMulti.textContent = 'Simpan (' + terpilihSet.size + ' Surah)';
    const gridEl = renderGridTahfidz30_(ring, (juzPick, noPick) => {
      if (modeMulti && juzPick === 30) {
        const info = (ring.gridJuz30 || []).find(x => x.no === noPick);
        if (info && info.status === 'lulus') {
          toast('Surah ' + info.nama + ' sudah berstatus Lulus.');
          return;
        }
        if (terpilihSet.has(noPick)) terpilihSet.delete(noPick);
        else terpilihSet.add(noPick);
        refreshGridDanTombol();
        return;
      }
      const key = juzPick + ':' + noPick;
      if (semuaPilihan.some(it => (it.juz + ':' + it.no) === key)) {
        selSurah.value = key;
        syncAyat(1);
      }
      panelSimakan.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    if (modeMulti) {
      gridEl.querySelectorAll('.tahfidz-card').forEach(btn => {
        const noEl = btn.querySelector('.t-no span');
        if (!noEl) return;
        const m = noEl.textContent.match(/^QS\s+(\d+)$/);
        if (m && terpilihSet.has(Number(m[1]))) btn.classList.add('terpilih');
      });
    }
    wadahGridPeta.replaceChildren(gridEl);
  };

  btnSimpanMulti.onclick = async () => {
    if (!terpilihSet.size) { toast('Pilih minimal 1 surah pada peta di atas.'); return; }
    try {
      busy(true);
      const q = await run('apiSimpanMultiSurahTahfidz', idGuru, state.sandi, p.siswa.nis, Array.from(terpilihSet), {
        tanggal: p.hariIni || state.hariIni,
        kelancaran: selKelMulti.value,
        catatan: inpCatMulti.value
      });
      state.dirty = true;
      _markDoneToday('tahfidz', p.hariIni || state.hariIni || '', [p.siswa.nis]);
      toast('Berhasil menyimpan ' + terpilihSet.size + ' surah sekaligus!');
      tampilModalSiswaTahfidz(q, false);
    } catch (e) { toast(e.message); }
    finally { busy(false); }
  };

  if (isAdmin) {
    wadahBarMulti.replaceChildren(
      h('div', {style:'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px'},
        h('span', {class:'kecil', style:'font-weight:700;color:#1E3A8A'}, 'Pilih Cepat:'),
        h('button', {
          type:'button', class:'tombol kecil garis',
          text:'25 Wajib (s.d. Al-Balad)',
          onclick: () => {
            (ring.gridJuz30 || []).forEach(it => { if (it.wajib && it.status !== 'lulus') terpilihSet.add(it.no); });
            refreshGridDanTombol();
          }
        }),
        selSampai,
        h('button', {
          type:'button', class:'tombol kecil garis',
          text:'Pilih An-Nas s.d. Ini',
          onclick: () => pilihSampaiBatas(selSampai.getValue())
        }),
        h('button', {
          type:'button', class:'tombol kecil garis',
          text:'Bersihkan',
          onclick: () => { terpilihSet.clear(); refreshGridDanTombol(); }
        })
      ),
      h('div', {style:'display:flex;flex-wrap:wrap;gap:8px;align-items:center'},
        selKelMulti,
        h('div', {style:'flex:1;min-width:180px'}, inpCatMulti),
        btnSimpanMulti
      )
    );
  }

  const btnToggleMulti = isAdmin ? h('button', {
    type:'button',
    class:'tombol kecil ' + (modeMulti ? '' : 'garis'),
    text: modeMulti ? 'Tutup Mode' : 'Pilih Banyak Surah',
    onclick: () => {
      modeMulti = !modeMulti;
      wadahBarMulti.style.display = modeMulti ? 'block' : 'none';
      panelSimakan.style.display = modeMulti ? 'none' : 'block';
      btnToggleMulti.className = 'tombol kecil ' + (modeMulti ? '' : 'garis');
      btnToggleMulti.textContent = modeMulti ? 'Tutup Mode' : 'Pilih Banyak Surah';
      refreshGridDanTombol();
    }
  }) : null;

  panelSimakan.style.display = modeMulti ? 'none' : 'block';
  refreshGridDanTombol();

  const bisaKoreksi = (ring.lulusJuz30 > 0 || (tf.riwayat || []).length > 0);
  let koreksiTerbuka = false;
  let panelKoreksi = null;
  let btnToggleKoreksi = null;
  if (bisaKoreksi) {
    const opsiMundur = [
      { value:'115', label:'0 Surah (Reset Semua Hafalan)', search:'0 reset semua' }
    ].concat((refT.juz30 || []).map((it, idx) => ({
      value: String(it.no),
      label: (idx + 1) + ' Surah (s.d. ' + it.no + '. ' + it.nama + ')',
      search: it.no + ' ' + it.nama + ' ' + (idx + 1)
    })));
    const selMundur = buatSearchSelect(opsiMundur, '102', 'Cari batas surah...', null, 'min-width:210px;max-width:270px');
    panelKoreksi = h('div', {class:'panel', style:'margin-top:12px;background:#FFF7ED;border:1.5px solid #FED7AA;display:none'},
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px'},
        h('h3', {style:'margin:0;color:#9A3412'}, 'Koreksi / Mundurkan Capaian Hafalan'),
        h('button', {type:'button', class:'tombol kecil garis', text:'Tutup', onclick: () => {
          koreksiTerbuka = false;
          panelKoreksi.style.display = 'none';
          if (btnToggleKoreksi) btnToggleKoreksi.className = 'tombol kecil garis';
        }})
      ),
      h('p', {class:'kecil', style:'color:#9A3412;margin:0 0 10px'}, 'Jika terlanjur salah input terlalu banyak (misal tercatat 25 surah padahal baru hafal 13 surah), pilih batas surah terakhir yang benar di bawah ini:'),
      h('div', {style:'display:flex;flex-wrap:wrap;gap:8px;align-items:center'},
        selMundur,
        h('button', {
          type:'button',
          class:'tombol kecil',
          style:'background:#EA580C;border-color:#EA580C',
          text:'Mundurkan ke Batas Ini',
          onclick: async () => {
            const batas = Number(selMundur.getValue());
            const lbl = (opsiMundur.find(o => Number(o.value) === batas) || {}).label || batas;
            if (!confirm('Koreksi mundur hafalan ' + p.siswa.nama + ' menjadi "' + lbl + '"? Semua setoran setelah batas tersebut akan dihapus.')) return;
            try {
              busy(true);
              const q = await run('apiResetMundurTahfidz', idGuru, state.sandi, p.siswa.nis, batas);
              state.dirty = true;
              toast('Capaian tahfidz berhasil dimundurkan!');
              tampilModalSiswaTahfidz(q);
            } catch (e) { toast(e.message); }
            finally { busy(false); }
          }
        })
      )
    );
    btnToggleKoreksi = h('button', {
      type:'button',
      class:'tombol kecil garis',
      style:'color:#C2410C;border-color:#FDBA74',
      text:'Koreksi',
      title:'Buka panel koreksi mundur jika ada kelebihan input surah',
      onclick: () => {
        koreksiTerbuka = !koreksiTerbuka;
        panelKoreksi.style.display = koreksiTerbuka ? 'block' : 'none';
        btnToggleKoreksi.className = 'tombol kecil ' + (koreksiTerbuka ? '' : 'garis');
        if (koreksiTerbuka) panelKoreksi.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  const riwList = (tf.riwayat || []).slice(0, 15);
  const isi = h('div', {class:'lembar'},
    h('div', {class:'tf-modal-top'},
      h('span', {class:'badge-status ' + (tf.lulusTahfidz ? 'badge-aktif' : 'badge-kurang')}, tf.lulusTahfidz ? 'Lulus Al-Balad (25/25)' : '' + ring.lulusWajib + '/25 Surah'),
      h('div', {class:'tf-modal-top-aksi'},
        btnToggleKoreksi,
        h('button', {
          class:'tombol garis kecil',
          type:'button',
          text:'Tutup',
          onclick: tutupModal
        })
      )
    ),
    h('div', {style:'margin-bottom:4px'},
      h('h2', {style:'margin:0 0 2px', text: p.siswa.nama}),
      h('p', {class:'kecil', style:'margin:0', text: 'Kelas ' + p.siswa.kelas + ' • NIS ' + p.siswa.nis + ' • Pembimbing: ' + (p.siswa.namaGuru || '-')})
    ),
    panelKoreksi,
    h('div', {class:'panel', style:'margin-top:12px'},
      isAdmin ? h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px'},
        h('strong', {class:'kecil', style:'color:var(--ink)'}, modeMulti ? 'Pilih Banyak Surah' : 'Peta Hafalan Juz 30'),
        btnToggleMulti
      ) : null,
      wadahGridPeta,
      wadahBarMulti
    ),
    panelSimakan,
    h('div', {class:'panel', style:'margin-top:12px'},
      h('h3', {style:'margin:0 0 8px'}, 'Riwayat Tahfidz Terakhir' + (riwList.length > 5 ? ' (' + riwList.length + ' terbaru • gulir)' : '')),
      riwList.length
        ? h('div', {class:'tf-riwayat-scroll'}, riwList.map(x =>
            h('div', {class:'kecil', style:'padding:6px 10px;background:#F8FAFC;border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap'},
              h('span', {text: tglPendek(x.tanggal) + ' • QS ' + x.namaSurah + ' (' + x.ayatAwal + '–' + x.ayatAkhir + ') • ' + x.kelancaran}),
              h('div', {style:'display:flex;align-items:center;gap:8px'},
                h('strong', {text: x.statusVerifikasi + (x.tuntasSurah ? ' (Lulus)' : '')}),
                h('button', {
                  type:'button',
                  class:'tautan',
                  style:'color:#DC2626;font-size:.76rem;cursor:pointer;padding:2px 4px',
                  title:'Hapus setoran ini',
                  text:'Hapus',
                  onclick: async () => {
                    if (!confirm('Hapus setoran QS ' + x.namaSurah + ' (' + x.tanggal + ')?')) return;
                    try {
                      busy(true);
                      const q = await run('apiHapusSetoranTahfidzPendidik', idGuru, state.sandi, p.siswa.nis, x.waktu);
                      state.dirty = true;
                      toast('Setoran tahfidz dihapus');
                      tampilModalSiswaTahfidz(q);
                    } catch (e) { toast(e.message); }
                    finally { busy(false); }
                  }
                })
              )
            )
          ))
        : h('p', {class:'kecil', style:'color:var(--redup)'}, 'Belum ada riwayat tahfidz.')
    )
  );

  $('modal').replaceChildren(isi);
  $('modal').hidden = false;
  document.body.style.overflow = 'hidden';
}

// ============================================================
// TAMPILAN SISWA MODE TAHFIDZ (UI & UX IDENTIK DENGAN TAHSIN)
// ============================================================

function tampilSiswaTahfidz(p) {
  const tf = p.tahfidz || {
    ringkasan: { gridJuz30: [], lulusWajib: 0, targetWajib: 25, persenWajib: 0, lulusJuz30: 0, totalJuz30: 37, persenJuz30: 0, saranSurah: { juz: 30, no: 114, maksAyat: 6 }, jumlahPending: 0 },
    riwayat: [],
    ref: { juz30: [], juz1: [] }
  };
  const ring = tf.ringkasan;
  const refT = tf.ref || { juz30: [], juz1: [] };
  const tabAktif = (state.siswaTabAktif && ['progres','peta','setor','riwayat'].indexOf(state.siswaTabAktif) >= 0) ? state.siswaTabAktif : 'progres';

  const menuSiswaTahfidz = [
    { id: 'progres', ikon: SB_ICONS.dashboard, label: 'Capaian & Progres' },
    { id: 'peta',    ikon: SB_ICONS.peta,      label: 'Peta Hafalan' },
    { id: 'setor',   ikon: SB_ICONS.setor,     label: 'Setor Mandiri' },
    { id: 'riwayat', ikon: SB_ICONS.riwayat,   label: 'Riwayat Setoran' }
  ];

  buatSidebar();
  renderMenuSidebar(menuSiswaTahfidz, tabAktif, (id) => {
    state.siswaTabAktif = id;
    tampilSiswa(p);
  });
  setSidebarUser(p.siswa.nama, 'Santri Kelas ' + p.siswa.kelas + ' • Tahfidz');

  if (tabAktif === 'peta') setTopbarJudul(ring.juz1Terbuka ? 'Peta Hafalan Juz 30 & Juz 1' : 'Peta Hafalan 37 Surah Juz 30');
  else if (tabAktif === 'setor') setTopbarJudul('Formulir Setoran Hafalan Mandiri');
  else if (tabAktif === 'riwayat') setTopbarJudul('Jejak Rekam & Riwayat Tahfidz');
  else setTopbarJudul('Capaian & Progres Tahfidz');
  document.body.classList.add('app-aktif');

  const jmlPending = ring.jumlahPending || 0;
  const sisaWajib = Math.max(0, (ring.targetWajib || 25) - (ring.lulusWajib || 0));

  const SISWA_ARROW_TF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  // Hero Card (identik .siswa-hero-card)
  const heroCard = h('div', {class:'siswa-hero-card'},
    h('div', null,
      h('div', {style:'font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;opacity:.8;margin-bottom:4px'}, 'Assalamu\'alaikum, Santri MTsN 7 GK • Tahfidz'),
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
      h('div', {style:'margin-top:10px;font-size:.86rem;font-weight:700;opacity:.95'},
        sisaWajib === 0
          ? 'Alhamdulillah! Syarat Minimal Kelulusan (An-Nas s.d. Al-Balad) Sudah Tuntas (25/25 Surah)'
          : 'Target Kelulusan: ' + ring.lulusWajib + '/25 Surah (Kurang ' + sisaWajib + ' surah menuju Al-Balad)'
      ),
      h('div', {style:'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:14px;font-size:.82rem;opacity:.95'},
        h('div', {style:'display:flex;align-items:center;gap:10px'},
          h('span', {text: 'Terakhir sinkron: ' + (state.waktuSync || 'Baru saja')}),
          h('button', {
            class:'tautan', type:'button',
            style:'color:#FFFFFF;text-decoration:underline;font-weight:700;font-size:.82rem;cursor:pointer;padding:0',
            text:'Segarkan',
            onclick: segarkanManual
          })
        ),
        h('button', {
          type:'button',
          style:'background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);color:#FFFFFF;font-weight:700;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:.82rem;display:inline-flex;align-items:center;gap:6px',
          text:'+ Setor Hafalan Hari Ini',
          onclick: () => { state.siswaTabAktif = 'setor'; tampilSiswa(p); }
        })
      )
    )
  );

  // Banner Status Hari Ini
  const tglHariIni = p.hariIni || state.hariIni || '';
  const sudahSetorHariIni = (tf.riwayat || []).some(x => x.tanggal === tglHariIni);
  const bannerHariIni = h('div', {
    style: 'margin-top:14px;padding:12px 16px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;' +
           (sudahSetorHariIni ? 'background:#ECFDF5;border:1.5px solid #10B981;color:#065F46;' : 'background:#EFF6FF;border:1.5px solid #3B82F6;color:#1E40AF;')
  },
    h('div', {style:'display:flex;align-items:center;gap:10px'},
      h('span', {style:'display:inline-flex;align-items:center;flex:none', html: sudahSetorHariIni ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' : SB_ICONS.tahfidz}),
      h('div', null,
        h('strong', {style:'font-size:.92rem;display:block'}, sudahSetorHariIni ? 'Alhamdulillah! Setoran Hafalan Hari Ini Tercatat' : 'Yuk Setor Hafalan / Muroja\'ah Hari Ini!'),
        h('span', {class:'kecil', style:'opacity:.9'}, sudahSetorHariIni ? 'Istiqomah menjaga hafalan adalah kunci keberhasilan.' : 'Setoran hafalan dari rumah akan disimak dan disahkan oleh guru pembimbing.')
      )
    ),
    !sudahSetorHariIni ? h('button', {
      class:'tombol kecil', type:'button',
      style:'background:#1D4ED8;color:#FFF;border:none;border-radius:8px;padding:6px 14px;font-weight:700;cursor:pointer',
      onclick: () => { state.siswaTabAktif = 'setor'; tampilSiswa(p); }
    }, 'Setor Sekarang') : null
  );

  const bannerLulusBalad = tf.lulusTahfidz ? h('div', {class:'panel-apresiasi iqro', style:'margin-top:14px'},
    h('div', {style:'color:#047857;display:flex;align-items:center;flex:none'}, h('span', {html:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>'})),
    h('div', null,
      h('strong', {style:'color:#065F46;font-size:.95rem;display:block'}, 'Alhamdulillah! Lulus Syarat Minimal Kelulusan Tahfidz'),
      h('p', {class:'kecil', style:'color:#047857;margin:2px 0 0'}, '25 Surah (An-Nas s.d. Al-Balad) telah disahkan guru. Lanjutkan hingga Khatam Juz 30!'))
  ) : null;

  const bannerKhatamJuz30 = ring.juz1Terbuka ? h('div', {class:'panel-apresiasi quran', style:'margin-top:14px'},
    h('div', {style:'color:#0F766E;display:flex;align-items:center;flex:none'}, h('span', {html:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>'})),
    h('div', null,
      h('strong', {style:'color:#115E59;font-size:.95rem;display:block'}, 'Maa Syaa Allah! Khatam Juz 30 — Juz 1 Terbuka'),
      h('p', {class:'kecil', style:'color:#0F766E;margin:2px 0 0'}, 'Seluruh 37 surah Juz 30 telah tuntas. Sekarang Anda bisa menyetor Juz 1 per ayat!'))
  ) : null;

  // Card Progres Kelulusan & Hafalan
  const cardProgres = h('div', {class:'siswa-card-section', style:'margin-top:16px'},
    h('h2', {class:'siswa-card-title'}, h('span', null, 'Capaian Target Kelulusan')),
    h('div', {style:'display:grid;gap:12px'},
      h('div', null,
        h('div', {style:'display:flex;justify-content:space-between;font-size:.86rem;font-weight:700;margin-bottom:5px'},
          h('span', null, 'Syarat Minimal Kelulusan (An-Nas → Al-Balad)'),
          h('span', {style:'color:var(--hijau-tua)'}, ring.lulusWajib + ' / 25 Surah (' + (ring.persenWajib || 0) + '%)')
        ),
        h('div', {class:'mini-bar', style:'width:100%;height:10px'}, h('i', {style:'width:' + Math.min(100, ring.persenWajib || 0) + '%'}))
      ),
      h('div', null,
        h('div', {style:'display:flex;justify-content:space-between;font-size:.86rem;font-weight:700;margin-bottom:5px'},
          h('span', null, 'Ketuntasan Juz 30 (Menuju Buka Juz 1)'),
          h('span', {style:'color:var(--biru)'}, ring.lulusJuz30 + ' / 37 Surah (' + (ring.persenJuz30 || 0) + '%)')
        ),
        h('div', {class:'mini-bar', style:'width:100%;height:10px'}, h('i', {style:'width:' + Math.min(100, ring.persenJuz30 || 0) + '%;background:var(--biru)'}))
      ),
      h('div', {class:'kecil', style:'color:var(--redup);padding-top:4px;border-top:1px solid var(--garis)'},
        'Status Tahsin: ' + (tf.lulusTahsin ? 'Lulus Iqro\' 6' : 'Belum Khatam Iqro\' 6') +
        '  •  Status Kelulusan Akhir: ' + (tf.memenuhiSyaratKelulusan ? 'Memenuhi Syarat' : 'Dalam Proses')
      )
    )
  );

  // Shortcut Grid (identik .siswa-shortcut-grid)
  const shortcutGrid = h('div', {class:'siswa-shortcut-grid', style:'margin-top:16px'},
    h('div', {class:'siswa-shortcut-card aksen-biru', onclick: () => { state.siswaTabAktif = 'peta'; tampilSiswa(p); }},
      h('div', {class:'siswa-shortcut-ikon', html: SB_ICONS.peta}),
      h('div', {class:'siswa-shortcut-body'},
        h('h4', {text:'Peta Hafalan Juz 30'}),
        h('p', {text:'Lihat 25 surah target kelulusan + 12 surah pelengkap Juz 30.'})
      ),
      h('span', {class:'siswa-shortcut-arrow', html: SISWA_ARROW_TF})
    ),
    h('div', {class:'siswa-shortcut-card aksen-hijau', onclick: () => { state.siswaTabAktif = 'setor'; tampilSiswa(p); }},
      h('div', {class:'siswa-shortcut-ikon', html: SB_ICONS.setor}),
      h('div', {class:'siswa-shortcut-body'},
        h('h4', {text:'Setor Hafalan Mandiri'}),
        h('p', {text:'Kirim laporan hafalan baru (Ziyadah) atau mengulang (Muroja\'ah).'})
      ),
      h('span', {class:'siswa-shortcut-arrow', html: SISWA_ARROW_TF})
    )
  );

  // TAB: PETA HAFALAN
  const renderTabPetaTahfidz = () => h('div', {class:'siswa-fade'},
    h('div', {class:'siswa-card-section'},
      h('h2', {class:'siswa-card-title'}, h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.peta}), h('span', null, 'Peta Hafalan Juz 30' + (ring.juz1Terbuka ? ' & Juz 1' : ''))),
      renderGridTahfidz30_(ring, (juzPick, noPick) => {
        state.petaTahfidzPilih = { juz: juzPick, no: noPick };
        state.siswaTabAktif = 'setor';
        tampilSiswa(p);
      })
    )
  );

  // TAB: SETOR MANDIRI (Tanpa dropdown Juz — Juz 1 muncul otomatis hanya jika Juz 30 selesai)
  const renderTabSetorTahfidz = () => {
    const saran = state.petaTahfidzPilih || ring.saranSurah || { juz: 30, no: 114, maksAyat: 6 };
    state.petaTahfidzPilih = null;

    const semuaPilihan = [];
    if (ring.juz1Terbuka) {
      (refT.juz1 || []).forEach(it => semuaPilihan.push({ juz: 1, no: it.no, nama: 'Juz 1 • ' + it.nama + ' (' + it.maksAyat + ' ayat)', maksAyat: it.maksAyat }));
    }
    (refT.juz30 || []).forEach(it => semuaPilihan.push({ juz: 30, no: it.no, nama: it.no + '. ' + it.nama + ' (' + it.maksAyat + ' ayat)' + (it.wajib ? ' ' : ''), maksAyat: it.maksAyat }));

    const initKey = (saran.juz || 30) + ':' + (saran.no || 114);
    const defKey = semuaPilihan.some(it => (it.juz + ':' + it.no) === initKey) ? initKey : (semuaPilihan[0] ? (semuaPilihan[0].juz + ':' + semuaPilihan[0].no) : '30:114');
    const selSurah = buatSearchSelect(
      semuaPilihan.map(it => ({ value: it.juz + ':' + it.no, label: it.nama, search: it.nama + ' ' + it.no })),
      defKey,
      'Cari nomor atau nama surah...'
    );

    const getCur = () => {
      const [jz, no] = (selSurah.value || '30:114').split(':').map(Number);
      return semuaPilihan.find(it => it.juz === jz && it.no === no) || semuaPilihan[0] || { juz: 30, no: 114, maksAyat: 6 };
    };

    const inpAw = h('input', {type:'number', class:'input', min:1});
    const inpAk = h('input', {type:'number', class:'input', min:1});
    const infoMaks = h('span', {class:'kecil', style:'color:var(--redup);font-weight:600'});
    const syncAyat = (awalDefault) => {
      const cur = getCur();
      inpAw.max = cur.maksAyat; inpAk.max = cur.maksAyat;
      inpAw.value = awalDefault || 1;
      inpAk.value = cur.maksAyat;
      infoMaks.textContent = 'Maks ' + cur.maksAyat + ' ayat';
    };
    syncAyat(saran.ayatMulai || 1);
    selSurah.addEventListener('change', () => syncAyat(1));

    const mkAyatStep = (inp) => {
      const step = (d) => {
        const maks = Number(inp.max) || 286;
        const curV = Number(inp.value) || 1;
        inp.value = Math.max(1, Math.min(maks, curV + d));
      };
      return h('div', {class:'tf-ayat-step'},
        h('button', {type:'button', 'aria-label':'Kurangi ayat', text:'\u2212', onclick: () => step(-1)}),
        inp,
        h('button', {type:'button', 'aria-label':'Tambah ayat', text:'+', onclick: () => step(1)})
      );
    };

    const tipeState = { v: 'Ziyadah' };
    const kelState = { v: 'Lancar' };
    const pendState = { v: 'Ayah' };
    const mkChips = (name, opts, stateObj) => h('div', {class:'pilihan'},
      opts.map((o, idx) => {
        const inp = h('input', {type:'radio', name, value:o.v, checked: idx === 0});
        inp.onchange = () => { if (inp.checked) stateObj.v = o.v; };
        return h('label', {class:'chip'}, inp, h('span', {text: o.l}));
      })
    );

    const inpTgl = h('input', {type:'date', class:'input', value: tglHariIni});
    const inpCat = h('input', {type:'text', class:'input', placeholder:'Catatan opsional untuk guru pembimbing'});

    return h('div', {class:'siswa-fade'},
      h('div', {class:'siswa-card-section'},
        h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px'},
          h('h2', {class:'siswa-card-title', style:'margin:0'}, h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.setor}), h('span', null, 'Formulir Setoran Hafalan Mandiri')),
          h('span', {class:'sumber-tag rumah', style:'font-size:.82rem;padding:4px 10px', text:'Mandiri / Wali'})
        ),
        h('p', {class:'petunjuk', style:'margin-bottom:18px'},
          'Pilih surah dan rentang ayat yang telah dihafal/dimuroja\'ah di rumah untuk disimak oleh guru pembimbing.'
        ),
        h('div', {class:'tf-form-grid'},
          h('div', {class:'tf-full'}, h('label', {class:'label'}, 'Pilih Surah (Target Minimal Al-Balad)'), selSurah),
          h('div', {class:'tf-full'},
            h('label', {class:'label'}, 'Rentang Ayat'),
            h('div', {class:'tf-ayat-bar'},
              mkAyatStep(inpAw),
              h('span', {style:'color:var(--redup);font-weight:700'}, 's.d.'),
              mkAyatStep(inpAk),
              h('button', {
                type:'button', class:'tombol kecil garis',
                style:'min-height:44px',
                text:'Semua Ayat',
                onclick: () => { const cur = getCur(); inpAw.value = 1; inpAk.value = cur.maksAyat; }
              }),
              infoMaks
            )
          ),
          h('div', null, h('label', {class:'label'}, 'Jenis Setoran'), mkChips('tf_sis_tipe', [{v:'Ziyadah',l:'Ziyadah (Baru)'},{v:'Murojaah',l:'Muroja\'ah'}], tipeState)),
          h('div', null, h('label', {class:'label'}, 'Kelancaran'), mkChips('tf_sis_kel', [{v:'Lancar',l:'Lancar'},{v:'Mutqin',l:'Mutqin'},{v:'Perlu diulang',l:'Perlu Latihan'}], kelState)),
          h('div', {class:'tf-full'}, h('label', {class:'label'}, 'Disimak Oleh'), mkChips('tf_sis_pend', [{v:'Ayah',l:'Ayah'},{v:'Ibu',l:'Ibu'},{v:'Kakak',l:'Kakak'},{v:'Wali lain',l:'Wali lain'},{v:'Mandiri',l:'Mandiri'}], pendState)),
          h('div', null, h('label', {class:'label'}, 'Tanggal Setoran'), inpTgl),
          h('div', null, h('label', {class:'label'}, 'Catatan (Opsional)'), inpCat)
        ),
        h('div', {style:'margin-top:20px;display:flex;justify-content:flex-end'},
          h('button', {
            type:'button', class:'tombol',
            onclick: async () => {
              const cur = getCur();
              try {
                busy(true);
                const q = await run('apiSimpanSetoranTahfidz', state.identitas.nis, state.identitas.pin, {
                  tanggal: inpTgl.value,
                  tipe: tipeState.v,
                  juz: cur.juz,
                  nomorSurah: cur.no,
                  ayatAwal: Number(inpAw.value),
                  ayatAkhir: Number(inpAk.value),
                  kelancaran: kelState.v,
                  pendamping: pendState.v,
                  catatan: inpCat.value
                });
                state.siswaTabAktif = 'riwayat';
                toast('Setoran tahfidz tersimpan. Menunggu simakan guru!');
                tampilSiswa(q);
              } catch (e) { toast(e.message); }
              finally { busy(false); }
            }
          }, 'Kirim Setoran Hafalan')
        )
      )
    );
  };

  // TAB: RIWAYAT SETORAN TAHFIDZ (Identik .siswa-riwayat-card + filter pill)
  const renderTabRiwayatTahfidz = () => {
    const fR = state.filterRiwayatTahfidz || '';
    const riwFiltered = (tf.riwayat || []).filter(x => {
      if (fR === 'madrasah') return x.sumber === 'Madrasah';
      if (fR === 'rumah') return x.sumber === 'Rumah';
      if (fR === 'pending') {
        const st = (x.statusVerifikasi || '').toLowerCase();
        return st === 'pending' || st === 'menunggu';
      }
      return true;
    });

    const pillFilter = h('div', {class:'pill-group', style:'margin-bottom:14px'},
      h('button', {class:'pill-btn' + (fR === '' ? ' aktif' : ''), type:'button', text:'Semua', onclick:() => { state.filterRiwayatTahfidz = ''; tampilSiswa(p); }}),
      h('button', {class:'pill-btn' + (fR === 'madrasah' ? ' aktif' : ''), type:'button', text:'Madrasah', onclick:() => { state.filterRiwayatTahfidz = 'madrasah'; tampilSiswa(p); }}),
      h('button', {class:'pill-btn' + (fR === 'rumah' ? ' aktif' : ''), type:'button', text:'Rumah', onclick:() => { state.filterRiwayatTahfidz = 'rumah'; tampilSiswa(p); }}),
      h('button', {class:'pill-btn' + (fR === 'pending' ? ' aktif' : ''), type:'button', text:'Menunggu', onclick:() => { state.filterRiwayatTahfidz = 'pending'; tampilSiswa(p); }})
    );

    const cards = riwFiltered.map(x => {
      const st = x.statusVerifikasi || 'Disetujui';
      const isPending = st.toLowerCase() === 'pending' || st.toLowerCase() === 'menunggu';
      const badgeSumber = h('span', {class:'badge-sumber ' + (x.sumber === 'Madrasah' ? 'madrasah' : 'rumah')}, x.sumber === 'Madrasah' ? 'Madrasah' : 'Rumah');
      const badgeStatus = isPending
        ? h('span', {class:'badge-status', style:'background:#FEF3C7;color:#92400E'}, 'Menunggu Guru')
        : st === 'Revisi'
        ? h('span', {class:'badge-status', style:'background:#FEE2E2;color:#991B1B'}, 'Muroja\'ah Ulang')
        : h('span', {class:'badge-status', style:'background:#DCFCE7;color:#166534'}, x.tuntasSurah ? 'Lulus Surah' : 'Disetujui');

      return h('div', {class:'siswa-riwayat-card'},
        h('div', {class:'siswa-riwayat-tgl'},
          h('strong', {text: tglPendek(x.tanggal)}),
          h('small', {text: hariDari(x.tanggal)})
        ),
        h('div', {style:'flex:1'},
          h('div', {style:'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap'},
            h('strong', {style:'font-size:1.05rem;color:var(--ink)', text: 'QS ' + x.namaSurah + ' (' + x.ayatAwal + '–' + x.ayatAkhir + ')'}),
            h('div', {style:'display:flex;align-items:center;gap:6px;flex-wrap:wrap'}, badgeSumber, badgeStatus)
          ),
          h('div', {class:'kecil', style:'margin-top:4px;color:var(--redup)'},
            h('span', {style:'font-weight:600;color:var(--ink)'}, x.tipe + ' • ' + x.kelancaran),
            h('span', {text: ' bersama ' + (x.pendamping || '').toLowerCase()})
          ),
          x.catatan ? h('div', {class:'kecil', style:'font-style:italic;margin-top:6px;background:#F8FAFC;padding:6px 10px;border-radius:6px;border-left:2px solid var(--biru)'}, '"' + x.catatan + '"') : null,
          x.catatanGuru ? h('div', {class:'kecil', style:'margin-top:6px;background:' + (st === 'Revisi' ? '#FEF2F2' : '#F0FDF4') + ';padding:6px 10px;border-radius:6px;border-left:2px solid ' + (st === 'Revisi' ? '#DC2626' : '#16A34A')},
            h('strong', {style:'display:block'}, 'Catatan Guru:'),
            h('span', {text: '"' + x.catatanGuru + '"'})
          ) : null,
          (isPending && x.sumber === 'Rumah') ? h('button', {
            type:'button', class:'tombol kecil garis',
            style:'margin-top:8px;color:#DC2626;border-color:#FCA5A5',
            onclick: async () => {
              if (!confirm('Batalkan setoran tahfidz ini?')) return;
              try {
                busy(true);
                const q = await run('apiHapusSetoranTahfidzPending', state.identitas.nis, state.identitas.pin, x.waktu);
                toast('Setoran dibatalkan.');
                tampilSiswa(q);
              } catch (e) { toast(e.message); }
              finally { busy(false); }
            }
          }, 'Batalkan Setoran') : null
        )
      );
    });

    return h('div', {class:'siswa-fade'},
      h('div', {class:'siswa-card-section'},
        h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px'},
          h('h2', {class:'siswa-card-title', style:'margin:0'}, h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.riwayat}), h('span', null, 'Jejak Rekam & Riwayat Tahfidz')),
          h('button', {class:'tombol kecil garis', type:'button', onclick: () => { state.siswaTabAktif = 'setor'; tampilSiswa(p); }}, 'Tambah Setoran')
        ),
        pillFilter,
        cards.length
          ? h('div', null, cards)
          : h('div', {style:'text-align:center;padding:36px;color:var(--redup);background:#F8FAFC;border-radius:14px;border:1.5px dashed var(--garis)'}, 'Belum ada riwayat setoran tahfidz pada filter ini.')
      )
    );
  };

  let kontenTab = null;
  if (tabAktif === 'peta') kontenTab = renderTabPetaTahfidz();
  else if (tabAktif === 'setor') kontenTab = renderTabSetorTahfidz();
  else if (tabAktif === 'riwayat') kontenTab = renderTabRiwayatTahfidz();
  else {
    kontenTab = h('div', {class:'siswa-fade'},
      heroCard,
      bannerLulusBalad,
      bannerKhatamJuz30,
      bannerHariIni,
      cardProgres,
      shortcutGrid
    );
  }

  $('v-siswa').replaceChildren(h('article', {class:'halaman no-print', style:'max-width:900px;margin:0 auto;padding-top:6px'}, kontenTab));
  show('v-siswa'); window.scrollTo(0,0);
}

// ============================================================
// ADMIN MONITORING MODE TAHFIDZ & 6 LEMBAR CETAK RESMI
// ============================================================

function renderMonitoringAdminTahfidz(el, p) {
  const daftarKelasSiswa = Array.from(new Set((p.siswa || []).map(s => s.kelas).filter(Boolean))).sort(bandingKelas);
  const klsFilter = state.filterKelasGrafik || '';
  const siswaGrafik = klsFilter ? (p.siswa || []).filter(s => s.kelas === klsFilter) : (p.siswa || []);

  const total = siswaGrafik.length;
  const lulusBalad = siswaGrafik.filter(s => s.lulusTahfidz);
  const memenuhiSyarat = siswaGrafik.filter(s => s.memenuhiSyaratKelulusan);
  const belumLulus = siswaGrafik.filter(s => !s.lulusTahfidz);
  const khatamJuz30 = siswaGrafik.filter(s => s.tahfidz && s.tahfidz.juz1Terbuka);

  const TAHAP_TAHFIDZ = [
    { id: '0', label: 'Belum (0)', fn: s => !s.tahfidz || s.tahfidz.lulusJuz30 === 0 },
    { id: '1_10', label: '1–10 Surah', fn: s => s.tahfidz && s.tahfidz.lulusWajib >= 1 && s.tahfidz.lulusWajib <= 10 },
    { id: '11_24', label: '11–24 Surah', fn: s => s.tahfidz && s.tahfidz.lulusWajib >= 11 && s.tahfidz.lulusWajib <= 24 },
    { id: '25_36', label: 'Lulus Al-Balad', fn: s => s.tahfidz && s.tahfidz.lulusTahfidzMinBalad && !s.tahfidz.khatamJuz30 },
    { id: '37', label: 'Khatam Juz 30', fn: s => s.tahfidz && s.tahfidz.khatamJuz30 }
  ];
  const dist = TAHAP_TAHFIDZ.map(t => siswaGrafik.filter(t.fn).length);
  const maksDist = Math.max(1, ...dist);

  // 1. Bar Filter Kelas (identik Tahsin)
  const selFilterKelas = h('select', {
    class:'sel-ukuran-hal',
    style:'width:auto;cursor:pointer',
    onchange: () => {
      state.filterKelasGrafik = selFilterKelas.value;
      state.batangTahfidzTerpilih = null;
      state.kartuTahfidzAktif = null;
      renderMonitoringAdminTahfidz(el, p);
    }
  },
    h('option', {value:'', text:'Semua Kelas (' + (p.siswa || []).length + ' Siswa)', selected: !klsFilter}),
    daftarKelasSiswa.map(k => {
      const jmlK = (p.siswa || []).filter(s => s.kelas === k).length;
      return h('option', {value:k, text:'Kelas ' + k + ' (' + jmlK + ' siswa)', selected: klsFilter === k});
    })
  );

  const barFilterKelas = h('div', {
    style:'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:18px;padding:8px 14px;background:#F8FAFC;border:1.5px solid var(--garis);border-radius:12px'
  },
    h('div', {style:'display:flex;align-items:center;gap:6px'},
      h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.kelola}),
      h('span', {class:'kecil', style:'font-weight:700;color:var(--ink)'}, 'Filter Kelas:')),
    h('div', {style:'display:flex;align-items:center;gap:8px;flex-wrap:nowrap'},
      selFilterKelas,
      klsFilter ? h('button', {
        class:'tombol garis kecil', type:'button',
        style:'font-size:.8rem;padding:5px 10px;white-space:nowrap;flex-shrink:0',
        text:'Reset',
        onclick: () => {
          state.filterKelasGrafik = '';
          state.batangTahfidzTerpilih = null;
          state.kartuTahfidzAktif = null;
          renderMonitoringAdminTahfidz(el, p);
        }
      }) : null
    )
  );

  // Helper panel rincian dengan fitur Search cepat (untuk kartu & batang grafik)
  const buatPanelListSearch = (siswaList, judul, onTutup) => {
    const inpCari = h('input', {
      type:'search', class:'binaan-search-input',
      style:'width:100%;max-width:340px;margin-bottom:10px',
      placeholder:'Cari nama, NIS, kelas, atau pembimbing...'
    });
    const wadahList = h('div', {style:'max-height:320px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:4px'});
    const lblCount = h('div', {class:'kecil', style:'margin-top:8px;color:var(--redup);font-weight:600'});

    const renderIsi = () => {
      const q = inpCari.value.trim().toLowerCase();
      const filtered = siswaList.filter(s => {
        if (!q) return true;
        return String(s.nama || '').toLowerCase().includes(q) ||
          String(s.nis || '').toLowerCase().includes(q) ||
          String(s.kelas || '').toLowerCase().includes(q) ||
          String(s.namaGuru || '').toLowerCase().includes(q);
      }).sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama));

      wadahList.replaceChildren(...(filtered.length
        ? filtered.map(s => {
            const rt = s.tahfidz || { lulusWajib: 0, lulusJuz30: 0 };
            const kurang = Math.max(0, 25 - rt.lulusWajib);
            const waTeks = 'Assalamu\'alaikum Bpk/Ibu wali dari ananda *' + s.nama + '*. Progres Tahfidz saat ini *' + rt.lulusWajib + '/25 surah* (kurang ' + kurang + ' surah menuju batas kelulusan Al-Balad).';
            return h('div', {style:'display:flex;justify-content:space-between;align-items:center;background:#FFF;padding:9px 13px;border-radius:10px;border:1px solid var(--garis);flex-wrap:wrap;gap:6px'},
              h('div', null,
                h('div', {style:'display:flex;align-items:center;flex-wrap:wrap;gap:7px'},
                  h('strong', {style:'cursor:pointer;color:var(--biru);text-decoration:underline', text: s.nama + ' (' + s.kelas + ')', onclick: () => bukaModalSiswaTahfidz(s.nis)}),
                  h('span', {class:'tag', text: rt.lulusWajib + '/25 Surah'})),
                h('div', {class:'kecil', style:'margin-top:2px', text:'Pembimbing: ' + (s.namaGuru || '-') + ' • Juz 30: ' + rt.lulusJuz30 + '/37'})),
              h('div', {style:'display:flex;gap:6px'},
                s.noWali ? h('a', {class:'tombol wa-sm', target:'_blank', href:'https://wa.me/' + normWa(s.noWali) + '?text=' + encodeURIComponent(waTeks), text:'WA Wali'}) : null
              )
            );
          })
        : [h('div', {style:'text-align:center;padding:20px;color:var(--redup)'}, 'Tidak ada siswa yang cocok.')]
      ));
      lblCount.textContent = 'Menampilkan ' + filtered.length + ' dari ' + siswaList.length + ' siswa';
    };
    inpCari.addEventListener('input', debounce(renderIsi, 120));
    renderIsi();

    return h('div', {style:'margin-top:16px;background:#F8FAFC;border:1.5px solid var(--biru-100);border-radius:14px;padding:14px;animation:fadeInDown .18s ease'},
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px'},
        h('div', {style:'display:flex;align-items:center;gap:8px'},
          h('span', {style:'display:inline-flex;color:var(--biru)', html: SB_ICONS.cetak}),
          h('strong', {style:'font-size:1rem;color:var(--biru-tua)', text: judul + ' — ' + siswaList.length + ' Siswa' + (klsFilter ? ' • Kelas ' + klsFilter : '')})),
        h('div', {style:'display:flex;gap:8px'},
          siswaList.length ? h('button', {class:'tombol wa-sm', type:'button', text:'Batch WA', onclick: () => bukaModalBatchWA(p, siswaList.map(x => x.nis))}) : null,
          h('button', {class:'tombol garis kecil', type:'button', text:'Tutup Rincian', onclick: onTutup})
        )
      ),
      inpCari,
      wadahList,
      lblCount
    );
  };

  // 2. Grid 4 Kartu Klik-able (tertutup default sampai diklik!)
  const kartuDef = [
    { id:'siap', label:'Siap Lulus (Tahsin + Tahfidz)', sub:(total ? Math.round((memenuhiSyarat.length / total) * 100) : 0) + '% memenuhi syarat', nilai:memenuhiSyarat.length, satuan:' Siswa', warna:'var(--hijau)', warnaBg:'#F0FDF4', list:memenuhiSyarat, judul:'Siswa Memenuhi Syarat Kelulusan' },
    { id:'balad', label:'Lulus Al-Balad (25/25)', sub:'Target minimal Tahfidz', nilai:lulusBalad.length, satuan:' Siswa', warna:'var(--biru)', warnaBg:'#EFF4FE', list:lulusBalad, judul:'Siswa Lulus Al-Balad (25/25)' },
    { id:'percepatan', label:'Perlu Percepatan', sub:'Belum mencapai Al-Balad', nilai:belumLulus.length, satuan:' Siswa', warna:'var(--oranye)', warnaBg:'#FFFBEB', list:belumLulus, judul:'Siswa Perlu Percepatan Tahfidz' },
    { id:'juz1', label:'Khatam Juz 30 / Juz 1', sub:'37/37 Surah tuntas', nilai:khatamJuz30.length, satuan:' Siswa', warna:'var(--ungu)', warnaBg:'#F0FDFA', list:khatamJuz30, judul:'Siswa Khatam Juz 30 (Juz 1 Terbuka)' }
  ];

  const gridKartu = h('div', {class:'kartu-stat-wrap'},
    kartuDef.map(kd => {
      const isAktif = state.kartuTahfidzAktif === kd.id;
      return h('div', {
        class:'kartu-stat' + (isAktif ? ' aktif' : ''),
        style:'--kartu-aksen:' + kd.warna + ';--kartu-bg:' + kd.warnaBg + ';',
        title: isAktif ? 'Klik untuk menutup rincian' : 'Klik untuk melihat ' + kd.nilai + ' siswa',
        onclick: () => {
          state.kartuTahfidzAktif = isAktif ? null : kd.id;
          state.batangTahfidzTerpilih = null;
          renderMonitoringAdminTahfidz(el, p);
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

  let panelRincianKartu = null;
  if (state.kartuTahfidzAktif) {
    const kd = kartuDef.find(x => x.id === state.kartuTahfidzAktif);
    if (kd) panelRincianKartu = buatPanelListSearch(kd.list, kd.judul, () => { state.kartuTahfidzAktif = null; renderMonitoringAdminTahfidz(el, p); });
  }

  // 3. Peta Sebaran Capaian Hafalan Juz 30 (Identik Grafik Batang Tahsin!)
  const kolGrafikList = dist.map((n, i) => {
    const aktifBatang = state.batangTahfidzTerpilih === i;
    return h('div', {
      class:'kol-grafik' + (aktifBatang ? ' aktif' : ''),
      title:'Klik untuk melihat rincian ' + n + ' siswa di ' + TAHAP_TAHFIDZ[i].label,
      onclick: () => {
        state.batangTahfidzTerpilih = (state.batangTahfidzTerpilih === i ? null : i);
        state.kartuTahfidzAktif = null;
        renderMonitoringAdminTahfidz(el, p);
      }
    },
      h('b', {style:'font-size:.9rem' + (aktifBatang ? ';color:var(--biru)' : ''), text:n}),
      h('div', {class:'area-batang'},
        h('div', {class:'batang-isi' + (i >= 3 ? ' quran' : ''), style:'height:' + (n ? Math.max(8, (n / maksDist) * 100) : 0) + '%'}))
    );
  });

  let panelRincianBatang = null;
  if (state.batangTahfidzTerpilih !== null && state.batangTahfidzTerpilih !== undefined) {
    const idxB = state.batangTahfidzTerpilih;
    const defB = TAHAP_TAHFIDZ[idxB];
    if (defB) {
      panelRincianBatang = buatPanelListSearch(
        siswaGrafik.filter(defB.fn),
        'Daftar Siswa Tahap ' + defB.label,
        () => { state.batangTahfidzTerpilih = null; renderMonitoringAdminTahfidz(el, p); }
      );
    }
  }

  const panelPetaSebaran = h('div', {class:'panel', style:'margin-top:20px'},
    h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px'},
      h('h2', {text:'Peta Sebaran Capaian Hafalan Juz 30'}),
      h('span', {class:'kecil', style:'color:var(--redup)'}, klsFilter ? 'Kelas ' + klsFilter : 'Semua Kelas')),
    h('p', {class:'petunjuk', text:'Klik salah satu batang grafik di bawah untuk melihat rincian siswa pada tahapan tersebut:'}),
    h('div', {class:'grafik-sebaran', style:'grid-template-columns:repeat(5,1fr)'}, kolGrafikList),
    h('div', {class:'label-grafik', style:'grid-template-columns:repeat(5,1fr)'},
      TAHAP_TAHFIDZ.map((t, i) => h('span', {
        style:'cursor:pointer;font-weight:' + (state.batangTahfidzTerpilih === i ? '800;color:var(--biru)' : 'normal'),
        text:t.label,
        onclick: () => {
          state.batangTahfidzTerpilih = (state.batangTahfidzTerpilih === i ? null : i);
          state.kartuTahfidzAktif = null;
          renderMonitoringAdminTahfidz(el, p);
        }
      }))
    ),
    panelRincianBatang
  );

  // 4. Menu Rincian (Tertutup otomatis agar tampilan clean — terbuka hanya saat diklik!)
  const guruFiltered = (p.guru || []).filter(g => !klsFilter || (g.siswa || []).some(s => s.kelas === klsFilter));
  const btnMenuPercepatan = h('button', {
    type:'button',
    class:'pill-btn' + (state.subTabMonitoringTahfidz === 'perhatian' ? ' aktif' : ''),
    style:'font-size:.9rem;padding:9px 18px;font-weight:700;display:inline-flex;align-items:center;gap:8px;border-radius:12px;cursor:pointer;' +
          (state.subTabMonitoringTahfidz === 'perhatian' ? 'background:var(--oranye-tua);color:#FFF;border:1.5px solid var(--oranye-tua);' : 'background:#FFF;border:1.5px solid var(--oranye-100);color:var(--oranye-teks);'),
    onclick: () => {
      state.subTabMonitoringTahfidz = (state.subTabMonitoringTahfidz === 'perhatian' ? null : 'perhatian');
      renderMonitoringAdminTahfidz(el, p);
    }
  },
    h('span', null, 'Perlu Percepatan'),
    h('span', {style:'font-size:.78rem;padding:2px 8px;border-radius:10px;font-weight:700;background:rgba(0,0,0,.06)'}, belumLulus.length + ' Siswa')
  );

  const btnMenuGuru = h('button', {
    type:'button',
    class:'pill-btn' + (state.subTabMonitoringTahfidz === 'guru' ? ' aktif' : ''),
    style:'font-size:.9rem;padding:9px 18px;font-weight:700;display:inline-flex;align-items:center;gap:8px;border-radius:12px;cursor:pointer;' +
          (state.subTabMonitoringTahfidz === 'guru' ? 'background:var(--biru);color:#FFF;border:1.5px solid var(--biru);' : 'background:#FFF;border:1.5px solid var(--biru-100);color:var(--biru-tua);'),
    onclick: () => {
      state.subTabMonitoringTahfidz = (state.subTabMonitoringTahfidz === 'guru' ? null : 'guru');
      renderMonitoringAdminTahfidz(el, p);
    }
  },
    h('span', null, 'Rekapitulasi Tim Guru'),
    h('span', {style:'font-size:.78rem;padding:2px 8px;border-radius:10px;font-weight:700;background:rgba(0,0,0,.06)'}, guruFiltered.length + ' Guru')
  );

  const bilahMenuSub = h('div', {
    style:'margin-top:20px;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;padding:14px 16px;background:#F8FAFC;border:1.5px dashed var(--garis);border-radius:14px'
  },
    h('span', {class:'kecil', style:'font-weight:700;color:var(--redup);text-transform:uppercase;letter-spacing:.5px;margin-right:4px'}, 'Menu Rincian' + (klsFilter ? ' (Kelas ' + klsFilter + '):' : ':')),
    btnMenuPercepatan,
    btnMenuGuru
  );

  let panelSubKonten = null;
  if (state.subTabMonitoringTahfidz === 'perhatian') {
    const sortedBelum = belumLulus.slice().sort((a, b) => {
      const aw = a.tahfidz ? a.tahfidz.lulusWajib : 0;
      const bw = b.tahfidz ? b.tahfidz.lulusWajib : 0;
      return bw - aw;
    });
    panelSubKonten = buatPanelListSearch(sortedBelum, 'Daftar Santri Perlu Percepatan Tahfidz', () => {
      state.subTabMonitoringTahfidz = null;
      renderMonitoringAdminTahfidz(el, p);
    });
  } else if (state.subTabMonitoringTahfidz === 'guru') {
    const inpCariGuru = h('input', {type:'search', class:'binaan-search-input', style:'max-width:300px', placeholder:'Cari nama guru atau murid...'});
    const tbodyGuru = h('tbody');
    const renderGuruRows = () => {
      const q = inpCariGuru.value.trim().toLowerCase();
      const filteredG = guruFiltered.filter(g => {
        if (!q) return true;
        return String(g.nama || '').toLowerCase().includes(q) ||
          String(g.idGuru || '').toLowerCase().includes(q) ||
          (g.siswa || []).some(s => String(s.nama || '').toLowerCase().includes(q));
      });
      tbodyGuru.replaceChildren(...(filteredG.length ? filteredG.map(g =>
        h('tr', null,
          h('td', null, h('strong', {text: g.nama}), h('div', {class:'kecil', text:'NIP: ' + (g.nip || '—')})),
          h('td', {style:'text-align:center'}, h('span', {class:'tag', text:(g.jumlahSiswa || 0) + ' Siswa'})),
          h('td', {style:'text-align:center;font-weight:700;color:var(--biru)'}, String(g.lulusTahfidz || 0)),
          h('td', {style:'text-align:center;font-weight:700;color:var(--hijau)'}, String(g.memenuhiSyaratKelulusan || 0)),
          h('td', {style:'text-align:center'}, (g.jumlahPendingTahfidz || 0) > 0
            ? h('span', {class:'badge-status', style:'background:#FEF3C7;color:#92400E'}, g.jumlahPendingTahfidz + ' pending')
            : '0'),
          h('td', null, h('div', {style:'display:flex;flex-wrap:wrap;gap:4px'},
            (g.siswa || []).map(s => h('span', {
              class:'status ' + (s.lulusTahfidz ? 'aktif' : 'kurang'),
              style:'font-size:.75rem;cursor:pointer',
              title: s.nama + ' (' + (s.tahfidzWajib || 0) + '/25)',
              onclick: () => bukaModalSiswaTahfidz(s.nis)
            }, s.nama.split(' ')[0]))
          ))
        )
      ) : [h('tr', null, h('td', {colspan:6, style:'text-align:center;padding:16px;color:var(--redup)'}, 'Tidak ada guru yang cocok.'))]));
    };
    inpCariGuru.addEventListener('input', debounce(renderGuruRows, 120));
    renderGuruRows();

    panelSubKonten = h('div', {class:'panel', style:'margin-top:16px;animation:fadeInDown .18s ease'},
      h('div', {style:'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px'},
        h('h2', {style:'margin:0'}, 'Rekapitulasi Pembinaan Tahfidz per Guru'),
        h('div', {style:'display:flex;gap:8px;align-items:center;flex-wrap:wrap'},
          inpCariGuru,
          h('button', {class:'tombol garis kecil', type:'button', text:'Tutup Rincian', onclick:() => { state.subTabMonitoringTahfidz = null; renderMonitoringAdminTahfidz(el, p); }})
        )
      ),
      h('div', {style:'overflow-x:auto'},
        h('table', {class:'tabel-data'},
          h('thead', null, h('tr', null, ['Guru Pembimbing','Beban Binaan','Lulus Al-Balad','Siap Lulus','Pending Tahfidz','Murid Binaan'].map(t => h('th', {text:t})))),
          tbodyGuru
        )
      )
    );
  }

  const kids = [barFilterKelas, gridKartu];
  if (panelRincianKartu) kids.push(panelRincianKartu);
  kids.push(panelPetaSebaran, bilahMenuSub);
  if (panelSubKonten) kids.push(panelSubKonten);
  el.replaceChildren(...kids);
}

function kopResmiDoc_(judul, infoFilter) {
  return [
    h('div', {class:'kop-madrasah'},
      h('img', {class:'kop-logo', src:LOGO_KEMENAG, alt:'Logo Kemenag'}),
      h('div', {class:'kop-teks'},
        h('h2', {text:'KEMENTERIAN AGAMA REPUBLIK INDONESIA'}),
        h('h3', {text:'KANTOR KEMENTERIAN AGAMA KABUPATEN GUNUNGKIDUL'}),
        h('h2', {text:'MADRASAH TSANAWIYAH NEGERI 7 GUNUNGKIDUL'}),
        h('p', {text:'Blembeman, Natah, Nglipar, Gunungkidul, Daerah Istimewa Yogyakarta'}),
        h('p', {text:'email : mtsnglipar@gmail.com ; Telepon : (0274) 2903842 ; KodePos 55852'}))),
    h('div', {class:'judul-laporan', text: judul}),
    h('div', {class:'info-pencetak', text: infoFilter})
  ];
}

function ttdResmiDoc_(res) {
  const namaP = res.namaPembimbing || 'Guru dan GTK MTsN 7 Gunungkidul';
  const nipP = res.nipPembimbing || '';
  const jabP = res.jabatanPembimbing || 'Guru Pembimbing';
  return h('div', {class:'tanda-tangan'},
    h('div', {class:'kol-ttd'},
      h('p', {text:'Mengetahui,'}),
      h('p', {text:'Kepala MTsN 7 Gunungkidul'}),
      h('div', {style:'height:60px'}),
      h('p', {style:'font-weight:700;text-decoration:underline', text:'DEDY MUSTADJAB, S.Pd.I, M.A.'}),
      h('p', {text:'NIP. 198111052005011003'})),
    h('div', {class:'kol-ttd'},
      h('p', {text:'Gunungkidul, ' + fmtTglResmi(res.hariIni)}),
      h('p', {text:jabP}),
      h('div', {style:'height:60px'}),
      h('p', {style:'font-weight:700;text-decoration:underline', text:namaP}),
      nipP && nipP !== '-' ? h('p', {text:'NIP. ' + nipP}) : null)
  );
}

function tampilLembarCetakTahfidz(el, res) {
  const rows = (res.siswa || []).map((s, i) => h('tr', null,
    h('td', {style:'text-align:center', text:i + 1}),
    h('td', {text:s.nis}),
    h('td', {text:s.nama}),
    h('td', {style:'text-align:center', text:s.kelas}),
    h('td', {text:s.namaGuru}),
    h('td', {style:'text-align:center;font-weight:700', text:s.lulusWajib + ' / 25 Surah'}),
    h('td', {style:'text-align:center', text:s.lulusJuz30 + ' / 37' + (s.juz1Terbuka ? ' (Juz 1)' : '')}),
    h('td', {text:s.terakhir ? ('QS ' + s.terakhir.namaSurah + ' (' + s.terakhir.ayatAwal + '-' + s.terakhir.ayatAkhir + ')') : '—'}),
    h('td', {style:'text-align:center;font-weight:700', text:s.lulusTahfidz ? 'LULUS AL-BALAD' : 'PERCEPATAN'})
  ));
  el.replaceChildren(
    ...kopResmiDoc_('LAPORAN PROGRES TERKINI TAHFIDZ AL-QUR\'AN (JUZ 30)', 'Tanggal Cetak: ' + fmtTglResmi(res.hariIni) + ' • Pencetak: ' + res.guruPencetak),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null, ['No','NIS','Nama Siswa','Kelas','Pembimbing','Wajib (Al-Balad)','Juz 30','Setoran Terakhir','Status'].map(t => h('th', {text:t})))),
      h('tbody', null, rows.length ? rows : [h('tr', null, h('td', {colspan:9, style:'text-align:center;padding:16px'}, 'Tidak ada data.'))])
    ),
    ttdResmiDoc_(res)
  );
}

function tampilLembarCetakBulananTahfidz(el, res) {
  const rows = (res.siswa || []).map((s, i) => h('tr', null,
    h('td', {style:'text-align:center', text:i + 1}),
    h('td', {text:s.nis}),
    h('td', {text:s.nama}),
    h('td', {style:'text-align:center', text:s.kelas}),
    h('td', {text:s.namaGuru}),
    h('td', {style:'text-align:center', text:s.wajibAwal + '/25'}),
    h('td', {style:'text-align:center;font-weight:700', text:s.wajibAkhir + '/25'}),
    h('td', {style:'text-align:center', text:'+' + s.tambahanSurah + ' surah'}),
    h('td', {style:'text-align:center', text:s.ziyadahCount + 'x / ' + s.murojaahCount + 'x'}),
    h('td', {style:'text-align:center', text:s.kelancaranDominan})
  ));
  el.replaceChildren(
    ...kopResmiDoc_('LAPORAN REKAPITULASI BULANAN TAHFIDZ AL-QUR\'AN', 'Periode: ' + res.namaBulan + ' • Pencetak: ' + res.guruPencetak),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null, ['No','NIS','Nama Siswa','Kelas','Pembimbing','Awal Bulan','Akhir Bulan','Tambah Surah','Ziyadah/Muroja\'ah','Kelancaran'].map(t => h('th', {text:t})))),
      h('tbody', null, rows.length ? rows : [h('tr', null, h('td', {colspan:10, style:'text-align:center;padding:16px'}, 'Tidak ada data.'))])
    ),
    ttdResmiDoc_(res)
  );
}

function tampilLembarCetakTahunanTahfidz(el, res) {
  const rows = (res.siswa || []).map((s, i) => h('tr', null,
    h('td', {style:'text-align:center', text:i + 1}),
    h('td', {text:s.nis}),
    h('td', {text:s.nama}),
    h('td', {style:'text-align:center', text:s.kelas}),
    h('td', {text:s.namaGuru}),
    h('td', {style:'text-align:center', text:s.juz30Awal + '/37'}),
    h('td', {style:'text-align:center;font-weight:700', text:s.juz30Akhir + '/37'}),
    h('td', {style:'text-align:center', text:'+' + s.tambahanSurah + ' surah'}),
    h('td', {style:'text-align:center', text:s.totalSetoran + 'x'}),
    h('td', {style:'text-align:center;font-weight:700', text:s.predikat})
  ));
  el.replaceChildren(
    ...kopResmiDoc_('LAPORAN REKAPITULASI SEMESTERAN / TAHUNAN TAHFIDZ AL-QUR\'AN', 'T.A. ' + res.tahunAjaran + ' • ' + res.labelSemester + ' • Pencetak: ' + res.guruPencetak),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null, ['No','NIS','Nama Siswa','Kelas','Pembimbing','Awal Periode','Akhir Periode','Penambahan','Total Setoran','Predikat'].map(t => h('th', {text:t})))),
      h('tbody', null, rows.length ? rows : [h('tr', null, h('td', {colspan:10, style:'text-align:center;padding:16px'}, 'Tidak ada data.'))])
    ),
    ttdResmiDoc_(res)
  );
}

function tampilLembarCetakStatistikTahfidz(el, res) {
  const tot = res.totalSiswa || 0;
  const pctProses = tot ? Math.round(((res.totalProses || 0) / tot) * 100) : 0;
  const pctBalad = tot ? Math.round(((res.totalLulusBalad || 0) / tot) * 100) : 0;
  const pctKhatam = tot ? Math.round(((res.totalKhatamJuz30 || 0) / tot) * 100) : 0;
  const sk = res.statusKeaktifan || {};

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
    { label: 'Aktif', ket: 'Menyetorkan hafalan/muroja\'ah dalam rentang 3 hari terakhir', jml: sk.aktif || 0 },
    { label: 'Kurang Aktif', ket: 'Setoran terakhir berada di antara 4 sampai 7 hari yang lalu', jml: sk.kurang || 0 },
    { label: 'Pasif', ket: 'Lebih dari 7 hari tanpa setoran Tahfidz', jml: sk.pasif || 0 },
    { label: 'Belum Pernah', ket: 'Belum memiliki catatan setoran Tahfidz', jml: sk.belum || 0 }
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
    const badgeStatus = s.status === 'aktif'
      ? h('span', {style:'color:#15803d;font-weight:700'}, 'Aktif')
      : h('span', {style:'color:#b45309;font-weight:700'}, 'Kurang Aktif');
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
    h('tr', null, h('td', {colspan:9, style:'text-align:center;padding:14px;color:var(--redup)'}, 'Belum ada santri dengan catatan setoran Tahfidz dalam 7 hari terakhir.'))
  ];

  const sp = res.siswaPerhatian || [];
  const barisPerhatian = sp.length ? sp.map((p, i) => h('tr', null,
    h('td', {style:'text-align:center', text: i + 1}),
    h('td', {text: p.nis}),
    h('td', {style:'font-weight:700', text: p.nama}),
    h('td', {style:'text-align:center', text: p.kelas}),
    h('td', {text: p.namaGuru}),
    h('td', {text: p.posisi}),
    h('td', {style:'text-align:center', text: p.tujuhHari + ' dari 7 hari'}),
    h('td', {style:'color:#b91c1c;font-weight:600', text: p.alasan})
  )) : [
    h('tr', null, h('td', {colspan:8, style:'text-align:center;padding:14px;color:var(--hijau);font-weight:700'}, 'Alhamdulillah, seluruh santri berada dalam progres hafalan yang baik.'))
  ];

  let infoFilter = 'Tanggal: ' + fmtTglResmi(res.hariIni) + ' \u2022 Pencetak: ' + res.guruPencetak;
  if (res.filter && res.filter.kelas) infoFilter += ' \u2022 Kelas: ' + res.filter.kelas;

  el.replaceChildren(
    ...kopResmiDoc_('LAPORAN STATISTIK JENJANG HAFALAN & KEAKTIFAN SANTRI TAHFIDZ', infoFilter),
    h('table', {class:'tabel-mini-rekap'},
      h('thead', null, h('tr', null,
        ['Total Santri Terdata','Proses (< 25 Surah)','Lulus Al-Balad (≥ 25)','Khatam Juz 30 (37/37)'].map(t => h('th', {text:t})))),
      h('tbody', null, h('tr', null,
        h('td', {text: tot + ' Siswa'}),
        h('td', {text: (res.totalProses || 0) + ' Siswa (' + pctProses + '%)'}),
        h('td', {text: (res.totalLulusBalad || 0) + ' Siswa (' + pctBalad + '%)'}),
        h('td', {text: (res.totalKhatamJuz30 || 0) + ' Siswa (' + pctKhatam + '%)'})))),

    h('h3', {style:'margin-top:16px;margin-bottom:6px;font-size:1rem;font-weight:800;color:var(--biru-tua)'}, 'I. Distribusi Santri Berdasarkan Jenjang Hafalan & Tingkat Kelas'),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['No','Jenjang Hafalan Santri','Kelas 7','Kelas 8','Kelas 9','Total Siswa','Persentase'].map(t => h('th', {text:t})))),
      h('tbody', null, barisJenjang)),

    h('h3', {style:'margin-top:20px;margin-bottom:6px;font-size:1rem;font-weight:800;color:var(--biru-tua)'}, 'II. Rekapitulasi Status Keaktifan Setoran Tahfidz (7 Hari Terakhir)'),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['Kategori Keaktifan','Parameter / Keterangan','Jumlah Santri','Persentase'].map(t => h('th', {text:t})))),
      h('tbody', null, barisKeaktifan)),

    h('h3', {style:'margin-top:20px;margin-bottom:6px;font-size:1rem;font-weight:800;color:var(--biru-tua)'}, 'III. Daftar Santri yang Terpantau Aktif Setoran Tahfidz (7 Hari Terakhir)'),
    h('p', {style:'font-size:0.8rem;color:var(--redup);margin-bottom:6px'}, 'Memuat seluruh santri yang menyetorkan hafalan/muroja\'ah dalam 7 hari terakhir: Kategori Aktif (1\u20133 hari terakhir) dan Kurang Aktif (4\u20137 hari terakhir).'),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['No','NIS','Nama Santri','Kelas','Pembimbing','Capaian Hafalan','Keaktifan (7 Hari)','Setoran Terakhir','Status Keaktifan'].map(t => h('th', {text:t})))),
      h('tbody', null, barisAktif)),

    h('h3', {style:'margin-top:20px;margin-bottom:6px;font-size:1rem;font-weight:800;color:var(--biru-tua)'}, 'IV. Daftar Santri yang Memerlukan Percepatan / Pendampingan Khusus'),
    h('p', {style:'font-size:0.8rem;color:var(--redup);margin-bottom:6px'}, 'Meliputi santri Kelas 9 yang belum lulus Al-Balad, santri pasif (> 7 hari tanpa setoran), atau yang belum pernah menyetor Tahfidz.'),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null,
        ['No','NIS','Nama Santri','Kelas','Pembimbing','Capaian Hafalan','Keaktifan (7 Hari)','Fokus / Alasan Pendampingan'].map(t => h('th', {text:t})))),
      h('tbody', null, barisPerhatian)),

    ttdResmiDoc_(res)
  );
}

function tampilLembarCetakKelulusan(el, res) {
  const rows = (res.siswa || []).map((s, i) => h('tr', null,
    h('td', {style:'text-align:center', text:i + 1}),
    h('td', {text:s.nis}),
    h('td', {text:s.nama}),
    h('td', {style:'text-align:center', text:s.kelas}),
    h('td', {text:s.namaGuru}),
    h('td', {text:(s.lulusTahsin ? 'Lulus Iqro\' 6' : '' + s.tahsinLabel)}),
    h('td', {style:'text-align:center', text:s.tahfidzWajib + '/25 Surah (' + s.tahfidzJuz30 + '/37 Juz 30)'}),
    h('td', {style:'text-align:center;font-weight:700', text:s.memenuhiSyarat ? 'LULUS' : 'BELUM LULUS'})
  ));
  el.replaceChildren(
    ...kopResmiDoc_('LAPORAN REKAPITULASI SYARAT KELULUSAN TAHSIN & TAHFIDZ', 'Standar Kelulusan: Khatam Iqro\' 6 & Hafal Minimal Surah Al-Balad (25/25) • Tanggal: ' + fmtTglResmi(res.hariIni)),
    h('table', {class:'tabel-cetak'},
      h('thead', null, h('tr', null, ['No','NIS','Nama Siswa','Kelas','Pembimbing','Tahsin','Tahfidz','Status Kelulusan'].map(t => h('th', {text:t})))),
      h('tbody', null, rows.length ? rows : [h('tr', null, h('td', {colspan:8, style:'text-align:center;padding:16px'}, 'Tidak ada data siswa sesuai filter.'))])
    ),
    ttdResmiDoc_(res)
  );
}

function tampilLembarCetakSKL(el, res) {
  const list = res.siswa || [];
  if (!list.length) {
    el.replaceChildren(h('div', {class:'panel', style:'text-align:center;padding:32px;color:var(--redup)'}, 'Belum ada siswa yang memenuhi kedua syarat kelulusan (Tahsin Khatam Iqro\' 6 dan Tahfidz 25/25 Al-Balad) pada filter ini.'));
    return;
  }
  const kartuSKL = list.map((s, idx) => {
    const kop = kopResmiDoc_('SURAT KETERANGAN MEMENUHI SYARAT KELULUSAN TAHSIN & TAHFIDZ', 'Nomor: MTsN.07/Tahsin-Tahfidz/' + String(idx + 1).padStart(3, '0') + '/' + (res.hariIni || '').slice(0, 4));
    if (kop[2]) kop[2].style.cssText = 'text-align:center;margin-top:4px;font-weight:600';
    return h('div', {
      style: (idx < list.length - 1 ? 'page-break-after:always;margin-bottom:28px;' : '') + 'border:2px solid #0f2547;padding:22px;border-radius:6px;background:#fff'
    },
      ...kop,
    h('p', {style:'margin:16px 0 10px;font-size:.95rem;line-height:1.6'}, 'Kepala Madrasah Tsanawiyah Negeri 7 Gunungkidul menerangkan bahwa peserta didik berikut:'),
    h('table', {style:'width:100%;margin:8px 0 14px;font-size:.95rem;border-collapse:collapse'},
      h('tr', null, h('td', {style:'width:180px;padding:4px 0'}, 'Nama Lengkap'), h('td', {style:'font-weight:700'}, ': ' + s.nama)),
      h('tr', null, h('td', {style:'padding:4px 0'}, 'NIS'), h('td', null, ': ' + s.nis)),
      h('tr', null, h('td', {style:'padding:4px 0'}, 'Kelas'), h('td', null, ': ' + s.kelas)),
      h('tr', null, h('td', {style:'padding:4px 0'}, 'Guru Pembimbing'), h('td', null, ': ' + s.namaGuru))
    ),
    h('p', {style:'margin:10px 0;font-size:.95rem;line-height:1.6'}, 'Telah menyelesaikan pembinaan dan dinyatakan MEMENUHI SYARAT KELULUSAN program Tahsin dan Tahfidz Al-Qur\'an MTsN 7 Gunungkidul dengan capaian:'),
    h('ul', {style:'margin:6px 0 16px 20px;line-height:1.8;font-size:.95rem'},
      h('li', null, h('strong', {text:'Tahsin Al-Qur\'an: '}), 'Lulus / Khatam Iqro\' 6 (' + s.tahsinLabel + ')'),
      h('li', null, h('strong', {text:'Tahfidz Al-Qur\'an: '}), 'Lulus Minimal Surah Al-Balad (' + s.tahfidzWajib + '/25 Surah Wajib, ' + s.tahfidzJuz30 + '/37 Juz 30' + (s.juz1Terbuka ? ', Juz 1 Terbuka' : '') + ')')
    ),
    ttdResmiDoc_({ hariIni: res.hariIni, namaPembimbing: s.namaGuru, nipPembimbing: '', jabatanPembimbing: 'Guru Pembimbing' })
  );
  });
  el.replaceChildren(...kartuSKL);
}

