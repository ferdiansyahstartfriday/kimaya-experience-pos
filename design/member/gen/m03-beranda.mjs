// M03 Beranda member (mobile): pola referensi = sapaan + cari + banner + 3 aksi cepat + kartu geser + daftar ber-chip + tab bawah.
import { C, I, W, ASSET, phone, frame, rect, text, icon, img, card, chip, pill, btn, avatar, roundBtn, iconTile, sectionHead } from './lib.mjs';
const H = 1452, root = phone('M03 · Beranda (mobile)', 980, 0, H, 'Beranda', { head: true });

// sapaan
avatar(root, 20, 64, 48, 'SW');
text(root, 80, 67, 'Halo, Sari', 17, 'SemiBold', C.ink);
text(root, 80, 91, 'Mau perawatan apa hari ini?', 13, 'Regular', C.mute);

// cari + filter
const s = frame(root, 'Cari', 20, 132, 290, 56, { fill: C.card, cornerRadius: 18 });
icon(s, 18, 17, I.search, C.mute, 22); text(s, 52, 18, 'Cari voucher, treatment...', 14, 'Regular', C.mute);
const f = frame(root, 'Filter cabang', 322, 132, 48, 56, { fill: C.pri, cornerRadius: 18 }); icon(f, 13, 17, I.sliders, '#FFFFFF', 22, 2);

// banner Magic Card: foto spa + lapisan hijau gelap
const b = frame(root, 'Banner / Magic Card', 20, 208, 350, 176, { fill: C.priDk, cornerRadius: 24, clip: true });
img(b, ASSET + 'hero.jpg', 0, -60, 350, 525, 'fill', 'Foto spa');
rect(b, 0, 0, 350, 176, 'none', 0, { fills: [{ type: 'linearGradient', stops: ['#362117F7', '#362117E0', '#36211773'], from: [0, 0.5], to: [1, 0.5] }] });
text(b, 20, 20, 'MAGIC CARD · MC-KE1-00012', 10.5, 'SemiBold', C.lime, { ls: '8%' });
text(b, 20, 40, '1.370 poin', 28, 'Bold', '#FFFFFF');
text(b, 20, 80, 'Bisa jadi potongan Rp25.000 di CS', 13, 'Regular', '#FFFFFFD9');
btn(b, 20, 118, 168, 'Tunjukkan QR', 'lime', { h: 38, fs: 13, icon: I.qr });

// aksi cepat
[['Voucher Saya', I.ticket, '3'], ['Beli Voucher', I.bag], ['Pesanan', I.receipt]].forEach(([t, ic, badge], i) => {
  const w = (350 - 24) / 3, k = card(root, 'Aksi / ' + t, 20 + i * (w + 12), 400, w, 100, { r: 20 });
  iconTile(k, (w - 44) / 2, 14, ic, C.pri, C.priT, 44);
  text(k, 0, 68, t, 13, 'Medium', C.ink, { width: w, align: 'center' });
  if (badge) chip(k, (w - 44) / 2 + 32, 8, badge, C.priDk, C.lime, { w: 24, h: 20, size: 11 });
});

// voucher aktif: kartu geser menyamping
sectionHead(root, 20, 528, 350, 'Voucher aktif');
[['Balinese Massage', '60', 'KEV-7H2K-9PQM', '31 Jan 2027'], ['Body Scrub', '90', 'KEV-4MTR-8WXA', '28 Feb 2027']].forEach(([nm, dur, code, until], i) => {
  const v = card(root, 'Voucher / ' + nm, 20 + i * 302, 564, 290, 240, { r: 22 });
  const top = frame(v, 'Visual', 10, 10, 270, 120, { fill: C.priT, cornerRadius: 16, clip: true });
  rect(top, 190, -40, 140, 140, C.lime, 70, { opacity: 0.35 }); rect(top, 220, 70, 90, 90, C.pri, 45, { opacity: 0.12 });
  text(top, 18, 22, dur, 44, 'Bold', C.pri); text(top, 18 + dur.length * 26 + 6, 46, 'menit', 15, 'SemiBold', C.pri);
  text(top, 18, 82, 'Free treatment', 13, 'Medium', C.ink2);
  chip(top, 196, 14, 'AKTIF', C.priDk, C.lime, { w: 58 });
  chip(v, 14, 142, 'BERLAKU S/D ' + until.toUpperCase(), C.ink2, C.soft, { stroke: C.line });
  text(v, 14, 172, nm + ' ' + dur + ' menit', 16, 'SemiBold', C.ink);
  icon(v, 14, 204, I.ticket, C.mute, 16, 1.8); text(v, 36, 203, code, 13, 'Medium', C.ink2);
  const cp = frame(v, 'Salin kode', 244, 196, 32, 32, { fill: C.soft, cornerRadius: 16 }); icon(cp, 8, 8, I.copy, C.ink2, 16, 1.8);
});

// benefit ulang tahun
const u = card(root, 'Benefit ulang tahun', 20, 824, 350, 88, { r: 20 });
iconTile(u, 16, 22, I.cake, C.priDk, C.limeT, 44);
text(u, 72, 18, 'Treatment gratis ulang tahun', 15, 'SemiBold', C.ink);
text(u, 72, 42, 'Traditional Massage 60 menit', 13, 'Regular', C.ink2);
text(u, 72, 62, 'Berlaku s/d 1 Jan 2027', 12, 'Medium', C.pri);

// riwayat poin dengan chip filter
sectionHead(root, 20, 940, 350, 'Riwayat poin');
let px = 20; [['Semua', true], ['Dapat poin'], ['Tukar poin']].forEach(([t, on]) => { px += pill(root, px, 976, t, !!on) + 10; });
[['TRANSAKSI', 'Treatment di Surabaya', '5 Des 2026 · INV-2612-0041', '+350', true],
 ['PENUKARAN', 'Potongan Rp5.000 di CS', '5 Des 2026 · INV-2612-0041', '-250', false],
 ['TRANSAKSI', 'Treatment di Surabaya', '18 Nov 2026 · INV-2611-0187', '+180', true]].forEach(([tag, t, sub, pts, up], i) => {
  const r = card(root, 'Poin / ' + t, 20, 1034 + i * 100, 350, 88, { r: 20 });
  iconTile(r, 16, 22, up ? I.up : I.down, up ? C.ok : C.bad, up ? C.okT : C.badT, 44);
  chip(r, 72, 14, tag, C.ink2, C.soft, { stroke: C.line });
  text(r, 72, 42, t, 14, 'SemiBold', C.ink);
  text(r, 72, 63, sub, 12, 'Regular', C.mute);
  text(r, 250, 32, pts, 18, 'Bold', up ? C.ok : C.bad, { width: 84, align: 'right' });
});
