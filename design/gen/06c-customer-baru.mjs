// Layar 6c: Customer - modal Customer baru (PRD M3): wajib nama + HP unik (dinormalisasi 62...), opsional lainnya.
import { readFileSync } from 'node:fs';
import { C, cmds, frame, rect, text, icon, I, field, seg, btn, note } from './lib.mjs';

const ids = JSON.parse(readFileSync(new URL('./ids.json', import.meta.url), 'utf8').replace(/^﻿/, ''));
cmds.push({ command: 'edit.duplicate', as: 'dup', params: { ids: [ids['06-customer']] } });
const root = { $ref: 'dup', field: 'ids/0' };
cmds.push({ command: 'node.set', params: { ids: [root], props: { x: 7700, y: 2248, name: '06c Customer - Customer baru (CS)' } } });
rect(root, 0, 0, 1440, 810, '#1F1A1699');

const M = frame(root, 'Modal customer baru', 440, 89, 560, 632, { fill: C.card, cornerRadius: 24 });
text(M, 28, 22, 'Customer baru', 20, 'SemiBold', C.ink);
text(M, 28, 52, 'Berlaku di semua cabang', 13, 'Regular', C.mute);
const x = frame(M, 'Tutup', 500, 22, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(x, 4, 4, I.close, C.ink2);

field(M, 28, 88, 504, 'Nama lengkap *', 'Meilinda Kusuma');
text(M, 28, 164, 'Nomor HP *', 12, 'Medium', C.ink2);
const hp = frame(M, 'Field / Nomor HP', 28, 186, 504, 40, { fill: C.card, cornerRadius: 10, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
rect(hp, 1, 1, 56, 38, C.soft, 9); text(hp, 14, 10, '+62', 13, 'SemiBold', C.ink2);
text(hp, 70, 10, '812 6655 3301', 13, 'Medium', C.ink);
note(M, 28, 234, 504, 36, 'Nomor belum terdaftar. Disimpan sebagai 6281266553301.', C.up, C.upT);

text(M, 28, 286, 'Jenis kelamin', 12, 'Medium', C.ink2);
seg(M, 28, 308, ['Perempuan', 'Laki-laki'], 0, 116);
field(M, 288, 286, 244, 'Tanggal lahir', '14 Mei 1994', { select: 1 });
field(M, 28, 362, 504, 'Email', 'meilinda.k@email.com');
text(M, 28, 438, 'Catatan', 12, 'Medium', C.ink2);
const nt = frame(M, 'Catatan', 28, 460, 504, 72, { fill: C.card, cornerRadius: 10, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
text(nt, 12, 10, 'Alergi, preferensi tekanan, dsb.', 13, 'Regular', C.mute);
btn(M, 28, 556, 244, 'Batal', 'gray', 48);
btn(M, 288, 556, 244, 'Simpan customer', 'pri', 48);
