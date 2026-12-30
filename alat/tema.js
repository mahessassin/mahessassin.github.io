/*!
 * Pilihan tema aksara.terus.in: Otomatis (ikut perangkat), Terang, atau Gelap.
 * © 2026 Mahesa Muhammad Elba
 */
// Dipasang di akhir <head> setiap halaman, sesudah semua <style>, supaya tema terpasang sebelum halaman tampil.
// Warna situs memakai light-dark(), jadi cukup mengatur color-scheme pada <html>. Aturan @media (prefers-color-scheme)
// yang masih ada, juga <meta name="theme-color" media>, dialihkan ke tema pilihan dengan mengganti teks medianya.
// Pilihan disimpan di localStorage ('tema') dan berlaku di semua halaman situs. Tombol dipasang otomatis di header.
(() => {
  if (window.__temaAksara) return;
  window.__temaAksara = true;

  const KUNCI = 'tema', PILIHAN = ['otomatis', 'terang', 'gelap'];
  const baca = () => { try { const v = localStorage.getItem(KUNCI); return PILIHAN.includes(v) ? v : 'otomatis'; } catch (e) { return 'otomatis'; } };
  const simpan = v => { try { if (v === 'otomatis') localStorage.removeItem(KUNCI); else localStorage.setItem(KUNCI, v); } catch (e) {} };
  const html = document.documentElement;
  const sistem = matchMedia('(prefers-color-scheme: dark)');

  // ---------- Mengalihkan teks media ----------
  // (prefers-color-scheme: dark) menjadi selalu benar atau selalu salah; tetap sah di dalam gabungan "and".
  const BENAR = '(min-width: 0px)', SALAH = '(min-width: 100000em)';
  const RE = /\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/gi;
  const ganti = (teks, gelap) => teks.replace(RE, (m, j) => ((j.toLowerCase() === 'dark') === gelap ? BENAR : SALAH));
  const asli = new WeakMap();   // teks media asli tiap aturan atau elemen

  const aturMedia = (benda, ambil, pasang, gelap) => {
    if (!asli.has(benda)) { const t = ambil(); if (!t || !/prefers-color-scheme/i.test(t)) return; asli.set(benda, t); }
    const t = asli.get(benda);
    pasang(gelap === null ? t : ganti(t, gelap));
  };
  const telusuri = (aturan, gelap) => {
    for (const r of aturan) {
      if (r.media && r.cssRules !== undefined && typeof CSSMediaRule !== 'undefined' && r instanceof CSSMediaRule)
        aturMedia(r, () => r.media.mediaText, t => { r.media.mediaText = t; }, gelap);
      if (r.cssRules) telusuri(r.cssRules, gelap);
      if (r.styleSheet) { try { telusuri(r.styleSheet.cssRules, gelap); } catch (e) {} }
    }
  };

  const terapkan = pilihan => {
    const gelap = pilihan === 'gelap' ? true : pilihan === 'terang' ? false : null;
    if (gelap === null) { html.removeAttribute('data-theme'); html.style.removeProperty('color-scheme'); }
    else { html.setAttribute('data-theme', gelap ? 'dark' : 'light'); html.style.setProperty('color-scheme', gelap ? 'dark' : 'light'); }
    for (const s of document.styleSheets) { try { telusuri(s.cssRules, gelap); } catch (e) {} }   // lembar gaya dari domain lain dilewati
    for (const el of document.querySelectorAll('[media]'))
      aturMedia(el, () => el.getAttribute('media'), t => el.setAttribute('media', t), gelap);
    tombol.forEach(perbaruiTombol);
    window.dispatchEvent(new CustomEvent('temaberubah', { detail: { tema: pilihan, gelap: gelap === null ? sistem.matches : gelap } }));
  };

  // ---------- Tombol ----------
  const IKON = {
    otomatis: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/>',
    terang: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    gelap: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'
  };
  const NAMA = { otomatis: 'Otomatis (ikut perangkat)', terang: 'Terang', gelap: 'Gelap' };
  const berikut = p => PILIHAN[(PILIHAN.indexOf(p) + 1) % PILIHAN.length];
  const tombol = [];
  const perbaruiTombol = b => {
    const p = baca();
    b.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[p]}</svg>`;
    const teks = `Tema: ${NAMA[p]}. Klik untuk ganti ke ${NAMA[berikut(p)]}.`;
    b.title = teks; b.setAttribute('aria-label', teks);
    b.dataset.tema = p;
  };

  const pasangTombol = () => {
    if (document.querySelector('.tema-tbl')) return;
    const gaya = document.createElement('style');
    gaya.textContent = `
.tema-tbl{display:inline-grid;place-items:center;flex:none;width:40px;height:40px;min-width:0;min-height:0;margin:0;padding:0;border:1px solid var(--line,#8884);border-radius:50%;background:transparent;color:var(--ink,CanvasText);cursor:pointer;transition:border-color .2s,color .2s}
.tema-tbl:hover{border-color:var(--aksen,currentColor);color:var(--aksen,currentColor)}
.tema-tbl:focus-visible{outline:2px solid var(--aksen,Highlight);outline-offset:2px}
.tema-tbl svg{display:block}
nav.atas>.tema-tbl{margin-left:auto}
nav.atas>.tema-tbl+.burger{margin-left:8px}
.bilah .kanan>.tema-tbl{width:36px;height:36px}
.tema-pojok{position:absolute;top:max(14px,env(safe-area-inset-top,0px));right:max(14px,env(safe-area-inset-right,0px));z-index:20}
@media print{.tema-tbl{display:none}}`;
    document.head.append(gaya);

    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tema-tbl';
    b.addEventListener('click', () => {
      const p = berikut(baca());
      simpan(p); terapkan(p);
      window.lacak?.('tema_ganti', { tema: p });
    });
    tombol.push(b); perbaruiTombol(b);

    // Letak: menu atas halaman aksara dan Belajar (sebelum tombol menu HP), bilah atas Dokumen, atau pojok kanan atas
    const nav = document.querySelector('nav.atas');
    const bilah = document.querySelector('.bilah .kanan');
    if (nav) {
      const burger = nav.querySelector(':scope > .burger');
      if (burger) burger.before(b); else nav.append(b);
    } else if (bilah) bilah.prepend(b);
    else { b.classList.add('tema-pojok'); document.body.append(b); }
  };

  terapkan(baca());
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { terapkan(baca()); pasangTombol(); });
  else pasangTombol();
  // Pilihan diubah di tab lain
  addEventListener('storage', e => { if (e.key === KUNCI || e.key === null) terapkan(baca()); });
})();
