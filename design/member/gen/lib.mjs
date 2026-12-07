import { PI, PF } from './phosphor.mjs';
// Library generator layar FigCraft: halaman member etalase Kimaya (mobile 390 + desktop 1440).
// Warna dan tata letak mengikuti referensi user (hijau #5E6840 + coklat #362117 + krem, latar putih keabuan, kartu putih bersudut bulat).
// Tiap layar = 1 file .mjs; gambar dengan `node run.mjs <key>` (FigCraft --control 47800).
export const C = {
  pri: '#5E6840',     // hijau zaitun: tombol utama, chip aktif, tab aktif, banner
  priDk: '#362117', priT: '#EEF0E7',
  lime: '#EADDC8',    // aksen krem pasir (turunan coklat): tombol di atas banner gelap, chip, badge
  limeT: '#F7F1E8',
  bg: '#F3F3F1', card: '#FFFFFF', soft: '#F7F7F4', line: '#E7E7E2',
  ink: '#141414', ink2: '#4A4A46', mute: '#888886',
  ok: '#2F7D52', okT: '#E3F2E8', bad: '#B3372B', badT: '#F9E1DD', warn: '#9A5B12', warnT: '#FBEFD9',
};
export const F = 'Plus Jakarta Sans';
export const cmds = [], tail = []; let n = 0; // tail = digambar paling akhir (di atas konten), mis. tab bawah
export const node = (type, params = {}, props = {}) => { const as = 'n' + n++; cmds.push({ command: 'node.create', as, params: { type, select: false, ...params, props } }); return { $ref: as }; };
export const frame = (parent, name, x, y, w, h, props = {}) => node('frame', { parent, name, x, y, width: w, height: h }, { ...(props.fills ? {} : { fill: 'none' }), ...props });
export const rect = (parent, x, y, w, h, fill, r = 0, extra = {}) => node('rectangle', { parent, x, y, width: w, height: h }, { fill, cornerRadius: r, ...extra });
export const ell = (parent, x, y, d, fill, extra = {}) => node('ellipse', { parent, x, y, width: d, height: d }, { fill, ...extra });
export const text = (parent, x, y, s, size, style = 'Regular', fill = C.ink, o = {}) => node('text', { parent, x, y, text: s, ...(o.width ? { width: o.width } : {}) },
  { fontFamily: F, fontStyle: style, fontSize: size, fill, ...(o.width ? { textAutoResize: 'height' } : {}), ...(o.align ? { textAlign: o.align } : {}), ...(o.lh ? { lineHeight: o.lh } : {}), ...(o.ls ? { letterSpacing: o.ls } : {}) });
