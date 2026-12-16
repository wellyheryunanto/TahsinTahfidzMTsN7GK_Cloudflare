// ============================================================
// SETORAN CEPAT HALAQAH UNTUK ADMIN (TAHSIN & TAHFIDZ)
// ============================================================

function buatSearchSelect(opsiList, nilaiAwal, placeholder, onPilih, lebarCss) {
  let list = Array.isArray(opsiList) ? opsiList : [];
  let curVal = (nilaiAwal !== undefined && nilaiAwal !== null) ? String(nilaiAwal) : '';
  const wrap = h('div', {class:'ss-wrap', style: lebarCss || ''});
  const inp = h('input', {type:'text', class:'ss-inp', placeholder: placeholder || 'Ketik untuk mencari...', autocomplete:'off'});
  const menu = h('div', {class:'ss-menu', hidden:true});

  const cariOpsi = v => list.find(o => String(o.value) === String(v));
  const syncLabel = () => {
    const o = cariOpsi(curVal);
    inp.value = o ? o.label : '';
  };
  syncLabel();

  const renderMenu = (kata) => {
    const q = String(kata || '').trim().toLowerCase();
    const hasil = q
      ? list.filter(o => (o.search || o.label || '').toLowerCase().includes(q))
      : list;
    menu.replaceChildren(...(hasil.length
      ? hasil.slice(0, 60).map(o => {
          const btn = h('button', {
            type:'button',
            class:'ss-opt' + (String(o.value) === String(curVal) ? ' aktif' : ''),
            text: o.label
          });
          btn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            curVal = String(o.value);
            syncLabel();
            menu.hidden = true;
            wrap.dispatchEvent(new Event('change'));
            if (onPilih) onPilih(curVal, o);
          });
          return btn;
        })
      : [h('div', {class:'kecil', style:'padding:8px 10px;color:var(--redup)'}, 'Tidak ditemukan')]
    ));
  };

  inp.addEventListener('focus', () => {
    inp.value = '';
    renderMenu('');
    menu.hidden = false;
  });
  inp.addEventListener('input', () => {
    renderMenu(inp.value);
    menu.hidden = false;
  });
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const firstBtn = menu.querySelector('.ss-opt');
      if (firstBtn && !menu.hidden) {
        e.preventDefault();
        firstBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        inp.blur();
      }
    } else if (e.key === 'Escape') {
      menu.hidden = true;
      syncLabel();
      inp.blur();
    }
  });
  inp.addEventListener('blur', () => {
    setTimeout(() => { menu.hidden = true; syncLabel(); }, 140);
  });

  wrap.append(inp, menu);
  wrap.getValue = () => curVal;
  wrap.setValue = (v) => { curVal = (v !== undefined && v !== null) ? String(v) : ''; syncLabel(); };
  wrap.setOptions = (newList, newVal) => {
    list = Array.isArray(newList) ? newList : [];
    if (newVal !== undefined) curVal = String(newVal);
    syncLabel();
  };
  Object.defineProperty(wrap, 'value', {
    get: () => curVal,
    set: (v) => { curVal = (v !== undefined && v !== null) ? String(v) : ''; syncLabel(); }
  });
  wrap.inpEl = inp;
  return wrap;
}

