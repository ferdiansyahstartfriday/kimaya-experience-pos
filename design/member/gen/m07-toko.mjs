// M07 Toko (mobile, tab Toko): katalog voucher di etalase. Tab bawah yang sama dengan area member, jadi pulang ke Beranda/Voucher/Poin cukup satu ketukan.
import { C, I, ASSET, phone, frame, text, img, card, chip, pill, roundBtn, rp } from './lib.mjs';
const H = 1070, root = phone('M07 · Toko (mobile)', 2940, 0, H, 'Toko', { head: true });

text(root, 20, 60, 'Pilih voucher', 26, 'SemiBold', C.ink);
text(root, 20, 96, '8 voucher tersedia di Kimaya Surabaya', 13, 'Regular', C.mute);
let px = 20; [['Surabaya', true], ['Malang'], ['Bali']].forEach(([t, on]) => { const w = Math.round(t.length * 7.6 + 40); pill(root, px, 130, t, !!on, { h: 40 }); px += w + 8; });

[['Balinese Massage', 'Massage', 'Rp180.000', 'Rp240.000', 25, 0], ['Body Scrub', 'Body treatment', 'Rp220.000', null, 0, 100], ['Hot Stone', 'Massage', 'Rp250.000', 'Rp300.000', 16, 170], ['Facial Glow', 'Facial', 'Rp195.000', null, 0, 50]].forEach(([nm, cat, harga, coret, off, oy], i) => {
  const x = 20 + (i % 2) * 183, y = 194 + Math.floor(i / 2) * 330;
  const cv = frame(root, 'Cover / ' + nm, x, y, 167, 209, { fill: C.priT, cornerRadius: 20, clip: true });
  img(cv, ASSET + 'hero.jpg', -40 - oy / 4, -oy, 260, 390, 'fill', 'Foto');
  if (off) chip(cv, 10, 10, 'Hemat ' + off + '%', C.ink, '#FFFFFF', { w: 78, h: 24, size: 11 });
  text(root, x, y + 220, nm, 16, 'SemiBold', C.ink); text(root, x, y + 244, cat, 13, 'Regular', C.mute);
  text(root, x, y + 268, (coret ? '' : 'Mulai ') + harga, 14, 'SemiBold', C.ink);
  if (coret) text(root, x + 92, y + 270, coret, 12, 'Regular', '#ABABAB');
});
