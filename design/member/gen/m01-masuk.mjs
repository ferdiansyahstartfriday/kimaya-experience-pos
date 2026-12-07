// M01 Masuk (mobile): logo, foto spa, satu form pendek, Google sebagai alternatif.
import { C, I, W, ASSET, phone, frame, rect, text, img, btn, field, divider } from './lib.mjs';
const root = phone('M01 · Masuk (mobile)', 0, 0, 920);

img(root, ASSET + 'kimaya-logo.png', (W - 96) / 2, 56, 96, 64, 'fit', 'Logo Kimaya');
const h = frame(root, 'Foto', 20, 136, 350, 196, { fill: C.priDk, cornerRadius: 28, clip: true });
img(h, ASSET + 'hero.jpg', 0, -120, 350, 525, 'fill', 'Foto spa');
rect(h, 0, 0, 350, 196, 'none', 0, { fills: [{ type: 'linearGradient', stops: ['#36211700', '#362117F0'], from: [0.5, 0], to: [0.5, 1] }] });
text(h, 20, 112, 'Poin, voucher, dan pesanan', 18, 'SemiBold', '#FFFFFF');
text(h, 20, 138, 'Semuanya di satu akun Kimaya.', 13, 'Regular', '#FFFFFFD9');
text(h, 20, 164, 'MEMBER AREA', 10.5, 'SemiBold', C.lime, { ls: '8%' });

text(root, 20, 360, 'Masuk member', 26, 'SemiBold', C.ink);
text(root, 20, 396, 'Pakai email atau nomor HP yang terdaftar.', 13, 'Regular', C.mute);
field(root, 20, 436, 350, 'Email atau nomor HP', 'sari@gmail.com', { icon: I.user, focus: true });
field(root, 20, 532, 350, 'Sandi', '••••••••••', { icon: I.lock, trail: I.eye });
text(root, 20, 618, 'Lupa sandi? Hubungi CS', 13, 'SemiBold', C.pri, { width: 350, align: 'right' });
btn(root, 20, 656, 350, 'Masuk');
divider(root, 20, 742, 140); divider(root, 230, 742, 140); text(root, 160, 733, 'atau', 13, 'Regular', C.mute, { width: 70, align: 'center' });
btn(root, 20, 770, 350, 'Lanjutkan dengan Google', 'out', { g: true });
text(root, 20, 852, 'Belum punya akun?', 14, 'Regular', C.ink2, { width: 236, align: 'right' }); text(root, 262, 852, 'Daftar', 14, 'SemiBold', C.pri);
