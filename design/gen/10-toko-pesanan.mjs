// Layar 10: Toko Online tab Pesanan (Admin, PRD M15). Pesanan etalase tanpa login, transfer dicocokkan Moota.
import { C, frame, rect, text, I, rp, kpi, thead, stripe, pager } from './lib.mjs';
import { toko, head, sbadge, mini, chips, cari } from './toko-base.mjs';

const root = toko('10 Toko Online - Pesanan (Admin)', 0);
head(root, 'Pesanan', 'Pesanan dari etalase order.kimayaexperience.com; transfer dicocokkan otomatis lewat Moota');

kpi(root, 128, 156, 308, 'Pesanan hari ini', '12', 'Rp 2.450.000 sudah lunas', I.bag, C.pri);
kpi(root, 452, 156, 308, 'Perlu tindakan', '3', '2 perlu dicek, 1 aktivasi member', I.clock, C.dn);
kpi(root, 776, 156, 308, 'Menunggu bayar', '5', 'kedaluwarsa otomatis setelah 2 jam', I.cash, C.gold);
kpi(root, 1100, 156, 308, 'Pesanan bulan ini', '58', '41 selesai, laporan lengkap di Analitik', I.analitik, C.up);

const T = frame(root, 'Tabel pesanan', 128, 260, 1280, 526, { fill: C.card, cornerRadius: 24, clip: true });
chips(T, 24, 20, [['Semua', 58], ['Perlu tindakan', 3], ['Menunggu bayar', 5], ['Selesai', 41], ['Kedaluwarsa', 7], ['Batal & refund', 2]]);
cari(T, 936, 18, 220, 'No pesanan, nama, HP');
mini(T, 1168, 24, 'Ekspor', 'pri', 88);

thead(T, 76, 1280, [['No', 24], ['Pesanan', 64], ['Customer', 250], ['Item', 450], ['Total ditagih', 720], ['Status', 880], ['Aksi', 1080]]);
[
  ['KO-261127-0031', '27 Nov 14.05', 'Ayu Pratiwi', '0812 7788 1020', 'Gift Voucher 200K', '1 voucher', 200123, 'kode unik 123', 'Perlu dicek', 'transfer kurang Rp 1.000', true],
  ['KO-261127-0030', '27 Nov 13.40', 'Bima Santoso', '0813 9000 1122', 'Magic Card', '1 kartu member', 100087, 'kode unik 87', 'Menunggu aktivasi', 'lunas 13.52', true],
  ['KO-261127-0029', '27 Nov 12.15', 'Citra Ayu', '0857 4411 2200', 'Free Balinese 60', '2 voucher, kupon HEMAT10', 405211, 'kode unik 211', 'Menunggu bayar', 'batas 14.15', false],
  ['KO-261127-0028', '27 Nov 10.02', 'Dewi Lestari', '0813 2233 4455', 'Gift Voucher 500K', '1 voucher', 500064, 'kode unik 64', 'Selesai', '1 kode terbit', false],
  ['KO-261126-0027', '26 Nov 21.47', 'Eka Putri', '0878 6655 4433', 'Signature Package', '1 voucher', 750190, 'kode unik 190', 'Kedaluwarsa', 'tidak dibayar', false],
].forEach(([no, wkt, nama, hp, item, isi, tot, uniq, st, ket, wa], i) => {
  const y = 120 + i * 64;
  stripe(T, y, 1280, 64, i);
  text(T, 24, y + 22, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 12, no, 13, 'SemiBold', C.ink); text(T, 64, y + 34, wkt, 11, 'Regular', C.mute);
  text(T, 250, y + 12, nama, 13, 'SemiBold', C.ink); text(T, 250, y + 34, hp, 11, 'Regular', C.mute);
  text(T, 450, y + 12, item, 13, 'Medium', C.ink2); text(T, 450, y + 34, isi, 11, 'Regular', C.mute);
  text(T, 720, y + 12, rp(tot), 13, 'SemiBold', C.ink); text(T, 720, y + 34, uniq, 11, 'Regular', C.mute);
  sbadge(T, 880, y + 10, st, 22);
  text(T, 880, y + 37, ket, 11, 'Regular', st === 'Perlu dicek' ? C.dn : C.mute);
  mini(T, 1080, y + 18, 'Detail', 'out', 64);
  if (wa) mini(T, 1152, y + 18, 'Hubungi WA', 'wa', 100);
});
rect(T, 24, 452, 1232, 1, C.line);
pager(T, 24, 470, 1232, 'Menampilkan 1-5 dari 58 pesanan', 12);
