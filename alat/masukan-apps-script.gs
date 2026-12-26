/**
 * Penerima form masukan aksara.terus.in (dipakai oleh alat/lapor.js).
 * Menyimpan setiap masukan sebagai satu baris di Google Sheet.
 *
 * Cara memasang (sekali saja):
 * 1. Buat Google Sheet baru, misalnya "Masukan aksara.terus.in".
 * 2. Di Sheet itu: Ekstensi → Apps Script. Hapus isi Code.gs, tempel seluruh berkas ini, lalu Simpan.
 * 3. Klik Terapkan (Deploy) → Deployment baru → jenis: Aplikasi web.
 *      Jalankan sebagai: Saya
 *      Yang memiliki akses: Siapa saja
 *    Klik Terapkan, izinkan aksesnya, lalu salin URL aplikasi web (berakhiran /exec).
 * 4. Tempel URL itu ke konstanta ENDPOINT di alat/lapor.js.
 *
 * Cara lain bila menu Ekstensi → Apps Script tidak bisa dibuka (misalnya karena banyak akun Google login):
 * buka script.google.com → Proyek baru, tempel berkas ini, lalu isi ID_SHEET dengan ID Google Sheet
 * (bagian alamat Sheet di antara /d/ dan /edit). Lanjutkan dari langkah 3.
 *
 * Bila kode ini diubah, terapkan ulang lewat Terapkan → Kelola deployment → Edit → Versi baru,
 * agar URL-nya tetap sama.
 */

const NAMA_LEMBAR = 'Masukan';
// Kosongkan bila skrip dibuat dari menu Ekstensi di dalam Sheet. Isi dengan ID Sheet bila skrip dibuat dari script.google.com.
const ID_SHEET = '';
const bukaSheet = () => ID_SHEET ? SpreadsheetApp.openById(ID_SHEET) : SpreadsheetApp.getActiveSpreadsheet();
// true = kirim email pemberitahuan ke pemilik Sheet setiap ada masukan baru
const KIRIM_NOTIFIKASI = true;
const KOLOM = ['Waktu', 'Jenis', 'Pesan', 'Bagian yang ditandai', 'Nama', 'Email', 'Halaman', 'Bahasa browser'];

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.situs) return keluar({ ok: true });                       // jebakan robot spam
    const pesan = String(d.pesan || '').trim();
    if (pesan.length < 3) return keluar({ ok: false, galat: 'Pesan kosong' });

    // Teks yang diawali = + - @ bisa terbaca sebagai rumus di spreadsheet: beri tanda petik di depannya
    const aman = (v, maks) => String(v || '').trim().slice(0, maks).replace(/^[=+\-@\t\r]/, "'$&");
    const baris = [new Date(), aman(d.jenis, 40), aman(pesan, 3000), aman(d.kutipan, 500),
                   aman(d.nama, 100), aman(d.email, 200), aman(d.halaman, 300), aman(d.bahasa, 40)];

    const kunci = LockService.getScriptLock();
    kunci.waitLock(10000);
    try {
      const ss = bukaSheet();
      const lembar = ss.getSheetByName(NAMA_LEMBAR) || ss.insertSheet(NAMA_LEMBAR);
      if (lembar.getLastRow() === 0) {
        lembar.appendRow(KOLOM);
        lembar.setFrozenRows(1);
        lembar.getRange(1, 1, 1, KOLOM.length).setFontWeight('bold');
      }
      lembar.appendRow(baris);
    } finally {
      kunci.releaseLock();
    }

    if (KIRIM_NOTIFIKASI) {
      const pemilik = Session.getEffectiveUser().getEmail();
      if (pemilik) {
        MailApp.sendEmail({
          to: pemilik,
          subject: '[aksara.terus.in] ' + baris[1] + ': ' + pesan.slice(0, 60),
          body: pesan + '\n\n' + (d.kutipan ? 'Bagian yang ditandai: ' + d.kutipan + '\n' : '') +
                (d.nama ? 'Nama: ' + d.nama + '\n' : '') + (d.email ? 'Email: ' + d.email + '\n' : '') +
                'Halaman: ' + (d.halaman || '-') + '\n\nSemua masukan: ' + bukaSheet().getUrl(),
          replyTo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || '') ? d.email : undefined
        });
      }
    }
    return keluar({ ok: true });
  } catch (err) {
    return keluar({ ok: false, galat: String(err) });
  }
}

// Membuka URL /exec di browser hanya menampilkan tanda bahwa penerima sudah aktif
function doGet() {
  return keluar({ ok: true, pesan: 'Penerima masukan aksara.terus.in aktif' });
}

function keluar(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
