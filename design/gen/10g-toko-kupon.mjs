// Layar 10g: Toko Online tab Kupon. Kode potongan yang diketik customer saat checkout di etalase (bukan di kasir).
import { C, frame, rect, text, thead, stripe, pager, actions, btn } from './lib.mjs';
import { toko, head, chips, cari, sbadge } from './toko-base.mjs';

const root = toko('10g Toko Online - Kupon (Admin)', 6744);
head(root, 'Kupon', 'Kode potongan yang diketik customer saat checkout di etalase; tidak berlaku di kasir');

const T = frame(root, 'Tabel kupon', 128, 156, 1280, 630, { fill: C.card, cornerRadius: 24, clip: true });
chips(T, 24, 20, [['Semua', 6], ['Aktif', 4], ['Berakhir', 1], ['Nonaktif', 1]]);
cari(T, 736, 18, 300, 'Cari kode atau nama');
btn(T, 1052, 16, 204, '+ Kupon baru', 'pri', 44);

thead(T, 76, 1280, [['No', 24], ['Kode', 64], ['Potongan', 230], ['Syarat', 430], ['Berlaku', 680], ['Dipakai', 860], ['Status', 960], ['Aksi', 1108]]);
[
  ['HEMAT10', 'Diskon 10% semua voucher', '10%, maks Rp 50.000', 'min belanja Rp 200.000', '1 - 30 Nov 2026', '23 / 100', 'Aktif'],
  ['WELCOME25', 'Customer baru', 'Rp 25.000', 'khusus customer baru', 'tanpa batas waktu', '41', 'Aktif'],
  ['BALI15', 'Promo Balinese', '15%, maks Rp 40.000', 'hanya Free Balinese Massage', '15 Nov - 15 Des 2026', '8 / 50', 'Aktif'],
  ['PAYDAY', 'Payday 25-28', 'Rp 30.000', 'min belanja Rp 300.000', '25 - 28 Nov 2026', '12 / 80', 'Aktif'],
  ['OKTOBER20', 'Promo Oktober', '20%, maks Rp 60.000', '-', '1 - 31 Okt 2026', '64 / 100', 'Berakhir'],
  ['TESTING', 'Uji coba', 'Rp 10.000', '-', 'tanpa batas waktu', '0 / 5', 'Nonaktif'],
].forEach(([k, n, pot, sy, ber, pakai, st], i) => {
  const y = 120 + i * 68;
  stripe(T, y, 1280, 68, i);
  text(T, 24, y + 24, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 14, k, 14, 'SemiBold', C.ink);
  text(T, 64, y + 37, n, 11, 'Regular', C.mute);
  text(T, 230, y + 24, pot, 13, 'Medium', C.ink2);
  text(T, 430, y + 24, sy, 13, 'Regular', C.ink2);
  text(T, 680, y + 24, ber, 13, 'Regular', st === 'Berakhir' ? C.mute : C.ink2);
  text(T, 860, y + 24, pakai, 13, 'Regular', C.ink2);
  sbadge(T, 960, y + 22, st);
  actions(T, 1108, y + 20);
});
rect(T, 24, 538, 1232, 1, C.line);
pager(T, 24, 556, 1232, 'Menampilkan 1-6 dari 6 kupon. Kupon yang pernah dipakai tidak dihapus, hanya dinonaktifkan.', 1);
