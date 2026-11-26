// Layar 5b: Produk - detail produk (klik nama di tabel produk): stok per cabang + pergerakan stok. Admin.
import { C, cmds, frame, rect, text, icon, I, screen, badge, thead, stripe, pager, back, btn, SH } from './lib.mjs';

const root = screen('05b Produk - Detail (Admin)', 6160, SH, 'Produk');
cmds.push({ command: 'node.set', params: { ids: [root], props: { y: 1124 } } });
back(root, 128, 20, 'Produk');
text(root, 128, 46, 'Coffee Body Scrub 200 gr', 26, 'SemiBold', C.ink);
badge(root, 128, 86, 52, 'Jual', C.up, C.upT);
badge(root, 188, 86, 76, 'Menipis', C.goldInk, C.goldT);
text(root, 276, 88, 'KE-BS-COF200  ·  satuan pot  ·  kategori Body Care', 13, 'Regular', C.mute);
btn(root, 1052, 30, 164, 'Edit produk', 'out', 44);
btn(root, 1232, 30, 176, 'Restock', 'pri', 44);

[['Harga jual', 'Rp 95.000'], ['Harga modal', 'Rp 38.000'], ['Stok semua cabang', '41 pot'], ['Minimum per cabang', '10 pot']].forEach(([l, v], i) => {
  const k = frame(root, 'Info / ' + l, 128 + i * 325, 128, 305, 72, { fill: C.card, cornerRadius: 20 });
  text(k, 20, 12, l, 13, 'Medium', C.ink2);
  text(k, 20, 32, v, 20, 'SemiBold', C.ink);
});

// stok per cabang
const S = frame(root, 'Stok per cabang', 128, 216, 600, 570, { fill: C.card, cornerRadius: 24, clip: true });
text(S, 24, 24, 'Stok per cabang', 17, 'SemiBold', C.ink);
thead(S, 68, 600, [['No', 24], ['Cabang', 64], ['Stok', 260], ['Minimum', 360], ['Status', 470]]);
const ST = { Aman: [C.up, C.upT], Menipis: [C.goldInk, C.goldT], Habis: [C.dn, C.dnT] };
[['Surabaya', 3, 'Menipis'], ['Malang', 8, 'Menipis'], ['Denpasar', 12, 'Aman'], ['Jakarta Selatan', 0, 'Habis'], ['Bandung', 6, 'Menipis'], ['Yogyakarta', 4, 'Menipis'], ['Semarang', 0, 'Habis']].forEach(([c, s, st], i) => {
  const y = 112 + i * 56;
  stripe(S, y, 600, 56, i);
  text(S, 24, y + 18, String(i + 1), 13, 'Medium', C.mute);
  text(S, 64, y + 18, c, 14, 'SemiBold', C.ink);
  text(S, 260, y + 18, s + ' pot', 14, 'SemiBold', st === 'Aman' ? C.ink : ST[st][0]);
  text(S, 360, y + 18, '10 pot', 13, 'Regular', C.ink2);
  badge(S, 470, y + 16, 80, st, ...ST[st]);
});
pager(S, 24, 518, 552, 'Menampilkan 1-7 dari 9 cabang', 2);

// pergerakan stok
const M = frame(root, 'Pergerakan stok', 748, 216, 660, 570, { fill: C.card, cornerRadius: 24, clip: true });
text(M, 24, 24, 'Pergerakan stok', 17, 'SemiBold', C.ink);
const f = frame(M, 'Filter cabang', 476, 18, 160, 36, { fill: C.soft, cornerRadius: 18 }); text(f, 16, 8, 'Surabaya', 13, 'Medium', C.ink2); icon(f, 126, 6, I.chevron, C.mute);
thead(M, 68, 660, [['No', 24], ['Tanggal', 64], ['Jenis', 200], ['Jumlah', 330], ['Sisa', 420], ['Oleh', 510]]);
const J = { Restock: [C.up, C.upT], Penjualan: [C.pri, C.priTint], Pemakaian: [C.vio, C.vioT], Opname: [C.goldInk, C.goldT], Void: [C.dn, C.dnT] };
[['24 Nov 14.32', 'Penjualan', -1, 3, 'Nadia'], ['23 Nov 16.05', 'Penjualan', -2, 4, 'Nadia'], ['22 Nov 11.20', 'Pemakaian', -1, 6, 'Sistem'], ['21 Nov 19.40', 'Void', 1, 7, 'Admin'], ['21 Nov 15.10', 'Penjualan', -1, 6, 'Dewi'], ['20 Nov 09.30', 'Restock', 6, 7, 'Admin'], ['18 Nov 20.00', 'Opname', -1, 1, 'Dewi']].forEach(([d, j, q, sisa, by], i) => {
  const y = 112 + i * 56;
  stripe(M, y, 660, 56, i);
  text(M, 24, y + 18, String(i + 1), 13, 'Medium', C.mute);
  text(M, 64, y + 18, d, 13, 'Regular', C.ink2);
  badge(M, 200, y + 16, j.length * 7 + 26, j, ...J[j]);
  text(M, 330, y + 18, (q > 0 ? '+' : '') + q, 14, 'SemiBold', q > 0 ? C.up : C.dn);
  text(M, 420, y + 18, sisa + ' pot', 13, 'Medium', C.ink);
  text(M, 510, y + 18, by, 13, 'Regular', C.ink2);
});
pager(M, 24, 518, 612, 'Menampilkan 1-7 dari 64 pergerakan', 10);
