// Layar 3: Agenda (CS). Kalender harian per terapis + panel Belum dibayar & Reservasi besok. 1440 x 1024.
import { C, node, frame, rect, text, vec, icon, I, rp, screen, badge, SH } from './lib.mjs';

const root = screen('03 Agenda (CS)', 3080, SH, 'Agenda', 'CS');
const BLUE = C.vio, BLUET = C.vioT; // status Dikerjakan = ungu (biru dipakai warna utama)
const ST = { booked: ['Dipesan', C.goldInk, C.goldT, C.gold], arrived: ['Hadir', C.pri, C.priTint, C.pri], progress: ['Dikerjakan', BLUE, BLUET, BLUE], done: ['Selesai', C.up, C.upT, C.up], cancel: ['Batal', C.dn, C.dnT, C.dn] };

// header
text(root, 128, 24, 'Agenda', 26, 'SemiBold', C.ink);
text(root, 128, 62, 'Kimaya Experience Surabaya  ·  6 terapis  ·  14 agenda hari ini', 13, 'Regular', C.mute);
const dn = frame(root, 'Tanggal', 956, 26, 256, 44, { fill: C.card, cornerRadius: 22 });
icon(dn, 10, 10, 'M15 6 V18 L8.5 12 Z', C.ink2); text(dn, 40, 12, 'Selasa, 24 Nov 2026', 14, 'Medium', C.ink, { width: 176, align: 'center' }); icon(dn, 222, 10, 'M9 6 V18 L15.5 12 Z', C.ink2);
const nb = frame(root, 'Agenda baru', 1228, 26, 180, 44, { fill: C.pri, cornerRadius: 22 });
icon(nb, 20, 10, I.plus, '#FFFFFF'); text(nb, 50, 12, 'Agenda baru', 14, 'SemiBold', '#FFFFFF');

// ---------- kalender ----------
const K = frame(root, 'Kalender terapis', 128, 96, 960, 690, { fill: C.card, cornerRadius: 24, clip: true });
const gx0 = 64, colW = 149, gy0 = 76, hh = 60, h0 = 9, hours = 10;
const th = [['Laila', '09.00 - 18.00'], ['Rika', '09.00 - 18.00'], ['Cecille', '10.00 - 19.00'], ['Zeffa', '10.00 - 19.00'], ['Nancy', '09.00 - 18.00'], ['Dona', 'Libur']];
const yOf = t => gy0 + (t - h0) * hh;
th.forEach(([n, jam], i) => {
  const x = gx0 + i * colW, off = jam === 'Libur';
  if (off) { rect(K, x, gy0, colW, hours * hh, '#F5F5F5'); text(K, x, yOf(13.6), 'Libur hari ini', 12, 'Medium', C.mute, { width: colW, align: 'center' }); }
  const av = frame(K, 'avatar', x + 12, 20, 34, 34, { fill: off ? '#EEEEEE' : C.priTint, cornerRadius: 17 });
  text(av, 0, 7, n.slice(0, 2).toUpperCase(), 12, 'SemiBold', off ? C.mute : C.pri, { width: 34, align: 'center' });
  text(K, x + 54, 18, n, 14, 'SemiBold', off ? C.mute : C.ink);
  text(K, x + 54, 38, jam, 11, 'Regular', off ? C.dn : C.mute);
  rect(K, x, gy0, 1, hours * hh, C.line);
});
rect(K, 0, gy0 - 1, 960, 1, C.line);
for (let k = 0; k <= hours; k++) {
  if (k) vec(K, `M${gx0} ${yOf(h0 + k)} H${gx0 + 6 * colW}`, { stroke: C.line, strokeWeight: 1, dashes: [4, 4] });
  if (k < hours) text(K, 6, yOf(h0 + k) - 8, String(h0 + k).padStart(2, '0') + '.00', 11, 'Regular', C.mute, { width: 50, align: 'right' });
}
// blok agenda: [kolom, mulai, selesai, customer, layanan, status, belumBayar]
[
  [0, 9, 10.5, 'Andre Gunawan', 'Traditional Massage 90', 'done'],
  [0, 11, 13.5, 'Maya Lestari', 'Lymphatic Massage Basic', 'done'],
  [0, 14, 15.5, 'Hendra Saputra', 'Balinese Massage 90', 'progress'],
  [0, 16, 17, 'Sinta Maharani', 'Foot Reflexology 60', 'booked'],
  [1, 9.5, 10.25, 'Lia Kurnia', 'Back Massage 45', 'done'],
  [1, 13, 15.5, 'Rina Wijaya', 'Traditional 90 + Body Scrub 60', 'arrived', 1],
  [1, 16, 17.5, 'Putri Ayu', 'Balinese Massage 90', 'booked'],
  [2, 10, 12.5, 'Sari Dewi', 'Traditional Massage 120', 'done'],
  [2, 15, 16.25, 'Wulan Sari', 'Hair Creambath 75', 'booked'],
  [3, 12, 14.5, 'Clara Santoso', 'Signature Body Wrap 120', 'progress'],
  [3, 17, 18, 'Yuni Astuti', 'Facial Glow 60', 'booked'],
  [4, 9, 10, 'Bella Kartika', 'Foot Reflexology 60', 'done'],
  [4, 13.5, 14.75, 'Dian Pertiwi', 'Ear Candle + Back 45', 'arrived', 1],
  [4, 15.5, 16.5, 'Nina Hartono', 'Hot Stone Therapy 90', 'cancel'],
].forEach(([c, s, e, cust, svc, st, unpaid]) => {
  const [lab, col, tint, bar] = ST[st];
  const h = (e - s) * hh - 4;
  const b = frame(K, 'Agenda / ' + cust, gx0 + c * colW + 5, yOf(s) + 2, colW - 10, h, { fill: tint, cornerRadius: 12, clip: true });
  rect(b, 0, 0, 4, h, bar);
  const hm = t => `${String(Math.floor(t)).padStart(2, '0')}.${String(Math.round((t % 1) * 60)).padStart(2, '0')}`;
  text(b, 12, 4, `${hm(s)} - ${hm(e)}`, 10, 'Medium', col);
  text(b, 12, 18, cust, 12, 'SemiBold', st === 'cancel' ? C.mute : C.ink);
  if (h > (unpaid ? 90 : 60)) text(b, 12, 35, svc, 10, 'Regular', C.ink2, { width: colW - 30 });
  if (unpaid) badge(b, 12, h - 24, 88, 'Belum bayar', C.dn, '#FFFFFF', 20);
});
// garis waktu sekarang
const now = 14 + 20 / 60;
rect(K, gx0, yOf(now), 6 * colW, 2, C.dn);
node('ellipse', { parent: K, x: gx0 - 5, y: yOf(now) - 4, width: 10, height: 10 }, { fill: C.dn });
badge(K, 6, yOf(now) - 10, 50, '14.20', '#FFFFFF', C.dn, 20);

