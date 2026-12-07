// D03 Beranda (desktop): urutan sama dengan mobile, disusun grid: banner + progres poin, aksi cepat, voucher 3 kolom, riwayat + ulang tahun.
import { C, I, ASSET, desk, frame, rect, text, icon, img, card, chip, pill, btn, iconTile, sectionHead, vCard, qr, divider, MX, MW } from './lib.mjs';
const H = 1260, root = desk('D03 · Beranda (desktop)', 3080, 1700, H, 'Beranda');
text(root, MX, 116, 'Halo, Sari', 28, 'SemiBold', C.ink);
text(root, MX, 158, 'Mau perawatan apa hari ini?', 14, 'Regular', C.mute);

// banner Magic Card + QR
const b = frame(root, 'Banner / Magic Card', MX, 200, 580, 230, { fill: C.priDk, cornerRadius: 28, clip: true });
img(b, ASSET + 'hero.jpg', 0, -200, 580, 870, 'fill', 'Foto spa');
rect(b, 0, 0, 580, 230, 'none', 0, { fills: [{ type: 'linearGradient', stops: ['#362117F7', '#362117E6', '#36211780'], from: [0, 0.5], to: [1, 0.5] }] });
text(b, 28, 28, 'MAGIC CARD · MC-KE1-00012', 11, 'SemiBold', C.lime, { ls: '8%' });
text(b, 28, 52, '1.370 poin', 36, 'Bold', '#FFFFFF');
text(b, 28, 104, 'Bisa jadi potongan Rp25.000 di CS', 14, 'Regular', '#FFFFFFD9');
text(b, 28, 168, 'Member sejak 15 Nov 2026', 13, 'Regular', '#FFFFFFB3');
const q = frame(b, 'QR', 404, 28, 148, 174, { fill: '#FFFFFF', cornerRadius: 20 });
qr(q, 18, 16, 112, C.ink); text(q, 0, 140, 'Tunjukkan ke CS', 12, 'SemiBold', C.ink2, { width: 148, align: 'center' });

// progres poin
const p = card(root, 'Progres poin', MX + 596, 200, MW - 596, 230, { r: 28 });
text(p, 24, 24, 'Menuju potongan berikutnya', 15, 'SemiBold', C.ink);
text(p, 24, 56, '120', 32, 'Bold', C.pri); text(p, 88, 70, '/ 250 poin', 14, 'Medium', C.mute);
rect(p, 24, 112, MW - 644, 10, C.priT, 5); rect(p, 24, 112, (MW - 644) * 120 / 250, 10, C.pri, 5);
text(p, 24, 136, '130 poin lagi untuk tambahan potongan Rp5.000.', 13, 'Regular', C.ink2, { width: MW - 644, lh: '145%' });
text(p, 24, 190, 'Lihat riwayat poin', 14, 'SemiBold', C.pri); icon(p, 160, 190, I.right, C.pri, 18, 2);

// aksi cepat
[['Voucher Saya', '3 voucher aktif', I.ticket], ['Beli Voucher', 'Treatment dan paket', I.bag], ['Pesanan', 'Status dan faktur', I.receipt]].forEach(([t, sub, ic], i) => {
  const w = (MW - 32) / 3, k = card(root, 'Aksi / ' + t, MX + i * (w + 16), 450, w, 88, { r: 22 });
  iconTile(k, 20, 22, ic, C.pri, C.priT, 44);
  text(k, 78, 22, t, 15, 'SemiBold', C.ink); text(k, 78, 46, sub, 13, 'Regular', C.mute);
  icon(k, w - 40, 32, I.right, C.mute, 20, 2);
});

// voucher aktif
sectionHead(root, MX, 570, MW, 'Voucher aktif');
[['Balinese Massage', '60', 'KEV-7H2K-9PQM', '31 Jan 2027'], ['Body Scrub', '90', 'KEV-4MTR-8WXA', '28 Feb 2027'], ['Hot Stone', '60', 'KEV-2BCX-7LKE', '31 Mar 2027']].forEach(([nm, dur, code, until], i) => {
  const w = (MW - 32) / 3; vCard(root, MX + i * (w + 16), 608, w, nm, dur, code, until);
});

// riwayat poin + ulang tahun
const r = card(root, 'Riwayat poin', MX, 880, 580, 340, { r: 28 });
sectionHead(r, 24, 24, 532, 'Riwayat poin');
let px = 24; [['Semua', true], ['Dapat poin'], ['Tukar poin']].forEach(([t, on]) => { px += pill(r, px, 66, t, !!on, { h: 38 }) + 8; });
[['Treatment di Surabaya', '5 Des 2026 · INV-2612-0041', '+350', true], ['Penukaran poin', '5 Des 2026 · INV-2612-0041', '-250', false], ['Treatment di Surabaya', '18 Nov 2026 · INV-2611-0187', '+180', true]].forEach(([t, sub, pts, up], i) => {
  const y = 124 + i * 70; if (i) divider(r, 80, y - 4, 476);
  iconTile(r, 24, y + 8, up ? I.up : I.down, up ? C.ok : C.bad, up ? C.okT : C.badT, 44);
  text(r, 80, y + 10, t, 14, 'SemiBold', C.ink); text(r, 80, y + 32, sub, 12, 'Regular', C.mute);
  text(r, 440, y + 18, pts, 17, 'Bold', up ? C.ok : C.bad, { width: 116, align: 'right' });
});
const u = card(root, 'Benefit ulang tahun', MX + 596, 880, MW - 596, 340, { r: 28, fill: C.limeT });
iconTile(u, 24, 24, I.cake, C.priDk, C.lime, 52);
chip(u, MW - 596 - 82, 30, 'AKTIF', C.priDk, C.lime, { w: 58 });
text(u, 24, 96, 'Treatment gratis ulang tahun', 18, 'SemiBold', C.priDk, { width: MW - 644 });
text(u, 24, 156, 'Traditional Massage 60 menit di Kimaya Surabaya.', 14, 'Regular', C.ink2, { width: MW - 644, lh: '150%' });
text(u, 24, 222, 'Berlaku s/d 1 Jan 2027', 14, 'SemiBold', C.pri);
text(u, 24, 268, 'Sebutkan ke CS saat datang.', 13, 'Regular', C.ink2);
