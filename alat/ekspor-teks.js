// Ekspor teks dari editor gambar aksara.terus.in: hanya huruf, latar transparan, untuk cetak besar.
// SVG: setiap huruf diubah menjadi kurva (outline) dengan HarfBuzz, jadi tidak butuh font terpasang dan
// susunan pasangan, sandhangan, dan tanda vokal tetap sama dengan pratinjau. PNG: SVG itu digambar ulang
// pada resolusi tinggi.
//
// tata = { lapis: [...] } dari window.editorAksara.tataTeks(); tiap lapis berisi letak, putaran, warna,
// garis tepi, dan baris berisi potongan teks dengan string font kanvas ("500 130px \"Aksara Jawa\"").
import * as hb from './hb/index.js';

const DASAR = new URL('.', import.meta.url);
// Font Latin di editor dimuat dari Google Fonts (WOFF2 terpecah per rentang huruf); untuk kurva dipakai salinan TTF sendiri
const LATIN = [
  { keluarga: 'cormorant garamond', gaya: 'normal', berat: [300, 700], url: new URL('fonta/CormorantGaramond-VF.ttf', DASAR).href, rentang: null, skala: 1 },
  { keluarga: 'cormorant garamond', gaya: 'italic', berat: [300, 700], url: new URL('fonta/CormorantGaramond-Italic-VF.ttf', DASAR).href, rentang: null, skala: 1 }
];
const CADANGAN = LATIN[0];

