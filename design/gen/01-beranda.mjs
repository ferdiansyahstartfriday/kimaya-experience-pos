// Layar 1: Beranda (isi Beranda Zenwel, gaya desain kita). Admin, 1440 x 810.
import { C, node, frame, rect, text, vec, icon, I, rp, screen, pill, kpi, SH as H } from './lib.mjs';

const days = ['18 Nov', '19 Nov', '20 Nov', '21 Nov', '22 Nov', '23 Nov', '24 Nov'];
const sales = [6.2, 5.1, 8.7, 5.0, 5.2, 4.4, 1.0];     // jt
const agendaVal = [5.6, 5.1, 7.7, 5.7, 5.4, 5.2, 5.2]; // jt
const up7 = ['Sel 24', 'Rab 25', 'Kam 26', 'Jum 27', 'Sab 28', 'Min 29', 'Sen 30'];
const conf = [14, 1, 4, 4, 1, 2, 3], canc = [1, 0, 0, 0, 0, 0, 0];

const root = screen('01 Beranda (Admin)', 0, H, 'Beranda');
text(root, 128, 24, 'Beranda', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Kimaya Experience Surabaya  ·  Selasa, 24 Nov 2026', 13, 'Regular', C.mute);
pill(root, 946, 26, 200, I.store, 'Surabaya');
pill(root, 1158, 26, 250, I.agenda, '7 hari terakhir');

// kartu ringkasan
[
  ['Total penjualan', rp(35601150), '18 - 24 Nov 2026', I.cash, C.pri],
  ['Nilai agenda', rp(39914000), '18 - 24 Nov 2026', I.kasir, C.sage],
  ['Agenda akan datang', '30 agenda', '29 terkonfirmasi', I.clock, C.gold],
  ['Dibatalkan', '1 agenda', '7 hari ke depan', I.agenda, C.rose],
].forEach(([t, v, sub, ic, col], i) => kpi(root, 128 + i * 325, 96, 305, t, v, sub, ic, col));

// penjualan terakhir: garis penjualan vs nilai agenda
const ch = frame(root, 'Grafik / Penjualan terakhir', 128, 200, 860, 290, { fill: C.card, cornerRadius: 24 });
text(ch, 24, 22, 'Penjualan terakhir', 17, 'SemiBold', C.ink);
rect(ch, 214, 33, 16, 4, C.pri, 2); text(ch, 236, 26, 'Penjualan', 12, 'Regular', C.ink2);
rect(ch, 318, 33, 16, 4, C.sage, 2); text(ch, 340, 26, 'Nilai agenda', 12, 'Regular', C.ink2);
text(ch, 676, 26, 'Laporan harian', 13, 'Medium', C.pri); icon(ch, 784, 22, I.arrowR, C.pri);
const L = 84, R = 812, T = 80, B = 238, MAX = 10;
const px = i => L + i * (R - L) / 6, py = v => B - v / MAX * (B - T);
[0, 2, 4, 6, 8, 10].forEach(g => {
  vec(ch, `M${L - 20} ${py(g)} H${R + 20}`, g ? { stroke: C.line, strokeWeight: 1, dashes: [4, 4] } : { stroke: C.line, strokeWeight: 1 });
  text(ch, 8, py(g) - 9, g ? g + ' jt' : '0', 12, 'Regular', C.mute, { width: 48, align: 'right' });
});
days.forEach((d, i) => text(ch, px(i) - 30, 252, d, 12, 'Regular', C.mute, { width: 60, align: 'center' }));
const smooth = vals => {
  const P = vals.map((v, i) => [px(i), py(v)]);
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map(n => n.toFixed(1)).join(' ')} ${c2.map(n => n.toFixed(1)).join(' ')} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};
vec(ch, smooth(sales) + ` L${R} ${B} L${L} ${B} Z`, { fills: [{ type: 'linearGradient', stops: [{ position: 0, color: C.pri + '44' }, { position: 1, color: C.pri + '00' }], from: [0.5, 0], to: [0.5, 1] }] });
vec(ch, smooth(agendaVal), { stroke: C.sage, strokeWeight: 2.5 });
vec(ch, smooth(sales), { stroke: C.pri, strokeWeight: 2.5 });
[[agendaVal, C.sage], [sales, C.pri]].forEach(([vals, col]) => vals.forEach((v, i) => node('ellipse', { parent: ch, x: px(i) - 5, y: py(v) - 5, width: 10, height: 10 }, { fill: '#FFFFFF', stroke: col, strokeWeight: 2.5 })));
const kx = px(2), ky = py(sales[2]);
const tip = frame(ch, 'Tooltip', kx + 14, ky - 22, 192, 50, { fill: C.ink, cornerRadius: 12 });
text(tip, 14, 7, 'Jum, 20 Nov', 11, 'Regular', '#BDBDBD');
text(tip, 14, 24, 'Penjualan Rp 8,7 jt', 12, 'SemiBold', '#FFFFFF');

