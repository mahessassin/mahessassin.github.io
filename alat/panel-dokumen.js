// Mode tanpa panel untuk halaman Dokumen aksara.terus.in (alat bersama).
// Panel Tulis yang asli tidak ditiru: saat disembunyikan, panel itu dijadikan bilah ramping di bawah
// yang hanya memuat bagian yang dipilih di kertas, jadi semua fungsi halaman (ketik, format, urung, keyboard aksara) tetap jalan.
// Juga merapikan bilah atas di layar selebar laptop kecil.
(() => {
  if (window.__panelDokumen) return;
  window.__panelDokumen = true;

  const mulai = () => {
    const $ = id => document.getElementById(id);
    const tulis = $('tulis'), kertas = $('kertas'), hasil = $('hasil'), kanan = document.querySelector('.bilah .kanan');
    if (!tulis || !kertas || !hasil || !kanan) return;
    const root = document.documentElement;
    const baca = () => { try { return localStorage.getItem('dok-tanpa-panel') === '1'; } catch (e) { return false; } };
    const simpan = v => { try { localStorage.setItem('dok-tanpa-panel', v ? '1' : '0'); } catch (e) {} };
    const LEBAR = '(min-width:901px)';
    const tinggiKb = 'max(var(--tinggi-kb,0px),var(--tinggi-kbu,0px),var(--tinggi-papan,0px))';

    const gaya = document.createElement('style');
    gaya.textContent = `
/* Bilah atas: jangan sampai teks terpotong atau menempel di layar laptop kecil */
.bilah .hitung-kata{margin-left:4px}
@media (max-width:1240px){.status .lbl-status{display:none}.tbl .lbl-lebar{display:none}}
@media (max-width:1100px){.bilah h1{font-size:17px}}
.pd-tombol svg .pd-isi{transition:opacity .15s}
html.tanpa-panel .pd-tombol svg .pd-isi{opacity:0}
.pd-nav{display:none}
@media (max-width:900px){.pd-tombol{display:none!important}}
@media ${LEBAR}{
  html.tanpa-panel main.ruang{grid-template-columns:minmax(0,1fr)}
  html.tanpa-panel .hasil{padding-bottom:calc(var(--pd-tinggi,120px) + 48px + ${tinggiKb})}
  html.tanpa-panel .tulis{position:fixed;z-index:60;left:50%;transform:translateX(-50%);bottom:calc(16px + ${tinggiKb});width:min(760px,calc(100vw - 32px));max-height:min(46vh,460px);overflow:auto;border:1px solid var(--line);border-radius:18px;background:var(--bg);box-shadow:0 22px 50px -18px rgba(40,22,14,.5);padding:0 12px 12px!important}
  html.tanpa-panel .tulis .alat-tulis{padding:8px 0 6px;background:var(--bg);gap:6px}
  html.tanpa-panel .tulis .alat-tulis>:not(.format):not(#papan):not(.panel-cari):not(#sisip-e):not(#ketik-aksara):not(.pd-nav),
  html.tanpa-panel .tulis .tambah,
  html.tanpa-panel .tulis .blok:not(.fokus){display:none!important}
  html.tanpa-panel .tulis .blok.fokus{margin:0}
  html.tanpa-panel .tulis .blok.fokus textarea{max-height:24vh}
  html.tanpa-panel .pd-nav{display:flex;align-items:center;gap:6px;margin-left:auto;order:50;flex:0 0 auto}
  html.tanpa-panel .tulis .alat-tulis>#papan{order:60}
  html.tanpa-panel .pd-nav .pd-ket{font-size:13px;color:var(--soft);white-space:nowrap;min-width:30px;text-align:center}
  html.tanpa-panel .pd-nav .pd-pindah{font-size:18px;padding:0}
  html.tanpa-panel .pd-nav .tbl{min-height:34px;min-width:34px;padding:0 10px;font-size:13px}
  html.tanpa-panel .pd-nav .tbl:disabled{opacity:.4;cursor:default}
  .pd-tambah-bungkus{position:relative;display:inline-flex}
  .pd-menu{position:absolute;right:0;bottom:calc(100% + 8px);z-index:70;display:grid;gap:2px;min-width:180px;padding:6px;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 40px -16px rgba(40,22,14,.45)}
  .pd-menu[hidden]{display:none}
  .pd-menu button{display:flex;align-items:center;gap:10px;width:100%;padding:9px 12px;border:0;border-radius:10px;background:none;color:var(--ink);font:500 14px var(--sans,system-ui);text-align:left;cursor:pointer}
  .pd-menu button:hover,.pd-menu button:focus-visible{background:var(--hover);outline:none}
  .pd-menu svg{color:var(--soft);flex:none}
  html.tanpa-panel .tulis.pd-ciut .pd-menu,html.tanpa-panel .tulis:not(:has(.blok.fokus)) .pd-menu{bottom:calc(100% + 14px)}
  html.tanpa-panel .tulis:has(.pd-menu:not([hidden])){overflow:visible}
  /* Belum ada bagian yang dipilih, atau bilah diciutkan: cukup petunjuk satu baris */
  html.tanpa-panel .tulis.pd-ciut>:not(.alat-tulis),html.tanpa-panel .tulis:not(:has(.blok.fokus))>:not(.alat-tulis),
  html.tanpa-panel .tulis.pd-ciut .alat-tulis>:not(.pd-nav),html.tanpa-panel .tulis:not(:has(.blok.fokus)) .alat-tulis>:not(.pd-nav){display:none!important}
  html.tanpa-panel .tulis.pd-ciut .pd-nav,html.tanpa-panel .tulis:not(:has(.blok.fokus)) .pd-nav{width:100%;margin-left:0}
  html.tanpa-panel .tulis.pd-ciut .pd-ket,html.tanpa-panel .tulis:not(:has(.blok.fokus)) .pd-ket{flex:1;text-align:left}
  html.tanpa-panel .tulis.pd-ciut .alat-tulis,html.tanpa-panel .tulis:not(:has(.blok.fokus)) .alat-tulis{padding-bottom:0}
  html.tanpa-panel .tulis.pd-ciut,html.tanpa-panel .tulis:not(:has(.blok.fokus)){padding-bottom:10px!important}
  html.tanpa-panel .tulis.pd-ciut .pd-pindah,html.tanpa-panel .tulis:not(:has(.blok.fokus)) .pd-pindah,
  html.tanpa-panel .tulis.pd-ciut .pd-tutup,html.tanpa-panel .tulis:not(:has(.blok.fokus)) .pd-tutup{display:none}
  /* Keyboard aksara selebar layar di bawah bilah */
  html.tanpa-panel body>.kb,html.tanpa-panel body>.papan{left:0!important;width:100%!important}
  /* Tombol melayang disembunyikan agar tidak menutupi bilah tulis */
  html.tanpa-panel a.traktir,html.tanpa-panel .ms-melayang{display:none!important}
}
@media print{.pd-nav{display:none!important}}`;
    document.head.append(gaya);

    // ---------- Tombol di bilah atas ----------
    const tombol = document.createElement('button');
    tombol.type = 'button'; tombol.className = 'tbl pd-tombol';
    tombol.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/><path class="pd-isi" d="M5.5 8h1M5.5 11h1M5.5 14h1"/></svg>';
    kanan.prepend(tombol);

    // ---------- Baris navigasi di bilah tulis ----------
    const nav = document.createElement('div');
    nav.className = 'pd-nav';
    nav.innerHTML = `<button type="button" class="tbl pd-pindah" data-arah="-1" aria-label="Bagian sebelumnya" title="Bagian sebelumnya">‹</button>
<span class="pd-ket"></span>
<button type="button" class="tbl pd-pindah" data-arah="1" aria-label="Bagian berikutnya" title="Bagian berikutnya">›</button>
<span class="pd-tambah-bungkus"><button type="button" class="tbl pd-tambah" aria-haspopup="true" aria-expanded="false">+ Tambah</button><div class="pd-menu" role="menu" hidden></div></span>
<button type="button" class="tbl pd-tutup" aria-label="Ciutkan bilah tulis" title="Ciutkan">✕</button>`;
    (tulis.querySelector('.alat-tulis') || tulis).append(nav);
    const ket = nav.querySelector('.pd-ket');
    // Menu Tambah: salinan tombol "Tambah" milik panel (Paragraf, Judul, Daftar, Tabel, Gambar, ...)
    const menu = nav.querySelector('.pd-menu'), tblTambah = nav.querySelector('.pd-tambah');
    menu.innerHTML = [...document.querySelectorAll('.tambah [data-tambah]')]
      .map(b => `<button type="button" role="menuitem" data-pd-tambah="${b.dataset.tambah}">${b.innerHTML}</button>`).join('');
    const tutupMenu = () => { menu.hidden = true; tblTambah.setAttribute('aria-expanded', 'false'); };
    document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.pd-tambah-bungkus')) tutupMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { tutupMenu(); tblTambah.focus(); } });

    const bagian = () => [...kertas.querySelectorAll(':scope>[data-id], :scope .baris-gambar>[data-id]')];
    const terpilih = () => tulis.querySelector('.blok.fokus');
    const perbarui = () => {
      const f = terpilih(), daftar = bagian();
      const i = f ? daftar.findIndex(x => x.dataset.id === f.dataset.id) : -1;
      const ciut = tulis.classList.contains('pd-ciut') || !f;
      ket.textContent = ciut ? 'Ketuk bagian di kertas untuk menulis' : `${i + 1}/${daftar.length}`;
      nav.querySelector('[data-arah="-1"]').disabled = i <= 0;
      nav.querySelector('[data-arah="1"]').disabled = i < 0 || i >= daftar.length - 1;
      root.style.setProperty('--pd-tinggi', tulis.offsetHeight + 'px');
    };
    // Gulir kertas agar bagian terpilih tidak tertutup bilah tulis (dan keyboard aksara)
    const lihatkan = () => {
      if (!root.classList.contains('tanpa-panel') || tulis.classList.contains('pd-ciut')) return;
      const f = terpilih(); const el = f && kertas.querySelector(`[data-id="${f.dataset.id}"]`); if (!el) return;
      const r = el.getBoundingClientRect(), atas = hasil.getBoundingClientRect().top + 12, batas = tulis.getBoundingClientRect().top - 16;
      let d = 0;
      if (r.bottom > batas) d = Math.min(r.bottom - batas, r.top - atas);
      else if (r.top < atas) d = r.top - atas;
      if (d) hasil.scrollBy({ top: d, behavior: 'smooth' });
    };
    const pilih = el => {
      if (!el) return;
      tulis.classList.remove('pd-ciut');
      el.click();
    };
    nav.addEventListener('mousedown', e => { if (e.target.closest('.pd-pindah')) e.preventDefault(); });
    nav.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('pd-pindah')) {
        const f = terpilih(), daftar = bagian(), i = daftar.findIndex(x => x.dataset.id === f?.dataset.id);
        pilih(daftar[i + +b.dataset.arah]);
      } else if (b.classList.contains('pd-tambah')) {
        menu.hidden = !menu.hidden; tblTambah.setAttribute('aria-expanded', String(!menu.hidden));
        if (!menu.hidden) menu.querySelector('button')?.focus();
      } else if (b.dataset.pdTambah) {
        tutupMenu(); tulis.classList.remove('pd-ciut');
        document.querySelector(`.tambah [data-tambah="${b.dataset.pdTambah}"]`)?.click();
        requestAnimationFrame(() => { fokusKotak(); perbarui(); requestAnimationFrame(lihatkan); });
      } else if (b.classList.contains('pd-tutup')) {
        tulis.classList.add('pd-ciut'); document.activeElement?.blur?.(); perbarui();
      }
    });
    // Ketukan di kertas membuka lagi bilah yang diciutkan (halaman sendiri yang memilih bagiannya)
    const fokusKotak = () => {
      if (!root.classList.contains('tanpa-panel') || terpilih()?.contains(document.activeElement)) return;
      const t = terpilih()?.querySelector('textarea, input[type=text], button.gbr-kosong'); if (!t) return;
      t.focus({ preventScroll: true });
      if (t.tagName === 'TEXTAREA') t.setSelectionRange(t.value.length, t.value.length);
    };
    kertas.addEventListener('click', e => { if (e.target.closest('[data-id]')) { tulis.classList.remove('pd-ciut'); requestAnimationFrame(() => { fokusKotak(); perbarui(); requestAnimationFrame(lihatkan); }); } }, true);
    tulis.addEventListener('focusin', () => { if (tulis.classList.contains('pd-ciut')) { tulis.classList.remove('pd-ciut'); } requestAnimationFrame(perbarui); });
    new MutationObserver(() => requestAnimationFrame(perbarui)).observe(kertas, { childList: true });
    let tLihat = 0;
    new ResizeObserver(() => { root.style.setProperty('--pd-tinggi', tulis.offsetHeight + 'px'); clearTimeout(tLihat); tLihat = setTimeout(lihatkan, 250); }).observe(tulis);
    new MutationObserver(() => { clearTimeout(tLihat); tLihat = setTimeout(lihatkan, 250); }).observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });

    // ---------- Buka-tutup ----------
    let tanpa = baca();
    const terapkan = () => {
      root.classList.toggle('tanpa-panel', tanpa);
      tombol.setAttribute('aria-pressed', String(tanpa));
      const lbl = tanpa ? 'Tampilkan panel tulis (Ctrl/⌘ + \\)' : 'Sembunyikan panel tulis (Ctrl/⌘ + \\)';
      tombol.setAttribute('aria-label', lbl); tombol.title = lbl;
      perbarui();
      dispatchEvent(new Event('resize'));   // keyboard aksara menyesuaikan lebar dan tingginya
      if (typeof window.pasKertas === 'function') window.pasKertas();
    };
    const ganti = () => {
      tanpa = !tanpa; simpan(tanpa); terapkan();
      if (tanpa) requestAnimationFrame(lihatkan);
      window.lacak?.('dokumen_panel', { tampil: !tanpa });
    };
    tombol.addEventListener('click', ganti);
    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key === '\\' && matchMedia(LEBAR).matches) { e.preventDefault(); ganti(); }
    });
    terapkan();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
