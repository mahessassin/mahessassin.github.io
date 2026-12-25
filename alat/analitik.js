// Google Analytics untuk semua halaman aksara.terus.in (alat bersama).
// Dimuat langsung tanpa banner izin. Pengunjung yang dulu memilih "Tidak"
// (izin-analitik=tidak, cookie .terus.in atau localStorage) tetap tidak dihitung.
// Hanya aktif di terus.in, atau di lokal dengan ?ga-uji.
(() => {
  if (window.__analitik) return;
  window.__analitik = true;
  const ID = 'G-HC21W2ZJ7P', KUNCI = 'izin-analitik';
  const host = location.hostname;
  const lokal = /^(localhost|127\.0\.0\.1)$|\.terus\.kan$/.test(host);
  const aktif = /(^|\.)terus\.in$/.test(host) || (lokal && /[?&]ga-uji\b/.test(location.search));

  const baca = () => {
    const m = document.cookie.match(/(?:^|; )izin-analitik=(ya|tidak)/);
    if (m) return m[1];
    try { return localStorage.getItem(KUNCI); } catch (e) { return null; }
  };
  const ditolak = () => baca() === 'tidak';

  window.lacak = () => {};
  if (aktif && !ditolak()) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    const sc = document.createElement('script');
    sc.async = true; sc.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID;
    document.head.appendChild(sc);
    window.lacak = (n, p) => gtag('event', n, p || {});
  }

  // Pemberitahuan dan tautan menolak di footer sengaja dihapus (atas permintaan pemilik situs)
})();