// ---------- panel kanan ----------
const card = (y, h, title, count, col, tint) => {
  const c = frame(root, title, 1108, y, 300, h, { fill: C.card, cornerRadius: 24 });
  text(c, 20, 20, title, 16, 'SemiBold', C.ink);
  if (count) badge(c, 248, 20, 32, String(count), col, tint);
  return c;
};
const bp = card(96, 272, 'Belum dibayar', 2, C.dn, C.dnT);
text(bp, 20, 44, 'Sudah hadir, tagihan belum dilunasi', 11, 'Regular', C.mute);
[['Rina Wijaya', 'Traditional 90 + Body Scrub 60', 'Rika  ·  13.00', 470000], ['Dian Pertiwi', 'Ear Candle + Back Massage', 'Nancy  ·  13.30', 230000]].forEach(([n, s, m, tot], i) => {
  const r = frame(bp, 'Belum bayar / ' + n, 16, 70 + i * 98, 268, 90, { fill: C.soft, cornerRadius: 16 });
  text(r, 14, 10, n, 14, 'SemiBold', C.ink);
  text(r, 14, 30, s, 11, 'Regular', C.ink2);
  text(r, 14, 60, rp(tot), 14, 'SemiBold', C.ink);
  text(r, 120, 10, m, 11, 'Regular', C.mute, { width: 134, align: 'right' });
  const b = frame(r, 'Bayar', 172, 50, 82, 32, { fill: C.pri, cornerRadius: 16 }); text(b, 0, 7, 'Bayar', 13, 'SemiBold', '#FFFFFF', { width: 82, align: 'center' });
});

const wa = card(384, 298, 'Reservasi besok', 4, C.goldInk, C.goldT);
text(wa, 20, 44, 'Rabu, 25 Nov  ·  kirim pengingat H-1', 11, 'Regular', C.mute);
const waIc = 'M12 2 A10 10 0 0 1 12 22 A10 10 0 0 1 7.2 20.8 L2.5 22 L3.7 17.5 A10 10 0 0 1 12 2 Z';
[['Ayu Lestari', '10.00  ·  Balinese 90', 1, '09.12'], ['Bima Pratama', '11.30  ·  Hot Stone 90', 1, '09.15'], ['Citra Dewi', '13.00  ·  Facial Glow 60'], ['Doni Saputra', '15.00  ·  Traditional 90']].forEach(([n, m, sent, at], i) => {
  const y = 72 + i * 56;
  text(wa, 20, y, n, 13, 'SemiBold', C.ink);
  text(wa, 20, y + 20, m, 11, 'Regular', C.mute);
  if (sent) { icon(wa, 176, y + 6, 'M9 16.2 L4.8 12 L3.4 13.4 L9 19 L21 7 L19.6 5.6 Z', C.up); text(wa, 204, y + 9, 'Terkirim ' + at, 11, 'Medium', C.up); }
  else { const b = frame(wa, 'Kirim WA / ' + n, 176, y + 2, 104, 32, { fill: C.sage, cornerRadius: 16 }); icon(b, 10, 4, waIc, '#FFFFFF'); text(b, 38, 7, 'Kirim WA', 12, 'SemiBold', '#FFFFFF'); }
  if (i < 3) rect(wa, 20, y + 44, 260, 1, C.line);
});

// legenda status tanpa judul (hemat tinggi)
const lg = frame(root, 'Status agenda', 1108, 698, 300, 88, { fill: C.card, cornerRadius: 24 });
Object.values(ST).forEach(([lab, col, tint, bar], i) => {
  const x = 16 + (i % 3) * 90, y = 20 + Math.floor(i / 3) * 30;
  rect(lg, x, y + 2, 14, 14, tint, 4); rect(lg, x, y + 2, 4, 14, bar, 2);
  text(lg, x + 22, y, lab, 12, 'Regular', C.ink2);
});
