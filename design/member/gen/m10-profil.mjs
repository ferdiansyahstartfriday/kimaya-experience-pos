// M10 Profil (mobile, tab Profil): kartu member, data diri hanya-baca, pintasan Pesanan dan Bantuan CS, Keluar.
import { C, I, phone, frame, text, icon, card, divider, iconTile } from './lib.mjs';
import { kartuProfil, dataDiri } from './_pf.mjs';
const H = 960, root = phone('M10 · Profil (mobile)', 4410, 0, H, 'Profil', { head: true });
kartuProfil(root, 20, 60, 350);
dataDiri(root, 20, 188, 350);
const m = card(root, 'Menu', 20, 568, 350, 4 * 64 + 8, { r: 24 });
[['Pesanan saya', I.receipt, C.pri, C.priT, C.ink], ['Bantuan CS', I.headset, C.pri, C.priT, C.ink], ['Syarat dan ketentuan', I.check, C.pri, C.priT, C.ink], ['Keluar', I.logout, C.bad, C.badT, C.bad]].forEach(([l, ic, col, tint, tc], i) => {
  const y = 8 + i * 64; if (i) divider(m, 76, y, 254);
  iconTile(m, 18, y + 10, ic, col, tint, 44); text(m, 76, y + 21, l, 15, 'SemiBold', tc);
  if (l !== 'Keluar') icon(m, 308, y + 20, I.right, C.mute, 22);
});
