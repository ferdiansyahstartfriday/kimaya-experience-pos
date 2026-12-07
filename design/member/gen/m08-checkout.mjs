// M08 Checkout member (mobile): data pembeli dari akun (HP terkunci), ringkasan + jumlah, kupon, total menempel di bawah.
// Tanpa tab bawah: alur bayar dibuat fokus, kembali lewat tombol panah.
import { C, I, W, phone, frame, text, btn, subHead, rp } from './lib.mjs';
import { pembeli, ringkasan, kupon, totalBox, SUB } from './_co.mjs';
const H = 1000, root = phone('M08 · Checkout (mobile)', 3430, 0, H, null);
subHead(root, 'Checkout');
pembeli(root, 20, 120, 350);
ringkasan(root, 20, 304, 350);
kupon(root, 20, 568, 350);
totalBox(root, 20, 676, 350);
const bar = frame(root, 'Bar bayar', 0, H - 112, W, 112, { fill: C.card, effects: [{ type: 'dropShadow', color: '#1414140F', offset: [0, -2], radius: 14 }] });
text(bar, 20, 22, 'Total', 12.5, 'Regular', C.mute); text(bar, 20, 40, rp(SUB), 20, 'Bold', C.ink);
btn(bar, 190, 18, 180, 'Buat pesanan', 'pri', { h: 52 });
frame(bar, 'indikator', (W - 120) / 2, 100, 120, 4, { fill: '#CFCFCB', cornerRadius: 2 });
