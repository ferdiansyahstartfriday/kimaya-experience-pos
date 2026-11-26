// Layar 6: Customer (CS). Daftar customer kiri + detail terpilih kanan. 1440 x 810.
import { C, frame, rect, text, icon, I, rp, screen, badge, thead, stripe, actions, pager, SH } from './lib.mjs';

const root = screen('06 Customer (CS)', 7700, SH, 'Customer', 'CS');
text(root, 128, 24, 'Customer', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Satu database untuk semua cabang  ·  12.540 customer', 13, 'Regular', C.mute);
const nb = frame(root, 'Customer baru', 1196, 26, 212, 44, { fill: C.pri, cornerRadius: 22 });
icon(nb, 18, 10, I.plus, '#FFFFFF'); text(nb, 48, 12, 'Customer baru', 14, 'SemiBold', '#FFFFFF');

// ---------- daftar ----------
const L = frame(root, 'Daftar customer', 128, 96, 820, 690, { fill: C.card, cornerRadius: 24, clip: true });
const s = frame(L, 'Cari', 24, 20, 420, 44, { fill: C.soft, cornerRadius: 22 }); icon(s, 14, 10, I.search, C.mute); text(s, 46, 12, 'Cari nama atau nomor HP', 14, 'Regular', C.mute);
const seg = frame(L, 'Filter', 456, 20, 340, 44, { fill: C.soft, cornerRadius: 22 });
['Semua', 'Member', 'Ulang tahun'].forEach((t, i) => { if (!i) rect(seg, 4, 4, 108, 36, C.card, 18); text(seg, 4 + i * 110, 12, t, 13, i ? 'Medium' : 'SemiBold', i ? C.mute : C.ink, { width: 108, align: 'center' }); });
thead(L, 84, 820, [['No', 24], ['Customer', 64], ['Member', 256], ['Poin', 356], ['Kunjungan terakhir', 424], ['Total belanja', 568], ['Aksi', 684]]);
[
  ['Rina Wijaya', '0812 3456 7890', 1, '1.240', '24 Nov 2026', 8420000],
  ['Maya Lestari', '0813 2211 9087', 1, '860', '24 Nov 2026', 5130000],
  ['Andre Gunawan', '0857 4410 2231', 0, '-', '24 Nov 2026', 1260000],
  ['Sari Dewi', '0811 3300 7782', 1, '2.110', '24 Nov 2026', 12640000],
  ['Clara Santoso', '0821 7766 1203', 0, '-', '24 Nov 2026', 700000],
  ['Hendra Saputra', '0878 1290 5531', 1, '340', '21 Nov 2026', 2950000],
  ['Wulan Sari', '0812 9087 1122', 0, '-', '18 Nov 2026', 495000],
  ['Putri Ayu', '0838 5521 0091', 1, '1.575', '15 Nov 2026', 7310000],
].forEach(([n, hp, mem, poin, last, tot], i) => {
  const y = 128 + i * 60, on = !i;
  if (on) { rect(L, 0, y, 820, 60, C.priTint); rect(L, 0, y, 4, 60, C.pri); } // baris terpilih
  else stripe(L, y, 820, 60, i);
  text(L, 24, y + 20, String(i + 1), 13, 'Medium', C.mute);
  text(L, 64, y + 10, n, 14, 'SemiBold', C.ink);
  text(L, 64, y + 31, hp, 12, 'Regular', C.mute);
  if (mem) badge(L, 256, y + 19, 70, 'Member', C.goldInk, C.goldT, 22);
  else text(L, 256, y + 20, '-', 13, 'Regular', C.mute);
  text(L, 356, y + 20, poin, 13, 'Medium', mem ? C.ink : C.mute);
  text(L, 424, y + 20, last, 13, 'Regular', C.ink2);
  text(L, 524, y + 20, rp(tot), 13, 'SemiBold', C.ink, { width: 140, align: 'right' });
  actions(L, 684, y + 16);
});
pager(L, 24, 638, 772, 'Menampilkan 1-8 dari 12.540 customer', 1568);

// ---------- detail ----------
const D = frame(root, 'Detail customer', 968, 96, 440, 690, { fill: C.card, cornerRadius: 24, clip: true });
const av = frame(D, 'avatar', 24, 20, 56, 56, { fill: C.pri, cornerRadius: 28 });
text(av, 0, 15, 'RW', 18, 'SemiBold', '#FFFFFF', { width: 56, align: 'center' });
text(D, 96, 20, 'Rina Wijaya', 20, 'SemiBold', C.ink);
const mb = frame(D, 'Magic Card', 96, 52, 150, 24, { fill: C.goldT, cornerRadius: 12 }); icon(mb, 6, 0, I.star, C.goldInk); text(mb, 32, 3, 'Magic Card Member', 11, 'SemiBold', C.goldInk);
text(D, 24, 90, '0812 3456 7890  ·  Perempuan  ·  lahir 2 Des 1990', 12, 'Regular', C.ink2);
text(D, 24, 108, 'Member sejak 12 Mar 2025  ·  MC-SBY-00418', 12, 'Regular', C.mute);

[['Poin', '1.240', '= Rp 24.800'], ['Kunjungan', '23', 'sejak 2025'], ['Total belanja', 'Rp 8,4 jt', 'semua cabang']].forEach(([l, v, sub], i) => {
  const b = frame(D, 'Statistik / ' + l, 24 + i * 134, 136, 124, 72, { fill: C.soft, cornerRadius: 16 });
  text(b, 12, 8, l, 11, 'Regular', C.mute);
  text(b, 12, 24, v, 17, 'SemiBold', C.ink);
  text(b, 12, 50, sub, 10, 'Regular', C.mute);
});

const bd = frame(D, 'Benefit ulang tahun', 24, 220, 392, 72, { fill: C.goldT, cornerRadius: 18 });
frame(bd, 'ikon bg', 14, 16, 40, 40, { fill: C.gold, cornerRadius: 20 }); icon(bd, 22, 24, I.gift, '#FFFFFF');
text(bd, 66, 14, 'Free Traditional Massage 60', 14, 'SemiBold', C.ink);
text(bd, 66, 38, 'Ulang tahun 2 Des  ·  s/d 2 Jan 2027', 11, 'Regular', C.ink2);
badge(bd, 282, 36, 96, 'Belum diklaim', C.goldInk, '#FFFFFF', 22);

text(D, 24, 306, 'Catatan', 13, 'SemiBold', C.mute);
const nt = frame(D, 'Catatan', 24, 328, 392, 52, { fill: C.soft, cornerRadius: 16 });
text(nt, 14, 8, 'Alergi minyak kacang. Suka tekanan medium, ruangan tidak terlalu dingin.', 12, 'Regular', C.ink2, { width: 364 });

text(D, 24, 396, 'Riwayat kunjungan', 13, 'SemiBold', C.mute);
[['24 Nov 2026', 'Surabaya', 'Traditional 90, Body Scrub 60', 738623], ['02 Nov 2026', 'Surabaya', 'Lymphatic Massage Basic', 429000], ['11 Okt 2026', 'Malang', 'Hair Creambath 75', 165000]].forEach(([d, cab, svc, tot], i) => {
  const y = 420 + i * 60;
  frame(D, 'ikon bg', 24, y + 10, 36, 36, { fill: C.priTint, cornerRadius: 18 }); icon(D, 30, y + 16, I.leaf, C.pri);
  text(D, 72, y + 8, svc, 13, 'Medium', C.ink, { width: 220 });
  text(D, 72, y + 30, `${d}  ·  ${cab}`, 11, 'Regular', C.mute);
  text(D, 296, y + 8, rp(tot), 13, 'SemiBold', C.ink, { width: 120, align: 'right' });
  if (i < 2) rect(D, 24, y + 54, 392, 1, C.line);
});

const e = frame(D, 'Edit', 24, 618, 120, 48, { fill: C.card, cornerRadius: 16, stroke: C.line, strokeWeight: 1.5, strokeAlign: 'inside' });
text(e, 0, 13, 'Edit', 14, 'SemiBold', C.ink2, { width: 120, align: 'center' });
const a = frame(D, 'Buat agenda', 156, 618, 260, 48, { fill: C.pri, cornerRadius: 16 });
icon(a, 52, 12, I.agenda, '#FFFFFF'); text(a, 84, 13, 'Buat agenda', 14, 'SemiBold', '#FFFFFF');
