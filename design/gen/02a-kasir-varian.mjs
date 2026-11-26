// Layar 2a: Kasir - modal pilih durasi/varian (klik kartu layanan yang punya >1 varian). Salinan layar 02 + modal.
import { readFileSync } from 'node:fs';
import { C, cmds, frame, rect, text, icon, I } from './lib.mjs';

const ids = JSON.parse(readFileSync(new URL('./ids.json', import.meta.url), 'utf8').replace(/^﻿/, ''));
cmds.push({ command: 'edit.duplicate', as: 'dup', params: { ids: [ids['02-kasir']] } });
const root = { $ref: 'dup', field: 'ids/0' };
cmds.push({ command: 'node.set', params: { ids: [root], props: { x: 1540, y: 1124, name: '02a Kasir - Pilih varian (CS)' } } });
rect(root, 0, 0, 1440, 810, '#1F1A1699');

const M = frame(root, 'Modal varian', 480, 255, 480, 300, { fill: C.card, cornerRadius: 24 });
text(M, 24, 22, 'Traditional Massage', 20, 'SemiBold', C.ink);
text(M, 24, 52, 'Pilih durasi', 13, 'Regular', C.mute);
const x = frame(M, 'Tutup', 424, 22, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(x, 4, 4, I.close, C.ink2);
[['60 menit', 'Rp 180.000'], ['90 menit', 'Rp 250.000', 1], ['120 menit', 'Rp 310.000']].forEach(([d, p, on], i) => {
  const r = frame(M, 'Varian / ' + d, 24, 84 + i * 64, 432, 56, { fill: on ? C.priTint : C.card, cornerRadius: 14, stroke: on ? C.pri : '#E2E2E2', strokeWeight: on ? 1.5 : 1, strokeAlign: 'inside' });
  text(r, 18, 17, d, 14, 'SemiBold', on ? C.pri : C.ink);
  text(r, 250, 17, p, 14, 'SemiBold', on ? C.pri : C.ink, { width: 164, align: 'right' });
});
