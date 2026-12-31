// Detail kartu huruf untuk semua halaman aksara.terus.in (alat bersama).
// Ketukan biasa pada kartu tetap menyisipkan huruf ke kotak alih aksara (ditangani halaman masing-masing).
// Alat ini menambah: ikon i di pojok kartu, tekan lama, atau klik kanan untuk membuka detail,
// dan panel detail yang isinya disusun dari kartu di halaman dan mesin alih aksara halaman itu.
(() => {
  if (window.__kartuAksara) return;
  window.__kartuAksara = true;

  const mulai = () => {
    const kartu = () => [...document.querySelectorAll('.grid .tile')];
    const semua = kartu();
    if (!semua.length) return;
    const bagian = semua[0].closest('section') || document.body;

    let M = null;
    try { M = Object.values(window).find(v => v && typeof v === 'object' && typeof v.alihAksara === 'function'); } catch (e) {}

    const el = (tag, kelas, html) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (html != null) e.innerHTML = html; return e; };
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const baca = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

    const gaya = el('style');
    gaya.textContent = `
.grid .tile{position:relative}
.grid .tile::after{content:"i";position:absolute;top:5px;right:5px;width:17px;height:17px;border:1px solid var(--line,#8884);border-radius:50%;display:grid;place-items:center;font:italic 600 11px/1 var(--serif,Georgia,serif);color:var(--soft,GrayText);opacity:.75;pointer-events:none}
.grid .tile:hover::after{color:var(--aksen,#8b5a2b);border-color:var(--aksen,#8b5a2b);opacity:1}
.kt-dlg{border:0;border-radius:20px;padding:24px 24px 20px;width:min(92vw,520px);max-height:min(92vh,820px);overflow:auto;background:var(--card,Canvas);color:var(--ink,CanvasText);box-shadow:0 30px 80px -20px #000a}
.kt-dlg::backdrop{background:#0007;backdrop-filter:blur(2px)}
.kt-dlg .kt-x{position:absolute;top:14px;right:14px;width:40px;height:40px;min-height:40px;padding:0;border-radius:50%;display:grid;place-items:center;line-height:0}
.kt-dlg .kt-x svg{display:block}
.kt-dlg .kt-label{display:inline-block;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--aksen,#8b5a2b);margin:0 48px 4px 0}
.kt-dlg .kt-besar{display:grid;place-items:center;min-height:150px;margin:6px 0 8px;border-radius:16px;background:var(--hover,#0000000d);font-size:88px;line-height:1.6;color:var(--aks,var(--ink,CanvasText));overflow:hidden}
.kt-dlg .kt-besar span{display:inline-block;white-space:pre}
.kt-dlg h2{margin:0 0 4px;font:600 26px/1.2 var(--serif,Georgia,serif)}
.kt-dlg h2 i{font-weight:500}
.kt-dlg .kt-nama{margin:0 0 12px;color:var(--soft,GrayText)}
.kt-dlg h3{display:block;margin:18px 0 8px;padding:0;border:0;font:600 14px var(--sans,system-ui);color:var(--ink,CanvasText)}
.kt-dlg kbd{font:600 15px ui-monospace,SFMono-Regular,Menlo,monospace;padding:2px 8px;border:1px solid var(--line,#8884);border-bottom-width:2px;border-radius:6px;background:var(--bg,Canvas)}
.kt-dlg .kt-ketik{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0}
.kt-dlg .kt-deret{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:8px}
.kt-dlg .kt-sel{display:flex;flex-direction:column;align-items:center;gap:0;padding:4px 4px 8px;border:1px solid var(--line,#8884);border-radius:12px;background:var(--bg,Canvas);color:var(--ink,CanvasText);min-height:0;font:inherit}
.kt-dlg button.kt-sel{cursor:pointer}
.kt-dlg button.kt-sel:hover{border-color:var(--aksen,#8b5a2b)}
.kt-dlg .kt-sel .aks{font-size:30px;line-height:1.9;color:var(--aks,var(--ink,CanvasText))}
.kt-dlg .kt-sel b{font:italic 500 15px var(--serif,Georgia,serif)}
.kt-dlg .kt-sel small{font-size:11px;color:var(--soft,GrayText);line-height:1.25;text-align:center}
.kt-dlg .kt-bawah{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:20px}
.kt-dlg .kt-bawah a{color:var(--aksen,#8b5a2b);font-weight:600}
@media print{.kt-dlg,.grid .tile::after{display:none}}`;
    document.head.append(gaya);

    // Ketuk ikon i di pojok kartu, tekan lama, atau klik kanan untuk detail; ketukan biasa tetap menyisipkan.
    try { localStorage.removeItem('kartu-mode'); } catch (e) {}
    const POJOK = 34;
    const diPojok = (t, e) => { const r = t.getBoundingClientRect(); return e.clientX >= r.right - POJOK && e.clientY <= r.top + POJOK; };

    // ---------- Panel ----------
    const dlg = el('dialog', 'kt-dlg');
    dlg.setAttribute('aria-labelledby', 'kt-judul');
    document.body.append(dlg);
    dlg.addEventListener('click', e => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });

    const grupDari = t => {
      const g = t.closest('.grid');
      let h = g && g.previousElementSibling;
      while (h && !/^H[2-4]$/.test(h.tagName)) h = h.previousElementSibling;
      if (!h) return '';
      const n = [...h.childNodes].find(x => x.nodeType === 3 && x.textContent.trim());
      return n ? n.textContent.trim() : h.textContent.trim();
    };
    const isi = t => ({
      aks: t.querySelector('.aks')?.textContent || '',
      lat: (t.querySelector('b')?.textContent || '').replace(/\u00a0/g, ' ').trim(),
      nama: t.querySelector('small')?.textContent.trim() || '',
      s: t.dataset.s || '',
      ketik: t.dataset.ketik || t.dataset.s || ''
    });
    const alih = s => { try { const r = M?.alihAksara(s); return typeof r === 'string' ? r : ''; } catch (e) { return ''; } };
    const sel = (aks, lat, ket, tombol) => `<${tombol ? 'button type="button"' : 'div'} class="kt-sel"${tombol ? ` data-i="${tombol}"` : ''}><span class="aks">${esc(aks)}</span>${lat ? `<b>${esc(lat)}</b>` : ''}${ket ? `<small>${esc(ket)}</small>` : ''}</${tombol ? 'button' : 'div'}>`;

    // Tengahkan tinta huruf (bukan kotak font) di kotak besar: tanda di atas/bawah membuat huruf tampak bergeser.
    const kanvas = document.createElement('canvas').getContext('2d');
    const tengahkan = async sp => {
      if (!sp || !sp.textContent.trim()) return;
      sp.style.transform = ''; sp.style.fontSize = '';
      const cs = getComputedStyle(sp), font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      try { await document.fonts.load(font, sp.textContent); } catch (e) {}
      kanvas.font = font;
      const m = kanvas.measureText(sp.textContent);
      if (!m.actualBoundingBoxAscent && !m.actualBoundingBoxDescent) return;
      const kotak = sp.parentNode.getBoundingClientRect(), px = parseFloat(cs.fontSize);
      const tinggi = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, lebar = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const skala = Math.min(1, (kotak.height - 36) / tinggi, (kotak.width - 48) / lebar);
      const k = skala < 1 ? skala : 1;
      if (k < 1) sp.style.fontSize = px * k + 'px';
      const L = sp.getBoundingClientRect().height, fA = m.fontBoundingBoxAscent * k, fD = m.fontBoundingBoxDescent * k;
      const garis = (L - fA - fD) / 2 + fA;
      const dy = L / 2 - (garis + (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) * k / 2);
      const dx = (m.width / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2) * k;
      sp.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
    };

    let aktif = null, lewati = false;
    const buka = t => {
      aktif = t;
      const d = isi(t), grup = grupDari(t), daftar = kartu();
      const bagianIsi = [];
      // Cara mengetik
      if (/[a-zà-ÿāīūṛṝḷḹṭḍṇśṣṁḥ]/i.test(d.ketik)) bagianIsi.push(`<h3>Cara mengetik</h3><p class="kt-ketik"><kbd>${esc(d.ketik)}</kbd></p>`);
      // Dengan tanda vokal: hanya untuk huruf dasar (kelompok kartu pertama yang berisi konsonan + a)
      const KONS = /^([b-df-hj-np-tv-zñŋ]+)a$/i, m = d.s.match(KONS) || d.lat.match(KONS);
      const gridDasar = daftar.find(x => KONS.test(x.dataset.s || '') || KONS.test(isi(x).lat))?.closest('.grid');
      if (M && m && t.closest('.grid') === gridDasar) {
        const lihat = new Set(), sel2 = [];
        for (const v of ['a', 'i', 'u', 'é', 'e', 'o']) {
          const o = alih(m[1] + v);
          if (o && !lihat.has(o)) { lihat.add(o); sel2.push(sel(o, m[1] + v)); }
        }
        if (sel2.length > 1) bagianIsi.push(`<h3>Dengan tanda vokal</h3><div class="kt-deret">${sel2.join('')}</div>`);
      }
      // Bentuk lain dengan bunyi yang sama di halaman ini (pasangan, murda, dll.)
      const kunci = d.lat.toLowerCase();
      if (kunci) {
        const lain = daftar.map((x, i) => [x, i]).filter(([x]) => x !== t && isi(x).lat.toLowerCase() === kunci);
        if (lain.length) bagianIsi.push(`<h3>Bentuk lain</h3><div class="kt-deret">${lain.map(([x, i]) => { const e = isi(x); return sel(e.aks, '', [grupDari(x), e.nama].filter(Boolean).join(' · '), String(i + 1)); }).join('')}</div>`);
      }
      const belajar = document.querySelector('a[href="belajar/"], a[href$="/belajar/"]');
      dlg.innerHTML = `<button type="button" class="kt-x" aria-label="Tutup"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
${grup ? `<span class="kt-label">${esc(grup)}</span>` : ''}
<div class="kt-besar aks" aria-hidden="true"><span>${esc(d.aks)}</span></div>
<h2 id="kt-judul">${d.lat ? `<i>${esc(d.lat)}</i>` : esc(d.nama || 'Huruf')}</h2>
${d.nama && d.lat ? `<p class="kt-nama">${esc(d.nama)}</p>` : ''}
${bagianIsi.join('\n')}
<div class="kt-bawah">${belajar ? `<a href="${esc(belajar.getAttribute('href'))}">Pelajari di Belajar →</a>` : '<span></span>'}${d.s ? '<button type="button" class="utama kt-sisip">Sisipkan ke kotak</button>' : ''}</div>`;
      dlg.querySelector('.kt-x').addEventListener('click', () => dlg.close());
      dlg.querySelector('.kt-sisip')?.addEventListener('click', () => { dlg.close(); lewati = true; aktif.click(); lewati = false; });
      dlg.querySelectorAll('button.kt-sel[data-i]').forEach(b => b.addEventListener('click', () => buka(daftar[+b.dataset.i - 1])));
      if (!dlg.open) dlg.showModal();
      tengahkan(dlg.querySelector('.kt-besar span'));
      dlg.scrollTop = 0;
      window.lacak?.('kartu_detail', { huruf: d.lat || d.nama || d.aks, halaman: location.pathname });
    };

    // Ketukan di ikon i membuka panel, bukan menyisipkan (ditangkap sebelum penanganan halaman)
    let tahanKlik = false;
    document.addEventListener('click', e => {
      const t = e.target.closest?.('.grid .tile'); if (!t || lewati) return;
      const pojok = e.detail > 0 && diPojok(t, e);
      if (tahanKlik || pojok) { e.preventDefault(); e.stopImmediatePropagation(); if (!tahanKlik) buka(t); tahanKlik = false; }
    }, true);
    // Tekan lama (sentuh) dan klik kanan (tetikus)
    let tunda = null, awal = null;
    const batal = () => { clearTimeout(tunda); tunda = null; };
    document.addEventListener('pointerdown', e => {
      const t = e.target.closest?.('.grid .tile'); if (!t || e.button > 0) return;
      awal = [e.clientX, e.clientY]; batal();
      tunda = setTimeout(() => { tunda = null; tahanKlik = true; buka(t); setTimeout(() => { tahanKlik = false; }, 800); }, 500);
    });
    document.addEventListener('pointermove', e => { if (tunda && awal && Math.hypot(e.clientX - awal[0], e.clientY - awal[1]) > 10) batal(); });
    document.addEventListener('pointerup', batal);
    document.addEventListener('pointercancel', batal);
    document.addEventListener('contextmenu', e => {
      const t = e.target.closest?.('.grid .tile'); if (!t) return;
      e.preventDefault(); if (!dlg.open) { batal(); buka(t); }
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
