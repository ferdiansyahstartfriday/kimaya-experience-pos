// Library bersama generator layar FigCraft Kimaya Experience POS.
// Pakai: import { ... } from './lib.mjs'; bangun layar; save(outJson, idLamaUntukDihapus).
import { writeFileSync, readFileSync } from 'node:fs';

// palet mengikuti referensi (oranye + hijau/merah/kuning, latar abu terang)
export const C = { bg: '#F7F7F7', card: '#FFFFFF', pri: '#2563EB', priTint: '#EAF1FE', vio: '#7C5CDB', vioT: '#EFEAFC', ink: '#2B2B2B', ink2: '#555555', mute: '#8C8C8C', line: '#EEEEEE', soft: '#FAFAFA', up: '#2EAE74', upT: '#E4F6EC', dn: '#E5483B', dnT: '#FDE8E6', sage: '#4CC38A', gold: '#F7B731', goldInk: '#C98A0B', goldT: '#FEF5DC', rose: '#E5483B' };
export const F = 'Poppins';
export const cmds = []; let n = 0;
export const node = (type, params = {}, props = {}) => { const as = 'n' + n++; cmds.push({ command: 'node.create', as, params: { type, select: false, ...params, props } }); return { $ref: as }; };
export const frame = (parent, name, x, y, w, h, props = {}) => node('frame', { parent, name, x, y, width: w, height: h }, { fill: 'none', ...props });
export const rect = (parent, x, y, w, h, fill, r = 0, extra = {}) => node('rectangle', { parent, x, y, width: w, height: h }, { fill, cornerRadius: r, ...extra });
// gambar dari berkas (mis. logo Kimaya di app/public/images), dipasang dalam parent
export const img = (parent, path, x, y, w, h, name = 'Logo') => cmds.push({ command: 'image.place', params: { path, parent, x, y, width: w, height: h, name, mode: 'fit' } });
export const text = (parent, x, y, s, size, style = 'Regular', fill = C.ink, extra = {}) => node('text', { parent, x, y, text: s, ...(extra.width ? { width: extra.width } : {}) }, { fontFamily: F, fontStyle: style, fontSize: size, fill, ...(extra.width ? { textAutoResize: 'height' } : {}), ...(extra.align ? { textAlign: extra.align } : {}) });
export const vec = (parent, path, props) => node('vector', { parent, x: 0, y: 0, path }, { fill: 'none', ...props });

