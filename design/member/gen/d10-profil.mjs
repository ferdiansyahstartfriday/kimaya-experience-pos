// D10 Profil (desktop): kartu member + data diri hanya-baca di kiri, pintasan di kanan.
import { C, I, desk, frame, text, icon, card, divider, iconTile, deskHead, MX, MW } from './lib.mjs';
import { kartuProfil, dataDiri } from './_pf.mjs';
const H = 840, root = desk('D10 · Profil (desktop)', 13860, 1700, H, 'Profil');
deskHead(root, 'Profil', 'Data akun member Anda.');
kartuProfil(root, MX, 200, 560);
dataDiri(root, MX, 328, 560);
const m = card(root, 'Pintasan', MX + 592, 200, MW - 592, 3 * 72 + 16, { r: 24 });
[['Pesanan saya', 'Status dan faktur', I.receipt], ['Bantuan CS', 'Tanya lewat WhatsApp', I.headset], ['Syarat dan ketentuan', 'Aturan poin dan voucher', I.check]].forEach(([l, sub, ic], i) => {
  const y = 8 + i * 72; if (i) divider(m, 80, y, MW - 592 - 100);
  iconTile(m, 20, y + 12, ic, C.pri, C.priT, 48); text(m, 84, y + 14, l, 15, 'SemiBold', C.ink); text(m, 84, y + 38, sub, 13, 'Regular', C.mute);
  icon(m, MW - 592 - 44, y + 24, I.right, C.mute, 22);
});
