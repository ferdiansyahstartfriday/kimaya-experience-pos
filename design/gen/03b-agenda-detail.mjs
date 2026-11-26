// Layar 3b: Agenda - panel detail agenda (klik blok di kalender). Salinan layar 03 + panel kanan.
import { readFileSync } from 'node:fs';
import { C, cmds, frame, rect, text, icon, I, rp, badge, btn } from './lib.mjs';

const ids = JSON.parse(readFileSync(new URL('./ids.json', import.meta.url), 'utf8').replace(/^﻿/, ''));
cmds.push({ command: 'edit.duplicate', as: 'dup', params: { ids: [ids['03-agenda']] } });
const root = { $ref: 'dup', field: 'ids/0' };
cmds.push({ command: 'node.set', params: { ids: [root], props: { x: 3080, y: 1124, name: '03b Agenda - Detail (CS)' } } });
rect(root, 0, 0, 1440, 810, '#1F1A1699');

const D = frame(root, 'Panel detail agenda', 960, 0, 480, 810, { fill: C.card });
text(D, 24, 24, 'Detail agenda', 20, 'SemiBold', C.ink);
text(D, 24, 56, 'AG-SBY-261124-0018  ·  Walk-in, bayar nanti', 12, 'Regular', C.mute);
badge(D, 24, 80, 64, 'Hadir', C.pri, C.priTint);
badge(D, 96, 80, 96, 'Belum dibayar', C.dn, C.dnT);
const x = frame(D, 'Tutup', 424, 24, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(x, 4, 4, I.close, C.ink2);

const cu = frame(D, 'Customer', 24, 116, 432, 80, { fill: C.soft, cornerRadius: 16 });
text(cu, 16, 12, 'Rina Wijaya', 15, 'SemiBold', C.ink); badge(cu, 118, 13, 66, 'Member', C.goldInk, C.goldT, 20);
text(cu, 16, 36, '0812 3456 7890  ·  kunjungan ke-24', 12, 'Regular', C.ink2);
text(cu, 16, 54, 'Catatan: alergi minyak kacang, tekanan medium', 12, 'Regular', C.dn);

text(D, 24, 212, 'Layanan', 13, 'SemiBold', C.ink);
[['Traditional Massage 90 menit', 'Rika  ·  13.00 - 14.30', 250000], ['Body Scrub 60 menit  ·  Gayo Coffee', 'Rika  ·  14.30 - 15.30', 220000]].forEach(([n, m, p], i) => {
  const y = 236 + i * 64;
  const r = frame(D, 'Layanan ' + (i + 1), 24, y, 432, 56, { fill: C.card, cornerRadius: 14, stroke: '#E6E6E6', strokeWeight: 1, strokeAlign: 'inside' });
  text(r, 16, 9, n, 14, 'SemiBold', C.ink);
  text(r, 16, 31, m, 12, 'Regular', C.mute);
  text(r, 276, 18, rp(p), 14, 'SemiBold', C.ink, { width: 140, align: 'right' });
});
text(D, 24, 372, 'Total layanan', 13, 'Regular', C.ink2);
text(D, 256, 370, rp(470000), 16, 'SemiBold', C.ink, { width: 200, align: 'right' });
text(D, 24, 394, 'belum termasuk diskon member, service charge, dan pajak', 11, 'Regular', C.mute);

text(D, 24, 428, 'Riwayat status', 13, 'SemiBold', C.ink);
[['Dipesan', '12.55  ·  oleh Nadia', 1], ['Hadir', '12.58  ·  oleh Nadia', 1], ['Dikerjakan', 'belum'], ['Selesai', 'belum']].forEach(([s, m, done], i) => {
  const y = 456 + i * 38;
  const dot = frame(D, 'Titik', 24, y, 20, 20, { fill: done ? C.pri : '#E6E6E6', cornerRadius: 10 });
  if (done) icon(dot, -2, -2, 'M9 16.2 L4.8 12 L3.4 13.4 L9 19 L21 7 L19.6 5.6 Z', '#FFFFFF');
  if (i < 3) rect(D, 33, y + 21, 2, 16, done ? C.pri : '#E6E6E6');
  text(D, 56, y, s, 13, done ? 'SemiBold' : 'Regular', done ? C.ink : C.mute);
  text(D, 180, y + 1, m, 12, 'Regular', C.mute);
});

const wa = frame(D, 'Kirim WA', 24, 618, 432, 44, { fill: C.upT, cornerRadius: 14 });
icon(wa, 128, 10, 'M12 2 A10 10 0 0 1 12 22 A10 10 0 0 1 7.2 20.8 L2.5 22 L3.7 17.5 A10 10 0 0 1 12 2 Z', C.up);
text(wa, 160, 12, 'Kirim WA ke customer', 14, 'SemiBold', C.up);

btn(D, 24, 678, 208, 'Tambah layanan', 'gray', 44);
btn(D, 248, 678, 208, 'Batalkan agenda', 'dan', 44);
btn(D, 24, 734, 208, 'Mulai dikerjakan', 'out', 48);
btn(D, 248, 734, 208, 'Bayar', 'pri', 48);