export const vec = (parent, path, props) => node('vector', { parent, x: 0, y: 0, path }, { ...(props.fills ? {} : { fill: 'none' }), ...props });
export const img = (parent, path, x, y, w, h, mode = 'fill', name = 'Gambar') => cmds.push({ command: 'image.place', params: { path, parent, x, y, width: w, height: h, name, mode } });
const box = (o = {}) => ({ stroke: o.stroke ?? C.line, strokeWeight: 1, strokeAlign: 'inside' });
export const ASSET = 'C:/Users/Lenovo/Downloads/Start Friday Asia/KimayaExperiencePOS/design/member/assets/';
// ---------- ikon outline gaya Lucide (viewBox 24, stroke 1.75, ujung bulat) ----------
const c = (cx, cy, r) => `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
const rr = (x, y, w, h, r) => `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
export const I = {
  home: 'M15 21 V13 A1 1 0 0 0 14 12 H10 A1 1 0 0 0 9 13 V21 M3 10 A2 2 0 0 1 3.709 8.472 L10.709 2.473 A2 2 0 0 1 13.291 2.473 L20.291 8.472 A2 2 0 0 1 21 10 V19 A2 2 0 0 1 19 21 H5 A2 2 0 0 1 3 19 Z',
  pulse: 'M22 12 H18 L15 21 L9 3 L6 12 H2',
  flag: 'M4 15 C4 15 5 14 8 14 C11 14 13 16 16 16 C19 16 20 15 20 15 V3 C20 3 19 4 16 4 C13 4 11 2 8 2 C5 2 4 3 4 3 Z M4 22 V15',
  gift: rr(3, 8, 18, 4, 1) + ' M12 8 V21 M19 12 V19 A2 2 0 0 1 17 21 H7 A2 2 0 0 1 5 19 V12 M7.5 8 A2.5 2.5 0 0 1 7.5 3 C10 3 12 8 12 8 C12 8 14 3 16.5 3 A2.5 2.5 0 0 1 16.5 8',
  user: c(12, 7, 4) + ' M19 21 V19 A4 4 0 0 0 15 15 H9 A4 4 0 0 0 5 19 V21',
  users: 'M16 21 V19 A4 4 0 0 0 12 15 H6 A4 4 0 0 0 2 19 V21 ' + c(9, 7, 4) + ' M22 21 V19 A4 4 0 0 0 19 15.13 M16 3.13 A4 4 0 0 1 16 10.88',
  userPlus: c(9, 7, 4) + ' M16 21 V19 A4 4 0 0 0 12 15 H6 A4 4 0 0 0 2 19 V21 M19 8 V14 M22 11 H16',
  flame: 'M8.5 14.5 A2.5 2.5 0 0 0 11 12 C11 10.62 10.5 10 10 9 C8.93 6.86 9.78 4.95 12 3 C12.5 5.5 14 7.9 16 9.5 C18 11.1 19 13 19 15 A7 7 0 1 1 5 15 C5 13.85 5.43 12.71 6 12 A2.5 2.5 0 0 0 8.5 14.5 Z',
  check: 'M20 6 L9 17 L4 12',
  checkCircle: c(12, 12, 10) + ' M8.5 12 L11 14.5 L15.5 9.5',
  cal: rr(3, 4, 18, 18, 2) + ' M16 2 V6 M8 2 V6 M3 10 H21',
  bell: 'M6 8 A6 6 0 0 1 18 8 C18 15 21 17 21 17 H3 C3 17 6 15 6 8 Z M10.3 21 A1.94 1.94 0 0 0 13.7 21',
  camera: 'M14.5 4 H9.5 L7 7 H4 A2 2 0 0 0 2 9 V18 A2 2 0 0 0 4 20 H20 A2 2 0 0 0 22 18 V9 A2 2 0 0 0 20 7 H17 Z ' + c(12, 13, 3),
  scale: c(12, 5, 3) + ' M6.5 8 A2 2 0 0 0 4.6 9.46 L2.1 18.5 A2 2 0 0 0 4 21 H20 A2 2 0 0 0 21.93 18.46 L19.4 9.5 A2 2 0 0 0 17.48 8 Z',
  walk: 'M4 16 V13.62 C4 11.5 2.97 10.5 3 8 C3.03 5.28 4.49 2 7.5 2 C9.37 2 10 3.8 10 5.5 C10 8.61 8 11.16 8 14.18 V16 A2 2 0 1 1 4 16 Z M20 20 V17.62 C20 15.5 21.03 14.5 21 12 C20.97 9.28 19.51 6 16.5 6 C14.63 6 14 7.8 14 9.5 C14 12.61 16 15.16 16 18.18 V20 A2 2 0 1 0 20 20 Z M16 17 H20 M4 13 H8',
  gym: 'M14.4 14.4 L9.6 9.6 M18.66 21.49 A2 2 0 1 1 15.83 18.66 L14.06 20.43 A2 2 0 1 1 11.23 17.6 L17.6 11.23 A2 2 0 1 1 20.43 14.06 L18.66 15.83 A2 2 0 1 1 21.49 18.66 Z M21.5 21.5 L20.1 20.1 M3.9 3.9 L2.5 2.5 M6.4 12.77 A2 2 0 1 1 3.57 9.94 L5.34 8.17 A2 2 0 1 1 2.51 5.34 L5.34 2.51 A2 2 0 1 1 8.17 5.34 L9.94 3.57 A2 2 0 1 1 12.77 6.4 Z',
  bike: c(18.5, 17.5, 3.5) + ' ' + c(5.5, 17.5, 3.5) + ' ' + c(15, 5, 1) + ' M12 17.5 V14 L9 11 L13 8 L15 11 H17',
  spark: 'M12 3 L13.9 8.1 L19 10 L13.9 11.9 L12 17 L10.1 11.9 L5 10 L10.1 8.1 Z M19 17 L19.8 19.2 L22 20 L19.8 20.8 L19 23 L18.2 20.8 L16 20 L18.2 19.2 Z',
  lock: rr(3, 11, 18, 11, 2) + ' M7 11 V7 A5 5 0 0 1 17 7 V11',
  link: 'M10 13 A5 5 0 0 0 17.54 13.54 L20.54 10.54 A5 5 0 0 0 13.47 3.47 L11.75 5.18 M14 11 A5 5 0 0 0 6.46 10.46 L3.46 13.46 A5 5 0 0 0 10.53 20.53 L12.24 18.82',
  image: rr(3, 3, 18, 18, 2) + ' ' + c(9, 9, 2) + ' M21 15 L17.91 11.91 A2 2 0 0 0 15.09 11.91 L6 21',
  upload: 'M21 15 V19 A2 2 0 0 1 19 21 H5 A2 2 0 0 1 3 19 V15 M17 8 L12 3 L7 8 M12 3 V15',
  right: 'M9 18 L15 12 L9 6', left: 'M15 18 L9 12 L15 6', down: 'M6 9 L12 15 L18 9',
  clock: c(12, 12, 10) + ' M12 6 V12 L16 14',
  trophy: 'M6 9 H4.5 A2.5 2.5 0 0 1 4.5 4 H6 M18 9 H19.5 A2.5 2.5 0 0 0 19.5 4 H18 M4 22 H20 M10 14.66 V17 C10 17.55 9.53 17.98 9.03 18.21 C7.85 18.75 7 20.24 7 22 M14 14.66 V17 C14 17.55 14.47 17.98 14.97 18.21 C16.15 18.75 17 20.24 17 22 M18 2 H6 V9 A6 6 0 0 0 18 9 Z',
  wallet: 'M19 7 V4 A1 1 0 0 0 18 3 H5 A2 2 0 0 0 5 7 H20 A1 1 0 0 1 21 8 V12 M21 12 H18 A2 2 0 0 0 18 16 H21 A1 1 0 0 0 22 15 V13 A1 1 0 0 0 21 12 Z M3 5 V19 A2 2 0 0 0 5 21 H20 A1 1 0 0 0 21 20 V16',
  file: 'M15 2 H6 A2 2 0 0 0 4 4 V20 A2 2 0 0 0 6 22 H18 A2 2 0 0 0 20 20 V7 Z M14 2 V6 A2 2 0 0 0 16 8 H20 M16 13 H8 M16 17 H8 M10 9 H8',
  shield: 'M20 13 C20 18 16.5 20.5 12.34 21.95 A1 1 0 0 1 11.67 21.94 C7.5 20.5 4 18 4 13 V6 A1 1 0 0 1 5 5 C7 5 9.5 3.8 11.24 2.28 A1.17 1.17 0 0 1 12.76 2.28 C14.51 3.81 17 5 19 5 A1 1 0 0 1 20 6 Z M9 12 L11 14 L15 10',
  insta: rr(2, 2, 20, 20, 5) + ' ' + c(12, 12, 4) + ' M17.5 6.5 H17.51',
  video: 'M16 13 L21.22 16.48 A0.5 0.5 0 0 0 22 16.07 V7.87 A0.5 0.5 0 0 0 21.25 7.44 L16 10.5 ' + rr(2, 6, 14, 12, 2),
  sliders: 'M20 7 H11 M14 17 H5 ' + c(17, 17, 3) + ' ' + c(7, 7, 3),
  logout: 'M9 21 H5 A2 2 0 0 1 3 19 V5 A2 2 0 0 1 5 3 H9 M16 17 L21 12 L16 7 M21 12 H9',
  plus: 'M5 12 H19 M12 5 V19', x: 'M18 6 L6 18 M6 6 L18 18',
  mail: rr(2, 4, 20, 16, 2) + ' M22 7 L13.03 12.7 A1.94 1.94 0 0 1 10.97 12.7 L2 7',
  eye: 'M2.06 12.35 A1 1 0 0 1 2.06 11.65 A10.75 10.75 0 0 1 21.94 11.65 A1 1 0 0 1 21.94 12.35 A10.75 10.75 0 0 1 2.06 12.35 ' + c(12, 12, 3),
  eyeOff: 'M10.73 5.08 A10.43 10.43 0 0 1 21.94 11.65 A1 1 0 0 1 21.94 12.35 A10.75 10.75 0 0 1 20.29 15.03 M14.08 14.16 A3 3 0 0 1 9.84 9.92 M17.48 17.5 A10.75 10.75 0 0 1 2.06 12.35 A1 1 0 0 1 2.06 11.65 A10.75 10.75 0 0 1 6.52 6.52 M2 2 L22 22',
  msg: 'M21 15 A2 2 0 0 1 19 17 H7 L3 21 V5 A2 2 0 0 1 5 3 H19 A2 2 0 0 1 21 5 Z',
  alert: c(12, 12, 10) + ' M12 8 V12 M12 16 H12.01',
  search: c(11, 11, 8) + ' M21 21 L16.7 16.7',
  rotate: 'M3 12 A9 9 0 1 0 12 3 A9.75 9.75 0 0 0 5.26 5.74 L3 8 M3 3 V8 H8',
  send: 'M14.54 21.69 A0.5 0.5 0 0 0 15.47 21.66 L21.97 2.66 A0.5 0.5 0 0 0 21.34 2.03 L2.34 8.53 A0.5 0.5 0 0 0 2.31 9.46 L10.24 12.64 A2 2 0 0 1 11.36 13.76 Z M21.85 2.15 L10.91 13.09',
  grid: rr(3, 3, 7, 9, 1) + ' ' + rr(14, 3, 7, 5, 1) + ' ' + rr(14, 12, 7, 9, 1) + ' ' + rr(3, 16, 7, 5, 1),
  clipboard: rr(8, 2, 8, 4, 1) + ' M16 4 H18 A2 2 0 0 1 20 6 V20 A2 2 0 0 1 18 22 H6 A2 2 0 0 1 4 20 V6 A2 2 0 0 1 6 4 H8 M9 14 L11 16 L15 12',
  chart: 'M3 3 V19 A2 2 0 0 0 5 21 H21 M18 17 V9 M13 17 V5 M8 17 V14',
  coins: c(8, 8, 6) + ' M18.09 10.37 A6 6 0 1 1 10.34 18 M7 6 H8 V10 M16.71 13.88 L17.41 14.59 L14.59 17.41',
  ticket: 'M2 9 A3 3 0 0 1 2 15 V17 A2 2 0 0 0 4 19 H20 A2 2 0 0 0 22 17 V15 A3 3 0 0 1 22 9 V7 A2 2 0 0 0 20 5 H4 A2 2 0 0 0 2 7 Z M13 5 V7 M13 17 V19 M13 11 V13',
  download: 'M21 15 V19 A2 2 0 0 1 19 21 H5 A2 2 0 0 1 3 19 V15 M7 10 L12 15 L17 10 M12 15 V3',
  filter: 'M22 3 H2 L10 12.46 V19 L14 21 V12.46 Z',
  ext: 'M15 3 H21 V9 M10 14 L21 3 M18 13 V19 A2 2 0 0 1 16 21 H5 A2 2 0 0 1 3 19 V8 A2 2 0 0 1 5 6 H11',
  gear: 'M12.22 2 H11.78 A2 2 0 0 0 9.78 4 V4.18 A2 2 0 0 1 8.78 5.91 L8.35 6.16 A2 2 0 0 1 6.35 6.16 L6.2 6.08 A2 2 0 0 0 3.47 6.81 L3.25 7.19 A2 2 0 0 0 3.98 9.92 L4.13 10.02 A2 2 0 0 1 5.13 11.74 V12.25 A2 2 0 0 1 4.13 13.99 L3.98 14.08 A2 2 0 0 0 3.25 16.81 L3.47 17.19 A2 2 0 0 0 6.2 17.92 L6.35 17.84 A2 2 0 0 1 8.35 17.84 L8.78 18.09 A2 2 0 0 1 9.78 19.82 V20 A2 2 0 0 0 11.78 22 H12.22 A2 2 0 0 0 14.22 20 V19.82 A2 2 0 0 1 15.22 18.09 L15.65 17.84 A2 2 0 0 1 17.65 17.84 L17.8 17.92 A2 2 0 0 0 20.53 17.19 L20.75 16.8 A2 2 0 0 0 20.02 14.07 L19.87 13.99 A2 2 0 0 1 18.87 12.26 V11.75 A2 2 0 0 1 19.87 10.01 L20.02 9.92 A2 2 0 0 0 20.75 7.19 L20.53 6.81 A2 2 0 0 0 17.8 6.08 L17.65 6.16 A2 2 0 0 1 15.65 6.16 L15.22 5.91 A2 2 0 0 1 14.22 4.18 V4 A2 2 0 0 0 12.22 2 Z ' + c(12, 12, 3),
};
// skala koordinat path (semua path di atas absolut + huruf besar); arc: rotasi & flag tidak diskalakan
const scalePath = (d, s) => d.replace(/([A-Z])([^A-Z]*)/g, (_, cmd, args) => {
  const v = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
  return cmd + ' ' + v.map((x, i) => (cmd === 'A' && [2, 3, 4].includes(i % 7)) ? x : +(x * s).toFixed(3)).join(' ') + ' ';
});
export const icon = (parent, x, y, path, color, size = 24, sw = 1.75) => {
  const f = frame(parent, 'icon', x, y, size, size);
  vec(f, size === 24 ? path : scalePath(path, size / 24), { fill: color });   // Phosphor = bentuk terisi; sw tidak dipakai lagi
  return f;
};


