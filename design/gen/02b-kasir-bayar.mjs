// Layar 2b: Kasir - modal Pembayaran (CS). Salinan layar Kasir + modal bayar gabungan.
import { readFileSync } from 'node:fs';
import { C, cmds, node, frame, rect, text, icon, I, rp, badge, hole } from './lib.mjs';

const ids = JSON.parse(readFileSync(new URL('./ids.json', import.meta.url), 'utf8').replace(/^﻿/, ''));
cmds.push({ command: 'edit.duplicate', as: 'dup', params: { ids: [ids['02-kasir']] } });
const root = { $ref: 'dup', field: 'ids/0' };
cmds.push({ command: 'node.set', params: { ids: [root], props: { x: 1540, y: 1124, name: '02b Kasir - Pembayaran (CS)' } } });
rect(root, 0, 0, 1440, 1024, '#1F1A1699');

const qr = 'M3 3 H10 V10 H3 Z ' + hole(5, 5, 3, 3) + ' M14 3 H21 V10 H14 Z ' + hole(16, 5, 3, 3) + ' M3 14 H10 V21 H3 Z ' + hole(5, 16, 3, 3) + ' M14 14 H17 V17 H14 Z M18 18 H21 V21 H18 Z M18 14 H21 V16 H18 Z M14 18 H16 V21 H14 Z';
const total = 738623;
const M = frame(root, 'Modal pembayaran', 340, 140, 760, 744, { fill: C.card, cornerRadius: 28 });
text(M, 28, 24, 'Pembayaran', 20, 'SemiBold', C.ink);
text(M, 28, 56, 'Rina Wijaya  ·  3 item  ·  KE-SBY-261124-0042', 13, 'Regular', C.mute);
const x = frame(M, 'Tutup', 704, 24, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(x, 4, 4, I.close, C.ink2);

const tb = frame(M, 'Total tagihan', 28, 92, 704, 72, { fill: C.priTint, cornerRadius: 18 });
text(tb, 20, 24, 'Total tagihan', 14, 'Medium', C.ink2);
text(tb, 300, 18, rp(total), 26, 'SemiBold', C.pri, { width: 384, align: 'right' });

// metode bayar
text(M, 28, 188, 'Metode bayar', 13, 'SemiBold', C.mute);
[['Tunai', I.cash, 1], ['QRIS', qr], ['EDC BCA', I.card], ['EDC Mandiri', I.card], ['Transfer', I.arrowR], ['Voucher', I.voucher, 1], ['Poin', I.star, 1]].forEach(([m, ic, on], i) => {
  const t = frame(M, 'Metode / ' + m, 28 + (i % 2) * 154, 214 + Math.floor(i / 2) * 68, 146, 60, { fill: on ? C.priTint : C.soft, cornerRadius: 16, ...(on ? { stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' } : {}) });
  icon(t, 16, 18, ic, on ? C.pri : C.mute);
  text(t, 50, 19, m, 14, on ? 'SemiBold' : 'Medium', on ? C.pri : C.ink2);
});
text(M, 28, 494, 'Metode yang tidak aktif di cabang ini tidak tampil.', 11, 'Regular', C.mute, { width: 300 });

// rincian pembayaran
text(M, 348, 188, 'Rincian pembayaran', 13, 'SemiBold', C.mute);
const pay = (y, h, ic, title, sub, amount) => {
  const b = frame(M, 'Bayar / ' + title, 348, y, 384, h, { fill: C.soft, cornerRadius: 16 });
  frame(b, 'ikon bg', 14, 14, 36, 36, { fill: C.priTint, cornerRadius: 18 }); icon(b, 20, 20, ic, C.pri);
  text(b, 62, 12, title, 14, 'SemiBold', C.ink);
  text(b, 62, 33, sub, 11, 'Regular', C.mute);
  text(b, 224, 12, amount, 14, 'SemiBold', C.ink, { width: 120, align: 'right' });
  icon(b, 350, 12, I.close, C.mute);
  return b;
};
const v = pay(214, 64, I.voucher, 'Voucher', 'KEV-7H2K-9PQM  ·  Gift Voucher 200K', rp(200000));
badge(v, 136, 12, 52, 'Valid', C.up, C.upT, 20);
pay(286, 64, I.star, 'Poin', '1.000 dari 1.240 poin  ·  250 poin = Rp 5.000', rp(20000));
const t = pay(358, 128, I.cash, 'Tunai', 'Sisa tagihan dibayar tunai', rp(518623));
const inp = frame(t, 'Uang diterima', 62, 62, 200, 44, { fill: C.card, cornerRadius: 12, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
text(inp, 14, 4, 'Uang diterima', 10, 'Regular', C.mute); text(inp, 14, 19, rp(520000), 15, 'SemiBold', C.ink);
text(t, 272, 66, 'Kembalian', 11, 'Regular', C.mute, { width: 92, align: 'right' });
text(t, 252, 82, rp(1377), 15, 'SemiBold', C.up, { width: 112, align: 'right' });

// status
const st = frame(M, 'Status bayar', 348, 504, 384, 120, { fill: C.card, cornerRadius: 16, stroke: C.line, strokeWeight: 1, strokeAlign: 'inside' });
[['Total dibayar', rp(740000)], ['Sisa tagihan', rp(0)], ['Kembalian', rp(1377)]].forEach(([l, val], i) => {
  text(st, 18, 16 + i * 32, l, 13, 'Regular', C.ink2);
  text(st, 190, 16 + i * 32, val, 13, 'SemiBold', i === 1 ? C.up : C.ink, { width: 176, align: 'right' });
});
badge(st, 120, 47, 56, 'Lunas', C.up, C.upT, 22);

// tombol
const b1 = frame(M, 'Kembali', 380, 660, 140, 56, { fill: C.card, cornerRadius: 18, stroke: C.line, strokeWeight: 1.5, strokeAlign: 'inside' });
text(b1, 0, 17, 'Kembali', 14, 'SemiBold', C.ink2, { width: 140, align: 'center' });
const b2 = frame(M, 'Simpan', 532, 660, 200, 56, { fill: C.pri, cornerRadius: 18 });
text(b2, 0, 17, 'Simpan & cetak struk', 14, 'SemiBold', '#FFFFFF', { width: 200, align: 'center' });
