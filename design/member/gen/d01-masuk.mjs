// D01 Masuk (desktop): header etalase (tamu) + kartu terbelah: foto spa dengan manfaat di kiri, form di kanan.
import { C, I, ASSET, desk, frame, rect, text, icon, img, btn, field, divider, CX } from './lib.mjs';
const H = 860, root = desk('D01 · Masuk (desktop)', 0, 1700, H, null, { guest: true });

const k = frame(root, 'Kartu masuk', CX, 124, 1200, 680, { fill: C.card, cornerRadius: 32, clip: true });
const L = frame(k, 'Foto', 0, 0, 600, 680, { fill: C.priDk, clip: true });
img(L, ASSET + 'hero.jpg', 0, -120, 600, 900, 'fill', 'Foto spa');
rect(L, 0, 0, 600, 680, 'none', 0, { fills: [{ type: 'linearGradient', stops: ['#36211733', '#362117F5'], from: [0.5, 0], to: [0.5, 1] }] });
text(L, 48, 380, 'MEMBER AREA', 12, 'SemiBold', C.lime, { ls: '10%' });
text(L, 48, 406, 'Poin, voucher, dan pesanan Anda dalam satu akun.', 30, 'SemiBold', '#FFFFFF', { width: 480, lh: '125%' });
[['Lihat saldo poin dan riwayatnya'], ['Semua kode voucher tersimpan rapi'], ['Unduh faktur kapan saja']].forEach(([t], i) => {
  const d = frame(L, 'Manfaat', 48, 520 + i * 40, 28, 28, { fill: C.lime, cornerRadius: 14 }); icon(d, 6, 6, I.check, C.priDk, 16, 2.6);
  text(L, 88, 524 + i * 40, t, 15, 'Medium', '#FFFFFFE6');
});

const R = 680, fw = 440;
text(k, R, 96, 'Masuk member', 32, 'SemiBold', C.ink);
text(k, R, 142, 'Pakai email atau nomor HP yang terdaftar.', 15, 'Regular', C.mute);
field(k, R, 196, fw, 'Email atau nomor HP', 'sari@gmail.com', { icon: I.user, focus: true });
field(k, R, 292, fw, 'Sandi', '••••••••••', { icon: I.lock, trail: I.eye });
text(k, R, 378, 'Lupa sandi? Hubungi CS', 13, 'SemiBold', C.pri, { width: fw, align: 'right' });
btn(k, R, 414, fw, 'Masuk');
divider(k, R, 500, 190); divider(k, R + 250, 500, 190); text(k, R + 190, 491, 'atau', 13, 'Regular', C.mute, { width: 60, align: 'center' });
btn(k, R, 528, fw, 'Lanjutkan dengan Google', 'out', { g: true });
text(k, R, 610, 'Belum punya akun?', 14, 'Regular', C.ink2, { width: 270, align: 'right' }); text(k, R + 276, 610, 'Daftar', 14, 'SemiBold', C.pri);