// ikon tambahan (outline, viewBox 24)
Object.assign(I, {
  headset: 'M3 11 H6 A2 2 0 0 1 8 13 V16 A2 2 0 0 1 6 18 H5 A2 2 0 0 1 3 16 Z M3 11 A9 9 0 1 1 21 11 M21 11 V16 A2 2 0 0 1 19 18 H18 A2 2 0 0 1 16 16 V13 A2 2 0 0 1 18 11 Z M21 16 V18 A4 4 0 0 1 17 22 H12',
  cart: c(8, 21, 1) + ' ' + c(19, 21, 1) + ' M2.05 2.05 H4.05 L6.71 14.47 A2 2 0 0 0 8.71 16.05 H18.49 A2 2 0 0 0 20.44 14.48 L22.09 7.05 H5.12',
  bag: 'M6 2 L3 6 V20 A2 2 0 0 0 5 22 H19 A2 2 0 0 0 21 20 V6 L18 2 Z M3 6 H21 M16 10 A4 4 0 0 1 8 10',
  receipt: 'M4 2 V22 L6 21 L8 22 L10 21 L12 22 L14 21 L16 22 L18 21 L20 22 V2 L18 3 L16 2 L14 3 L12 2 L10 3 L8 2 L6 3 Z M15 8 H8 M16 12 H8 M13 16 H8',
  qr: rr(3, 3, 6, 6, 1) + ' ' + rr(15, 3, 6, 6, 1) + ' ' + rr(3, 15, 6, 6, 1) + ' M15 15 H18 V18 M21 15 V15.01 M18 21 H21 V18 M15 21 V18',
  copy: rr(8, 8, 14, 14, 2) + ' M4 16 A2 2 0 0 1 2 14 V4 A2 2 0 0 1 4 2 H14 A2 2 0 0 1 16 4',
  phone: rr(5, 2, 14, 20, 2) + ' M12 18 H12.01',
  star: 'M12 2.5 L14.9 8.6 L21.5 9.3 L16.6 13.8 L18 20.4 L12 17 L6 20.4 L7.4 13.8 L2.5 9.3 L9.1 8.6 Z',
  pin: 'M20 10 C20 14.99 14.46 20.19 12.6 21.8 A1 1 0 0 1 11.4 21.8 C9.54 20.19 4 14.99 4 10 A8 8 0 0 1 20 10 Z ' + c(12, 10, 3),
  cake: 'M20 21 V13 A2 2 0 0 0 18 11 H6 A2 2 0 0 0 4 13 V21 M4 16 C5.5 16 6.5 15 8 15 C9.5 15 10.5 16 12 16 C13.5 16 14.5 15 16 15 C17.5 15 18.5 16 20 16 M2 21 H22 M7 8 V11 M12 8 V11 M17 8 V11 M7 4 H7.01 M12 4 H12.01 M17 4 H17.01',
  up: 'M7 17 L17 7 M7 7 H17 V17', down: 'M17 7 L7 17 M17 17 H7 V7',
});
// versi isi (solid) untuk tab bawah aktif, seperti ikon Home terisi di referensi
const hole = (x, y, w, h) => `M${x} ${y} V${y + h} H${x + w} V${y} Z`;
export const IF = {
  home: 'M12 2.5 L22 10.5 V20 A2 2 0 0 1 20 22 H15 V15.5 H9 V22 H4 A2 2 0 0 1 2 20 V10.5 Z',
  ticket: 'M2 7 A2 2 0 0 1 4 5 H20 A2 2 0 0 1 22 7 V10 A2 2 0 0 0 22 14 V17 A2 2 0 0 1 20 19 H4 A2 2 0 0 1 2 17 V14 A2 2 0 0 0 2 10 Z ' + hole(14.2, 7, 1.6, 2.4) + hole(14.2, 10.8, 1.6, 2.4) + hole(14.2, 14.6, 1.6, 2.4),
  bag: 'M4.7 7 H19.3 L20.6 20 A2 2 0 0 1 18.6 22 H5.4 A2 2 0 0 1 3.4 20 Z M8 7 V6 A4 4 0 0 1 16 6 V7 H14 V6 A2 2 0 0 0 10 6 V7 Z',
  star: I.star,
  user: 'M7.4 7.5 A4.6 4.6 0 1 1 16.6 7.5 A4.6 4.6 0 1 1 7.4 7.5 Z M3.5 21.5 A8.5 7.5 0 0 1 20.5 21.5 Z',
};
export const iconFill = (parent, x, y, path, color, size = 24) => { const f = frame(parent, 'icon', x, y, size, size); vec(f, size === 24 ? path : scalePath(path, size / 24), { fill: color }); return f; };
// Ikon: Phosphor Icons (MIT), lihat phosphor.mjs. Menimpa ikon garis buatan sendiri di atas.
Object.assign(I, PI); Object.assign(IF, PF);

