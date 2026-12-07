// Bagian bersama Checkout & Pembayaran member (dipakai versi mobile dan desktop).
import { C, I, frame, rect, text, icon, card, chip, btn, avatar, divider, field, iconTile, rp } from './lib.mjs';
export const ITEMS = [['Balinese Massage 60 menit', 180000, 1], ['Body Scrub 90 menit', 220000, 1]];
export const SUB = ITEMS.reduce((s, [, p, q]) => s + p * q, 0), UNIK = 512, TOTAL = SUB + UNIK;

// "Memesan sebagai": data dari akun, HP terkunci, opsi beli untuk orang lain
export const pembeli = (p, x, y, w) => {
  const k = card(p, 'Memesan sebagai', x, y, w, 168, { r: 22 });
  text(k, 20, 18, 'MEMESAN SEBAGAI', 10.5, 'SemiBold', C.mute, { ls: '8%' });
  avatar(k, 20, 44, 48, 'SW');
  text(k, 80, 46, 'Sari Wulandari', 16, 'SemiBold', C.ink);
  text(k, 80, 70, '0812 3456 7890', 13.5, 'Regular', C.ink2);
  chip(k, w - 92, 50, 'MEMBER', C.pri, C.priT, { w: 72 });
  divider(k, 20, 108, w - 40);
  icon(k, 20, 124, I.gift, C.pri, 18, 1.8); text(k, 46, 124, 'Beli untuk orang lain?', 14, 'SemiBold', C.pri);
  text(k, 46, 144, 'Kode voucher dikirim ke nomor penerima.', 12, 'Regular', C.mute);
  return k;
};
// ringkasan item + stepper jumlah
export const ringkasan = (p, x, y, w, o = {}) => {
  const h = 96 + ITEMS.length * 76, k = card(p, 'Ringkasan', x, y, w, h, { r: 22 });
  text(k, 20, 20, 'Ringkasan', 16, 'SemiBold', C.ink);
  chip(k, w - 150, 20, 'KIMAYA SURABAYA', C.ink2, C.soft, { w: 130, stroke: C.line });
  ITEMS.forEach(([nm, harga, q], i) => {
    const iy = 64 + i * 76; if (i) divider(k, 20, iy - 8, w - 40);
    iconTile(k, 20, iy + 4, I.ticket, C.pri, C.priT, 44);
    const nw = w - 204, dua = nm.length * 7.6 > nw;   // nama panjang boleh 2 baris, harga turun
    text(k, 76, iy + (dua ? -4 : 2), nm, 14, 'SemiBold', C.ink, { width: nw, lh: '130%' }); text(k, 76, iy + (dua ? 34 : 26), rp(harga), 13, 'Regular', C.ink2);
    const st = frame(k, 'Jumlah', w - 116, iy + 8, 96, 36, { fill: C.soft, cornerRadius: 18 });
    text(st, 0, 7, '−', 16, 'Medium', C.ink2, { width: 32, align: 'center' }); text(st, 32, 8, String(q), 14, 'SemiBold', C.ink, { width: 32, align: 'center' }); text(st, 64, 7, '+', 16, 'Medium', C.ink2, { width: 32, align: 'center' });
  });
  text(k, 20, h - 30, '+ Tambah voucher lain', 13.5, 'SemiBold', C.pri);
  return k;
};
export const kupon = (p, x, y, w) => {
  field(p, x, y, w - 104, 'Kode kupon (opsional)', 'Masukkan kode', { icon: I.ticket, ph: true });
  btn(p, x + w - 92, y + 26, 92, 'Pakai', 'ghost', { h: 52, fs: 14 });
};
// total + catatan kode unik + tombol
export const totalBox = (p, x, y, w) => {
  text(p, x, y, 'Subtotal', 14, 'Regular', C.ink2); text(p, x, y, rp(SUB), 14, 'Medium', C.ink, { width: w, align: 'right' });
  text(p, x, y + 28, 'Kode unik', 14, 'Regular', C.ink2); text(p, x, y + 28, 'Ditambahkan saat pesanan dibuat', 13, 'Regular', C.mute, { width: w, align: 'right' });
  divider(p, x, y + 60, w);
  text(p, x, y + 74, 'Total', 16, 'SemiBold', C.ink); text(p, x, y + 72, rp(SUB), 20, 'Bold', C.ink, { width: w, align: 'right' });
};

