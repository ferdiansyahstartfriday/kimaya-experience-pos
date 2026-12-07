// D06 Pesanan (desktop): tabel pesanan online (No, zebra, kolom Aksi, pagination).
import { C, I, desk, frame, text, icon, chip, table, deskHead, MX, MW } from './lib.mjs';
const H = 760, root = desk('D06 · Pesanan (desktop)', 7700, 1700, H, 'Pesanan');
deskHead(root, 'Pesanan', 'Pesanan voucher online Anda. Faktur bisa diunduh setelah pesanan selesai.');

const ST = { done: ['Selesai', C.ok, C.okT], wait: ['Menunggu bayar', C.warn, C.warnT], cancel: ['Dibatalkan', C.mute, C.soft] };
const status = st => (t, cx, ry, rh) => { const [l, col, tint] = ST[st]; chip(t, cx, ry + (rh - 24) / 2, l, col, tint, { h: 24, w: l.length * 6.8 + 22 }); };
const aksi = st => (t, cx, ry, rh) => {
  const y = ry + (rh - 34) / 2;
  if (st === 'wait') { const b = frame(t, 'Aksi / Bayar', cx, y, 96, 34, { fill: C.pri, cornerRadius: 17 }); text(b, 0, 8, 'Lanjut bayar', 13, 'SemiBold', '#FFFFFF', { width: 96, align: 'center' }); return; }
  const l = frame(t, 'Aksi / Lihat', cx, y, 60, 34, { fill: C.priT, cornerRadius: 17 }); text(l, 0, 8, 'Lihat', 13, 'SemiBold', C.pri, { width: 60, align: 'center' });
  if (st === 'done') { const f = frame(t, 'Aksi / Faktur', cx + 68, y, 84, 34, { fill: C.card, cornerRadius: 17, stroke: C.line, strokeWeight: 1, strokeAlign: 'inside' }); icon(f, 12, 8, I.download, C.ink2, 18, 2); text(f, 36, 8, 'Faktur', 13, 'SemiBold', C.ink2); }
};
table(root, MX, 200, MW, [['No', 24, 30], ['No. pesanan', 64], ['Tanggal', 210], ['Isi pesanan', 330], ['Total', 470, 100, 'right'], ['Status', 600], ['Aksi', 736]], [
  ['1', 'KO-261205-0012', '5 Des 2026', '2 voucher', 'Rp400.512', status('wait'), aksi('wait')],
  ['2', 'KO-261128-0007', '28 Nov 2026', 'Balinese Massage', 'Rp200.318', status('done'), aksi('done')],
  ['3', 'KO-261115-0031', '15 Nov 2026', 'Magic Card', 'Rp100.274', status('done'), aksi('done')],
  ['4', 'KO-261102-0004', '2 Nov 2026', 'Potongan Rp50.000', 'Rp45.091', status('cancel'), aksi('cancel')],
], { rh: 64, info: 'Menampilkan 1-4 dari 11 pesanan', name: 'Tabel pesanan' });