export const fmt = v => Math.round(v).toLocaleString('id-ID').replace(/,/g, '.');
export const rp = v => 'Rp' + fmt(v);

// ---------- komponen bersama ----------
export const card = (p, name, x, y, w, h, o = {}) => frame(p, name, x, y, w, h, { fill: o.fill ?? C.card, cornerRadius: o.r ?? 20, clip: o.clip ?? false, ...(o.stroke ? box(o) : {}), ...(o.shadow ? { effects: [{ type: 'dropShadow', color: '#1414140A', offset: [0, 4], radius: 16 }] } : {}) });
export const chip = (p, x, y, label, col, tint, o = {}) => {
  const h = o.h ?? 22, w = o.w ?? Math.round(label.length * 6.4 + 20);
  const b = frame(p, 'Chip / ' + label, x, y, w, h, { fill: tint, cornerRadius: h / 2, ...(o.stroke ? { stroke: o.stroke, strokeWeight: 1, strokeAlign: 'inside' } : {}) });
  text(b, 0, (h - 14) / 2, label, o.size ?? 10.5, 'SemiBold', col, { width: w, align: 'center', ls: o.ls ?? '2%' });
  return b;
};
// pil filter seperti "All Vendors / Caterers": aktif = hijau penuh, lainnya putih
export const pill = (p, x, y, label, on, o = {}) => {
  const h = o.h ?? 42, w = o.w ?? Math.round(label.length * 7.6 + 40);
  const b = frame(p, 'Filter / ' + label, x, y, w, h, { fill: on ? C.pri : C.card, cornerRadius: h / 2 });
  text(b, 0, (h - 19) / 2, label, 14, on ? 'SemiBold' : 'Medium', on ? '#FFFFFF' : C.ink, { width: w, align: 'center' });
  return w;
};
export const btn = (p, x, y, w, label, kind = 'pri', o = {}) => {
  const h = o.h ?? 52;
  const st = { pri: [C.pri, '#FFFFFF'], lime: [C.lime, C.priDk], out: [C.card, C.ink, C.line], ghost: [C.priT, C.pri] }[kind];
  const b = frame(p, 'Tombol / ' + label, x, y, w, h, { fill: st[0], cornerRadius: o.r ?? h / 2, ...(st[2] ? { stroke: st[2], strokeWeight: 1, strokeAlign: 'inside' } : {}) });
  const fs = o.fs ?? 15;
  if (o.icon || o.g) {
    const tw = label.length * fs * 0.52 + 30, x0 = (w - tw) / 2;
    if (o.g) google(b, x0 - 2, (h - 20) / 2); else icon(b, x0, (h - 20) / 2, o.icon, st[1], 20, 2);
    text(b, x0 + 30, (h - fs * 1.3) / 2, label, fs, 'SemiBold', st[1]);
  } else text(b, 0, (h - fs * 1.3) / 2, label, fs, 'SemiBold', st[1], { width: w, align: 'center' });
  return b;
};
// logo G Google 4 warna (disederhanakan)
export const google = (p, x, y) => {
  const g = frame(p, 'Logo Google', x, y, 20, 20);
  vec(g, 'M17.6 10.2 C17.6 9.6 17.5 9.1 17.4 8.6 H10 V11.6 H14.3 C14.1 12.6 13.5 13.4 12.7 14 V16 H15.3 C16.8 14.6 17.6 12.6 17.6 10.2 Z', { fill: '#4285F4' });
  vec(g, 'M10 18 C12.2 18 14 17.3 15.3 16 L12.7 14 C12 14.5 11.1 14.8 10 14.8 C7.9 14.8 6.1 13.4 5.5 11.4 H2.8 V13.5 C4.1 16.1 6.8 18 10 18 Z', { fill: '#34A853' });
  vec(g, 'M5.5 11.4 C5.3 10.9 5.2 10.4 5.2 9.9 C5.2 9.4 5.3 8.9 5.5 8.4 V6.3 H2.8 C2.3 7.4 2 8.6 2 9.9 C2 11.2 2.3 12.4 2.8 13.5 Z', { fill: '#FBBC05' });
  vec(g, 'M10 5 C11.2 5 12.2 5.4 13 6.2 L15.4 3.8 C14 2.5 12.2 1.8 10 1.8 C6.8 1.8 4.1 3.7 2.8 6.3 L5.5 8.4 C6.1 6.4 7.9 5 10 5 Z', { fill: '#EA4335' });
  return g;
};
export const field = (p, x, y, w, label, value, o = {}) => {
  if (label) text(p, x, y, label, 13, 'SemiBold', C.ink);
  const fy = label ? y + 24 : y, h = o.h ?? 52;
  const b = frame(p, 'Field / ' + (label || value), x, fy, w, h, { clip: true, fill: C.card, cornerRadius: 16, stroke: o.focus ? C.pri : o.err ? C.bad : C.line, strokeWeight: o.focus ? 1.5 : 1, strokeAlign: 'inside' });
  let tx = 16; if (o.icon) { icon(b, 16, (h - 20) / 2, o.icon, C.mute, 20); tx = 46; }
  text(b, tx, (h - 19) / 2, value, 14, o.ph ? 'Regular' : 'Medium', o.ph ? C.mute : C.ink);
  if (o.trail) icon(b, w - 38, (h - 20) / 2, o.trail, C.mute, 20);
  if (o.hint) text(p, x, fy + h + 6, o.hint, 12, 'Regular', o.err ? C.bad : C.mute, { width: w, lh: '145%' });
  return b;
};
export const avatar = (p, x, y, d, ini) => { const a = frame(p, 'Avatar', x, y, d, d, { fill: C.priT, cornerRadius: d / 2, stroke: C.card, strokeWeight: 2, strokeAlign: 'inside' }); text(a, 0, d / 2 - d * 0.2, ini, Math.round(d * 0.34), 'Bold', C.pri, { width: d, align: 'center' }); return a; };
// tombol ikon bulat putih (headset, keranjang) seperti di header referensi
export const roundBtn = (p, x, y, path, name, d = 48, fill = C.card) => { const b = frame(p, name, x, y, d, d, { fill, cornerRadius: d / 2 }); icon(b, (d - 22) / 2, (d - 22) / 2, path, C.ink, 22, 1.8); return b; };
export const iconTile = (p, x, y, path, col = C.pri, tint = C.priT, d = 44) => { const t = frame(p, 'ikon', x, y, d, d, { fill: tint, cornerRadius: d / 2 }); icon(t, (d - 22) / 2, (d - 22) / 2, path, col, 22, 1.9); return t; };
// judul section + "Lihat semua >"
export const sectionHead = (p, x, y, w, title, link = 'Lihat semua') => {
  text(p, x, y, title, 18, 'SemiBold', C.ink);
  if (link) { const lw = link.length * 7.4; text(p, x + w - lw - 22, y + 2, link, 14, 'Medium', C.pri); icon(p, x + w - 20, y + 2, I.right, C.pri, 18, 2); }
};
// kode QR dekoratif (pola tetap, bukan kode asli)
export const qr = (p, x, y, s, col = C.ink) => {
  const g = frame(p, 'QR Member', x, y, s, s); const m = s / 21, on = (r, k) => rect(g, k * m, r * m, m, m, col);
  const eye = (r0, c0) => { rect(g, c0 * m, r0 * m, 7 * m, 7 * m, col, m); rect(g, (c0 + 1) * m, (r0 + 1) * m, 5 * m, 5 * m, '#FFFFFF', m * 0.6); rect(g, (c0 + 2) * m, (r0 + 2) * m, 3 * m, 3 * m, col, m * 0.4); };
  eye(0, 0); eye(0, 14); eye(14, 0);
  const bits = '1011001101011100101101100110010111010010110100110101110010110011010111001011011001101011100101101100110101';
  let k = 0; for (let r = 0; r < 21; r++) for (let q = 0; q < 21; q++) { const inEye = (r < 8 && q < 8) || (r < 8 && q > 12) || (r > 12 && q < 8); if (inEye) continue; if (bits[(k++ * 7 + r) % bits.length] === '1') on(r, q); }
  return g;
};
export const divider = (p, x, y, w) => rect(p, x, y, w, 1, C.line);