// ---- Pembayaran ----
export const batas = (p, x, y, w) => {
  const k = frame(p, 'Batas bayar', x, y, w, 64, { fill: C.warnT, cornerRadius: 18 });
  icon(k, 18, 21, I.clock, C.warn, 22, 1.9);
  text(k, 52, 13, 'Bayar sebelum 8 Des 2026, 14.20', 14, 'SemiBold', C.warn);
  text(k, 52, 34, 'Sisa waktu 23:41:05', 12.5, 'Medium', C.warn);
};
// jumlah transfer, 3 digit terakhir disorot
export const jumlah = (p, x, y, w) => {
  const k = card(p, 'Jumlah transfer', x, y, w, 150, { r: 22 });
  text(k, 20, 18, 'JUMLAH TRANSFER', 10.5, 'SemiBold', C.mute, { ls: '8%' });
  text(k, 20, 42, 'Rp400.', 32, 'Bold', C.ink);
  const hl = frame(k, 'Kode unik', 142, 40, 70, 46, { fill: C.lime, cornerRadius: 10 }); text(hl, 0, 2, '512', 32, 'Bold', C.priDk, { width: 70, align: 'center' });
  const s = frame(k, 'Salin', w - 104, 44, 84, 40, { fill: C.priT, cornerRadius: 20 }); icon(s, 14, 11, I.copy, C.pri, 18, 2); text(s, 38, 11, 'Salin', 13, 'SemiBold', C.pri);
  text(k, 20, 100, 'Transfer tepat sampai 3 digit terakhir supaya pembayaran dikenali otomatis.', 12.5, 'Regular', C.ink2, { width: w - 40, lh: '145%' });
};
export const rekening = (p, x, y, w) => {
  const k = card(p, 'Rekening tujuan', x, y, w, 132, { r: 22 });
  text(k, 20, 18, 'REKENING TUJUAN', 10.5, 'SemiBold', C.mute, { ls: '8%' });
  iconTile(k, 20, 48, I.wallet, C.pri, C.priT, 48);
  text(k, 82, 46, 'BCA · 123 456 7890', 16, 'Bold', C.ink, { ls: '2%' });
  text(k, 82, 72, 'a.n. Kimaya Experience', 13, 'Regular', C.ink2);
  if (w < 400) { const s = frame(k, 'Salin', w - 60, 50, 40, 40, { fill: C.priT, cornerRadius: 20 }); icon(s, 11, 11, I.copy, C.pri, 18, 2); }   // sempit: tombol ikon saja
  else { const s = frame(k, 'Salin', w - 104, 50, 84, 40, { fill: C.priT, cornerRadius: 20 }); icon(s, 14, 11, I.copy, C.pri, 18, 2); text(s, 38, 11, 'Salin', 13, 'SemiBold', C.pri); }
  text(k, 82, 100, 'Contoh, ikuti rekening di Pengaturan Toko', 11.5, 'Regular', C.mute);
};
export const langkah = (p, x, y, w) => {
  const k = card(p, 'Setelah transfer', x, y, w, 176, { r: 22 });
  text(k, 20, 18, 'Setelah transfer', 15, 'SemiBold', C.ink);
  [['Pembayaran dikenali otomatis', 'Biasanya dalam beberapa menit.'], ['Kode voucher terbit', 'Muncul di halaman ini dan di tab Voucher.'], ['Faktur siap diunduh', 'Ada di Profil, lalu Pesanan.']].forEach(([t, s], i) => {
    const d = frame(k, 'No', 20, 54 + i * 40, 26, 26, { fill: C.priT, cornerRadius: 13 }); text(d, 0, 4, String(i + 1), 12, 'Bold', C.pri, { width: 26, align: 'center' });
    text(k, 58, 52 + i * 40, t, 13.5, 'SemiBold', C.ink); text(k, 58, 70 + i * 40, s, 12, 'Regular', C.mute);
  });
};
export const ringkasBayar = (p, x, y, w) => {
  const k = card(p, 'Rincian pesanan', x, y, w, 236, { r: 22 });
  text(k, 20, 20, 'Rincian pesanan', 15, 'SemiBold', C.ink); text(k, 20, 20, 'KO-261207-0015', 13, 'Medium', C.mute, { width: w - 40, align: 'right' });
  const row = (yy, a, b, bold) => { text(k, 20, yy, a, bold ? 15 : 13.5, bold ? 'SemiBold' : 'Regular', bold ? C.ink : C.ink2); text(k, 20, yy, b, bold ? 16 : 13.5, bold ? 'Bold' : 'Medium', C.ink, { width: w - 40, align: 'right' }); };
  ITEMS.forEach(([nm, h, q], i) => row(60 + i * 28, `${nm} × ${q}`, rp(h * q)));
  row(116, 'Kode unik', rp(UNIK));
  divider(k, 20, 150, w - 40);
  row(166, 'Total', rp(TOTAL), true);
  text(k, 20, 200, 'Tersimpan di akun Anda: Profil, lalu Pesanan.', 12, 'Regular', C.mute);
};
