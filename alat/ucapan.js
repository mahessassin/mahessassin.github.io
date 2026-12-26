// Penjelasan pilihan "Tulis sesuai ucapan" untuk semua halaman aksara.terus.in (alat bersama).
// Memasang tombol (?) di dalam pil "Sesuai ucapan" (#ucapan) dan membuka modal penjelasan.
// Contoh di modal dibuat langsung oleh mesin alih aksara halaman itu, jadi isinya sesuai aksaranya:
// Jawa/Bali hanya menambah sambungan sesudah o dan é, Minangkabau hanya w, Kawi/Pallawa juga memisah ai/aa.
(() => {
  if (window.__ucapanAksara) return;
  window.__ucapanAksara = true;

  const kotak = document.getElementById('ucapan');
  const label = kotak && kotak.closest('label');
  if (!label || label.hidden) return;
  let M = null;
  try {
    M = Object.values(window).find(v => v && typeof v === 'object' && typeof v.aturUcapan === 'function' && typeof v.alihAksara === 'function');
  } catch (e) {}
  if (!M) return;

  const el = (tag, kelas, html) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const gaya = el('style');
  gaya.textContent = `
.uc-tanya{flex:none;display:inline-grid;place-items:center;width:20px;height:20px;min-width:0;min-height:0;margin:0 -4px 0 2px;padding:0;border:1px solid currentColor;border-radius:50%;background:none;color:var(--soft,GrayText);font:600 12px/1 var(--sans,system-ui,sans-serif);cursor:pointer;opacity:.85}
.uc-tanya:hover,.uc-tanya:focus-visible{color:var(--aksen,#8b5a2b);opacity:1}
.uc-dlg{border:0;border-radius:20px;padding:26px 26px 22px;width:min(92vw,520px);max-height:min(92vh,780px);overflow:auto;background:var(--card,Canvas);color:var(--ink,CanvasText);box-shadow:0 30px 80px -20px #0008;font:15px/1.6 var(--sans,system-ui,sans-serif)}
.uc-dlg::backdrop{background:#0007;backdrop-filter:blur(2px)}
.uc-dlg .uc-label{display:inline-block;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--aksen,#8b5a2b);margin:0 0 8px}
.uc-dlg h2{margin:0 40px 10px 0;font:600 25px/1.2 var(--serif,Georgia,serif);color:var(--ink,CanvasText)}
.uc-dlg p{margin:0 0 10px;color:var(--soft,GrayText)}
.uc-dlg p b{color:var(--ink,CanvasText)}
.uc-dlg .uc-x{position:absolute;top:14px;right:14px;display:grid;place-items:center;width:40px;height:40px;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:none;color:var(--soft,GrayText);font-size:24px;line-height:1;cursor:pointer}
.uc-dlg .uc-x:hover{background:var(--hover,#0001);color:var(--ink,CanvasText)}
.uc-dlg h3{margin:16px 0 6px;font:600 14px var(--sans,system-ui,sans-serif);color:var(--ink,CanvasText)}
.uc-tabel{width:100%;border-collapse:collapse;margin:0 0 12px;font-size:14px}
.uc-tabel th{text-align:left;font:600 12px var(--sans,system-ui,sans-serif);color:var(--soft,GrayText);padding:4px 8px;border-bottom:1px solid var(--line,#0002)}
.uc-tabel td{padding:8px;border-bottom:1px solid var(--line,#0002);vertical-align:top}
.uc-tabel .uc-kata{font-weight:600;color:var(--ink,CanvasText)}
.uc-tabel .uc-aks{display:block;font-size:24px;line-height:1.5;white-space:nowrap;color:var(--ink,CanvasText)}
.uc-tabel .uc-suku{display:block;font-size:12.5px;color:var(--soft,GrayText)}
.uc-tabel .uc-baru .uc-aks{color:var(--aksen,#8b5a2b)}
.uc-tombol{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;margin-top:16px}
.uc-tombol button{min-height:44px;padding:0 20px;border-radius:999px;border:1px solid var(--line,#0002);background:none;color:var(--ink,CanvasText);font:500 14px var(--sans,system-ui,sans-serif);cursor:pointer}
.uc-tombol .uc-utama{background:var(--aksen,#8b5a2b);border-color:var(--aksen,#8b5a2b);color:#fff;font-weight:600}
.uc-dlg [hidden]{display:none!important}
@media (max-width:480px){.uc-dlg{padding:22px 18px 18px}.uc-tombol button{flex:1}.uc-tabel th,.uc-tabel td{padding:6px 5px}.uc-tabel .uc-aks{font-size:20px}}
`;
  document.head.appendChild(gaya);

  // ---------- Contoh dari mesin halaman ini ----------
  const beda = w => M.alihAksara(w, { ucapan: false }) !== M.alihAksara(w, { ucapan: true });
  const suku = (w, u) => typeof M.analisis === 'function' ? M.analisis(w, { ucapan: u }).map(s => s.l).filter(Boolean).join('·') : '';
  const iuOtomatis = !beda('setiap');          // Jawa, Bali: sambungan sesudah i/u sudah bawaan
  const tanpaYa = iuOtomatis && beda('keluarga'); // Minangkabau: tidak punya huruf ya
  const pisahA = beda('kain');                  // Kawi, Pallawa
  const calon = ['setiap', 'keluarga', 'doa', 'Koréa', 'kain', 'saat', 'siapa', 'buah'];
  const contoh = calon.filter(beda).slice(0, 6);

  const acuan = document.querySelector('#hasil, #kertas');
  const fontAks = acuan ? getComputedStyle(acuan).fontFamily : '';
  const langAks = acuan ? acuan.lang || acuan.closest('[lang]')?.lang || '' : '';

  let catatan;
  if (tanpaYa) catatan = 'Aksara ini tidak punya huruf ya, jadi yang ditulis hanya sambungan <b>w</b> sesudah u dan o (keluarga → keluwarga, doa → dowa).';
  else if (iuOtomatis) catatan = 'Di aksara ini, sambungan sesudah i dan u (setiap → setiyap, keluarga → keluwarga) <b>sudah ditulis otomatis</b> sesuai kaidahnya. Pilihan ini menambah sambungan sesudah <b>o</b> dan <b>é</b> (doa → dowa, Koréa → Koréya).';
  else catatan = 'Sesudah <b>i</b> atau <b>é</b> ditambah huruf <b>ya</b>, sesudah <b>u</b> atau <b>o</b> ditambah huruf <b>wa</b>.';
  if (pisahA) catatan += ' Selain itu, <b>ai</b> dan <b>aa</b> di tengah kata ditulis sebagai dua suku kata (ka·i·n, sa·a·t), tidak dibaca sebagai diftong ai atau vokal panjang ā. Diftong di akhir kata seperti pantai tetap.';

  const baris = contoh.map(w => {
    const sel = u => `<td${u ? ' class="uc-baru"' : ''}><span class="uc-aks" lang="${esc(langAks)}" style="font-family:${esc(fontAks)}">${esc(M.alihAksara(w, { ucapan: u }))}</span><span class="uc-suku">${esc(suku(w, u))}</span></td>`;
    return `<tr><td class="uc-kata">${esc(w)}</td>${sel(false)}${sel(true)}</tr>`;
  }).join('');

  // ---------- Modal ----------
  const dlg = el('dialog', 'uc-dlg');
  dlg.setAttribute('aria-labelledby', 'uc-judul');
  dlg.innerHTML = `
<button type="button" class="uc-x" aria-label="Tutup">×</button>
<span class="uc-label">Pilihan menulis</span>
<h2 id="uc-judul">Tulis sesuai ucapan</h2>
<p>Dalam bahasa Indonesia, dua vokal yang bertemu biasanya diucapkan dengan bunyi sambungan: <b>setiap</b> terdengar se-ti-<b>y</b>ap, <b>keluarga</b> terdengar ke-lu-<b>w</b>ar-ga. Kalau pilihan ini dicentang, bunyi sambungan itu ikut ditulis, sehingga aksaranya mengikuti ucapan.</p>
<p>${catatan}</p>
<p>Kalau tidak dicentang, vokal kedua ditulis dengan huruf vokal tersendiri, mengikuti ejaan Latinnya.</p>
${baris ? `<h3>Contoh di aksara ini</h3><table class="uc-tabel"><thead><tr><th>Kata</th><th>Tanpa pilihan</th><th>Sesuai ucapan</th></tr></thead><tbody>${baris}</tbody></table>` : ''}
<p>Keduanya boleh dipakai. Pilihan ini disimpan di perangkatmu dan berlaku di semua halaman aksara.terus.in, termasuk gambar dan Dokumen.</p>
<div class="uc-tombol"><button type="button" class="uc-tutup">Tutup</button><button type="button" class="uc-utama"></button></div>`;
  document.body.appendChild(dlg);

  const utama = dlg.querySelector('.uc-utama');
  const segarkan = () => { utama.textContent = kotak.checked ? 'Matikan' : 'Nyalakan'; };
  const tutup = () => dlg.close();
  dlg.querySelector('.uc-x').addEventListener('click', tutup);
  dlg.querySelector('.uc-tutup').addEventListener('click', tutup);
  utama.addEventListener('click', () => {
    kotak.checked = !kotak.checked;
    kotak.dispatchEvent(new Event('change', { bubbles: true }));
    tutup();
  });
  dlg.addEventListener('click', e => {           // klik di luar kotak menutup modal
    if (e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) tutup();
  });

  // ---------- Tombol (?) ----------
  const tanya = el('button', 'uc-tanya', '?');
  tanya.type = 'button';
  tanya.setAttribute('aria-label', 'Apa itu Sesuai ucapan?');
  tanya.title = 'Apa itu Sesuai ucapan?';
  tanya.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();     // jangan ikut mencentang kotak
    segarkan();
    dlg.showModal();
    window.lacak?.('ucapan_penjelasan');
  });
  label.appendChild(tanya);
  label.removeAttribute('title');                // penjelasan kini lewat tombol (?)
})();
