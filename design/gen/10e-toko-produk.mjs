// Layar 10e: Toko Online tab Produk. Kolom mengikuti ketentuan PIC 27 Nov: Nama, Kategori, Durasi, Harga, Tanggal expired, Status.
import { C, frame, rect, text, rp, thead, stripe, pager, actions, btn } from './lib.mjs';
import { toko, head, chips, cari, sbadge } from './toko-base.mjs';

const root = toko('10e Toko Online - Produk (Admin)', 4496);
head(root, 'Produk', 'Produk yang tampil di etalase; aturan pakai voucher mengikuti template di menu Voucher');

const T = frame(root, 'Tabel produk', 128, 156, 1280, 630, { fill: C.card, cornerRadius: 24, clip: true });
chips(T, 24, 20, [['Semua', 6], ['Aktif', 5], ['Nonaktif', 1]]);
cari(T, 520, 18, 260, 'Cari nama produk');
btn(T, 796, 16, 224, 'Buat dari template', 'out', 44);
btn(T, 1036, 16, 220, '+ Produk baru', 'pri', 44);

thead(T, 76, 1280, [['No', 24], ['Nama produk', 64], ['Kategori', 360], ['Durasi', 500], ['Harga jual', 650], ['Tanggal expired', 820], ['Terjual', 970], ['Status', 1050], ['Aksi', 1150]]);
[
  ['Gift Voucher 200K', 'Gift card', 'tanpa durasi', 200000, 250000, '90 hari', 34, true, C.priTint],
  ['Gift Voucher 500K', 'Gift card', 'tanpa durasi', 500000, 600000, '180 hari', 12, true, C.priTint],
  ['Free Balinese Massage', 'Treatment', '60, 90 menit', 225000, 250000, '90 hari / 31 Des 2026', 21, true, C.upT],
  ['Signature Package', 'Paket', '90 menit', 750000, 900000, '31 Des 2026', 5, true, C.goldT],
  ['Magic Card', 'Membership', 'tanpa durasi', 100000, null, 'lifetime', 9, true, C.vioT],
  ['Voucher Ulang Tahun', 'Promo', '60 menit', 150000, 200000, '30 hari', 0, false, '#ECECEC'],
].forEach(([n, kat, dur, jual, normal, ex, laku, on, tint], i) => {
  const y = 120 + i * 68;
  stripe(T, y, 1280, 68, i);
  text(T, 24, y + 24, String(i + 1), 13, 'Medium', C.mute);
  rect(T, 64, y + 12, 44, 44, tint, 10);
  text(T, 120, y + 24, n, 14, 'SemiBold', on ? C.ink : C.mute);
  text(T, 360, y + 24, kat, 13, 'Regular', C.ink2);
  text(T, 500, y + 24, dur, 13, 'Regular', C.ink2);
  text(T, 650, y + 14, (dur.includes(',') ? 'mulai ' : '') + rp(jual), 13, 'SemiBold', C.ink);
  text(T, 650, y + 37, normal ? 'normal ' + rp(normal) : 'tanpa harga coret', 11, 'Regular', C.mute);
  text(T, 820, y + 24, ex, 13, 'Regular', C.ink2);
  text(T, 970, y + 24, String(laku), 13, 'Regular', C.ink2);
  sbadge(T, 1050, y + 22, on ? 'Aktif' : 'Nonaktif');
  actions(T, 1150, y + 20);
});
rect(T, 24, 538, 1232, 1, C.line);
pager(T, 24, 556, 1232, 'Menampilkan 1-6 dari 6 produk', 1);
