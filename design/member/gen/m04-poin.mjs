// M04 Poin (mobile, tab Poin): saldo + progres penukaran, cara kerja poin, riwayat ber-chip dikelompokkan per bulan.
import { C, I, W, ASSET, img, phone, frame, rect, text, icon, card, chip, pill, iconTile, pageHead } from './lib.mjs';
const H = 1290, root = phone('M04 · Riwayat poin (mobile)', 1470, 0, H, 'Poin', { head: true });
pageHead(root, 'Poin saya', 'Poin masuk otomatis dari setiap treatment.');

// saldo: foto spa + lapisan coklat, sama seperti banner Beranda
const s = frame(root, 'Saldo poin', 20, 128, 350, 204, { fill: C.priDk, cornerRadius: 24, clip: true });
img(s, ASSET + 'hero.jpg', 0, -80, 350, 525, 'fill', 'Foto spa');
rect(s, 0, 0, 350, 204, 'none', 0, { fills: [{ type: 'linearGradient', stops: ['#362117F7', '#362117E0', '#362117A6'], from: [0, 0.5], to: [1, 0.5] }] });
text(s, 20, 20, 'SALDO POIN', 10.5, 'SemiBold', C.lime, { ls: '8%' });
text(s, 20, 40, '1.370', 40, 'Bold', '#FFFFFF');
chip(s, 20, 98, 'Bisa ditukar Rp25.000', C.priDk, C.lime, { w: 156, h: 26, size: 12, ls: '0%' });
rect(s, 20, 146, 310, 8, '#FFFFFF33', 4); rect(s, 20, 146, 310 * 120 / 250, 8, C.lime, 4);
text(s, 20, 166, '130 poin lagi untuk tambahan potongan Rp5.000', 12.5, 'Medium', '#FFFFFFD9');

// cara kerja
const k = card(root, 'Cara kerja poin', 20, 348, 350, 196, { r: 22 });
text(k, 18, 16, 'Cara kerja poin', 15, 'SemiBold', C.ink);
[[I.receipt, '1 poin tiap Rp1.000 nilai layanan', 'Transaksi minimal Rp10.000'], [I.star, '250 poin = potongan Rp5.000', 'Berlaku kelipatan'], [I.headset, 'Tukar langsung di CS', 'Sebutkan saat membayar']].forEach(([ic, t, sub], i) => {
  iconTile(k, 18, 50 + i * 46, ic, C.pri, C.priT, 36);
  text(k, 66, 50 + i * 46, t, 13.5, 'SemiBold', C.ink); text(k, 66, 70 + i * 46, sub, 12, 'Regular', C.mute);
});

// riwayat
let px = 20; [['Semua', true], ['Dapat poin'], ['Tukar poin']].forEach(([t, on]) => { px += pill(root, px, 568, t, !!on) + 10; });
let y = 628;
const grup = (bulan, rows) => {
  text(root, 20, y, bulan, 13, 'SemiBold', C.mute); y += 28;
  const g = card(root, 'Riwayat / ' + bulan, 20, y, 350, rows.length * 76 + 8, { r: 22 });
  rows.forEach(([t, sub, pts, up], i) => {
    const ry = 4 + i * 76;
    if (i) rect(g, 72, ry, 262, 1, C.line);
    iconTile(g, 16, ry + 16, up ? I.up : I.down, up ? C.ok : C.bad, up ? C.okT : C.badT, 44);
    text(g, 72, ry + 18, t, 14, 'SemiBold', C.ink); text(g, 72, ry + 40, sub, 12, 'Regular', C.mute);
    text(g, 250, ry + 26, pts, 17, 'Bold', up ? C.ok : C.bad, { width: 84, align: 'right' });
  });
  y += rows.length * 76 + 8 + 24;
};
grup('Desember 2026', [['Treatment di Surabaya', '5 Des · INV-2612-0041', '+350', true], ['Penukaran poin', '5 Des · INV-2612-0041', '-250', false]]);
grup('November 2026', [['Treatment di Surabaya', '18 Nov · INV-2611-0187', '+180', true], ['Treatment di Surabaya', '2 Nov · INV-2611-0009', '+420', true], ['Penyesuaian oleh CS', '1 Nov · Poin awal Zenwel', '+670', true]]);