// ---------- shell mobile (390, status bar iOS + tab bawah) ----------
export const W = 390;
export const NAV = [['Beranda', 'home', I.home], ['Toko', 'bag', I.bag], ['Voucher', 'ticket', I.ticket], ['Poin', 'star', I.star], ['Profil', 'user', I.user]];
// o.head: header putih (logo, CS, keranjang) di atas; isi halaman masuk ke frame 'Isi' yang digeser HD ke bawah,
// jadi koordinat di file layar tidak perlu diubah. Yang dikembalikan = frame isi.
export const HD = 76;
export function phone(name, x, y, H0, active, o = {}) {
  const H = H0 + (o.head ? HD : 0);
  const root = frame(undefined, name, x, y, W, H, { fill: C.bg, clip: true });
  if (o.head) {
    const hd = frame(root, 'Header', 0, 0, W, 120, { fill: C.card }); rect(hd, 0, 119, W, 1, C.line);
    img(hd, ASSET + 'kimaya-logo.png', 20, 52, 78, 52, 'fit', 'Logo Kimaya');
    roundBtn(hd, 270, 58, I.headset, 'Bantuan CS', 44, C.bg); roundBtn(hd, 322, 58, I.cart, 'Keranjang', 44, C.bg);
    chip(hd, 346, 52, '2', '#FFFFFF', C.pri, { w: 20, h: 20, size: 11 });
  }
  text(root, 32, 16, '9:41', 16, 'SemiBold', C.ink);
  // sinyal, wifi, baterai
  [0, 1, 2, 3].forEach(i => rect(root, 290 + i * 5, 26 - i * 2.5, 3, 4 + i * 2.5, C.ink, 1));
  const wf = frame(root, 'wifi', 314, 15, 18, 14); vec(wf, 'M1 5 A12 12 0 0 1 17 5 M4 8.5 A7.5 7.5 0 0 1 14 8.5 M7 12 A3 3 0 0 1 11 12', { stroke: C.ink, strokeWeight: 2, strokeCap: 'round' });
  rect(root, 337, 16, 24, 12, 'none', 3.5, { stroke: C.ink, strokeWeight: 1, strokeAlign: 'inside', opacity: 0.5 }); rect(root, 339, 18, 18, 8, C.ink, 2); rect(root, 362, 20, 1.5, 4, C.ink, 1, { opacity: 0.5 });
  if (active) {
    const start = cmds.length;
    const nav = frame(root, 'Tab bawah', 0, H - 92, W, 92, { fill: C.card, effects: [{ type: 'dropShadow', color: '#1414140D', offset: [0, -2], radius: 12 }] });
    NAV.forEach(([l, k, p], i) => {
      const on = l === active, it = frame(nav, 'Tab / ' + l, 12 + i * 73.2, 10, 73.2, 54);
      if (on) iconFill(it, 24.6, 4, IF[k], C.pri, 24); else icon(it, 24.6, 4, p, C.mute, 24, 1.6);
      text(it, 0, 34, l, 12, on ? 'SemiBold' : 'Medium', on ? C.pri : C.mute, { width: 73.2, align: 'center' });
    });
    rect(nav, (W - 120) / 2, 80, 120, 4, '#CFCFCB', 2);
    tail.push(...cmds.splice(start));
  }
  return o.head ? frame(root, 'Isi', 0, HD, W, H0) : root;
}
// header halaman tingkat atas: judul besar + sub
export const pageHead = (p, title, sub, y = 60) => { text(p, 20, y, title, 24, 'SemiBold', C.ink); if (sub) text(p, 20, y + 34, sub, 13, 'Regular', C.mute); };
// header halaman detail: tombol kembali bulat + judul tengah
export const subHead = (p, title, y = 56) => {
  const b = frame(p, 'Kembali', 20, y, 44, 44, { fill: C.card, cornerRadius: 22 }); icon(b, 11, 11, I.left, C.ink, 22, 2);
  text(p, 72, y + 11, title, 17, 'SemiBold', C.ink, { width: W - 144, align: 'center' });
};