// agenda akan datang: batang bertumpuk 7 hari ke depan
const ag = frame(root, 'Grafik / Agenda akan datang', 1008, 200, 400, 290, { fill: C.card, cornerRadius: 24 });
text(ag, 24, 22, 'Agenda akan datang', 17, 'SemiBold', C.ink);
text(ag, 24, 48, '7 hari ke depan', 12, 'Regular', C.mute);
node('ellipse', { parent: ag, x: 226, y: 30, width: 10, height: 10 }, { fill: C.sage }); text(ag, 242, 25, 'Terkonfirmasi', 12, 'Regular', C.ink2);
node('ellipse', { parent: ag, x: 226, y: 50, width: 10, height: 10 }, { fill: C.rose }); text(ag, 242, 45, 'Dibatalkan', 12, 'Regular', C.ink2);
const bL = 52, bR = 380, bT = 84, bB = 232, bMax = 15, slot = (bR - bL) / 7, bw = 26;
const by = v => bB - v / bMax * (bB - bT);
[0, 5, 10, 15].forEach(g => {
  vec(ag, `M${bL} ${by(g)} H${bR}`, g ? { stroke: C.line, strokeWeight: 1, dashes: [4, 4] } : { stroke: C.line, strokeWeight: 1 });
  text(ag, 8, by(g) - 9, String(g), 12, 'Regular', C.mute, { width: 34, align: 'right' });
});
up7.forEach((d, i) => {
  const x = bL + i * slot + (slot - bw) / 2, c = conf[i], k = canc[i];
  rect(ag, x, by(c), bw, bB - by(c), C.sage, k ? 0 : [6, 6, 0, 0]);
  if (k) rect(ag, x, by(c + k), bw, by(c) - by(c + k), C.rose, [6, 6, 0, 0]);
  text(ag, x - 12, 240, d.split(' ')[0], 11, 'Regular', C.mute, { width: bw + 24, align: 'center' });
  text(ag, x - 12, 256, d.split(' ')[1], 12, 'SemiBold', C.ink2, { width: bw + 24, align: 'center' });
});

// aktivitas agenda
const ac = frame(root, 'Aktivitas agenda', 128, 506, 620, 280, { fill: C.card, cornerRadius: 24 });
text(ac, 24, 20, 'Aktivitas agenda', 17, 'SemiBold', C.ink);
text(ac, 24, 45, '7 hari terakhir', 12, 'Regular', C.mute);
text(ac, 364, 23, 'Buka agenda', 13, 'Medium', C.pri, { width: 200, align: 'right' }); icon(ac, 572, 19, I.arrowR, C.pri);
const STS = { Selesai: [C.up, C.upT], Hadir: [C.pri, C.priTint], Terkonfirmasi: [C.goldInk, C.goldT] };
[
  ['Signature Lymphatic Massage', 'Rina Wijaya  ·  dengan Rika  ·  +6 layanan', 'Hadir', 1609000],
  ['Signature Lymphatic Massage', 'Maya Lestari  ·  dengan Laila', 'Selesai', 429000],
  ['Traditional Massage 90" Ylang', 'Andre Gunawan  ·  dengan Laila  ·  +1 layanan', 'Selesai', 400000],
  ['Signature Body Wrap 120"', 'Clara Santoso  ·  dengan Zeffa  ·  +2 layanan', 'Terkonfirmasi', 350000],
].forEach(([svc, meta, st, tot], i) => {
  const row = frame(ac, 'Baris agenda', 24, 72 + i * 50, 572, 44, { fill: C.soft, cornerRadius: 14 });
  frame(row, 'ikon bg', 8, 6, 32, 32, { fill: C.priTint, cornerRadius: 16 }); icon(row, 12, 10, I.leaf, C.pri);
  text(row, 52, 4, svc, 13, 'Medium', C.ink);
  text(row, 52, 23, meta, 11, 'Regular', C.mute);
  const [col, tint] = STS[st];
  const p = frame(row, 'status', 340, 10, 104, 24, { fill: tint, cornerRadius: 12 }); text(p, 0, 4, st, 12, 'SemiBold', col, { width: 104, align: 'center' });
  text(row, 448, 12, rp(tot), 14, 'SemiBold', C.ink, { width: 112, align: 'right' });
});

// 5 teratas: layanan & produk (tren vs 7 hari sebelumnya)
const top5 = (x, title, rows) => {
  const c = frame(root, '5 teratas / ' + title, x, 506, 310, 280, { fill: C.card, cornerRadius: 24 });
  text(c, 20, 20, title, 17, 'SemiBold', C.ink);
  text(c, 20, 45, 'Panah: dibanding 7 hari sebelumnya', 11, 'Regular', C.mute);
  rows.forEach(([name, n, tr], i) => {
    const y = 76 + i * 40;
    text(c, 20, y + 4, String(i + 1), 16, 'SemiBold', C.mute, { width: 16, align: 'center' });
    text(c, 48, y + 7, name, 13, 'Regular', C.ink);
    const tc = tr === 'up' ? C.up : tr === 'down' ? C.dn : C.ink;
    text(c, 216, y + 2, String(n), 18, 'SemiBold', tc, { width: 48, align: 'right' });
    if (tr !== 'same') { const a = frame(c, 'tren', 272, y + 11, 12, 12); vec(a, tr === 'up' ? 'M6 2 L11 9.5 H1 Z' : 'M1 2.5 H11 L6 10 Z', { fill: tc }); }
    if (i < 4) rect(c, 20, y + 36, 270, 1, C.line);
  });
};
top5(768, 'Layanan teratas', [
  ['Lymphatic Massage Basic', 11, 'up'],
  ['Traditional 90" Jasmine', 11, 'up'],
  ['Creambath 75" Ginseng', 9, 'up'],
  ['Creambath 75" Red Pome', 8, 'up'],
  ['Traditional 120" Ylang', 7, 'down'],
]);
top5(1098, 'Produk teratas', [
  ['Nature Glow Magnolia', 4, 'up'],
  ['Nature Glow Aomori Apple', 3, 'up'],
  ['Massage Oil Frangipani', 3, 'same'],
  ['Aromatherapy Lavender', 2, 'down'],
  ['Coffee Body Scrub 200 gr', 1, 'down'],
]);
