// Layar 10i: Toko Online tab Keranjang tertinggal. Customer sudah isi nama + HP di checkout tapi tidak membuat pesanan.
import { C, rect, text, frame, thead, stripe, pager, rp } from './lib.mjs';
import { toko, head, chips, cari, mini, sbadge } from './toko-base.mjs';

const root = toko('10i Toko Online - Keranjang tertinggal (Admin)', 8992);
head(root, 'Keranjang tertinggal', 'Customer yang sudah mengisi nama dan HP di checkout tapi belum membuat pesanan');

const T = frame(root, 'Tabel keranjang', 128, 156, 1280, 630, { fill: C.card, cornerRadius: 24, clip: true });
chips(T, 24, 20, [['Semua', 14], ['Belum dihubungi', 9], ['Sudah dihubungi', 5]]);
cari(T, 956, 18, 300, 'Cari nama atau HP');

thead(T, 76, 1280, [['No', 24], ['Customer', 64], ['Isi keranjang', 270], ['Nilai', 620], ['Terakhir aktif', 760], ['Dihubungi', 910], ['Aksi', 1120]]);
[
  ['Fitri Handayani', '0812 3344 5566', 'Gift Voucher 200K x2', 400000, '27 Nov 13.10', null],
  ['Gilang Ramadhan', '0857 2211 9090', 'Magic Card x1', 100000, '27 Nov 11.42', null],
  ['Hana Lestari', '0813 7766 1100', 'Free Balinese 90 x1, Gift Voucher 200K x1', 495000, '26 Nov 20.05', '27 Nov 09.12 oleh Nadia'],
  ['Indra Kusuma', '0878 1234 9988', 'Signature Package x1', 750000, '26 Nov 16.30', '26 Nov 17.00 oleh Nadia'],
  ['Joko Prasetyo', '0821 5500 6611', 'Free Balinese 60 x1', 225000, '25 Nov 22.18', null],
  ['Kartika Sari', '0812 9988 7766', 'Gift Voucher 500K x1', 500000, '25 Nov 19.40', null],
].forEach(([n, hp, isi, v, akt, hub], i) => {
  const y = 120 + i * 68;
  stripe(T, y, 1280, 68, i);
  text(T, 24, y + 24, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 14, n, 14, 'SemiBold', C.ink);
  text(T, 64, y + 37, hp, 11, 'Regular', C.mute);
  text(T, 270, y + 24, isi, 12, 'Regular', C.ink2, { width: 330 });
  text(T, 620, y + 24, rp(v), 13, 'SemiBold', C.ink);
  text(T, 760, y + 24, akt, 13, 'Regular', C.ink2);
  if (hub) text(T, 910, y + 24, hub, 12, 'Medium', C.up); else sbadge(T, 910, y + 22, 'Belum');
  mini(T, 1120, y + 20, hub ? 'Hubungi lagi' : 'Hubungi WA', 'wa', 112);
});
rect(T, 24, 538, 1232, 1, C.line);
pager(T, 24, 556, 1232, 'Menampilkan 1-6 dari 14 keranjang. Keranjang hilang otomatis setelah 7 hari atau saat customer membuat pesanan.', 3);
