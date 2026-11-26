// Layar 4: Voucher (Admin). Tab Template / Kode voucher / Cek voucher + tabel template. 1440 x 1024.
import { C, frame, rect, text, icon, I, screen, badge, thead, stripe, actions, pager, kpi, SH } from './lib.mjs';

const root = screen('04 Voucher (Admin)', 4620, SH, 'Voucher');
text(root, 128, 24, 'Voucher', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Template voucher, kode terbit, dan cek kode', 13, 'Regular', C.mute);
const g = frame(root, 'Terbitkan gratis', 1000, 26, 212, 44, { fill: C.card, cornerRadius: 22, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
icon(g, 16, 10, I.gift, C.pri); text(g, 48, 12, 'Terbitkan gratis', 14, 'SemiBold', C.pri);
const nb = frame(root, 'Template baru', 1228, 26, 180, 44, { fill: C.pri, cornerRadius: 22 });
icon(nb, 18, 10, I.plus, '#FFFFFF'); text(nb, 48, 12, 'Template baru', 14, 'SemiBold', '#FFFFFF');

const tabs = frame(root, 'Tab', 128, 96, 420, 44, { fill: C.card, cornerRadius: 22 });
['Template', 'Kode voucher', 'Cek voucher'].forEach((t, i) => {
  if (!i) rect(tabs, 4, 4, 136, 36, C.pri, 18);
  text(tabs, 4 + i * 138, 12, t, 14, i ? 'Medium' : 'SemiBold', i ? C.ink2 : '#FFFFFF', { width: 136, align: 'center' });
});

[['Template aktif', '11', 'dari 12 template', I.voucher, C.pri], ['Kode aktif', '348', 'belum dipakai, belum kedaluwarsa', I.tag, C.sage], ['Terpakai bulan ini', '96', 'Rp 18,2 jt potongan', I.kasir, C.gold], ['Nilai belum terpakai', 'Rp 41,6 jt', 'dari voucher yang dijual', I.cash, C.rose]].forEach(([t, v, sub, ic, col], i) => kpi(root, 128 + i * 325, 156, 305, t, v, sub, ic, col));

// tabel template
const T = frame(root, 'Tabel template', 128, 260, 1280, 526, { fill: C.card, cornerRadius: 24, clip: true });
text(T, 24, 24, 'Template voucher', 17, 'SemiBold', C.ink);
const s = frame(T, 'Cari', 820, 18, 260, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, 'Cari nama voucher', 13, 'Regular', C.mute);
const f = frame(T, 'Filter tipe', 1092, 18, 164, 40, { fill: C.soft, cornerRadius: 20 }); text(f, 16, 10, 'Semua tipe', 13, 'Medium', C.ink2); icon(f, 128, 8, I.chevron, C.mute);
thead(T, 76, 1280, [['No', 24], ['Nama voucher', 64], ['Tipe', 236], ['Nilai', 392], ['Treatment berlaku', 516], ['Harga jual', 690], ['Masa berlaku', 806], ['Cabang', 926], ['Status', 1064], ['Aksi', 1152]]);
const TIPE = { Nominal: [C.pri, C.priTint], Persen: [C.goldInk, C.goldT], 'Gratis treatment': [C.up, C.upT] };
[
  ['Gift Voucher 200K', 'Nominal', 'Rp 200.000', 'Semua layanan', 'Rp 200.000', '90 hari', 'Semua cabang', 1],
  ['Gift Voucher 500K', 'Nominal', 'Rp 500.000', 'Semua layanan', 'Rp 475.000', '180 hari', 'Semua cabang', 1],
  ['Free Balinese 60', 'Gratis treatment', '-', 'Balinese Massage 60', 'Rp 225.000', '60 hari', 'Semua cabang', 1],
  ['Disc 20% Body Care', 'Persen', '20%, maks 100rb', 'Body Scrub, Body Wrap', 'Rp 50.000', 's/d 31 Des 2026', 'Surabaya, Malang', 1],
  ['Kompensasi 100K', 'Nominal', 'Rp 100.000', 'Semua layanan', 'Gratis (Admin)', '30 hari', 'Semua cabang', 1],
  ['Free Creambath', 'Gratis treatment', '-', 'Hair Creambath 75', 'Gratis (Admin)', '30 hari', 'Semua cabang', 1],
].forEach((r, i) => {
  const y = 120 + i * 60;
  stripe(T, y, 1280, 60, i);
  const [nama, tipe, nilai, tr, harga, masa, cab, on] = r;
  text(T, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(T, 64, y + 20, nama, 14, 'SemiBold', C.ink);
  const [tc, tt] = TIPE[tipe]; badge(T, 236, y + 18, tipe.length * 7 + 28, tipe, tc, tt);
  text(T, 392, y + 20, nilai, 13, 'Medium', C.ink);
  text(T, 516, y + 20, tr, 13, 'Regular', C.ink2);
  text(T, 690, y + 20, harga, 13, harga.startsWith('Gratis') ? 'Regular' : 'Medium', harga.startsWith('Gratis') ? C.mute : C.ink);
  text(T, 806, y + 20, masa, 13, 'Regular', C.ink2);
  text(T, 926, y + 20, cab, 13, 'Regular', C.ink2);
  badge(T, 1064, y + 18, 76, on ? 'Aktif' : 'Nonaktif', on ? C.up : C.mute, on ? C.upT : '#ECECEC');
  actions(T, 1152, y + 16);
});
pager(T, 24, 486, 1232, 'Menampilkan 1-6 dari 12 template', 2);
