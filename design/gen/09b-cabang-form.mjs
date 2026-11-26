// Layar 9b: Pengaturan - modal edit cabang (klik Edit di tabel cabang). Salinan layar 09 + modal. 1440 x 810.
import { readFileSync } from 'node:fs';
import { C, cmds, frame, rect, text, icon, I, field, check, seg, btn } from './lib.mjs';

const ids = JSON.parse(readFileSync(new URL('./ids.json', import.meta.url), 'utf8').replace(/^﻿/, ''));
cmds.push({ command: 'edit.duplicate', as: 'dup', params: { ids: [ids['09-pengaturan']] } });
const root = { $ref: 'dup', field: 'ids/0' };
cmds.push({ command: 'node.set', params: { ids: [root], props: { x: 12320, y: 1124, name: '09b Pengaturan - Edit cabang (Admin)' } } });
rect(root, 0, 0, 1440, 810, '#1F1A1699');

const M = frame(root, 'Modal edit cabang', 400, 21, 640, 768, { fill: C.card, cornerRadius: 24 });
text(M, 28, 22, 'Edit cabang', 20, 'SemiBold', C.ink);
text(M, 28, 52, 'Kimaya Experience Surabaya', 13, 'Regular', C.mute);
const x = frame(M, 'Tutup', 580, 22, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(x, 4, 4, I.close, C.ink2);

field(M, 28, 88, 180, 'Kode', 'SBY', { hint: 'Dipakai di nomor faktur' });
field(M, 224, 88, 388, 'Nama cabang', 'Kimaya Experience Surabaya');
field(M, 28, 176, 584, 'Alamat', 'Jl. Raya Darmo 88, Surabaya');
field(M, 28, 252, 284, 'Telepon', '031 567 8899');
field(M, 328, 252, 284, 'Jam buka', '10.00 - 21.00');

rect(M, 28, 332, 584, 1, C.line);
text(M, 28, 346, 'Pajak & service charge', 15, 'SemiBold', C.ink);
const tg = (xx, yy, on) => { rect(M, xx, yy, 40, 22, on ? C.pri : '#DADADA', 11); frame(M, 'knob', on ? xx + 20 : xx + 2, yy + 2, 18, 18, { fill: '#FFFFFF', cornerRadius: 9 }); };
text(M, 28, 378, 'Pajak', 12, 'Medium', C.ink2); tg(28, 409, 1); field(M, 80, 378, 232, '', '10', { suffix: '%' });
text(M, 328, 378, 'Service charge', 12, 'Medium', C.ink2); tg(328, 409, 1); field(M, 380, 378, 232, '', '5', { suffix: '%' });
text(M, 28, 452, 'Mode harga', 12, 'Medium', C.ink2);
seg(M, 28, 474, ['Exclusive', 'Inclusive'], 0, 140);
text(M, 328, 486, 'Exclusive: pajak ditambahkan di atas harga', 11, 'Regular', C.mute, { width: 284 });

rect(M, 28, 530, 584, 1, C.line);
text(M, 28, 544, 'Metode bayar aktif di cabang ini', 15, 'SemiBold', C.ink);
['Tunai', 'QRIS', 'EDC BCA', 'EDC Mandiri', 'Transfer', 'Voucher', 'Poin'].forEach((m, i) => {
  const xx = 28 + (i % 4) * 146, yy = 578 + Math.floor(i / 4) * 34;
  check(M, xx, yy, 1); text(M, xx + 30, yy + 1, m, 13, 'Medium', C.ink);
});
rect(M, 28, 644, 584, 1, C.line);
text(M, 28, 658, 'Status cabang', 15, 'SemiBold', C.ink);
tg(328, 658, 1); text(M, 380, 659, 'Aktif, bisa dipakai transaksi', 13, 'Medium', C.ink);
btn(M, 28, 700, 284, 'Batal', 'gray', 48);
btn(M, 328, 700, 284, 'Simpan perubahan', 'pri', 48);
