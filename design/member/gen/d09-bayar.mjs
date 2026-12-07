// D09 Pembayaran (desktop): kiri batas waktu + jumlah + rekening, kanan langkah + rincian + aksi.
import { C, I, desk, text, btn, CX } from './lib.mjs';
import { batas, jumlah, rekening, langkah, ringkasBayar } from './_co.mjs';
const H = 900, root = desk('D09 · Pembayaran (desktop)', 12320, 1700, H, null, { bare: true });
text(root, CX, 112, 'Pesanan KO-261207-0015', 14, 'Medium', C.mute);
text(root, CX, 138, 'Halo Sari, tinggal satu langkah lagi', 32, 'SemiBold', C.ink);
batas(root, CX, 210, 600);
jumlah(root, CX, 290, 600);
rekening(root, CX, 456, 600);
const R = CX + 640, rw = 1320 - R;
langkah(root, R, 210, rw);
ringkasBayar(root, R, 402, rw);
btn(root, R, 654, rw, 'Sudah transfer? Hubungi CS', 'out', { icon: I.msg });
text(root, R, 726, 'Batalkan pesanan', 14, 'SemiBold', C.bad, { width: rw, align: 'center' });
btn(root, CX, 604, 600, 'Kembali ke Beranda', 'ghost');