// ---------- shell desktop (1440): header etalase + panel member kiri ----------
export const DW = 1440, CX = 120, SIDE = 272, MX = CX + SIDE + 28, MW = DW - CX - MX; // konten utama x=420..1320 (900)
export const DNAV = [['Beranda', I.home], ['Voucher saya', I.ticket], ['Riwayat poin', I.star], ['Pesanan', I.receipt], ['Profil', I.user]];
export function desk(name, x, y, H, active, o = {}) {
  const root = frame(undefined, name, x, y, DW, H, { fill: C.bg, clip: true });
  const hd = frame(root, 'Header etalase', 0, 0, DW, 84, { fill: C.card });
  img(hd, ASSET + 'kimaya-logo.png', CX, 14, 84, 56, 'fit', 'Logo Kimaya');
  [['Produk', 300], ['Tentang Kami', 396], ['Kontak', 530]].forEach(([t, x]) => text(hd, x, 32, t, 15, 'Medium', C.ink2));
  const s = frame(hd, 'Cari', 720, 18, 380, 48, { fill: C.bg, cornerRadius: 24 }); icon(s, 18, 13, I.search, C.mute, 22); text(s, 52, 15, 'Cari voucher atau treatment...', 14, 'Regular', C.mute);
  roundBtn(hd, 1116, 18, I.headset, 'Bantuan CS'); roundBtn(hd, 1172, 18, I.cart, 'Keranjang');
  if (o.guest) { const m = frame(hd, 'Masuk', 1232, 18, 88, 48, { fill: C.pri, cornerRadius: 24 }); text(m, 0, 14, 'Masuk', 15, 'SemiBold', '#FFFFFF', { width: 88, align: 'center' }); }
  else { const u = frame(hd, 'Akun', 1232, 18, 88, 48, { fill: C.priT, cornerRadius: 24 }); avatar(u, 4, 4, 40, 'SW'); text(u, 50, 14, 'Sari', 15, 'SemiBold', C.pri); }
  rect(root, 0, 84, DW, 1, C.line);
  if (o.guest || o.bare) return root;   // bare = header saja (halaman toko, tanpa panel member)
  // panel member kiri
  const sb = card(root, 'Panel member', CX, 116, SIDE, 508, { r: 24 });
  avatar(sb, 24, 24, 56, 'SW'); text(sb, 92, 28, 'Sari Wulandari', 16, 'SemiBold', C.ink); chip(sb, 92, 54, 'MC-KE1-00012', C.pri, C.priT, { w: 108 });
  divider(sb, 24, 100, SIDE - 48);
  DNAV.forEach(([l, p], i) => {
    const on = l === active, it = frame(sb, 'Menu / ' + l, 12, 116 + i * 56, SIDE - 24, 48, on ? { fill: C.pri, cornerRadius: 24 } : {});
    icon(it, 18, 13, p, on ? '#FFFFFF' : C.ink2, 22, on ? 2 : 1.7);
    text(it, 52, 14, l, 15, on ? 'SemiBold' : 'Medium', on ? '#FFFFFF' : C.ink2);
    if (l === 'Voucher saya') chip(it, SIDE - 24 - 44, 13, '3', on ? C.priDk : C.priDk, C.lime, { w: 28, h: 22, size: 11 });
  });
  divider(sb, 24, 404, SIDE - 48);
  [['Bantuan CS', I.headset], ['Keluar', I.logout]].forEach(([l, p], i) => { const it = frame(sb, 'Menu / ' + l, 12, 416 + i * 44, SIDE - 24, 40); icon(it, 18, 9, p, l === 'Keluar' ? C.bad : C.ink2, 22, 1.7); text(it, 52, 10, l, 15, 'Medium', l === 'Keluar' ? C.bad : C.ink2); });
  return root;
}
export const deskHead = (p, title, sub, y = 116) => { text(p, MX, y, title, 28, 'SemiBold', C.ink); if (sub) text(p, MX, y + 42, sub, 14, 'Regular', C.mute); };

