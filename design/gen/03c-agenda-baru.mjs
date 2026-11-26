// Layar 3c: Agenda - panel Agenda baru (PRD M4): customer, tanggal-jam, sumber, layanan + terapis, peringatan libur/bentrok, catatan.
import { readFileSync } from 'node:fs';
import { C, cmds, frame, rect, text, icon, I, rp, badge, field, seg, btn } from './lib.mjs';

const ids = JSON.parse(readFileSync(new URL('./ids.json', import.meta.url), 'utf8').replace(/^﻿/, ''));
cmds.push({ command: 'edit.duplicate', as: 'dup', params: { ids: [ids['03-agenda']] } });
const root = { $ref: 'dup', field: 'ids/0' };
cmds.push({ command: 'node.set', params: { ids: [root], props: { x: 3080, y: 2248, name: '03c Agenda - Agenda baru (CS)' } } });
rect(root, 0, 0, 1440, 810, '#1F1A1699');

const D = frame(root, 'Panel agenda baru', 960, 0, 480, 810, { fill: C.card });
text(D, 24, 22, 'Agenda baru', 20, 'SemiBold', C.ink);
text(D, 24, 52, 'Kimaya Experience Surabaya  ·  dibuat oleh Nadia', 12, 'Regular', C.mute);
const x = frame(D, 'Tutup', 424, 22, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(x, 4, 4, I.close, C.ink2);

text(D, 24, 86, 'Customer', 12, 'Medium', C.ink2);
const cu = frame(D, 'Customer', 24, 108, 432, 58, { fill: C.soft, cornerRadius: 14 });
text(cu, 14, 9, 'Ayu Lestari', 14, 'SemiBold', C.ink); badge(cu, 106, 10, 66, 'Member', C.goldInk, C.goldT, 20);
text(cu, 14, 32, '0812 7788 4411  ·  6 kunjungan', 12, 'Regular', C.mute);
text(cu, 340, 19, 'Ganti', 13, 'SemiBold', C.pri, { width: 78, align: 'right' });

field(D, 24, 178, 208, 'Tanggal', 'Rabu, 25 Nov 2026', { select: 1 });
field(D, 248, 178, 208, 'Jam mulai', '10.00', { select: 1 });
text(D, 24, 252, 'Sumber', 12, 'Medium', C.ink2);
seg(D, 24, 274, ['Walk-in', 'Telepon', 'WhatsApp', 'Lainnya'], 2, 106);

text(D, 24, 330, 'Layanan', 12, 'Medium', C.ink2);
const sel = (p, xx, yy, w, v, col = C.ink, st = '#E2E2E2') => { const f = frame(p, 'Pilih', xx, yy, w, 32, { fill: C.card, cornerRadius: 10, stroke: st, strokeWeight: 1, strokeAlign: 'inside' }); text(f, 12, 7, v, 12, 'Medium', col); icon(f, w - 28, 4, I.chevron, C.mute); };
const svc = (y, n, layanan, terapis, jam, warn) => {
  const c = frame(D, 'Layanan ' + n, 24, y, 432, warn ? 122 : 104, { fill: C.card, cornerRadius: 14, stroke: warn ? C.dn : '#E6E6E6', strokeWeight: 1, strokeAlign: 'inside' });
  text(c, 14, 10, 'Layanan ' + n, 12, 'SemiBold', C.mute);
  icon(c, 396, 6, 'M9 3 H15 V4 H20 V6 H4 V4 H9 Z M6 8 H18 L17 21 H7 Z', C.dn);
  sel(c, 14, 32, 404, layanan);
  sel(c, 14, 68, 250, terapis, warn ? C.dn : C.ink, warn ? C.dn : '#E2E2E2');
  text(c, 276, 75, jam, 12, 'SemiBold', C.ink2, { width: 142, align: 'right' });
  if (warn) text(c, 14, 102, warn, 11, 'Medium', C.dn);
  return warn ? 122 : 104;
};
let y = 352;
y += svc(y, 1, 'Balinese Massage  ·  90 menit  ·  Rp 350.000', 'Laila (tersedia)', '10.00 - 11.30') + 8;
y += svc(y, 2, 'Ear Candle  ·  30 menit  ·  Rp 90.000', 'Rika', '11.30 - 12.00', 'Rika libur Rabu 25 Nov. Pilih terapis lain atau tetap simpan.') + 8;
text(D, 24, y + 2, '+ Tambah layanan', 13, 'SemiBold', C.pri);
const nt = frame(D, 'Catatan', 24, y + 30, 432, 40, { fill: C.card, cornerRadius: 10, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
text(nt, 12, 11, 'Catatan (opsional)', 13, 'Regular', C.mute);
const Ft = frame(D, 'Footer', 0, 690, 480, 120); // total + tombol bergerak bersama
text(Ft, 24, 14, '2 layanan  ·  2 jam', 13, 'Regular', C.ink2);
text(Ft, 256, 12, rp(440000), 16, 'SemiBold', C.ink, { width: 200, align: 'right' });
btn(Ft, 24, 48, 140, 'Batal', 'gray', 48);
btn(Ft, 180, 48, 276, 'Simpan agenda', 'pri', 48);