function _halDoneKey(mode, tgl) { return 'halaqah_done_' + mode + '_' + (tgl || ''); }
function _halDraftKey(mode, tgl) { return 'halaqah_draft_' + mode + '_' + (tgl || ''); }
function _getDoneTodaySet(mode, tgl) {
  try {
    const raw = localStorage.getItem(_halDoneKey(mode, tgl));
    return new Set(raw ? JSON.parse(raw) : []);
  } catch (e) { return new Set(); }
}
function _markDoneToday(mode, tgl, nisList) {
  try {
    const set = _getDoneTodaySet(mode, tgl);
    (nisList || []).forEach(n => set.add(String(n)));
    localStorage.setItem(_halDoneKey(mode, tgl), JSON.stringify(Array.from(set)));
  } catch (e) {}
}
function _getDraftMap(mode, tgl) {
  try {
    const raw = localStorage.getItem(_halDraftKey(mode, tgl));
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
}
function _saveDraftItem(mode, tgl, nis, data) {
  try {
    const map = _getDraftMap(mode, tgl);
    map[String(nis)] = data;
    localStorage.setItem(_halDraftKey(mode, tgl), JSON.stringify(map));
  } catch (e) {}
}
function _clearDraftMap(mode, tgl) {
  try { localStorage.removeItem(_halDraftKey(mode, tgl)); } catch (e) {}
}
function _autoSelectNum(inp) {
  inp.addEventListener('focus', () => { try { inp.select(); } catch (e) {} });
  return inp;
}
function _buatCatatanChips(inpCat, onPick) {
  const chips = ['Perbaiki makhraj', 'Mad kurang panjang', 'Ulangi besok', 'Rekap manual guru'];
  return h('div', {class:'halaqah-chip-wrap'},
    chips.map(txt => h('button', {
      type:'button', class:'halaqah-chip', text:'+ ' + txt,
      onclick: () => {
        inpCat.value = inpCat.value.trim() ? (inpCat.value.trim() + '; ' + txt) : txt;
        if (onPick) onPick();
      }
    }))
  );
}

function renderHalaqahAdmin(el, p) {
  const isTahfidz = state.modeApp === 'tahfidz';
  const modeKey = isTahfidz ? 'tahfidz' : 'tahsin';
  const hariIni = p.hariIni || state.hariIni || '';
  const semuaSiswa = (p.siswa || []).filter(s => String(s.aktif || 'Ya').toLowerCase() !== 'tidak');
  const daftarGuru = (p.guru || []).slice().sort((a, b) => String(a.nama || '').localeCompare(String(b.nama || '')));
  const daftarKelas = Array.from(new Set(semuaSiswa.map(s => s.kelas).filter(Boolean))).sort(bandingKelas);

  if (state.adminHalaqahGuru === undefined) {
    state.adminHalaqahGuru = daftarGuru.length ? daftarGuru[0].idGuru : '';
  }
  if (state.adminHalaqahKelas === undefined) state.adminHalaqahKelas = '';
  if (state.adminHalaqahCari === undefined) state.adminHalaqahCari = '';
  if (state.adminHalaqahHideDone === undefined) state.adminHalaqahHideDone = false;

  const opsiGuru = [{ value:'', label:'-- Semua Guru Pembimbing --', search:'semua guru' }].concat(
    daftarGuru.map(g => ({ value: g.idGuru, label: g.nama + ' (' + (g.jumlahSiswa || 0) + ' siswa)', search: g.nama + ' ' + g.idGuru }))
  );
  const selGuru = buatSearchSelect(opsiGuru, state.adminHalaqahGuru, 'Cari guru pembimbing...', () => renderDaftarHalaqah(), 'max-width:290px');
  const opsiKelas = [{ value:'', label:'Semua Kelas', search:'semua kelas' }].concat(
    daftarKelas.map(k => ({ value: k, label: 'Kelas ' + k, search: 'kelas ' + k }))
  );
  const selKelas = buatSearchSelect(opsiKelas, state.adminHalaqahKelas || '', 'Cari kelas...', () => renderDaftarHalaqah(), 'max-width:170px');
  const inpCari = h('input', {type:'search', class:'input', style:'max-width:230px', placeholder:'Cari nama / NIS...', value: state.adminHalaqahCari});
  const chkHideDone = h('input', {type:'checkbox', checked: !!state.adminHalaqahHideDone});

  const wadahHalaqah = h('div', {style:'margin-top:14px'});

  const renderDaftarHalaqah = () => {
    const idG = selGuru.getValue();
    const kls = selKelas.value;
    const q = inpCari.value.trim().toLowerCase();
    const hideDone = chkHideDone.checked;
    state.adminHalaqahGuru = idG;
    state.adminHalaqahKelas = kls;
    state.adminHalaqahCari = inpCari.value;
    state.adminHalaqahHideDone = hideDone;

    if (!idG && !kls && !q) {
      wadahHalaqah.replaceChildren(
        h('div', {class:'panel', style:'text-align:center;padding:28px;color:var(--redup)'},
          'Pilih ', h('strong', null, 'Guru Pembimbing'), ' atau ', h('strong', null, 'Kelas'), ' (atau ketik nama siswa) di atas untuk menampilkan lembar Setoran Cepat Halaqah.')
      );
      return;
    }

    const doneSet = _getDoneTodaySet(modeKey, hariIni);
    const draftMap = _getDraftMap(modeKey, hariIni);
    const isSiswaDoneToday = (s) => {
      if (doneSet.has(String(s.nis))) return true;
      if (isTahfidz && s.tahfidz && s.tahfidz.terakhir && s.tahfidz.terakhir.tanggal === hariIni) return true;
      return false;
    };

    const tersaringSemua = semuaSiswa.filter(s => {
      if (idG && s.idGuru !== idG) return false;
      if (kls && s.kelas !== kls) return false;
      if (q && !String(s.nama || '').toLowerCase().includes(q) && !String(s.nis || '').toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => bandingKelas(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

    const tersaring = hideDone ? tersaringSemua.filter(s => !isSiswaDoneToday(s)) : tersaringSemua;

    if (!tersaring.length) {
      wadahHalaqah.replaceChildren(
        h('div', {class:'panel', style:'text-align:center;padding:28px;color:var(--redup)'},
          tersaringSemua.length && hideDone
            ? 'Semua siswa pada filter ini sudah diinput hari ini.'
            : 'Tidak ada siswa aktif yang sesuai filter.')
      );
      return;
    }

    let _hadirCount = 0, _absenCount = 0;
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

    const refT = p.refTahfidz || { juz30: [], juz1: [] };

    tersaring.forEach(s => {
      const dr = draftMap[String(s.nis)] || null;
      const doneToday = isSiswaDoneToday(s);
      const chk = h('input', {type:'checkbox', checked: dr ? (dr.terpilih !== false) : true, class:'halaqah-chk', title:'Hadir'});
      const rowDiv = h('div', {class:'halaqah-row' + (dr ? ' is-edited' : '') + (chk.checked ? '' : ' is-absen')});
      rowDiv._isHadir = chk.checked;
      rowDiv.chkSiswa = chk;

      const badgeDone = doneToday ? h('span', {class:'halaqah-badge-done', text:'Selesai hari ini'}) : null;
      const badgeEdit = h('span', {class:'halaqah-badge-edit', text:'● Diubah', style:'display:' + (dr ? 'inline-block' : 'none')});
      const markEdited = () => {
        rowDiv.classList.add('is-edited');
        badgeEdit.style.display = 'inline-block';
        if (rowDiv.ambilData) _saveDraftItem(modeKey, hariIni, s.nis, rowDiv.ambilData());
      };

      if (isTahfidz) {
        const rt = s.tahfidz || { lulusWajib: 0, juz1Terbuka: false, saranSurah: { juz: 30, no: 114, maksAyat: 6 } };
        const saran = rt.saranSurah || { juz: 30, no: 114, maksAyat: 6 };
        const inpAw = _autoSelectNum(h('input', {type:'number', min:1, class:'tf-ay-inp'}));
        const inpAk = _autoSelectNum(h('input', {type:'number', min:1, class:'tf-ay-inp'}));
        const chkTuntas = h('input', {type:'checkbox', checked: dr ? (dr.tuntasSurah !== false) : true, title:'Tuntas Surah'});

        const semuaPilihan = [];
        if (rt.juz1Terbuka) (refT.juz1 || []).forEach(it => semuaPilihan.push({ juz: 1, no: it.no, nama: 'Juz 1: ' + it.nama, maksAyat: it.maksAyat }));
        (refT.juz30 || []).forEach(it => semuaPilihan.push({ juz: 30, no: it.no, nama: it.no + '. ' + it.nama, maksAyat: it.maksAyat }));

        const opsiSurah = semuaPilihan.map(it => ({ value: it.juz + ':' + it.no, label: it.nama, search: it.no + ' ' + it.nama, data: it }));
        const tVal = dr ? ((dr.juz || 30) + ':' + (dr.nomorSurah || 114)) : ((saran.juz || 30) + ':' + (saran.no || 114));
        const initVal = opsiSurah.some(o => o.value === tVal) ? tVal : (opsiSurah[0] ? opsiSurah[0].value : '30:114');

        const getCur = () => {
          const [jz, no] = (selSurah.getValue() || '30:114').split(':').map(Number);
          return semuaPilihan.find(it => it.juz === jz && it.no === no) || semuaPilihan[0] || { juz: 30, no: 114, maksAyat: 6 };
        };

        const selSurah = buatSearchSelect(opsiSurah, initVal, 'Cari surah...', () => {
          const c = getCur();
          inpAw.max = c.maksAyat; inpAk.max = c.maksAyat; inpAw.value = 1; inpAk.value = c.maksAyat;
          markEdited();
        }, 'min-width:155px;max-width:210px');

        const c0 = getCur();
        inpAw.max = c0.maksAyat; inpAk.max = c0.maksAyat;
        inpAw.value = dr ? (dr.ayatAwal || 1) : (saran.ayatMulai || 1);
        inpAk.value = dr ? (dr.ayatAkhir || c0.maksAyat) : c0.maksAyat;
        inpAw.addEventListener('change', markEdited);
        inpAk.addEventListener('change', markEdited);
        chkTuntas.addEventListener('change', markEdited);

        let kelVal = (dr && dr.kelancaran) ? dr.kelancaran : 'Mutqin';
        const kelDefs = [{v:'Mutqin',t:'Mutqin',bg:'#16a34a'},{v:'Lancar',t:'Lancar',bg:'#2563eb'},{v:'Perlu diulang',t:'Ulang',bg:'#dc2626'}];
        const kelBtns = kelDefs.map(opt => {
          const b = h('button', {type:'button', text:opt.t});
          const applyStyle = (on) => { b.style.background = on ? opt.bg : 'var(--putih)'; b.style.color = on ? '#fff' : 'var(--redup)'; b.style.borderColor = on ? opt.bg : 'var(--garis)'; };
          applyStyle(opt.v === kelVal);
          b.onclick = () => { kelVal = opt.v; kelBtns.forEach((x, idx) => { const o2 = kelDefs[idx]; const on = o2.v === kelVal; x.style.background = on ? o2.bg : 'var(--putih)'; x.style.color = on ? '#fff' : 'var(--redup)'; x.style.borderColor = on ? o2.bg : 'var(--garis)'; }); markEdited(); };
          return b;
        });
        const kelWrap = h('div', {class:'halaqah-kel'}, ...kelBtns);

        const inpCat = h('input', {type:'text', placeholder:'Catatan (opsional)', value: (dr && dr.catatan) ? dr.catatan : ''});
        inpCat.addEventListener('input', markEdited);
        const catWrap = h('div', {class:'halaqah-cat-wrap'}, inpCat, _buatCatatanChips(inpCat, markEdited));
        let catOpen = !!(dr && dr.catatan);
        if (catOpen) { catWrap.style.maxHeight = '110px'; catWrap.style.opacity = '1'; }
        const catBtn = h('button', {type:'button', class:'halaqah-cat-btn', text:'Catatan'});
        catBtn.onclick = () => { catOpen = !catOpen; catWrap.style.maxHeight = catOpen ? '110px' : '0'; catWrap.style.opacity = catOpen ? '1' : '0'; };

        const namaRow = h('div', {class:'halaqah-nama'},
          h('strong', {text: s.nama, title: s.nama}),
          h('span', {class:'halaqah-kls', text: s.kelas}),
          h('span', {class:'halaqah-pos', text: rt.lulusWajib + '/25'}),
          badgeDone,
          badgeEdit,
          h('button', {type:'button', class:'tautan', style:'font-size:.74rem;color:var(--biru);text-decoration:underline;cursor:pointer;padding:0 4px', text:'Multi', title:'Pilih banyak surah sekaligus', onclick:() => bukaModalSiswaTahfidz(s.nis, true)})
        );
        const controls = h('div', {class:'halaqah-controls tf-halaqah-controls'},
          selSurah,
          h('div', {class:'tf-halaqah-ayat'}, h('span', null, 'Ay:'), inpAw, h('span', null, '–'), inpAk),
          h('label', {class:'tf-tuntas-lbl'}, chkTuntas, 'Tuntas')
        );
        const bodyEl = h('div', {class:'halaqah-body'}, namaRow, controls, kelWrap, catBtn, catWrap);
        if (!chk.checked) { bodyEl.style.opacity = '0.4'; bodyEl.style.pointerEvents = 'none'; }
        rowDiv.append(h('div', {class:'halaqah-row-inner'}, chk, bodyEl));
        chk.onchange = () => { rowDiv._isHadir = chk.checked; rowDiv.classList.toggle('is-absen', !chk.checked); bodyEl.style.opacity = chk.checked ? '1' : '0.4'; bodyEl.style.pointerEvents = chk.checked ? '' : 'none'; updateCounter(); markEdited(); };
        rowDiv.ambilData = () => {
          const c = getCur();
          return { nis: s.nis, terpilih: chk.checked, tanggal: hariIni, tipe: 'Ziyadah', juz: c.juz, nomorSurah: c.no, ayatAwal: Number(inpAw.value), ayatAkhir: Number(inpAk.value), tuntasSurah: chkTuntas.checked, kelancaran: kelVal, catatan: inpCat.value };
        };
      } else {
        // Mode Tahsin Admin: Dropdown pilih Jilid 1-6 / Al-Qur'an langsung + Searchable Surah (114 surah)
        const nextPos = hitungNextIqro(s.level, s.khatamIqro);
        const isQuranLevel = s.level && s.level.tahap === 'quran';
        let curMode = dr ? (dr.jenis === "Al-Qur'an" ? 'quran' : String(dr.jilid || 1)) : ((nextPos.isQuran || isQuranLevel) ? 'quran' : String(nextPos.jilid || 1));
        let curHal = dr && dr.halaman ? Number(dr.halaman) : (nextPos.hal || 1);

        const selJilid = h('select', {class:'adm-jilid-sel', title:'Pilih Jilid / Al-Qur\'an'},
          [1, 2, 3, 4, 5, 6].map(j => h('option', {value:String(j), text:"Iqro' " + j})),
          h('option', {value:'quran', text:"Al-Qur'an"})
        );
        selJilid.value = curMode;

        const namaRow = h('div', {class:'halaqah-nama'}, h('strong', {text: s.nama, title: s.nama}), h('span', {class:'halaqah-kls', text: s.kelas}), badgeDone, badgeEdit, selJilid);

        let kelVal = (dr && dr.kelancaran) ? dr.kelancaran : 'Lancar';
        const kelDefs = [{v:'Lancar',t:'Lancar',bg:'#16a34a'},{v:'Cukup lancar',t:'Cukup',bg:'#d97706'},{v:'Perlu diulang',t:'Ulang',bg:'#dc2626'}];
        const kelBtns = kelDefs.map(opt => {
          const b = h('button', {type:'button', text:opt.t});
          const applyStyle = (on) => { b.style.background = on ? opt.bg : 'var(--putih)'; b.style.color = on ? '#fff' : 'var(--redup)'; b.style.borderColor = on ? opt.bg : 'var(--garis)'; };
          applyStyle(opt.v === kelVal);
          b.onclick = () => { kelVal = opt.v; kelBtns.forEach((x, idx) => { const o2 = kelDefs[idx]; const on = o2.v === kelVal; x.style.background = on ? o2.bg : 'var(--putih)'; x.style.color = on ? '#fff' : 'var(--redup)'; x.style.borderColor = on ? o2.bg : 'var(--garis)'; }); markEdited(); };
          return b;
        });
        const kelWrap = h('div', {class:'halaqah-kel'}, ...kelBtns);

        const inpCat = h('input', {type:'text', placeholder:'Catatan (opsional)', value: (dr && dr.catatan) ? dr.catatan : ''});
        inpCat.addEventListener('input', markEdited);
        const catWrap = h('div', {class:'halaqah-cat-wrap'}, inpCat, _buatCatatanChips(inpCat, markEdited));
        let catOpen = !!(dr && dr.catatan);
        if (catOpen) { catWrap.style.maxHeight = '110px'; catWrap.style.opacity = '1'; }
        const catBtn = h('button', {type:'button', class:'halaqah-cat-btn', text:'Catatan'});
        catBtn.onclick = () => { catOpen = !catOpen; catWrap.style.maxHeight = catOpen ? '110px' : '0'; catWrap.style.opacity = catOpen ? '1' : '0'; };

        const controlsWrap = h('div', {class:'halaqah-controls'});
        const refData = state.ref;
        const getMaks = no => (refData && refData.ayat) ? (refData.ayat[no - 1] || 999) : 999;

        let curSurah = (dr && dr.surah) ? parseInt(dr.surah, 10) : ((s.level && s.level.nomorSurah) ? parseInt(s.level.nomorSurah, 10) : 1);
        let curAyat = (dr && dr.ayat) ? parseInt(dr.ayat, 10) : ((s.level && s.level.ayat) ? parseInt(s.level.ayat, 10) : 1);
        if (!curSurah || curSurah < 1) curSurah = 1;
        if (!curAyat || curAyat < 1) curAyat = 1;

        const opsiSurah114 = (refData && refData.surah ? refData.surah : []).map((nm, idx) => ({
          value: String(idx + 1),
          label: (idx + 1) + '. ' + nm,
          search: (idx + 1) + ' ' + nm
        }));

        const renderControlsTahsin = () => {
          if (curMode === 'quran') {
            const juzLabel = h('span', {class:'halaqah-juz'});
            const ayatInput = _autoSelectNum(h('input', {type:'number', min:1, style:'width:52px'}));
            const selSurahQ = buatSearchSelect(opsiSurah114, String(curSurah), 'Cari surah...', (val) => {
              curSurah = parseInt(val, 10) || 1;
              curAyat = 1;
              refreshQ();
              markEdited();
            }, 'min-width:140px;max-width:175px');

            const refreshQ = () => {
              const maks = getMaks(curSurah);
              if (curAyat > maks) curAyat = maks;
              ayatInput.value = curAyat; ayatInput.max = maks;
              juzLabel.textContent = 'J' + ((refData && refData.juz) ? juzDari(refData, curSurah, curAyat) : '?');
            };
            refreshQ();
            const stepAyat = d => {
              curAyat = (parseInt(ayatInput.value, 10) || curAyat) + d;
              const maks = getMaks(curSurah);
              if (curAyat > maks) { if (curSurah < 114) { curSurah++; curAyat = 1; selSurahQ.setValue(String(curSurah)); } else curAyat = maks; }
              else if (curAyat < 1) { if (curSurah > 1) { curSurah--; curAyat = getMaks(curSurah); selSurahQ.setValue(String(curSurah)); } else curAyat = 1; }
              refreshQ();
              markEdited();
            };
            ayatInput.onchange = () => { curAyat = Math.max(1, Math.min(getMaks(curSurah), parseInt(ayatInput.value, 10) || 1)); refreshQ(); markEdited(); };
            rowDiv.stepNaik1 = () => stepAyat(1);

            controlsWrap.replaceChildren(
              h('div', {style:'display:flex;align-items:center;gap:6px;flex-wrap:wrap'},
                selSurahQ,
                h('div', {class:'halaqah-step', style:'gap:4px'},
                  juzLabel,
                  h('button', {type:'button', text:'−', onclick:() => stepAyat(-1)}),
                  ayatInput,
                  h('button', {type:'button', text:'+', onclick:() => stepAyat(1)})
                )
              )
            );
            rowDiv.ambilData = () => ({
              terpilih: chk.checked, nis: s.nis, jenis: "Al-Qur'an", jilid: '', halaman: '',
              surah: String(curSurah), ayat: String(parseInt(ayatInput.value, 10) || curAyat),
              kelancaran: kelVal, catatan: inpCat.value, tanggal: hariIni,
              sumber: 'Madrasah', statusVerifikasi: 'Disetujui', catatanGuru: inpCat.value
            });
          } else {
            let curJilid = Number(curMode) || 1;
            const halInput = _autoSelectNum(h('input', {type:'number', min:1, max:32, value: curHal}));
            const stepHal = d => {
              curHal = (parseInt(halInput.value, 10) || curHal) + d;
              if (curHal > 32) {
                if (curJilid < 6) { curJilid++; curMode = String(curJilid); selJilid.value = curMode; curHal = 1; }
                else curHal = 32;
              } else if (curHal < 1) {
                if (curJilid > 1) { curJilid--; curMode = String(curJilid); selJilid.value = curMode; curHal = 32; }
                else curHal = 1;
              }
              halInput.value = curHal;
              markEdited();
            };
            halInput.onchange = () => { curHal = Math.max(1, Math.min(32, parseInt(halInput.value, 10) || 1)); halInput.value = curHal; markEdited(); };
            rowDiv.stepNaik1 = () => stepHal(1);
            controlsWrap.replaceChildren(
              h('div', {class:'halaqah-step'}, h('span', {class:'lbl', text:'Hal'}),
                h('button', {type:'button', text:'−', onclick:() => stepHal(-1)}), halInput, h('button', {type:'button', text:'+', onclick:() => stepHal(1)}))
            );
            rowDiv.ambilData = () => ({
              terpilih: chk.checked, nis: s.nis, jenis: "Iqro'",
              jilid: Number(selJilid.value) || curJilid,
              halaman: Math.max(1, Math.min(32, parseInt(halInput.value, 10) || curHal)),
              kelancaran: kelVal, catatan: inpCat.value, tanggal: hariIni,
              sumber: 'Madrasah', statusVerifikasi: 'Disetujui', catatanGuru: inpCat.value
            });
          }
        };

        selJilid.onchange = () => {
          curMode = selJilid.value;
          if (curMode !== 'quran') curHal = 1;
          renderControlsTahsin();
          markEdited();
        };
        renderControlsTahsin();

        const bodyEl = h('div', {class:'halaqah-body'}, namaRow, controlsWrap, kelWrap, catBtn, catWrap);
        if (!chk.checked) { bodyEl.style.opacity = '0.4'; bodyEl.style.pointerEvents = 'none'; }
        rowDiv.append(h('div', {class:'halaqah-row-inner'}, chk, bodyEl));
        chk.onchange = () => { rowDiv._isHadir = chk.checked; rowDiv.classList.toggle('is-absen', !chk.checked); bodyEl.style.opacity = chk.checked ? '1' : '0.4'; bodyEl.style.pointerEvents = chk.checked ? '' : 'none'; updateCounter(); markEdited(); };
      }
      listRow.push(rowDiv);
    });

    const btnNaikSemua = !isTahfidz ? h('button', {
      type:'button', class:'tombol kecil garis',
      style:'font-size:.74rem;padding:4px 10px;min-height:0',
      text:'+1 Hal/Ayat (Hadir)',
      title:'Naikkan 1 halaman/ayat untuk semua siswa yang dicentang hadir',
      onclick: () => {
        let cnt = 0;
        listRow.forEach(r => { if (r._isHadir && r.stepNaik1) { r.stepNaik1(); cnt++; } });
        toast('Berhasil menaikkan +1 untuk ' + cnt + ' siswa hadir.');
      }
    }) : null;

    const adaDraft = Object.keys(draftMap).length > 0;
    const btnResetDraft = adaDraft ? h('button', {
      type:'button', class:'tautan',
      style:'font-size:.74rem;color:#dc2626;text-decoration:underline;cursor:pointer',
      text:'Reset Draft',
      onclick: () => {
        if (!confirm('Hapus draft isian sementara yang belum disimpan?')) return;
        _clearDraftMap(modeKey, hariIni);
        renderDaftarHalaqah();
      }
    }) : null;

    const btnSemuaBatal = h('button', {
      type:'button', class:'tautan',
      style:'font-size:.75rem;text-decoration:underline;cursor:pointer',
      text:'Semua / Batal',
      onclick: () => {
        const chks = listRow.map(r => r.chkSiswa).filter(Boolean);
        const all = chks.every(c => c.checked);
        chks.forEach(c => { c.checked = !all; c.dispatchEvent(new Event('change')); });
      }
    });

    btnSimpanSemua = h('button', {
      type:'button', class:'tombol blok-penuh',
      onclick: async () => {
        const kumpulan = listRow.map(r => r.ambilData()).filter(d => d.terpilih);
        if (!kumpulan.length) { toast('Pilih minimal satu siswa untuk disimpan.'); return; }
        try {
          busy(true);
          const apiFn = isTahfidz ? 'apiBatchSetoranTahfidzMadrasah' : 'apiBatchSetoranMadrasah';
          const q = await run(apiFn, state.identitas.NIP || state.identitas.ID_Guru, state.sandi, kumpulan);
          _markDoneToday(modeKey, hariIni, kumpulan.map(d => d.nis));
          _clearDraftMap(modeKey, hariIni);
          toast('Tersimpan: ' + kumpulan.length + ' hadir (' + (isTahfidz ? 'Tahfidz' : 'Tahsin') + ')');
          tampilAdmin(q);
        } catch (e) { toast(e.message); }
        finally { busy(false); }
      }
    });
    updateCounter();

    wadahHalaqah.replaceChildren(
      h('div', {class:'halaqah-panel'},
        h('div', {class:'panel'},
          h('div', {class:'halaqah-head'},
            h('h2', {text:'Setoran Halaqah ' + (isTahfidz ? 'Tahfidz' : 'Tahsin')}),
            h('span', {class:'kecil', text: listRow.length + ' siswa tampil'})
          ),
          h('div', {class:'halaqah-toolbar'},
            spanHadir, spanAbsen,
            btnNaikSemua,
            h('div', {style:'margin-left:auto;display:flex;align-items:center;gap:10px'}, btnResetDraft, btnSemuaBatal)
          ),
          h('div', null, ...listRow),
          h('div', {class:'halaqah-aksi aksi'}, btnSimpanSemua)
        )
      )
    );
  };

  selKelas.addEventListener('change', renderDaftarHalaqah);
  inpCari.addEventListener('input', debounce(renderDaftarHalaqah, 140));
  chkHideDone.addEventListener('change', renderDaftarHalaqah);

  el.replaceChildren(
    h('div', {class:'panel'},
      h('h3', {style:'margin:0 0 10px'}, 'Percepatan Setoran Halaqah oleh Admin (' + (isTahfidz ? 'Mode Tahfidz' : 'Mode Tahsin') + ')'),
      h('div', {style:'display:flex;flex-wrap:wrap;gap:10px;align-items:center'},
        selGuru,
        selKelas,
        inpCari,
        h('label', {style:'display:inline-flex;align-items:center;gap:6px;font-size:.8rem;font-weight:600;color:var(--ink);cursor:pointer;white-space:nowrap'}, chkHideDone, 'Sembunyikan yang sudah input hari ini')
      )
    ),
    wadahHalaqah
  );
  renderDaftarHalaqah();
}