// kartu voucher bervisual (Beranda): blok durasi + chip berlaku + nama + kode
export const vCard = (p, x, y, w, nm, dur, code, until) => {
  const v = card(p, 'Voucher / ' + nm, x, y, w, 240, { r: 22 });
  const top = frame(v, 'Visual', 10, 10, w - 20, 120, { fill: C.priT, cornerRadius: 16, clip: true });
  rect(top, w - 120, -40, 140, 140, C.lime, 70, { opacity: 0.35 }); rect(top, w - 90, 70, 90, 90, C.pri, 45, { opacity: 0.12 });
  text(top, 18, 22, dur, 44, 'Bold', C.pri); text(top, 18 + dur.length * 26 + 6, 46, 'menit', 15, 'SemiBold', C.pri);
  text(top, 18, 82, 'Free treatment', 13, 'Medium', C.ink2);
  chip(top, w - 94, 14, 'AKTIF', C.priDk, C.lime, { w: 58 });
  chip(v, 14, 142, 'BERLAKU S/D ' + until.toUpperCase(), C.ink2, C.soft, { stroke: C.line });
  text(v, 14, 172, nm + ' ' + dur + ' menit', 16, 'SemiBold', C.ink);
  icon(v, 14, 204, I.ticket, C.mute, 16, 1.8); text(v, 36, 203, code, 13, 'Medium', C.ink2);
  const cp = frame(v, 'Salin kode', w - 46, 196, 32, 32, { fill: C.soft, cornerRadius: 16 }); icon(cp, 8, 8, I.copy, C.ink2, 16, 1.8);
  return v;
};
// kartu tiket voucher (halaman Voucher): sobekan + kode besar + Salin
export const ticket = (p, x, y, w, nm, code, until, cab, soon, bg = C.bg) => {
  const v = card(p, 'Voucher / ' + nm, x, y, w, 208, { r: 22, clip: true });
  chip(v, 18, 18, soon ? 'SEGERA BERAKHIR' : 'AKTIF', soon ? C.warn : C.priDk, soon ? C.warnT : C.lime, { w: soon ? 124 : 58 });
  text(v, 18, 52, nm, 17, 'SemiBold', C.ink);
  icon(v, 18, 84, I.cal, C.mute, 16, 1.8); text(v, 40, 83, 'Berlaku s/d ' + until, 13, 'Regular', C.ink2);
  icon(v, 190, 84, I.pin, C.mute, 16, 1.8); text(v, 212, 83, cab, 13, 'Regular', C.ink2);
  ell(v, -12, 112, 24, bg); ell(v, w - 12, 112, 24, bg);
  rect(v, 22, 123, w - 44, 1.5, 'none', 0, { stroke: C.line, strokeWeight: 1.5, dashes: [6, 5] });
  text(v, 18, 144, 'KODE VOUCHER', 10.5, 'SemiBold', C.mute, { ls: '8%' });
  text(v, 18, 162, code, 20, 'Bold', C.ink, { ls: '4%' });
  const s = frame(v, 'Salin', w - 102, 150, 84, 40, { fill: C.priT, cornerRadius: 20 }); icon(s, 14, 11, I.copy, C.pri, 18, 2); text(s, 38, 11, 'Salin', 13, 'SemiBold', C.pri);
  return v;
};
// tabel desktop (gaya tabel user: kolom No, baris zebra, tanpa ikon di sel, pagination)
export const table = (p, x, y, w, cols, rows, o = {}) => {
  const rh = o.rh ?? 56, t = card(p, o.name ?? 'Tabel', x, y, w, 48 + rows.length * rh + 64, { r: 22, clip: true });
  rect(t, 0, 0, w, 48, C.soft); rect(t, 0, 47, w, 1, C.line);
  cols.forEach(([h, cx, cw, al]) => text(t, cx, 16, h.toUpperCase(), 11, 'SemiBold', C.mute, { ls: '6%', ...(cw ? { width: cw, align: al ?? 'left' } : {}) }));
  rows.forEach((r, i) => {
    const ry = 48 + i * rh; if (i % 2) rect(t, 0, ry, w, rh, '#FAFAF8');
    cols.forEach(([, cx, cw, al], k) => { const v = r[k]; if (typeof v === 'function') v(t, cx, ry, rh); else text(t, cx, ry + (rh - 19) / 2, String(v), 14, k === 0 ? 'Regular' : 'Medium', k === 0 ? C.mute : C.ink, cw ? { width: cw, align: al ?? 'left' } : {}); });
  });
  const py = 48 + rows.length * rh; rect(t, 0, py, w, 1, C.line);
  text(t, 24, py + 23, o.info ?? '', 13, 'Regular', C.mute);
  ['<', '1', '2', '3', '>'].forEach((v, i) => { const on = v === '1', b = frame(t, 'Halaman / ' + v, w - 24 - (5 - i) * 40 + 4, py + 14, 36, 36, { fill: on ? C.pri : C.card, cornerRadius: 18, ...(on ? {} : { stroke: C.line, strokeWeight: 1, strokeAlign: 'inside' }) }); if (v === '<' || v === '>') icon(b, 8, 8, v === '<' ? I.left : I.right, i === 0 ? '#C8C8C4' : C.ink2, 20, 2); else text(b, 0, 8, v, 14, on ? 'SemiBold' : 'Medium', on ? '#FFFFFF' : C.ink2, { width: 36, align: 'center' }); });
  return t;
};
