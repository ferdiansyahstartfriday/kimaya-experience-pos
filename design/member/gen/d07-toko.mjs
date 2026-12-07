// D07 Toko (desktop): katalog voucher. Jalan ke area member = chip nama di header; di sini ditunjukkan dalam keadaan terbuka.
import { C, I, ASSET, desk, frame, text, icon, img, card, chip, pill, divider, DW, CX } from './lib.mjs';
const H = 980, root = desk('D07 · Toko (desktop)', 9240, 1700, H, null, { bare: true });
text(root, CX, 124, 'Pilih voucher', 32, 'SemiBold', C.ink);
text(root, CX, 170, '8 voucher tersedia di Kimaya Surabaya', 14, 'Regular', C.mute);
let px = CX; [['Surabaya', true], ['Malang'], ['Bali']].forEach(([t, on]) => { px += pill(root, px, 212, t, !!on) + 10; });

[['Balinese Massage', 'Massage', 'Rp180.000', 'Rp240.000', 25, 0], ['Body Scrub', 'Body treatment', 'Rp220.000', null, 0, 160], ['Hot Stone', 'Massage', 'Rp250.000', 'Rp300.000', 16, 320]].forEach(([nm, cat, harga, coret, off, oy], i) => {
  const x = CX + i * 408, cv = frame(root, 'Cover / ' + nm, x, 284, 384, 480, { fill: C.priT, cornerRadius: 24, clip: true });
  img(cv, ASSET + 'hero.jpg', -60, -oy, 540, 810, 'fill', 'Foto');
  if (off) chip(cv, 16, 16, 'Hemat ' + off + '%', C.ink, '#FFFFFF', { w: 96, h: 28, size: 12 });
  text(root, x, 780, nm, 20, 'SemiBold', C.ink); text(root, x, 812, cat, 14, 'Regular', C.mute);
  text(root, x, 842, (coret ? '' : 'Mulai ') + harga, 16, 'SemiBold', C.ink); if (coret) text(root, x + 112, 845, coret, 14, 'Regular', '#ABABAB');
});

// menu akun terbuka dari chip "Sari"
const m = card(root, 'Menu akun', 1090, 92, 230, 268, { r: 20, shadow: true });
[['Beranda', I.home], ['Voucher saya', I.ticket], ['Riwayat poin', I.star], ['Pesanan', I.receipt]].forEach(([l, p], i) => {
  const it = frame(m, 'Menu / ' + l, 8, 8 + i * 46, 214, 42, i === 0 ? { fill: C.priT, cornerRadius: 21 } : {});
  icon(it, 14, 10, p, i === 0 ? C.pri : C.ink2, 22, 1.7); text(it, 46, 11, l, 14, i === 0 ? 'SemiBold' : 'Medium', i === 0 ? C.pri : C.ink2);
  if (l === 'Voucher saya') chip(it, 214 - 14 - 28, 10, '3', '#FFFFFF', C.pri, { w: 28, h: 22, size: 11 });
});
divider(m, 16, 200, 198);
const k = frame(m, 'Menu / Keluar', 8, 212, 214, 42); icon(k, 14, 10, I.logout, C.bad, 22, 1.7); text(k, 46, 11, 'Keluar', 14, 'Medium', C.bad);
