// Layar 2b: Kasir - modal pilih produk/aroma (layanan dengan grup pilihan produk, mis. Body Scrub). Salinan layar 02 + modal.
import { readFileSync } from 'node:fs';
import { C, cmds, frame, rect, text, icon, I } from './lib.mjs';

const ids = JSON.parse(readFileSync(new URL('./ids.json', import.meta.url), 'utf8').replace(/^﻿/, ''));
cmds.push({ command: 'edit.duplicate', as: 'dup', params: { ids: [ids['02-kasir']] } });
const root = { $ref: 'dup', field: 'ids/0' };
cmds.push({ command: 'node.set', params: { ids: [root], props: { x: 1540, y: 2248, name: '02b Kasir - Pilih aroma (CS)' } } });
rect(root, 0, 0, 1440, 810, '#1F1A1699');

const M = frame(root, 'Modal pilihan produk', 480, 183, 480, 444, { fill: C.card, cornerRadius: 24 });
text(M, 24, 22, 'Body Scrub', 20, 'SemiBold', C.ink);
text(M, 24, 52, '60 menit  ·  Rp 220.000', 13, 'Regular', C.mute);
const x = frame(M, 'Tutup', 424, 22, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(x, 4, 4, I.close, C.ink2);
text(M, 24, 90, 'Pilih Aroma Scrub', 13, 'SemiBold', C.ink);
[['Gayo Coffee', 'stok 4.250 gr', 1], ['Lavender', 'stok 2.100 gr'], ['Green Tea', 'stok 1.800 gr'], ['Bengkoang', 'stok 0 gr', 0, 1]].forEach(([n, s, on, empty], i) => {
  const r = frame(M, 'Pilihan / ' + n, 24, 116 + i * 60, 432, 52, { fill: on ? C.priTint : C.card, cornerRadius: 14, stroke: on ? C.pri : '#E2E2E2', strokeWeight: on ? 1.5 : 1, strokeAlign: 'inside' });
  text(r, 18, 15, n, 14, on ? 'SemiBold' : 'Medium', on ? C.pri : C.ink);
  text(r, 250, 16, s, 12, 'Medium', empty ? C.dn : C.mute, { width: 164, align: 'right' });
});
const b1 = frame(M, 'Kembali', 24, 372, 208, 48, { fill: C.card, cornerRadius: 14, stroke: '#DADADA', strokeWeight: 1.5, strokeAlign: 'inside' });
text(b1, 0, 13, 'Kembali', 14, 'SemiBold', C.ink2, { width: 208, align: 'center' });
const b2 = frame(M, 'Tambah', 248, 372, 208, 48, { fill: C.pri, cornerRadius: 14 });
text(b2, 0, 13, 'Tambah ke keranjang', 14, 'SemiBold', '#FFFFFF', { width: 208, align: 'center' });
