// Layar 9: Pengaturan (Admin). Sub-menu kiri + halaman "Cabang, pajak & service charge". 1440 x 1024.
import { C, node, frame, rect, text, icon, I, screen, badge, thead, stripe, actions, pager, SH, setMenu } from './lib.mjs';

const root = screen('09 Pengaturan (Admin)', 12320, SH, 'Pengaturan');
setMenu(root, 'Cabang & pajak');

// konten
const P = frame(root, 'Cabang & pajak', 412, 96, 996, 690, { fill: C.card, cornerRadius: 24, clip: true });
text(P, 24, 24, 'Cabang, pajak & service charge', 18, 'SemiBold', C.ink);
text(P, 24, 52, 'Persen yang berlaku disalin ke transaksi saat disimpan, jadi perubahan tidak mengubah transaksi lama.', 12, 'Regular', C.mute);
const nb = frame(P, 'Cabang baru', 820, 22, 152, 40, { fill: C.pri, cornerRadius: 20 });
icon(nb, 14, 8, I.plus, '#FFFFFF'); text(nb, 44, 10, 'Cabang baru', 13, 'SemiBold', '#FFFFFF');
thead(P, 88, 996, [['No', 24], ['Cabang', 64], ['Pajak', 250], ['Service charge', 380], ['Mode harga', 520], ['Metode bayar', 640], ['Status', 764], ['Aksi', 860]]);
const tg = (x, y, on) => { rect(P, x, y, 40, 22, on ? C.pri : '#DADADA', 11); node('ellipse', { parent: P, x: on ? x + 20 : x + 2, y: y + 2, width: 18, height: 18 }, { fill: '#FFFFFF' }); };
[
  ['Surabaya', 'Jl. Raya Darmo 88', 10, 5, 'Exclusive', 6, 1],
  ['Malang', 'Jl. Ijen 21', 10, 5, 'Exclusive', 5, 1],
  ['Denpasar', 'Jl. Sunset Road 45', 10, 7, 'Inclusive', 6, 1],
  ['Jakarta Selatan', 'Jl. Kemang Raya 12', 11, 5, 'Exclusive', 6, 1],
  ['Bandung', 'Jl. Riau 30', 10, 0, 'Exclusive', 5, 1],
  ['Yogyakarta', 'Jl. Prawirotaman 9', 10, 5, 'Inclusive', 4, 1],
  ['Semarang', 'Jl. Pandanaran 77', 10, 5, 'Exclusive', 5, 1],
  ['Sidoarjo', 'Jl. Pahlawan 5', 0, 0, 'Exclusive', 4, 1],
  ['Gresik', 'Jl. Dr. Wahidin 14', 10, 5, 'Exclusive', 4, 0],
].forEach(([n, addr, tax, sc, mode, pm, on], i) => {
  const y = 132 + i * 56;
  stripe(P, y, 996, 56, i);
  text(P, 24, y + 18, String(i + 1), 13, 'Medium', C.mute);
  text(P, 64, y + 8, n, 14, 'SemiBold', C.ink);
  text(P, 64, y + 29, addr, 11, 'Regular', C.mute);
  tg(250, y + 17, tax); text(P, 300, y + 18, tax ? tax + '%' : 'Nonaktif', 13, tax ? 'SemiBold' : 'Regular', tax ? C.ink : C.mute);
  tg(380, y + 17, sc); text(P, 430, y + 18, sc ? sc + '%' : 'Nonaktif', 13, sc ? 'SemiBold' : 'Regular', sc ? C.ink : C.mute);
  badge(P, 520, y + 16, 92, mode, mode === 'Inclusive' ? C.goldInk : C.ink2, mode === 'Inclusive' ? C.goldT : '#ECECEC');
  text(P, 640, y + 18, pm + ' metode', 13, 'Medium', C.ink2);
  badge(P, 764, y + 16, 72, on ? 'Aktif' : 'Nonaktif', on ? C.up : C.mute, on ? C.upT : '#ECECEC');
  actions(P, 860, y + 14);
});
pager(P, 24, 644, 948, 'Menampilkan 1-9 dari 9 cabang', 1);
