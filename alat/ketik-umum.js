/*!
 * Ketik aksara langsung di halaman Dokumen aksara.terus.in (alat bersama untuk aksara yang belum punya keyboard sendiri).
 * Huruf Latin kata yang sedang diketik disimpan, lalu setiap ketukan ditulis ulang dengan mesin alih aksara halaman
 * itu, jadi aturannya selalu sama dengan halaman aksaranya: "makan" diketik huruf demi huruf, di kotak langsung tampil
 * aksaranya. ⌫ menghapus satu huruf Latin (ka → k), bukan satu aksara utuh. Shift+E atau è = é.
 * Di layar sentuh keyboard bawaan disembunyikan dan diganti keyboard aksara di layar.
 * © 2026 Mahesa Muhammad Elba
 */
(() => {
  'use strict';
  if (window.__ketikUmum) return;
  window.__ketikUmum = true;

  const $ = id => document.getElementById(id);
  const alat = document.querySelector('.alat-tulis'), daftar = $('daftar');
  if (!alat || !daftar || document.getElementById('ketik-aksara')) return;   // Sunda dan Jawa punya keyboard sendiri
  let M = null;
  try { M = Object.values(window).find(v => v && typeof v === 'object' && typeof v.alihAksara === 'function' && typeof v.balik === 'function'); } catch (e) {}
  if (!M) return;

  const NAMA = (document.title.match(/aksara ([^|·:–-]+?)(?:\s*[|·:–-]|$)/i) || [, ''])[1].trim() || 'aksara';
  const halaman = location.pathname.split('/').filter(Boolean)[0] || 'aksara';
  const KUNCI = 'aksara-' + halaman + ':ketik-aksara';
  const OPSI = { pasangan: true, spasi: true };
  const tulisAks = l => { try { return M.alihAksara(l, OPSI); } catch (e) { return l; } };
  const contohAks = document.querySelector('.kertas .aks, .aks');
  const FONT = contohAks ? getComputedStyle(contohAks).fontFamily : 'sans-serif';
  const RTL = /[\u0600-\u06FF]/.test(tulisAks('ka'));
  const sentuh = () => matchMedia('(pointer: coarse)').matches;
  const kotakBoleh = t => t && t.matches && t.matches('.blok textarea, .blok input[type=text]') && document.contains(t);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  const css = document.createElement('style');
  css.textContent = `
.ketik-aks{gap:4px}
.ketik-aks .aks-ik{font-family:${FONT};font-size:15px;line-height:1}
.ketik-aks[aria-pressed=true]{background:var(--aksen);border-color:var(--aksen);color:#fff}
body.mode-aksara .blok textarea,body.mode-aksara .blok input[type=text]{font-family:var(--sans),${FONT}}
body.mode-aksara #papan{display:none}
.kbu{position:fixed;z-index:2147483000;left:50%;transform:translateX(-50%);bottom:0;width:min(760px,100vw);background:var(--card);border:1px solid var(--line);border-bottom:0;border-radius:16px 16px 0 0;box-shadow:0 -8px 24px rgba(0,0,0,.08);padding:8px 8px calc(8px + env(safe-area-inset-bottom));user-select:none;-webkit-user-select:none;touch-action:manipulation}
.kbu[hidden]{display:none}
.kbu-atas{display:flex;align-items:center;gap:8px;margin:0 2px 6px;font:500 12px var(--sans);color:var(--soft)}
.kbu-atas .ket{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kbu-atas .ket b{color:var(--ink);font-weight:600}
.kbu-atas button{font:500 12px var(--sans);border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:4px 10px;cursor:pointer;white-space:nowrap}
.kbu-baris{display:flex;gap:4px;margin-top:4px;justify-content:center}
.kbu .t{position:relative;flex:1 1 0;min-width:0;height:56px;overflow:hidden;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--ink);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 2px;font:inherit}
.kbu .t:active{background:var(--aksen);color:#fff;border-color:var(--aksen)}
.kbu .t b{font:400 18px/1 ${FONT};white-space:nowrap;height:30px;display:flex;align-items:center}
.kbu .t small{font:500 10px/1 var(--sans);color:var(--soft)}
.kbu .t:active small{color:#fff}
.kbu .t.lebar{flex-grow:1.6}.kbu .t.spasi{flex-grow:5}
.kbu .t .ikon{font:500 13px var(--sans)}
body.ada-kbu .tulis{padding-bottom:var(--tinggi-kbu,0px)}
@media (max-width:480px){.kbu{padding-left:4px;padding-right:4px}.kbu-baris{gap:3px}.kbu .t{height:52px}.kbu .t b{font-size:15px;height:28px}.kbu-atas .petunjuk{display:none}}
@media print{.kbu{display:none}}`;
  document.head.appendChild(css);

  // ---------- Tombol di bilah alat ----------
  const tombol = document.createElement('button');
  tombol.type = 'button'; tombol.className = 'tbl ketik-aks'; tombol.id = 'ketik-aksara';
  tombol.setAttribute('aria-pressed', 'false');
  tombol.title = `Ketik langsung dalam aksara ${NAMA}: huruf Latin yang diketik langsung menjadi aksara di kotak tulisan`;
  tombol.setAttribute('aria-label', 'Ketik aksara langsung');
  tombol.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>' +
    `<span class="aks-ik" aria-hidden="true">${esc(tulisAks('a'))}</span>`;
  (alat.querySelector('.format') || alat.firstElementChild).prepend(tombol);

  // ---------- Keadaan kata yang sedang diketik ----------
  // Huruf Latin disimpan per kata. Mesin alih aksara tidak selalu bisa membaca balik aksaranya dengan tepat (Lontara
  // tidak menulis huruf mati, Jawi tidak menulis semua vokal), jadi kata hanya dilanjutkan selama kursor masih tepat di
  // ujung kata itu. Bila kursor dipindah, kata baru dimulai.
  let kini = null;   // { el, akhir, latin, aks }
  const cocok = el => kini && kini.el === el && el.selectionStart === el.selectionEnd && el.selectionStart === kini.akhir &&
    el.value.slice(kini.akhir - kini.aks.length, kini.akhir) === kini.aks;
  const kabarKata = () => { const k = papan.querySelector('.ket'); if (k) k.innerHTML = kini && kini.latin ? `Latin: <b>${esc(kini.latin)}</b>` : 'Ketik huruf Latin, aksara langsung muncul.'; };
  function tulisUlang(el, latinBaru) {
    const aksBaru = tulisAks(latinBaru);
    const ujung = el.selectionStart, awal = cocok(el) ? kini.akhir - kini.aks.length : ujung;
    el.setRangeText(aksBaru, awal, cocok(el) ? kini.akhir : el.selectionEnd, 'end');
    kini = latinBaru ? { el, akhir: awal + aksBaru.length, latin: latinBaru, aks: aksBaru } : null;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    kabarKata();
  }
  const PEMISAH = /[\s]/;
  function ketik(el, ch) {
    if (ch === 'E') ch = 'é';
    if (ch === 'è') ch = 'é'; else if (ch === 'È') ch = 'É';
    if (PEMISAH.test(ch)) { kini = null; el.setRangeText(ch, el.selectionStart, el.selectionEnd, 'end'); el.dispatchEvent(new Event('input', { bubbles: true })); kabarKata(); return; }
    tulisUlang(el, (cocok(el) ? kini.latin : '') + ch);
  }
  function hapus(el) {
    if (cocok(el) && kini.latin) { tulisUlang(el, [...kini.latin].slice(0, -1).join('')); return true; }
    return false;
  }

  // Ketikan dari keyboard fisik maupun keyboard bawaan HP yang tidak memakai komposisi
  document.addEventListener('beforeinput', e => {
    if (!aktif || !kotakBoleh(e.target)) return;
    const el = e.target;
    if (e.inputType === 'insertText' && e.data) { e.preventDefault(); for (const ch of e.data) ketik(el, ch); }
    else if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') { kini = null; }
    else if (e.inputType === 'deleteContentBackward') { if (hapus(el)) e.preventDefault(); else kini = null; }
    else kini = null;
  }, true);
  document.addEventListener('selectionchange', () => { const el = document.activeElement; if (kini && el === kini.el && !cocok(el)) { kini = null; kabarKata(); } });

  // ---------- Keyboard di layar ----------
  const papan = document.createElement('div');
  papan.className = 'kbu'; papan.hidden = true; papan.setAttribute('role', 'group'); papan.setAttribute('aria-label', 'Keyboard aksara ' + NAMA);
  document.body.appendChild(papan);
  const VOKAL = 'aiueo';
  const label = k => {
    if (k === 'é') return tulisAks('é') || 'é';
    if (/[0-9]/.test(k)) return tulisAks(k).replace(/[^\p{L}\p{M}\p{N}]/gu, '') || k;
    const h = VOKAL.includes(k) ? tulisAks(k) : tulisAks(k + 'a');
    return h && h !== k + 'a' ? h : k;
  };
  const t = (k, isi, kecil, kelas = '') => `<button type="button" class="t ${kelas}" data-k="${esc(k)}" tabindex="-1"><b${RTL ? ' dir="rtl"' : ''}>${isi}</b><small>${kecil}</small></button>`;
  const BARIS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  function gambarPapan() {
    const b = BARIS.map((r, i) => `<div class="kbu-baris">${[...r].map(k => t(k, esc(label(k)), k)).join('')}${i === 3 ? t('⌫', '<span class="ikon">⌫</span>', 'hapus', 'lebar') : ''}</div>`);
    papan.innerHTML = `<div class="kbu-atas"><span class="ket"></span><span class="petunjuk">⇧E = é · ⌫ hapus satu huruf Latin</span><button type="button" data-tutup>Sembunyikan</button><button type="button" data-selesai>Selesai</button></div>` +
      b.join('') + `<div class="kbu-baris">${t('é', esc(label('é')), 'é')}${t("'", "'", 'pemisah')}${t(' ', '<span class="ikon">spasi</span>', '', 'spasi')}${t('.', esc(tulisAks('.') || '.'), 'titik')}${t('\n', '<span class="ikon">↵</span>', 'baris', 'lebar')}</div>`;
    kabarKata();
  }
  let aktif = false, papanTampil = true, kotak = null;
  const kotakAktif = () => kotakBoleh(kotak) ? kotak : daftar.querySelector('textarea');
  function aturLetak() {
    const h = papan.hidden ? 0 : papan.offsetHeight;
    document.body.style.setProperty('--tinggi-kbu', h + 'px');
    document.body.classList.toggle('ada-kbu', !papan.hidden);
  }
  function tampilkan() {
    papan.hidden = !(aktif && papanTampil && (sentuh() || kotakBoleh(document.activeElement) || kotak));
    // Di layar sentuh keyboard bawaan disembunyikan agar tidak menutupi keyboard aksara
    daftar.querySelectorAll('textarea, input[type=text]').forEach(x => { if (aktif && sentuh() && papanTampil) x.setAttribute('inputmode', 'none'); else x.removeAttribute('inputmode'); });
    aturLetak();
  }
  function setel(on) {
    aktif = on; kini = null;
    tombol.setAttribute('aria-pressed', on);
    document.body.classList.toggle('mode-aksara', on);
    try { localStorage.setItem(KUNCI, on ? '1' : '0'); } catch (e) {}
    if (on) { papanTampil = true; gambarPapan(); }
    tampilkan();
    window.lacak?.('ketik_aksara', { nyala: on, aksara: halaman });
  }
  tombol.addEventListener('click', () => setel(!aktif));
  document.addEventListener('focusin', e => { if (kotakBoleh(e.target)) { kotak = e.target; if (aktif) tampilkan(); } });
  new MutationObserver(() => { if (aktif) tampilkan(); }).observe(daftar, { childList: true, subtree: true });
  addEventListener('resize', aturLetak);
  papan.addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); });   // fokus tetap di kotak tulisan
  papan.addEventListener('click', e => {
    if (e.target.closest('[data-selesai]')) { setel(false); return; }
    if (e.target.closest('[data-tutup]')) { papanTampil = false; tampilkan(); return; }
    const b = e.target.closest('[data-k]'); if (!b) return;
    const x = kotakAktif(); if (!x) return;
    x.focus({ preventScroll: true });
    const k = b.dataset.k;
    if (k === '⌫') {
      if (!hapus(x)) {
        const a = x.selectionStart, z = x.selectionEnd;
        if (a !== z) x.setRangeText('', a, z, 'end');
        else if (a > 0) { const kiri = [...x.value.slice(0, a)]; kiri.pop(); const p = kiri.join('').length; x.setRangeText('', p, a, 'end'); }
        x.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return;
    }
    ketik(x, k);
  });

  let awal = false; try { awal = localStorage.getItem(KUNCI) === '1'; } catch (e) {}
  if (awal) setel(true);
  window.KetikUmum = { ketik, hapus, get latin() { return kini ? kini.latin : ''; } };
})();
