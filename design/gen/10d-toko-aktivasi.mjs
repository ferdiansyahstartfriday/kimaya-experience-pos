// Layar 10d: Detail pesanan Magic Card yang sudah lunas, menunggu aktivasi member oleh staf lalu Kirim WA Member ID.
import { C, frame, rect, text, rp, thead, field, radio, btn } from './lib.mjs';
import { toko, detailHead, mini, riwayat } from './toko-base.mjs';

const root = toko('10d Toko Online - Aktivasi Magic Card (Admin)', 3372);
detailHead(root, 'Pesanan KO-261127-0030', 'Menunggu aktivasi', 'Jumat, 27 Nov 2026 13.40  ·  lunas otomatis 13.52 lewat Moota');
btn(root, 1268, 30, 140, 'Refund', 'dan', 44);

const T = frame(root, 'Item & data member', 128, 128, 820, 658, { fill: C.card, cornerRadius: 24, clip: true });
text(T, 24, 24, 'Item', 17, 'SemiBold', C.ink);
thead(T, 64, 820, [['No', 24], ['Item', 64], ['Qty', 480], ['Harga', 540], ['Subtotal', 680]]);
text(T, 24, 128, '1', 13, 'Medium', C.mute);
text(T, 64, 116, 'Magic Card', 14, 'SemiBold', C.ink);
text(T, 64, 138, 'Membership lifetime, berlaku di semua cabang', 11, 'Regular', C.mute);
text(T, 480, 128, '1', 13, 'Regular', C.ink2); text(T, 540, 128, rp(100000), 13, 'Regular', C.ink2); text(T, 680, 128, rp(100000), 13, 'SemiBold', C.ink);

const by = frame(T, 'Pembayaran', 24, 184, 364, 104, { fill: C.upT, cornerRadius: 16 });
text(by, 16, 14, 'Cocok otomatis', 13, 'SemiBold', C.up);
text(by, 16, 38, 'Mutasi BCA 13.52  ·  BIMA SANTOSO', 13, 'Medium', C.ink);
text(by, 16, 62, rp(100087) + ' masuk ke BCA 123 456 7890', 12, 'Regular', C.ink2);
text(by, 16, 82, 'Tercatat sebagai faktur KE-ONL-261127-0003', 12, 'SemiBold', C.pri);
const R = frame(T, 'Ringkasan', 412, 184, 384, 104, { fill: C.soft, cornerRadius: 16 });
[['Subtotal', rp(100000)], ['Kode unik', '+' + rp(87)]].forEach(([l, v], i) => {
  text(R, 18, 14 + i * 24, l, 13, 'Regular', C.ink2);
  text(R, 180, 14 + i * 24, v, 13, 'Medium', C.ink, { width: 186, align: 'right' });
});
rect(R, 18, 64, 348, 1, C.line);
text(R, 18, 74, 'Total dibayar', 14, 'SemiBold', C.ink);
text(R, 180, 72, rp(100087), 16, 'SemiBold', C.ink, { width: 186, align: 'right' });

text(T, 24, 312, 'Data member dari checkout', 17, 'SemiBold', C.ink);
field(T, 24, 344, 244, 'Nama', 'Bima Santoso', { off: true });
field(T, 288, 344, 244, 'Nomor HP', '0813 9000 1122', { off: true });
field(T, 552, 344, 244, 'Tanggal lahir', '14 Mar 1995', { off: true });

text(T, 24, 432, 'Customer di POS', 17, 'SemiBold', C.ink);
text(T, 24, 458, 'Nomor HP ini sudah terdaftar. Pastikan orangnya sama sebelum mengaktifkan.', 12, 'Regular', C.mute);
const o1 = frame(T, 'Pilih / pakai customer lama', 24, 488, 772, 64, { fill: C.priTint, cornerRadius: 14, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
radio(o1, 16, 22, true);
text(o1, 50, 11, 'Pakai customer lama: Bima Santoso  ·  0813 9000 1122', 14, 'SemiBold', C.ink);
text(o1, 50, 35, 'Terdaftar Agu 2026 di Surabaya, 3 kunjungan, belum member', 12, 'Regular', C.ink2);
const o2 = frame(T, 'Pilih / customer baru', 24, 564, 772, 64, { fill: C.card, cornerRadius: 14, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
radio(o2, 16, 22, false);
text(o2, 50, 11, 'Buat customer baru dengan nomor HP lain', 14, 'SemiBold', C.ink);
text(o2, 50, 35, 'Nomor 0813 9000 1122 sudah dipakai, jadi nomor baru wajib diisi', 12, 'Regular', C.mute);

const P = frame(root, 'Langkah & riwayat', 968, 128, 440, 658, { fill: C.card, cornerRadius: 24 });
text(P, 24, 20, 'Langkah', 17, 'SemiBold', C.ink);
const step = (y, no, t, sub, label, on) => {
  const s = frame(P, 'Langkah ' + no, 24, y, 392, 156, { fill: on ? C.card : C.soft, cornerRadius: 16, ...(on ? { stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' } : {}) });
  const c = frame(s, 'Nomor', 16, 16, 28, 28, { fill: on ? C.pri : '#DADADA', cornerRadius: 14 });
  text(c, 0, 4, String(no), 13, 'SemiBold', '#FFFFFF', { width: 28, align: 'center' });
  text(s, 56, 18, t, 15, 'SemiBold', on ? C.ink : C.mute);
  text(s, 16, 54, sub, 12, 'Regular', on ? C.ink2 : C.mute, { width: 360 });
  btn(s, 16, 100, 360, label, on ? 'pri' : 'gray', 40);
};
step(52, 1, 'Aktifkan member', 'Member ID terbit, tanggal lahir dikunci, diskon member berlaku di semua cabang.', 'Aktifkan member', true);
step(220, 2, 'Kirim Member ID lewat WhatsApp', 'Pesan berisi Member ID dan info bahwa saldo poin ditanyakan ke CS.', 'Kirim WA', false);
text(P, 24, 400, 'Riwayat', 17, 'SemiBold', C.ink);
riwayat(P, 24, 436, [
  ['13.40', 'Pesanan dibuat di etalase'],
  ['13.52', 'Mutasi Rp 100.087 cocok, lunas'],
  ['13.52', 'Menunggu aktivasi member'],
]);
