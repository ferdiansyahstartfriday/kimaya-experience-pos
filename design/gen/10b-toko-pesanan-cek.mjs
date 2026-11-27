// Layar 10b: Detail pesanan "Perlu dicek" (transfer tidak cocok otomatis). Admin pilih mutasi Moota -> Lunas manual (10c).
import { C, frame, rect, text, rp, thead, stripe, btn, note } from './lib.mjs';
import { toko, detailHead, mini, riwayat } from './toko-base.mjs';

const root = toko('10b Toko Online - Pesanan perlu dicek (Admin)', 1124);
detailHead(root, 'Pesanan KO-261127-0031', 'Perlu dicek', 'Jumat, 27 Nov 2026 14.05  ·  etalase online  ·  batas bayar 16.05');
btn(root, 1012, 30, 180, 'Batalkan pesanan', 'dan', 44);
btn(root, 1208, 30, 200, 'Tandai lunas manual', 'pri', 44);

const T = frame(root, 'Item & mutasi', 128, 128, 820, 658, { fill: C.card, cornerRadius: 24, clip: true });
text(T, 24, 24, 'Item', 17, 'SemiBold', C.ink);
thead(T, 64, 820, [['No', 24], ['Item', 64], ['Varian', 340], ['Qty', 480], ['Harga', 540], ['Subtotal', 680]]);
text(T, 24, 128, '1', 13, 'Medium', C.mute);
text(T, 64, 116, 'Gift Voucher 200K', 14, 'SemiBold', C.ink);
text(T, 64, 138, 'Template POS: Gift Voucher 200K', 11, 'Regular', C.mute);
text(T, 340, 128, '-', 13, 'Regular', C.ink2); text(T, 480, 128, '1', 13, 'Regular', C.ink2);
text(T, 540, 128, rp(200000), 13, 'Regular', C.ink2); text(T, 680, 128, rp(200000), 13, 'SemiBold', C.ink);

const tujuan = frame(T, 'Rekening tujuan', 24, 184, 364, 128, { fill: C.soft, cornerRadius: 16 });
text(tujuan, 16, 14, 'Ditransfer ke', 12, 'Medium', C.mute);
text(tujuan, 16, 36, 'BCA 123 456 7890', 16, 'SemiBold', C.ink);
text(tujuan, 16, 62, 'a.n. PT Kimaya Experience', 12, 'Regular', C.ink2);
text(tujuan, 16, 92, 'Customer klik "Saya sudah transfer" 14.06', 11, 'Regular', C.pri);
const R = frame(T, 'Ringkasan', 412, 184, 384, 128, { fill: C.soft, cornerRadius: 16 });
[['Subtotal', rp(200000)], ['Kupon', '-'], ['Kode unik', '+' + rp(123)]].forEach(([l, v], i) => {
  text(R, 18, 14 + i * 24, l, 13, 'Regular', C.ink2);
  text(R, 180, 14 + i * 24, v, 13, 'Medium', C.ink, { width: 186, align: 'right' });
});
rect(R, 18, 88, 348, 1, C.line);
text(R, 18, 98, 'Total ditagih', 14, 'SemiBold', C.ink);
text(R, 180, 96, rp(200123), 16, 'SemiBold', C.ink, { width: 186, align: 'right' });

text(T, 24, 336, 'Mutasi bank dari Moota', 17, 'SemiBold', C.ink);
text(T, 24, 362, 'Transfer masuk 2 jam terakhir yang nominalnya mendekati Rp 200.123', 12, 'Regular', C.mute);
thead(T, 392, 820, [['Waktu', 24], ['Nama pengirim', 120], ['Bank', 360], ['Nominal', 440], ['Selisih', 580], ['Aksi', 700]]);
[['14.21', 'AYU PRATIWI', 'BCA', 199123, 'kurang Rp 1.000'], ['13.58', 'TRF HENDRA WIJAYA', 'BCA', 200000, 'kurang Rp 123']].forEach(([t, n, b, v, s], i) => {
  const y = 436 + i * 60;
  stripe(T, y, 820, 60, i);
  text(T, 24, y + 20, t, 13, 'Medium', C.ink2);
  text(T, 120, y + 20, n, 13, 'SemiBold', C.ink);
  text(T, 360, y + 20, b, 13, 'Regular', C.ink2);
  text(T, 440, y + 20, rp(v), 13, 'SemiBold', C.ink);
  text(T, 580, y + 20, s, 13, 'Medium', C.dn);
  mini(T, 700, y + 16, 'Pilih', 'pri', 72);
});
note(T, 24, 572, 772, 60, 'Tidak ada mutasi yang persis Rp 200.123. Pilih mutasi yang benar lalu tandai lunas manual, atau hubungi customer. Jangan memutuskan dari foto bukti transfer.', C.dn, C.dnT);

const P = frame(root, 'Customer & riwayat', 968, 128, 440, 658, { fill: C.card, cornerRadius: 24 });
text(P, 24, 20, 'Customer', 17, 'SemiBold', C.ink);
const cu = frame(P, 'Customer', 24, 52, 392, 64, { fill: C.soft, cornerRadius: 16 });
text(cu, 16, 10, 'Ayu Pratiwi', 15, 'SemiBold', C.ink);
text(cu, 16, 36, '0812 7788 1020  ·  customer lama', 12, 'Regular', C.mute);
mini(cu, 268, 18, 'Hubungi WA', 'wa', 108);

text(P, 24, 136, 'Kode voucher', 17, 'SemiBold', C.ink);
const kd = frame(P, 'Kode voucher', 24, 168, 392, 56, { fill: C.soft, cornerRadius: 16 });
text(kd, 16, 18, 'Terbit otomatis setelah pesanan lunas', 13, 'Regular', C.mute);

text(P, 24, 248, 'Riwayat', 17, 'SemiBold', C.ink);
riwayat(P, 24, 284, [
  ['14.05', 'Pesanan dibuat di etalase'],
  ['14.06', 'Customer klik "Saya sudah transfer"'],
  ['14.21', 'Mutasi Rp 199.123 masuk, tidak cocok'],
  ['14.21', 'Status jadi Perlu dicek'],
  ['14.30', 'Dihubungi lewat WA oleh Nadia'],
]);
text(P, 24, 450, 'Catatan internal', 13, 'SemiBold', C.ink);
const ct = frame(P, 'Catatan internal', 24, 476, 392, 96, { fill: C.card, cornerRadius: 12, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
text(ct, 14, 12, 'Customer konfirmasi via WA: salah ketik nominal, kurang Rp 1.000.', 13, 'Regular', C.ink2, { width: 364 });
mini(P, 24, 588, 'Simpan catatan', 'pri', 132);
