// Tautan "Ada huruf atau ejaan yang keliru?" di semua halaman aksara.terus.in.
// Alamat email baru disusun saat tautan disentuh, jadi tidak tertulis utuh di HTML (mengurangi spam).
// Subjek dan isi email otomatis menyebut halaman asal.
(() => {
  if (document.querySelector('.lapor-blok')) return;
  const alamat = () => ['aksara', 'terus.in'].join('@');
  const halaman = location.pathname.replace(/index\.html$/, '');
  const mailto = () => 'mailto:' + alamat() + '?subject=' + encodeURIComponent('Masukan aksara.terus.in' + halaman) +
    '&body=' + encodeURIComponent('Halaman: ' + location.origin + halaman + '\n\nBagian yang keliru:\n\nSeharusnya:\n\n');

  const p = document.createElement('p');
  p.className = 'lapor-blok';
  p.innerHTML = 'Ada huruf atau ejaan yang keliru? <a class="lapor" href="#">Beri tahu kami lewat email</a>.';
  const a = p.querySelector('a');
  const siapkan = () => { a.href = mailto(); };
  ['pointerenter', 'focus', 'touchstart'].forEach(e => a.addEventListener(e, siapkan, { passive: true }));
  a.addEventListener('click', () => { siapkan(); window.lacak?.('lapor_klik', { halaman }); });

  // Letak: dialog Bantuan di halaman Dokumen; selain itu di footer, sebelum pengaturan privasi bila ada
  const bantuan = document.querySelector('#dlg-bantuan .dlg-isi') || document.querySelector('#dlg-bantuan');
  const footer = document.querySelector('footer .wrap');
  if (bantuan && !footer) {
    const h = document.createElement('h3'); h.textContent = 'Menemukan kesalahan?';
    p.style.margin = '0 0 4px';
    bantuan.append(h, p);
  } else if (footer) {
    const privasi = footer.querySelector('#privasi');
    if (privasi) privasi.before(p);
    else (footer.lastElementChild?.tagName === 'DIV' ? footer.lastElementChild : footer).append(p);
    p.style.cssText = 'margin:12px 0 0;font-size:.95em';
  } else return;
})();