// ---------- Membaca @font-face halaman ----------
const urai = s => s.replace(/^["']|["']$/g, '').trim().toLowerCase();
const rentangUnicode = teks => teks ? teks.split(',').map(r => {
  const m = r.trim().replace(/^U\+/i, '').split('-');
  const a = parseInt(m[0].replace(/\?/g, '0'), 16), b = m[1] ? parseInt(m[1], 16) : parseInt(m[0].replace(/\?/g, 'F'), 16);
  return [a, b];
}) : null;
let wajah = null;
const bacaWajah = () => {
  if (wajah) return wajah;
  wajah = [...LATIN];
  const jelajah = (rules, base) => {
    for (const r of rules) {
      if (r.cssRules && !(r instanceof CSSFontFaceRule)) { try { jelajah(r.cssRules, base); } catch (e) {} continue; }
      if (!(r instanceof CSSFontFaceRule)) continue;
      const st = r.style, src = st.getPropertyValue('src');
      const m = src.match(/url\(\s*["']?([^"')]+\.woff2?)(?:\?[^"')]*)?["']?\s*\)/i) || src.match(/url\(\s*["']?([^"')?]+)[^"')]*["']?\s*\)/i);
      if (!m) continue;
      const berat = (st.getPropertyValue('font-weight') || '400').trim().split(/\s+/).map(v => v === 'normal' ? 400 : v === 'bold' ? 700 : +v);
      const ukuran = st.getPropertyValue('size-adjust');
      wajah.push({
        keluarga: urai(st.getPropertyValue('font-family')),
        gaya: /italic|oblique/.test(st.getPropertyValue('font-style')) ? 'italic' : 'normal',
        berat: [berat[0] || 400, berat[1] || berat[0] || 400],
        // Font aksara disalin juga dalam TTF di sebelah WOFF2-nya (HarfBuzz tidak membaca WOFF2)
        // ?v=… (penanda versi dari versi.py) dibuang: TTF punya sidiknya sendiri dan HarfBuzz hanya butuh berkasnya
        url: new URL(m[1], base).href.replace(/[?#].*$/, '').replace(/\.woff2?$/i, '.ttf'),
        rentang: rentangUnicode(st.getPropertyValue('unicode-range')),
        skala: ukuran && ukuran.trim().endsWith('%') ? parseFloat(ukuran) / 100 : 1
      });
    }
  };
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch (e) { continue; }   // stylesheet lintas situs (Google Fonts) tidak bisa dibaca
    jelajah(rules, sh.href || location.href);
  }
  return wajah;
};
const tercakup = (w, cp) => !w.rentang || w.rentang.some(([a, b]) => cp >= a && cp <= b);
// font kanvas: "[italic ]berat ukuranpx keluarga, keluarga"
const uraiFont = f => {
  const m = f.match(/^(italic\s+)?(\d+)\s+([\d.]+)px\s+(.+)$/);
  return { miring: !!m[1], berat: +m[2], px: +m[3], keluarga: m[4].split(',').map(urai) };
};
const pilihWajah = (font, cp) => {
  const semua = bacaWajah();
  const cocokBerat = daftar => daftar.sort((a, b) => {
    const jarak = w => font.berat < w.berat[0] ? w.berat[0] - font.berat : font.berat > w.berat[1] ? font.berat - w.berat[1] : 0;
    return jarak(a) - jarak(b);
  })[0];
  for (const k of font.keluarga) {
    const daftar = semua.filter(w => w.keluarga === k && tercakup(w, cp));
    if (!daftar.length) continue;
    const segaya = daftar.filter(w => w.gaya === (font.miring ? 'italic' : 'normal'));
    return cocokBerat(segaya.length ? segaya : daftar);
  }
  // Tidak ada di keluarga yang diminta: pakai font lain di halaman yang punya huruf itu, lalu Cormorant
  return cocokBerat(semua.filter(w => w.rentang && tercakup(w, cp))) || CADANGAN;
};

// ---------- Memuat font ke HarfBuzz ----------
const muatan = new Map();
const muatFont = w => {
  if (!muatan.has(w.url)) muatan.set(w.url, (async () => {
    const r = await fetch(w.url);
    if (!r.ok) throw new Error('Font tidak ditemukan: ' + w.url);
    const face = new hb.Face(new hb.Blob(await r.arrayBuffer()));
    return { face, sumbu: face.getAxisInfos(), fonts: new Map() };
  })());
  return muatan.get(w.url);
};
const fontBerat = (F, berat) => {
  if (!F.fonts.has(berat)) {
    const f = new hb.Font(F.face);
    const a = F.sumbu.wght;
    if (a) f.setVariations([new hb.Variation('wght', Math.max(a.min, Math.min(a.max, berat)))]);
    F.fonts.set(berat, { f, jalur: new Map() });
  }
  return F.fonts.get(berat);
};
const jalurHuruf = (FB, gid) => {
  if (!FB.jalur.has(gid)) FB.jalur.set(gid, FB.f.glyphToPath(gid));
  return FB.jalur.get(gid);
};

// ---------- Memecah teks per font, lalu membentuk huruf ----------
const LEKAT = /[\p{M}\u200C\u200D\uFE00-\uFE0F]/u;
const potongPerFont = (teks, font) => {
  const bagian = [];
  for (const ch of teks) {
    const akhir = bagian[bagian.length - 1];
    if (akhir && (LEKAT.test(ch) || ch === ' ' && tercakup(akhir.w, 32))) { akhir.t += ch; continue; }
    const w = pilihWajah(font, ch.codePointAt(0));
    if (akhir && akhir.w === w) akhir.t += ch; else bagian.push({ t: ch, w });
  }
  return bagian;
};
const bentuk = (FB, teks, arah) => {
  const buf = new hb.Buffer();
  buf.addText(teks);
  buf.guessSegmentProperties();
  if (arah) buf.setDirection(arah === 'rtl' ? hb.Direction.RTL : hb.Direction.LTR);
  hb.shape(FB.f, buf);
  return { info: buf.getGlyphInfos(), pos: buf.getGlyphPositions() };
};
const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
// Huruf satu potongan teks: [{ gid, x, y, FB, k }] dalam satuan piksel, x dari awal potongan
const hurufPotongan = async (teks, fontKanvas) => {
  const font = uraiFont(fontKanvas), hasil = [];
  let pena = 0;
  let bagian = potongPerFont(teks, font);
  // Tulisan Arab (Jawi): susunan kanan ke kiri; angka di dalamnya tetap kiri ke kanan
  const kananKiri = RTL.test(teks);
  if (kananKiri) bagian = bagian.flatMap(b => (b.t.match(/\p{Nd}+|[^\p{Nd}]+/gu) || []).map(t => ({ t, w: b.w, angka: /^\p{Nd}/u.test(t) }))).reverse();
  for (const b of bagian) {
    const F = await muatFont(b.w), FB = fontBerat(F, font.berat);
    const k = font.px * b.w.skala / F.face.upem;
    const miring = font.miring && b.w.gaya !== 'italic';   // kanvas memiringkan sendiri font yang tidak punya bentuk miring
    const { info, pos } = bentuk(FB, b.t, kananKiri ? (b.angka ? 'ltr' : 'rtl') : null);
    info.forEach((g, i) => {
      const p = pos[i];
      hasil.push({ gid: g.codepoint, x: pena + p.xOffset * k, y: -p.yOffset * k, FB, k, miring });
      pena += p.xAdvance * k;
    });
  }
  return { hasil, lebar: pena };
};

// ---------- Jalur SVG ----------
// Ubah jalur huruf (satuan font, sumbu y ke atas) ke koordinat gambar: skala, geser, miring, lalu putar lapis
const ubahJalur = (d, k, ox, oy, miring, M, kotak) => d.replace(/([MLQCZ])([^MLQCZ]*)/g, (_, c, arg) => {
  const n = arg.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
  const out = [];
  for (let i = 0; i + 1 < n.length; i += 2) {
    const fx = +n[i], fy = +n[i + 1];
    const lx = ox + (fx + (miring ? fy * .2 : 0)) * k, ly = oy - fy * k;
    const gx = M.a * lx + M.c * ly + M.e, gy = M.b * lx + M.d * ly + M.f;
    if (gx < kotak[0]) kotak[0] = gx; if (gy < kotak[1]) kotak[1] = gy; if (gx > kotak[2]) kotak[2] = gx; if (gy > kotak[3]) kotak[3] = gy;
    out.push(gx.toFixed(2) + ' ' + gy.toFixed(2));
  }
  return c + out.join(' ');
});
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export async function buatSVG(tata) {
  const kotak = [Infinity, Infinity, -Infinity, -Infinity];
  const kelompok = [];
  let garisMaks = 0;
  for (const L of tata.lapis) {
    const a = L.rot * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    const M = { a: cos, b: sin, c: -sin, d: cos, e: L.x, f: L.y };
    let y = -L.h / 2;
    const baris = [];
    for (const b of L.baris) {
      const x0 = L.rata === 'center' ? -b.w / 2 : L.rata === 'left' ? -L.w / 2 : L.w / 2 - b.w;
      const by = y + b.s * (b.naik ?? .95), jalur = [];   // letak garis dasar, sama dengan kanvas
      let x = x0;
      for (const g of b.runs) {
        if (g.t.trim()) {
          const { hasil } = await hurufPotongan(g.t, g.font);
          for (const h of hasil) {
            const d = jalurHuruf(h.FB, h.gid);
            if (d) jalur.push(ubahJalur(d, h.k, x + h.x, by + h.y, h.miring, M, kotak));
          }
        }
        x += g.w;   // lebar dari kanvas, supaya letak sama dengan pratinjau
      }
      // Garis tepi huruf, sama dengan rumus di kanvas
      const lebarGaris = L.garis ? L.garis * 2 * b.s / 100 * b.garis + 2 : 0;
      garisMaks = Math.max(garisMaks, lebarGaris);
      if (jalur.length) baris.push({ d: jalur.join(''), pudar: b.latin && L.dua, lebarGaris });
      y += b.h;
    }
    kelompok.push({ L, baris });
  }
  if (!isFinite(kotak[0])) throw new Error('kosong');
  const tepiLuar = garisMaks / 2 + 8;
  const x0 = Math.floor(kotak[0] - tepiLuar), y0 = Math.floor(kotak[1] - tepiLuar);
  const W = Math.ceil(kotak[2] + tepiLuar) - x0, H = Math.ceil(kotak[3] + tepiLuar) - y0;
  const isiSVG = kelompok.map(({ L, baris }) => {
    let s = '';
    // Garis tepi digambar di bawah isi huruf
    for (const b of baris) if (b.lebarGaris) s += `<path d="${b.d}" fill="${esc(L.warnaGaris)}" stroke="${esc(L.warnaGaris)}" stroke-width="${b.lebarGaris.toFixed(2)}" stroke-linejoin="round" stroke-miterlimit="2"/>`;
    const penuh = baris.filter(b => !b.pudar).map(b => b.d).join(''), pudar = baris.filter(b => b.pudar).map(b => b.d).join('');
    if (penuh) s += `<path d="${penuh}" fill="${esc(L.warna)}"/>`;
    if (pudar) s += `<path d="${pudar}" fill="${esc(L.warna)}" fill-opacity=".85"/>`;
    return `<g>${s}</g>`;
  }).join('\n');
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x0} ${y0} ${W} ${H}">
<title>${esc(tata.judul || 'Teks aksara')}</title>
${isiSVG}
</svg>
`;
  return { svg, lebar: W, tinggi: H };
}

// PNG transparan: SVG digambar ke kanvas dengan sisi terpanjang `sisi` piksel
export async function buatPNG(tata, sisi = 4000) {
  const { svg, lebar, tinggi } = await buatSVG(tata);
  const k = sisi / Math.max(lebar, tinggi);
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = Math.round(lebar * k); c.height = Math.round(tinggi * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    return { blob, lebar: c.width, tinggi: c.height };
  } finally { URL.revokeObjectURL(url); }
}
