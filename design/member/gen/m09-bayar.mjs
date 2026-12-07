// M09 Pembayaran (mobile): batas waktu, jumlah transfer (3 digit kode unik disorot), rekening, langkah setelah transfer, rincian.
import { C, I, phone, text, btn, subHead } from './lib.mjs';
import { batas, jumlah, rekening, langkah, ringkasBayar } from './_co.mjs';
const H = 1290, root = phone('M09 · Pembayaran (mobile)', 3920, 0, H, null);
subHead(root, 'Pembayaran');
text(root, 20, 120, 'Halo Sari, tinggal satu langkah lagi', 20, 'SemiBold', C.ink, { width: 350 });
batas(root, 20, 164, 350);
jumlah(root, 20, 244, 350);
rekening(root, 20, 410, 350);
langkah(root, 20, 558, 350);
ringkasBayar(root, 20, 750, 350);
btn(root, 20, 1006, 350, 'Sudah transfer? Hubungi CS', 'out', { icon: I.msg });
text(root, 20, 1080, 'Batalkan pesanan', 14, 'SemiBold', C.bad, { width: 350, align: 'center' });
btn(root, 20, 1124, 350, 'Kembali ke Beranda', 'ghost');