// ikon fill (solid) 24x24; lubang digambar berlawanan arah supaya tetap bolong di aturan nonzero maupun evenodd
export const icon = (parent, x, y, path, color) => { const f = frame(parent, 'icon', x, y, 24, 24); vec(f, path, { fill: color }); return f; };
export const hole = (x, y, w, h) => `M${x} ${y} V${y + h} H${x + w} V${y} Z`;
export const holeC = (cx, cy, r) => `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
export const circ = (cx, cy, r) => `M${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy} Z`;
const gear = () => {
  const P = [], R = d => d * Math.PI / 180, p = (a, r) => `${(12 + r * Math.cos(R(a))).toFixed(2)} ${(12 + r * Math.sin(R(a))).toFixed(2)}`;
  for (let k = 0; k < 8; k++) { const a = k * 45; P.push(p(a - 15, 7.8), p(a - 8, 10.6), p(a + 8, 10.6), p(a + 15, 7.8)); }
  return 'M' + P.join(' L') + ' Z ' + holeC(12, 12, 3.3);
};

export const I = {
  home: 'M12 2.5 L22 10.5 V20 A2 2 0 0 1 20 22 H15 V15.5 H9 V22 H4 A2 2 0 0 1 2 20 V10.5 Z',
  agenda: 'M7 1.5 H9 V4 H15 V1.5 H17 V4 H19 A3 3 0 0 1 22 7 V19 A3 3 0 0 1 19 22 H5 A3 3 0 0 1 2 19 V7 A3 3 0 0 1 5 4 H7 Z ' + hole(5, 9, 14, 1.6) + hole(6, 13, 3, 2.6) + hole(10.5, 13, 3, 2.6) + hole(15, 13, 3, 2.6) + hole(6, 17, 3, 2.6) + hole(10.5, 17, 3, 2.6),
  kasir: 'M5 2 H19 V22 L16.5 20.5 L14 22 L12 20.5 L10 22 L7.5 20.5 L5 22 Z ' + hole(8, 6.5, 8, 1.8) + hole(8, 10.5, 8, 1.8) + hole(8, 14.5, 5, 1.8),
  customer: circ(12, 7.5, 4.6) + ' M3.5 21.5 A8.5 7.5 0 0 1 20.5 21.5 Z',
  voucher: 'M2 7 A2 2 0 0 1 4 5 H20 A2 2 0 0 1 22 7 V10 A2 2 0 0 0 22 14 V17 A2 2 0 0 1 20 19 H4 A2 2 0 0 1 2 17 V14 A2 2 0 0 0 2 10 Z ' + hole(14.2, 7, 1.6, 2.4) + hole(14.2, 10.8, 1.6, 2.4) + hole(14.2, 14.6, 1.6, 2.4),
  produk: 'M12 2 L21 6.5 L12 11 L3 6.5 Z M2.5 8 L11.2 12.4 V22 L2.5 17.6 Z M21.5 8 V17.6 L12.8 22 V12.4 Z',
  analitik: 'M11 3 A9 9 0 1 0 20 12 H11 Z M13 1.5 A9.5 9.5 0 0 1 22.5 11 H13 Z',
  komisi: circ(7, 7, 3.2) + ' ' + circ(17, 17, 3.2) + ' M17.6 4.6 L19.4 6.4 L6.4 19.4 L4.6 17.6 Z',
  setting: gear(),
  store: 'M3.5 2.5 H20.5 L22.5 9 H1.5 Z M3.5 10.5 H20.5 V21.5 H14.5 V15 H9.5 V21.5 H3.5 Z',
  chevron: 'M6 9.5 H18 L12 15.5 Z',
  cash: 'M4 5 H20 A2.5 2.5 0 0 1 22.5 7.5 V16.5 A2.5 2.5 0 0 1 20 19 H4 A2.5 2.5 0 0 1 1.5 16.5 V7.5 A2.5 2.5 0 0 1 4 5 Z ' + holeC(12, 12, 3.4) + holeC(5.5, 12, 1.2) + holeC(18.5, 12, 1.2),
  card: 'M2 7 A2.5 2.5 0 0 1 4.5 4.5 H19.5 A2.5 2.5 0 0 1 22 7 V8 H2 Z M2 10.5 H22 V17 A2.5 2.5 0 0 1 19.5 19.5 H4.5 A2.5 2.5 0 0 1 2 17 Z ' + hole(5, 14, 6, 2),
  leaf: 'M20.5 3 C11.5 3 4 7.5 4 14.5 C4 16 4.4 17.3 5 18.4 L2.8 20.6 L4.2 22 L6.4 19.8 C7.7 20.6 9.3 21 11 21 C18 21 21.5 14 20.5 3 Z',
  heart: 'M12 21 L10.6 19.7 C5.4 15 2 11.9 2 8.1 C2 5 4.4 2.6 7.5 2.6 C9.2 2.6 10.9 3.4 12 4.7 C13.1 3.4 14.8 2.6 16.5 2.6 C19.6 2.6 22 5 22 8.1 C22 11.9 18.6 15 13.4 19.7 Z',
  arrowR: 'M4 10.8 H15.2 L11 6.6 L12.7 4.9 L19.8 12 L12.7 19.1 L11 17.4 L15.2 13.2 H4 Z',
  clock: circ(12, 12, 10) + ' M11 6 L11 13 L16 13 L16 11 L13 11 L13 6 Z',
  search: circ(10.5, 10.5, 7.5) + ' ' + holeC(10.5, 10.5, 5) + ' M16.6 15.2 L21.4 20 L20 21.4 L15.2 16.6 Z',
  plus: 'M10.8 4 H13.2 V10.8 H20 V13.2 H13.2 V20 H10.8 V13.2 H4 V10.8 H10.8 Z',
  minus: 'M4 10.8 H20 V13.2 H4 Z',
  close: 'M6.3 4.6 L12 10.3 L17.7 4.6 L19.4 6.3 L13.7 12 L19.4 17.7 L17.7 19.4 L12 13.7 L6.3 19.4 L4.6 17.7 L10.3 12 L4.6 6.3 Z',
  star: 'M12 2 L14.9 8.3 L21.8 9 L16.6 13.6 L18.1 20.4 L12 16.9 L5.9 20.4 L7.4 13.6 L2.2 9 L9.1 8.3 Z',
  tag: 'M3 3 H11 L21.5 13.5 L13.5 21.5 L3 11 Z ' + holeC(7.5, 7.5, 1.8),
  gift: 'M3 8 H21 V12 H3 Z M4.5 13.5 H19.5 V21 H4.5 Z ' + hole(11.1, 8, 1.8, 4) + hole(11.1, 13.5, 1.8, 7.5) + ' M12 7.5 C9 2 5 3.5 6.5 6.5 L7 7.5 Z M12 7.5 C15 2 19 3.5 17.5 6.5 L17 7.5 Z',
  user: circ(12, 7.5, 4.6) + ' M3.5 21.5 A8.5 7.5 0 0 1 20.5 21.5 Z',
  bag: 'M4.5 7.5 H19.5 L20.5 22 H3.5 Z M7.6 7.5 V6.6 A4.4 4.4 0 0 1 16.4 6.6 V7.5 H14.4 V6.6 A2.4 2.4 0 0 0 9.6 6.6 V7.5 Z',
  check: 'M3.6 12.6 L5.4 10.8 L9.6 15 L18.6 6 L20.4 7.8 L9.6 18.6 Z',
};

export const rp = v => 'Rp ' + Math.round(v).toLocaleString('id-ID').replace(/,/g, '.');

// urutan menu final (user 24 Nov)
export const NAV = [['Beranda', I.home], ['Kasir', I.kasir], ['Agenda', I.agenda], ['Voucher', I.voucher], ['Produk', I.produk], ['Customer', I.customer], ['Analitik', I.analitik], ['Komisi', I.komisi], ['Pengaturan', I.setting]];
const ROLE = { Admin: ['AD', NAV], Owner: ['OW', NAV.filter(([l]) => l !== 'Kasir')], CS: ['NA', NAV.filter(([l]) => !['Komisi', 'Pengaturan'].includes(l))] };
// sidebar Admin sesuai aplikasi 27 Nov (tanpa Kasir/Agenda) + menu Toko Online (PRD M15)
export const NAV_ADMIN = [['Beranda', I.home], ['Voucher', I.voucher], ['Toko Online', I.bag], ['Produk', I.produk], ['Layanan', I.leaf], ['Terapis', I.user], ['Customer', I.customer], ['Analitik', I.analitik], ['Komisi', I.komisi], ['Void', I.kasir], ['Pengaturan', I.setting]];

// Bingkai layar + sidebar. x = posisi di kanvas (tiap layar digeser 1540). navList opsional menimpa menu role.
export function screen(name, x, H, active, role = 'Admin', navList) {
  const root = frame(undefined, name, x, 0, 1440, H, { fill: C.bg, clip: true });
  const sb = frame(root, 'Sidebar', 0, 0, 96, H, { fill: C.card });
  const logo = frame(sb, 'Logo', 24, 20, 48, 48, { fill: C.priTint, cornerRadius: 14 });
  text(logo, 0, 9, 'K', 22, 'SemiBold', C.pri, { width: 48, align: 'center' });
  const ini = ROLE[role][0], nav = navList || ROLE[role][1];
  const pitch = Math.min(64, Math.floor((H - 190) / nav.length)), ih = Math.min(58, pitch - 4);
  nav.forEach(([label, p], i) => {
    const on = label === active;
    const it = frame(sb, 'Nav / ' + label, 12, 84 + i * pitch, 72, ih, on ? { fill: C.priTint, cornerRadius: 16 } : {});
    icon(it, 24, 8, p, on ? C.pri : C.mute);
    text(it, 0, 35, label, 11, on ? 'SemiBold' : 'Regular', on ? C.pri : C.mute, { width: 72, align: 'center' });
  });
  const av = frame(sb, 'Profil', 24, H - 96, 48, 48, { fill: C.pri, cornerRadius: 24 });
  text(av, 0, 13, ini, 15, 'SemiBold', '#FFFFFF', { width: 48, align: 'center' });
  text(sb, 0, H - 42, role, 11, 'Regular', C.mute, { width: 96, align: 'center' });
  return root;
}
// tinggi layar landscape 16:9 (1440 x 810)
export const SH = 810;
// judul + sub-menu Pengaturan (yang tidak punya menu utama sendiri masuk sini)
export const setMenu = (root, active) => {
  text(root, 128, 24, 'Pengaturan', 26, 'SemiBold', C.ink);
  text(root, 128, 62, 'Master data dan aturan yang berlaku di semua cabang', 13, 'Regular', C.mute);
  const N = frame(root, 'Sub-menu', 128, 96, 264, 690, { fill: C.card, cornerRadius: 24 });
  [['Cabang & pajak', I.store], ['Metode bayar', I.card], ['Layanan & varian', I.leaf], ['Terapis & jadwal', I.user], ['Akun staf', I.customer], ['Membership & poin', I.star], ['Tipe diskon', I.tag], ['Alasan pembatalan', I.close], ['Template WhatsApp', I.agenda], ['Persetujuan void', I.kasir], ['Migrasi Zenwel', I.arrowR]].forEach(([t, ic], i) => {
    const y = 14 + i * 60, on = t === active;
    const it = frame(N, 'Sub / ' + t, 12, y, 240, 48, on ? { fill: C.priTint, cornerRadius: 14 } : {});
    icon(it, 16, 12, ic, on ? C.pri : C.mute);
    text(it, 52, 14, t, 14, on ? 'SemiBold' : 'Medium', on ? C.pri : C.ink2);
  });
};
// kotak peringatan / info satu-dua baris
export const note = (p, x, y, w, h, msg, col = C.goldInk, tint = C.goldT) => { const b = frame(p, 'Catatan / info', x, y, w, h, { fill: tint, cornerRadius: 12 }); text(b, 14, 10, msg, 12, 'Medium', col, { width: w - 28 }); return b; };

// kartu ringkasan ringkas (tinggi 88)
export const kpi = (p, x, y, w, t, v, sub, ic, col) => {
  const k = frame(p, 'Ringkasan / ' + t, x, y, w, 88, { fill: C.card, cornerRadius: 20 });
  frame(k, 'ikon bg', 18, 20, 48, 48, { fill: col, cornerRadius: 24 }); icon(k, 30, 32, ic, '#FFFFFF');
  text(k, 80, 14, t, 13, 'Medium', C.ink2);
  text(k, 80, 33, v, 20, 'SemiBold', C.ink);
  if (sub) text(k, 80, 64, sub, 11, 'Regular', C.mute);
  return k;
};

// pill filter putih ber-ikon + segitiga
export const pill = (parent, x, y, w, ic, label, h = 44) => { const p = frame(parent, 'Filter / ' + label, x, y, w, h, { fill: C.card, cornerRadius: h / 2 }); icon(p, 16, (h - 24) / 2, ic, C.pri); text(p, 50, (h - 20) / 2, label, 14, 'Medium', C.ink); icon(p, w - 38, (h - 24) / 2, I.chevron, C.mute); return p; };
// badge teks berwarna
export const badge = (parent, x, y, w, label, col, tint, h = 24) => { const b = frame(parent, 'badge', x, y, w, h, { fill: tint, cornerRadius: h / 2 }); text(b, 0, (h - 18) / 2, label, 12, 'SemiBold', col, { width: w, align: 'center' }); return b; };

// tabel: tanpa ikon, kolom No, baris selang-seling, kolom Aksi untuk data CRUD
// header kolom biru solid + teks putih (user 25 Nov, ikut 04-voucher); BAND = biru muda untuk baris total / label grup di dalam tabel
export const HEAD = C.pri, BAND = '#E3ECFD', STRIPE = '#F8F8F8';
// rect diberi nama 'Header tabel': responsive.mjs mengenali header dari nama ini
export const thead = (p, y, w, cols) => { node('rectangle', { parent: p, name: 'Header tabel', x: 0, y, width: w, height: 44 }, { fill: HEAD }); cols.forEach(([h, x]) => text(p, x, y + 13, h, 12, 'SemiBold', '#FFFFFF')); };
export const stripe = (p, y, w, h, i) => { if (i % 2) rect(p, 0, y, w, h, STRIPE); };
export const actions = (p, x, y) => {
  const e = frame(p, 'Aksi / Edit', x, y, 50, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' });
  text(e, 0, 5, 'Edit', 12, 'SemiBold', C.ink2, { width: 50, align: 'center' });
  const h = frame(p, 'Aksi / Hapus', x + 56, y, 56, 28, { fill: C.dnT, cornerRadius: 14 });
  text(h, 0, 5, 'Hapus', 12, 'SemiBold', C.dn, { width: 56, align: 'center' });
};

// ---------- form ----------
export const field = (p, x, y, w, label, value, o = {}) => {
  text(p, x, y, label, 12, 'Medium', C.ink2);
  const b = frame(p, 'Field / ' + label, x, y + 22, w, 40, { fill: o.off ? '#F4F4F4' : C.card, cornerRadius: 10, stroke: o.focus ? C.pri : '#DADADA', strokeWeight: o.focus ? 1.5 : 1, strokeAlign: 'inside' });
  text(b, 12, 10, value, 13, o.ph ? 'Regular' : 'Medium', o.ph || o.off ? C.mute : C.ink);
  if (o.select) icon(b, w - 32, 8, I.chevron, C.mute);
  if (o.suffix) text(b, w - 60, 10, o.suffix, 13, 'Medium', C.mute, { width: 48, align: 'right' });
  if (o.hint) text(p, x, y + 68, o.hint, 11, 'Regular', C.mute);
  return b;
};
export const check = (p, x, y, on) => {
  const c = frame(p, 'Checkbox', x, y, 20, 20, { fill: on ? C.pri : C.card, cornerRadius: 6, ...(on ? {} : { stroke: '#CFCFCF', strokeWeight: 1.5, strokeAlign: 'inside' }) });
  if (on) vec(c, 'M3.6 10.6 L5 9.2 L8.4 12.6 L15 6 L16.4 7.4 L8.4 15.4 Z', { fill: '#FFFFFF' });
  return c;
};
export const radio = (p, x, y, on) => {
  node('ellipse', { parent: p, x, y, width: 20, height: 20 }, { fill: C.card, stroke: on ? C.pri : '#CFCFCF', strokeWeight: on ? 6 : 1.5, strokeAlign: 'inside' });
};
export const seg = (p, x, y, items, active, iw = 120) => {
  const s = frame(p, 'Segmen', x, y, items.length * iw + 8, 40, { fill: '#F1F3F7', cornerRadius: 12 });
  items.forEach((t, i) => { if (i === active) rect(s, 4 + i * iw, 4, iw, 32, C.card, 9, { stroke: '#E2E2E2', strokeWeight: 1, strokeAlign: 'inside' }); text(s, 4 + i * iw, 10, t, 13, i === active ? 'SemiBold' : 'Medium', i === active ? C.pri : C.ink2, { width: iw, align: 'center' }); });
  return s;
};
export const toggle = (p, x, y, on) => { rect(p, x, y, 40, 22, on ? C.pri : '#DADADA', 11); node('ellipse', { parent: p, x: on ? x + 20 : x + 2, y: y + 2, width: 18, height: 18 }, { fill: '#FFFFFF' }); };
// modal di atas salinan layar lain (key di ids.json): lapisan gelap + kartu putih + judul + tombol Tutup
export const overModal = (srcKey, x, y, name, mName, mx, my, mw, mh, title, sub) => {
  const ids = JSON.parse(readFileSync(new URL('./ids.json', import.meta.url), 'utf8').replace(/^﻿/, ''));
  cmds.push({ command: 'edit.duplicate', as: 'dup', params: { ids: [ids[srcKey]] } });
  const root = { $ref: 'dup', field: 'ids/0' };
  cmds.push({ command: 'node.set', params: { ids: [root], props: { x, y, name } } });
  rect(root, 0, 0, 1440, SH, '#1F1A1699');
  const M = frame(root, mName, mx, my, mw, mh, { fill: C.card, cornerRadius: 24 });
  text(M, 28, 22, title, 20, 'SemiBold', C.ink);
  text(M, 28, 52, sub, 13, 'Regular', C.mute);
  const t = frame(M, 'Tutup', mw - 60, 22, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(t, 4, 4, I.close, C.ink2);
  return M;
};
// kepala halaman laporan Analitik: kembali + judul + sub + filter cabang/tanggal + Ekspor CSV
export const lapHead = (root, title, sub, cabang, tanggal) => {
  back(root, 128, 20, 'Analitik');
  text(root, 128, 46, title, 26, 'SemiBold', C.ink);
  text(root, 128, 84, sub, 13, 'Regular', C.mute);
  if (cabang) pill(root, 704, 30, 208, I.store, cabang);
  pill(root, 924, 30, 272, I.agenda, tanggal);
  const ex = frame(root, 'Ekspor', 1212, 30, 196, 44, { fill: C.card, cornerRadius: 22, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
  icon(ex, 20, 10, 'M11 3 H13 V13 L16.6 9.4 L18 10.8 L12 16.8 L6 10.8 L7.4 9.4 L11 13 Z M4 18 H20 V21 H4 Z', C.pri); text(ex, 52, 12, 'Ekspor CSV', 14, 'SemiBold', C.pri);
};
export const back = (p, x, y, label) => { const b = frame(p, 'Kembali / ' + label, x, y, label.length * 8 + 40, 24); icon(b, 0, 0, 'M14.6 5.6 L16 7 L11 12 L16 17 L14.6 18.4 L8.2 12 Z', C.pri); text(b, 26, 2, label, 13, 'Medium', C.pri); return b; };
export const btn = (p, x, y, w, label, kind = 'pri', h = 48) => {
  const st = { pri: [C.pri, '#FFFFFF'], out: [C.card, C.pri, C.pri], gray: [C.card, C.ink2, '#DADADA'], dan: [C.dnT, C.dn] }[kind];
  const b = frame(p, 'Tombol / ' + label, x, y, w, h, { fill: st[0], cornerRadius: 14, ...(st[2] ? { stroke: st[2], strokeWeight: 1.5, strokeAlign: 'inside' } : {}) });
  text(b, 0, (h - 20) / 2, label, 14, 'SemiBold', st[1], { width: w, align: 'center' });
  return b;
};

// pagination di bawah tabel: info kiri, tombol halaman kanan (x..x+w)
export const pager = (p, x, y, w, info, total, cur = 1) => {
  text(p, x, y + 7, info, 12, 'Regular', C.mute);
  const pages = total <= 5 ? [...Array(total)].map((_, i) => i + 1) : [1, 2, 3, '...', total];
  const items = ['‹', ...pages, '›'];
  let bx = x + w - items.length * 38 + 6;
  items.forEach(v => {
    const on = v === cur, off = (v === '‹' && cur === 1) || (v === '›' && cur === total);
    const b = frame(p, 'Halaman / ' + v, bx, y, 32, 32, v === '...' ? {} : { fill: on ? C.pri : C.card, cornerRadius: 10, ...(on ? {} : { stroke: '#E2E2E2', strokeWeight: 1, strokeAlign: 'inside' }) });
    const col = on ? '#FFFFFF' : off ? '#C4C4C4' : C.ink2;
    if (v === '‹') icon(b, 4, 4, 'M14.6 5.6 L16 7 L11 12 L16 17 L14.6 18.4 L8.2 12 Z', col);
    else if (v === '›') icon(b, 4, 4, 'M9.4 5.6 L8 7 L13 12 L8 17 L9.4 18.4 L15.8 12 Z', col);
    else text(b, 0, 6, String(v), 13, on ? 'SemiBold' : 'Medium', col, { width: 32, align: 'center' });
    bx += 38;
  });
};

export function save(out, del, label, png) {
  const calls = [];
  if (del) calls.push({ name: 'run_command', arguments: { command: 'edit.delete', params: { ids: [del] } } });
  calls.push({ name: 'batch', arguments: { label, commands: cmds } });
  calls.push({ name: 'save_file', arguments: { path: 'C:/Users/Lenovo/Downloads/Start Friday Asia/KimayaExperiencePOS/design/kimaya-experience-pos.figcraft' } });
  writeFileSync(out, JSON.stringify(calls));
  console.log(label, 'commands:', cmds.length);
}
