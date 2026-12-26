// Masukan pengunjung untuk semua halaman aksara.terus.in (alat bersama):
// 1. Form masukan (ide, saran, kesalahan) dalam modal. Isinya dikirim ke Google Sheet lewat Google Apps Script
//    (lihat alat/masukan-apps-script.gs). Selama ENDPOINT kosong, form membuka aplikasi email dengan isi yang sudah terisi.
// 2. Tombol melayang "Kirim masukan" di kiri bawah, di atas tombol donasi (Saweria) bila tombol itu sedang tampil.
// 3. Tautan "Ada huruf atau ejaan yang keliru?" di footer (atau di dialog Bantuan halaman Dokumen).
// 4. Pemberitahuan "masih dalam pengembangan" saat halaman dibuka: sekali, lalu diam 7 hari.
// Alamat email disusun di sini, tidak tertulis utuh di HTML (mengurangi spam).
(() => {
  if (window.__laporAksara) return;
  window.__laporAksara = true;

  // URL aplikasi web Google Apps Script (berakhiran /exec). Kosong = kirim lewat aplikasi email.
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyzZzWd_9pgb3LjrulE2WWaxmou17YxGThh3DU6IZBShkoMVbCTbafQ5H12J8JS_ZDaMA/exec';

  const alamat = ['aksara', 'terus.in'].join('@');
  const halaman = location.pathname.replace(/index\.html$/, '');
  const diIframe = window.top !== window;
  const mailto = (subjek, isi) => 'mailto:' + alamat + '?subject=' + encodeURIComponent(subjek) + '&body=' + encodeURIComponent(isi);
  const el = (tag, kelas, html) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (html != null) e.innerHTML = html; return e; };
  const simpanLokal = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const bacaLokal = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  // ---------- Gaya ----------
  const gaya = el('style');
  gaya.textContent = `
.ms-dlg{border:0;border-radius:20px;padding:26px 26px 22px;width:min(92vw,460px);max-height:min(92vh,760px);overflow:auto;background:var(--card,Canvas);color:var(--ink,CanvasText);box-shadow:0 30px 80px -20px #0008;font:400 15px/1.6 var(--sans,system-ui,sans-serif)}
.ms-dlg::backdrop{background:#0007;backdrop-filter:blur(2px)}
.ms-dlg .ms-label{display:inline-block;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--aksen,#8b5a2b);margin:0 0 8px}
.ms-dlg h2{margin:0 0 10px;font:600 25px/1.2 var(--serif,Georgia,serif);color:var(--ink,CanvasText)}
.ms-dlg p{margin:0 0 10px;color:var(--soft,GrayText)}
.ms-dlg p a{color:var(--aksen,#8b5a2b);font-weight:600;white-space:nowrap}
.ms-dlg .ms-tutup-x,.ms-dlg button.ms-tutup-x{position:absolute;top:14px;right:14px;display:grid;place-items:center;width:40px;height:40px;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:none;color:var(--soft,GrayText);font-size:24px;line-height:1;cursor:pointer}
.ms-dlg .ms-tutup-x:hover{background:var(--hover,#0001);color:var(--ink,CanvasText)}
.ms-tombol{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.ms-tombol a,.ms-tombol button{flex:1 1 150px;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:999px;font:600 15px var(--sans,system-ui,sans-serif);cursor:pointer;text-decoration:none}
.ms-utama{background:var(--aksen,#8b5a2b);color:var(--aksen-ink,#fff);border:0}
.ms-utama:disabled{opacity:.6;cursor:progress}
.ms-kedua{background:none;color:var(--ink,CanvasText);border:1px solid var(--line,#ccc)}
.ms-form{display:flex;flex-direction:column;gap:14px;margin-top:6px}
.ms-form fieldset{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.ms-form legend,.ms-form label>span{display:block;font-size:13px;font-weight:600;color:var(--ink,CanvasText);margin:0 0 6px;padding:0}
.ms-form legend{width:100%}
.ms-jenis label{position:relative}
.ms-jenis input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.ms-form .ms-jenis span{display:inline-flex;align-items:center;min-height:38px;padding:0 16px;margin:0;border:1px solid var(--line,#ccc);border-radius:999px;font-size:14px;font-weight:500;cursor:pointer}
.ms-jenis input:checked+span{background:var(--aksen,#8b5a2b);border-color:var(--aksen,#8b5a2b);color:var(--aksen-ink,#fff)}
.ms-jenis input:focus-visible+span{outline:2px solid var(--aksen,#8b5a2b);outline-offset:2px}
.ms-form textarea,.ms-form input[type=text],.ms-form input[type=email]{width:100%;box-sizing:border-box;border:1px solid var(--line,#ccc);border-radius:12px;padding:10px 12px;background:var(--bg,Field);color:var(--ink,FieldText);font:400 15px/1.5 var(--sans,system-ui,sans-serif)}
.ms-form textarea{min-height:120px;resize:vertical}
.ms-form textarea:focus,.ms-form input:focus{outline:2px solid var(--aksen,#8b5a2b);outline-offset:0;border-color:transparent}
.ms-dua{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media (max-width:480px){.ms-dua{grid-template-columns:1fr}}
.ms-kutip{margin:0;padding:8px 12px;border-left:3px solid var(--aksen,#8b5a2b);background:var(--hover,#0000000a);border-radius:0 10px 10px 0;font-size:14px;color:var(--ink,CanvasText);max-height:96px;overflow:auto;white-space:pre-wrap}
.ms-kutip-blok{display:flex;flex-direction:column;gap:6px}
.ms-dlg [hidden]{display:none!important}
.ms-kutip-blok button{align-self:flex-start;border:0;background:none;padding:0;color:var(--soft,GrayText);font:400 13px var(--sans,system-ui,sans-serif);text-decoration:underline;cursor:pointer}
.ms-catat{font-size:12.5px!important;margin:0!important}
.ms-madu{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}
.ms-status{min-height:1.4em;margin:0!important;font-size:14px}
.ms-status.galat{color:#c0392b}
.ms-selesai{text-align:center;padding:12px 0 4px}
.ms-selesai .ms-ikon{font-size:44px;line-height:1;margin-bottom:8px}
.ms-melayang{position:fixed;left:max(16px,env(safe-area-inset-left,0px));right:auto;bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:10;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px 0 14px;border-radius:999px;background:var(--card,Canvas);color:var(--ink,CanvasText);border:1px solid var(--line,#ccc);box-shadow:0 6px 20px rgb(0 0 0/.12);font:600 14px var(--sans,system-ui,sans-serif);cursor:pointer;transition:bottom .3s,border-color .2s,color .2s}
.ms-melayang.kanan{left:auto;right:max(16px,env(safe-area-inset-right,0px))}
.ms-melayang:hover{border-color:var(--aksen,#8b5a2b);color:var(--aksen,#8b5a2b)}
.ms-melayang:focus-visible{outline:2px solid var(--aksen,#8b5a2b);outline-offset:3px}
.ms-melayang svg{flex:none;width:22px;height:22px;color:var(--aksen,#8b5a2b)}
@media (max-width:640px){.ms-melayang{width:52px;height:52px;padding:0;justify-content:center}.ms-melayang span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}}
@media (prefers-reduced-motion:reduce){.ms-melayang{transition:none}}
@media print{.ms-melayang,.ms-dlg{display:none}}`;
  document.head.append(gaya);

  // ---------- Form masukan ----------
  const JENIS = [['kesalahan', 'Ada kesalahan'], ['ide', 'Ide'], ['saran', 'Saran']];
  let dlgForm = null, kutipan = '';

  const buatForm = () => {
    const d = el('dialog', 'ms-dlg');
    d.id = 'ms-form';
    d.setAttribute('aria-labelledby', 'ms-judul');
    d.innerHTML = `<button type="button" class="ms-tutup-x" aria-label="Tutup">×</button>
<div class="ms-isi">
<span class="ms-label">Masukan</span>
<h2 id="ms-judul">Ide, saran, atau ada yang keliru?</h2>
<p>Tulis saja di sini. Setiap masukan dibaca dan membantu situs ini jadi lebih baik.</p>
<form class="ms-form" novalidate>
  <fieldset class="ms-jenis"><legend>Jenis masukan</legend>${JENIS.map(([v, n], i) =>
    `<label><input type="radio" name="jenis" value="${v}"${i === 0 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
  <div class="ms-kutip-blok" hidden><span class="ms-kecil" style="font-size:13px;font-weight:600">Bagian yang kamu tandai</span><blockquote class="ms-kutip"></blockquote><button type="button" class="ms-buang-kutip">Jangan sertakan</button></div>
  <label><span>Pesan</span><textarea name="pesan" required maxlength="3000" placeholder="Misalnya: di kata ... seharusnya ditulis ..."></textarea></label>
  <div class="ms-dua">
    <label><span>Nama <small style="font-weight:400">(boleh kosong)</small></span><input type="text" name="nama" maxlength="100" autocomplete="name"></label>
    <label><span>Email <small style="font-weight:400">(bila ingin dibalas)</small></span><input type="email" name="email" maxlength="200" autocomplete="email"></label>
  </div>
  <label class="ms-madu" aria-hidden="true">Situs web<input type="text" name="situs" tabindex="-1" autocomplete="off"></label>
  <p class="ms-catat">Halaman asal (<b class="ms-hal"></b>) ikut terkirim. Masukan disimpan oleh pengelola situs dan hanya dipakai untuk memperbaiki situs ini.</p>
  <p class="ms-status" role="status" aria-live="polite"></p>
  <div class="ms-tombol" style="margin-top:0"><button type="button" class="ms-kedua ms-batal">Batal</button><button type="submit" class="ms-utama ms-kirim">Kirim masukan</button></div>
</form>
</div>`;
    const f = d.querySelector('form'), status = d.querySelector('.ms-status'), kirim = d.querySelector('.ms-kirim');
    d.querySelector('.ms-hal').textContent = halaman;
    d.querySelector('.ms-tutup-x').addEventListener('click', () => d.close());
    d.querySelector('.ms-batal').addEventListener('click', () => d.close());
    d.querySelector('.ms-buang-kutip').addEventListener('click', () => { kutipan = ''; d.querySelector('.ms-kutip-blok').hidden = true; });
    d.addEventListener('click', e => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
    const pesanGalat = t => { status.textContent = t; status.classList.add('galat'); };

    f.addEventListener('submit', async e => {
      e.preventDefault();
      status.textContent = ''; status.classList.remove('galat');
      const data = Object.fromEntries(new FormData(f));
      data.pesan = (data.pesan || '').trim();
      if (data.situs) return;                                   // jebakan robot spam
      if (data.pesan.length < 3) { pesanGalat('Pesannya masih kosong.'); f.pesan.focus(); return; }
      if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { pesanGalat('Alamat email belum benar, atau kosongkan saja.'); f.email.focus(); return; }
      const terakhir = Number(bacaLokal('masukan-terakhir') || 0);
      if (Date.now() - terakhir < 20000) { pesanGalat('Tunggu sebentar sebelum mengirim lagi.'); return; }
      const nama = JENIS.find(j => j[0] === data.jenis)?.[1] || data.jenis;
      const isi = { jenis: nama, pesan: data.pesan, kutipan, nama: data.nama || '', email: data.email || '',
                    halaman: location.origin + halaman, bahasa: navigator.language || '' };

      if (!ENDPOINT) {
        // Belum ada Google Sheet: buka aplikasi email dengan isi yang sudah terisi
        location.href = mailto(`[${nama}] Masukan aksara.terus.in${halaman}`,
          `${data.pesan}\n\n${kutipan ? 'Bagian yang ditandai: ' + kutipan + '\n' : ''}${isi.nama ? 'Nama: ' + isi.nama + '\n' : ''}Halaman: ${isi.halaman}\n`);
        window.lacak?.('masukan_kirim', { jenis: data.jenis, cara: 'email', halaman });
        selesai(true);
        return;
      }
      kirim.disabled = true; kirim.textContent = 'Mengirim…';
      try {
        // text/plain agar tidak perlu preflight CORS ke Apps Script
        const r = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(isi) });
        const j = await r.json().catch(() => ({ ok: r.ok }));
        if (!j.ok) throw new Error(j.galat || 'gagal');
        simpanLokal('masukan-terakhir', String(Date.now()));
        window.lacak?.('masukan_kirim', { jenis: data.jenis, cara: 'sheet', halaman });
        selesai(false);
      } catch (err) {
        pesanGalat('');
        status.innerHTML = 'Maaf, masukan gagal terkirim. Coba lagi, atau kirim email ke <a></a>.';
        const a = status.querySelector('a'); a.textContent = alamat;
        a.href = mailto(`[${nama}] Masukan aksara.terus.in${halaman}`, `${data.pesan}\n\nHalaman: ${isi.halaman}\n`);
      } finally { kirim.disabled = false; kirim.textContent = 'Kirim masukan'; }
    });

    const selesai = lewatEmail => {
      f.reset(); kutipan = '';
      const isiLama = d.querySelector('.ms-isi');
      const ok = el('div', 'ms-selesai', `<div class="ms-ikon" aria-hidden="true">🙏</div><h2>Terima kasih</h2>
<p>${lewatEmail ? 'Aplikasi email akan terbuka dengan pesanmu. Tinggal tekan Kirim.' : 'Masukanmu sudah terkirim dan akan segera dibaca.'}</p>
<div class="ms-tombol"><button type="button" class="ms-utama">Tutup</button></div>`);
      isiLama.hidden = true; d.append(ok);
      ok.querySelector('button').addEventListener('click', () => d.close());
      ok.querySelector('button').focus();
      d.addEventListener('close', () => { ok.remove(); isiLama.hidden = false; }, { once: true });
    };
    document.body.append(d);
    return d;
  };

  // Teks yang sedang dipilih di halaman ikut disertakan sebagai "bagian yang ditandai"
  let pilihanTerakhir = '';
  document.addEventListener('selectionchange', () => {
    const t = String(window.getSelection?.() || '').trim();
    if (t && !document.activeElement?.closest?.('.ms-dlg')) pilihanTerakhir = t.slice(0, 500);
  });

  const bukaForm = (jenis, sumber) => {
    dlgForm = dlgForm || buatForm();
    const f = dlgForm.querySelector('form');
    if (jenis) f.querySelector(`input[name=jenis][value="${jenis}"]`).checked = true;
    kutipan = String(window.getSelection?.() || '').trim().slice(0, 500) || pilihanTerakhir;
    pilihanTerakhir = '';
    const blok = dlgForm.querySelector('.ms-kutip-blok');
    blok.hidden = !kutipan;
    dlgForm.querySelector('.ms-kutip').textContent = kutipan;
    dlgForm.querySelector('.ms-status').textContent = '';
    document.querySelectorAll('dialog[open]').forEach(x => { if (x !== dlgForm && x.classList.contains('ms-dlg')) x.close(); });
    if (typeof dlgForm.showModal === 'function') dlgForm.showModal(); else dlgForm.setAttribute('open', '');
    setTimeout(() => f.pesan.focus(), 30);
    window.lacak?.('masukan_buka', { sumber, halaman });
  };
  window.bukaMasukan = bukaForm;

  // ---------- Tombol melayang di kiri bawah, di atas tombol donasi ----------
  // Bila tombol donasi ada di kanan (halaman Dokumen), tombol masukan ikut ke kanan agar tidak menutupi panel kiri.
  if (!diIframe) {
    const b = el('button', 'ms-melayang', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z"/><path d="M8.5 10.5h7M8.5 14h4.5"/></svg><span>Kirim masukan</span>`);
    b.type = 'button';
    b.setAttribute('aria-label', 'Kirim masukan: ide, saran, atau kesalahan');
    b.title = 'Ide, saran, atau ada yang keliru?';
    // Simpan teks yang dipilih sebelum tombol menerima fokus
    b.addEventListener('pointerdown', () => { const t = String(window.getSelection?.() || '').trim(); if (t) pilihanTerakhir = t.slice(0, 500); });
    b.addEventListener('click', () => bukaForm(null, 'melayang'));
    document.body.append(b);

    const traktir = document.querySelector('.traktir');
    const atur = () => {
      let bawah = 16;
      if (traktir) {
        const cs = getComputedStyle(traktir), r = traktir.getBoundingClientRect();
        const kanan = cs.display !== 'none' && r.width > 0 && r.left + r.width / 2 > innerWidth / 2;
        b.classList.toggle('kanan', kanan);
        if (r.width > 0 && cs.display !== 'none') { b.style.left = kanan ? '' : r.left + 'px'; b.style.right = kanan ? innerWidth - r.right + 'px' : ''; }
        if (cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05) bawah += r.height + 10;
      }
      b.style.bottom = `max(${bawah}px, calc(env(safe-area-inset-bottom, 0px) + ${bawah}px))`;
    };
    let antre = false;
    const jadwal = () => { if (antre) return; antre = true; requestAnimationFrame(() => { antre = false; atur(); }); };
    addEventListener('scroll', jadwal, { passive: true });
    addEventListener('resize', jadwal);
    if (traktir) {
      new MutationObserver(jadwal).observe(traktir, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
      traktir.addEventListener('transitionend', jadwal);
      traktir.addEventListener('transitionstart', jadwal);
    }
    atur(); setTimeout(atur, 400);
  }

  // ---------- Tautan email di halaman (a.surel) menjadi tautan form masukan ----------
  document.querySelectorAll('a.surel').forEach(a => {
    const t = a.previousSibling;
    if (t && t.nodeType === 3) t.textContent = t.textContent.replace(/dikirim ke\s*$/, 'dikirim lewat ');
    a.textContent = 'form masukan';
    a.href = '#masukan';
    a.removeAttribute('data-n'); a.removeAttribute('data-d');
    a.addEventListener('click', e => { e.preventDefault(); bukaForm(null, 'tautan-surel'); }, true);
  });

  // ---------- Tautan "Ada huruf atau ejaan yang keliru?" ----------
  if (!document.querySelector('.lapor-blok')) {
    const p = el('p', 'lapor-blok', 'Ada huruf atau ejaan yang keliru? <a class="lapor" href="#">Beri tahu kami</a>.');
    const a = p.querySelector('a');
    a.href = '#masukan';
    a.addEventListener('click', e => { e.preventDefault(); window.lacak?.('lapor_klik', { halaman }); bukaForm('kesalahan', 'tautan'); });
    // Letak: dialog Bantuan di halaman Dokumen; selain itu di footer, sebelum pengaturan privasi bila ada
    const bantuan = document.querySelector('#dlg-bantuan .dlg-isi') || document.querySelector('#dlg-bantuan');
    const footer = document.querySelector('footer .wrap');
    if (bantuan && !footer) {
      const h = el('h3'); h.textContent = 'Menemukan kesalahan?';
      p.style.margin = '0 0 4px';
      bantuan.append(h, p);
    } else if (footer) {
      const privasi = footer.querySelector('#privasi');
      if (privasi) privasi.before(p);
      else (footer.lastElementChild?.tagName === 'DIV' ? footer.lastElementChild : footer).append(p);
      p.style.cssText = 'margin:12px 0 0;font-size:.95em';
    }
  }

  // ---------- Pemberitahuan "masih dalam pengembangan" ----------
  // Muncul sekali; setelah ditutup tidak muncul lagi selama 7 hari (berlaku untuk semua halaman situs). Tidak muncul di iframe.
  const KUNCI = 'info-pengembangan', HARI = 7;
  if (!diIframe && !(Date.now() - Number(bacaLokal(KUNCI) || 0) < HARI * 864e5)) {
    const d = el('dialog', 'ms-dlg');
    d.id = 'info-kembang';
    d.setAttribute('aria-labelledby', 'ik-judul');
    d.innerHTML = `<span class="ms-label">Tahap pengembangan</span>
<h2 id="ik-judul">Situs ini masih dikembangkan</h2>
<p>aksara.terus.in masih terus diperbaiki, jadi mungkin masih ada huruf, aturan, atau penjelasan yang keliru.</p>
<p>Kalau kamu menemukan kesalahan, atau punya ide dan saran, silakan sampaikan lewat <a class="ik-alamat" href="#masukan">form masukan</a>. Terima kasih <span role="img" aria-label="tangan bersedekap">🙏</span></p>
<div class="ms-tombol"><button type="button" class="ms-kedua ik-masukan">Kirim masukan</button><button type="button" class="ms-utama ik-tutup">Mengerti</button></div>`;
    d.querySelector('.ik-alamat').addEventListener('click', e => { e.preventDefault(); d.close('masukan'); bukaForm(null, 'pemberitahuan'); });
    d.querySelector('.ik-tutup').addEventListener('click', () => d.close('mengerti'));
    d.querySelector('.ik-masukan').addEventListener('click', () => { d.close('masukan'); bukaForm(null, 'pemberitahuan'); });
    d.addEventListener('click', e => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close('luar');
    });
    d.addEventListener('close', () => { simpanLokal(KUNCI, String(Date.now())); window.lacak?.('info_pengembangan', { aksi: d.returnValue || 'tutup', halaman }); });
    setTimeout(() => {
      document.body.append(d);
      if (typeof d.showModal === 'function') { d.showModal(); d.querySelector('.ik-tutup').focus(); } else d.setAttribute('open', '');
    }, 500);
  }
})();
