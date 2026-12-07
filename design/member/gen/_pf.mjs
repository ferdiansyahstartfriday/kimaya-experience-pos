// Bagian bersama layar Profil (mobile dan desktop): data diri hanya-baca.
import { C, I, frame, text, icon, card, chip, avatar, divider, iconTile } from './lib.mjs';
export const DATA = [['Email', 'sari@gmail.com', I.mail], ['Nomor HP', '0812 3456 7890', I.phone], ['Tanggal lahir', '1 Desember 1995', I.cal], ['Masuk lewat', 'Email dan sandi, Google', I.lock]];
export const kartuProfil = (p, x, y, w) => {
  const k = card(p, 'Kartu profil', x, y, w, 112, { r: 24 });
  avatar(k, 20, 24, 64, 'SW');
  text(k, 100, 26, 'Sari Wulandari', 18, 'SemiBold', C.ink);
  chip(k, 100, 56, 'MC-KE1-00012', C.pri, C.priT, { w: 108 });
  text(k, 100, 84, 'Member sejak 15 Nov 2026', 12.5, 'Regular', C.mute);
  return k;
};
export const dataDiri = (p, x, y, w) => {
  const h = 364, k = card(p, 'Data diri', x, y, w, h, { r: 24 });
  text(k, 20, 20, 'Data diri', 16, 'SemiBold', C.ink);
  DATA.forEach(([l, v, ic], i) => {
    const ry = 60 + i * 60; if (i) divider(k, 20, ry - 6, w - 40);
    iconTile(k, 20, ry, ic, C.pri, C.priT, 40);
    text(k, 72, ry - 1, l, 12, 'Regular', C.mute); text(k, 72, ry + 17, v, 14.5, 'SemiBold', C.ink);
  });
  text(k, 20, 304, 'Nomor HP dan tanggal lahir dipakai untuk mencocokkan data lama, jadi perubahannya lewat CS.', 12, 'Regular', C.mute, { width: w - 40, lh: '145%' });
  return k;
};
