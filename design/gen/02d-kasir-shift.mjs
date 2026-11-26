// Layar 2d: Kasir - modal Tutup shift (klik pill "Shift aktif"). PRD M7: uang seharusnya = modal + tunai + kas masuk - kas keluar.
import { readFileSync } from 'node:fs';
import { C, cmds, frame, rect, text, icon, I, rp, field, btn, note } from './lib.mjs';

const ids = JSON.parse(readFileSync(new URL('./ids.json', import.meta.url), 'utf8').replace(/^﻿/, ''));
cmds.push({ command: 'edit.duplicate', as: 'dup', params: { ids: [ids['02-kasir']] } });
const root = { $ref: 'dup', field: 'ids/0' };
cmds.push({ command: 'node.set', params: { ids: [root], props: { x: 1540, y: 4496, name: '02d Kasir - Tutup shift (CS)' } } });
rect(root, 0, 0, 1440, 810, '#1F1A1699');

const M = frame(root, 'Modal tutup shift', 440, 32, 560, 746, { fill: C.card, cornerRadius: 24 });
text(M, 28, 22, 'Tutup shift', 20, 'SemiBold', C.ink);
text(M, 28, 52, 'Nadia  ·  dibuka 24 Nov 2026 09.02  ·  Surabaya', 13, 'Regular', C.mute);
const x = frame(M, 'Tutup', 500, 22, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(x, 4, 4, I.close, C.ink2);
note(M, 28, 86, 504, 40, 'Masih ada 1 agenda belum dibayar: Dian Pertiwi Rp 230.000.');

const modal = 500000, cash = 2875500, kin = 100000, kout = 45000, should = modal + cash + kin - kout, fisik = 3425000;
[['Modal awal', rp(modal)], ['Penjualan tunai (14 faktur)', rp(cash)], ['Kas masuk', rp(kin)], ['Kas keluar', '-' + rp(kout)]].forEach(([l, v], i) => {
  text(M, 28, 144 + i * 26, l, 13, 'Regular', C.ink2);
  text(M, 332, 144 + i * 26, v, 13, 'Medium', C.ink, { width: 200, align: 'right' });
});
rect(M, 28, 252, 504, 1, C.line);
text(M, 28, 264, 'Uang seharusnya', 15, 'SemiBold', C.ink);
text(M, 312, 262, rp(should), 18, 'SemiBold', C.ink, { width: 220, align: 'right' });

text(M, 28, 308, 'Kas masuk & keluar', 13, 'SemiBold', C.ink);
text(M, 382, 308, '+ Catat kas', 13, 'SemiBold', C.pri, { width: 150, align: 'right' });
[['09.30', 'Kas masuk', 'Tambahan uang kecil', 100000], ['13.10', 'Kas keluar', 'Beli air galon', -25000], ['16.40', 'Kas keluar', 'Parkir kurir', -20000]].forEach(([t, j, ket, v], i) => {
  const y = 336 + i * 40;
  if (i % 2) rect(M, 28, y, 504, 40, '#F8F8F8', 10);
  text(M, 40, y + 11, t, 12, 'Medium', C.mute);
  text(M, 92, y + 11, j, 12, 'SemiBold', v > 0 ? C.up : C.dn);
  text(M, 180, y + 11, ket, 12, 'Regular', C.ink2);
  text(M, 372, y + 11, (v > 0 ? '+' : '-') + rp(Math.abs(v)), 12, 'SemiBold', v > 0 ? C.up : C.dn, { width: 148, align: 'right' });
});

field(M, 28, 472, 300, 'Uang fisik di laci', rp(fisik), { focus: 1 });
text(M, 352, 472, 'Selisih', 12, 'Medium', C.ink2);
text(M, 352, 500, '-' + rp(should - fisik), 20, 'SemiBold', C.dn);
field(M, 28, 552, 504, 'Catatan selisih (wajib bila selisih)', 'Kembalian receh kurang di laci');
text(M, 28, 620, 'Setelah ditutup, transaksi baru butuh shift baru. Rekap shift bisa dilihat Admin dan Owner.', 11, 'Regular', C.mute, { width: 504 });
btn(M, 28, 670, 244, 'Batal', 'gray', 48);
btn(M, 288, 670, 244, 'Tutup shift', 'pri', 48);
