// D08 Checkout member (desktop): kiri data pembeli + kupon, kanan ringkasan + total + tombol.
import { C, I, desk, text, card, btn, CX } from './lib.mjs';
import { pembeli, ringkasan, kupon, totalBox } from './_co.mjs';
const H = 860, root = desk('D08 · Checkout (desktop)', 10780, 1700, H, null, { bare: true });
text(root, CX, 112, '‹  Kembali ke toko', 14, 'Medium', C.ink2);
text(root, CX, 144, 'Checkout', 32, 'SemiBold', C.ink);
pembeli(root, CX, 210, 620);
ringkasan(root, CX, 394, 620);
const R = CX + 660, rw = 1320 - R;
const k = card(root, 'Pembayaran', R, 210, rw, 420, { r: 24 });
text(k, 24, 24, 'Pembayaran', 16, 'SemiBold', C.ink);
kupon(k, 24, 60, rw - 48);
totalBox(k, 24, 172, rw - 48);
btn(k, 24, 290, rw - 48, 'Buat pesanan');
text(k, 24, 358, 'Bayar lewat transfer bank. Pembayaran dikenali', 12.5, 'Regular', C.mute);
text(k, 24, 376, 'otomatis, kode voucher langsung terbit.', 12.5, 'Regular', C.mute);
