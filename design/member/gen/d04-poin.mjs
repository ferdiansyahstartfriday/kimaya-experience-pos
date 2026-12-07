// D04 Riwayat poin (desktop): saldo + cara kerja berdampingan, lalu tabel riwayat (gaya tabel: No, zebra, pagination).
import { C, I, ASSET, img, desk, frame, rect, text, card, chip, pill, iconTile, table, deskHead, MX, MW } from './lib.mjs';
const H = 960, root = desk('D04 · Riwayat poin (desktop)', 4620, 1700, H, 'Riwayat poin');
deskHead(root, 'Riwayat poin', 'Poin masuk otomatis dari setiap treatment.');

const s = frame(root, 'Saldo poin', MX, 200, 440, 200, { fill: C.priDk, cornerRadius: 28, clip: true });
img(s, ASSET + 'hero.jpg', 0, -160, 440, 660, 'fill', 'Foto spa');
rect(s, 0, 0, 440, 200, 'none', 0, { fills: [{ type: 'linearGradient', stops: ['#362117F7', '#362117E0', '#362117A6'], from: [0, 0.5], to: [1, 0.5] }] });
text(s, 28, 26, 'SALDO POIN', 11, 'SemiBold', C.lime, { ls: '8%' });
text(s, 28, 46, '1.370', 40, 'Bold', '#FFFFFF');
chip(s, 188, 62, 'Bisa ditukar Rp25.000', C.priDk, C.lime, { w: 156, h: 26, size: 12, ls: '0%' });
rect(s, 28, 130, 384, 8, '#FFFFFF33', 4); rect(s, 28, 130, 384 * 120 / 250, 8, C.lime, 4);
text(s, 28, 152, '130 poin lagi untuk tambahan potongan Rp5.000', 13, 'Medium', '#FFFFFFD9');

const k = card(root, 'Cara kerja poin', MX + 456, 200, MW - 456, 200, { r: 28 });
text(k, 24, 22, 'Cara kerja poin', 15, 'SemiBold', C.ink);
[[I.receipt, '1 poin tiap Rp1.000 nilai layanan', 'Transaksi minimal Rp10.000'], [I.star, '250 poin = potongan Rp5.000', 'Berlaku kelipatan'], [I.headset, 'Tukar langsung di CS', 'Sebutkan saat membayar']].forEach(([ic, t, sub], i) => {
  iconTile(k, 24, 58 + i * 46, ic, C.pri, C.priT, 36);
  text(k, 72, 58 + i * 46, t, 13.5, 'SemiBold', C.ink); text(k, 72, 78 + i * 46, sub, 12, 'Regular', C.mute);
});

let px = MX; [['Semua', true], ['Dapat poin'], ['Tukar poin']].forEach(([t, on]) => { px += pill(root, px, 428, t, !!on) + 10; });
const pts = (v, up) => (t, cx, ry, rh) => text(t, cx, ry + (rh - 21) / 2, v, 16, 'Bold', up ? C.ok : C.bad, { width: 120, align: 'right' });
const jenis = (v, up) => (t, cx, ry, rh) => chip(t, cx, ry + (rh - 24) / 2, v, up ? C.ok : C.bad, up ? C.okT : C.badT, { h: 24, w: v.length * 6.8 + 22 });
table(root, MX, 494, MW, [['No', 24, 30], ['Tanggal', 72], ['Keterangan', 200], ['Jenis', 470], ['No. faktur', 600], ['Poin', 756, 120, 'right']], [
  ['1', '5 Des 2026', 'Treatment di Surabaya', jenis('Dapat', true), 'INV-2612-0041', pts('+350', true)],
  ['2', '5 Des 2026', 'Penukaran poin di CS', jenis('Tukar', false), 'INV-2612-0041', pts('-250', false)],
  ['3', '18 Nov 2026', 'Treatment di Surabaya', jenis('Dapat', true), 'INV-2611-0187', pts('+180', true)],
  ['4', '2 Nov 2026', 'Treatment di Surabaya', jenis('Dapat', true), 'INV-2611-0009', pts('+420', true)],
  ['5', '1 Nov 2026', 'Poin awal (pindahan data lama)', jenis('Penyesuaian', true), '-', pts('+670', true)],
], { info: 'Menampilkan 1-5 dari 12 riwayat', name: 'Tabel riwayat poin' });
