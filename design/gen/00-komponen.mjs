// Lembar 00: aset komponen (design system) di kiri layar 01. Tiap blok dijadikan component FigCraft; yang punya keadaan digabung jadi varian.
import { C, cmds, node, frame, rect, text, icon, I, rp, badge, thead } from './lib.mjs';

const S = frame(undefined, '00 Komponen', -1640, 0, 1440, 1240, { fill: C.bg });
text(S, 64, 40, 'Komponen', 30, 'SemiBold', C.ink);
text(S, 64, 84, 'Poppins  ·  warna utama #2563EB  ·  ikon fill  ·  radius kartu 24, tombol 16, input 10', 13, 'Regular', C.mute);
const label = (x, y, t) => text(S, x, y, t, 13, 'SemiBold', C.ink2);
const comps = [];               // semua component tunggal
const sets = [];                // [namaSet, [refs]]
const comp = (name, x, y, w, h, props = {}) => { const f = frame(S, name, x, y, w, h, props); comps.push(f); return f; };
const variants = (setName, list) => { sets.push([setName, list]); return list; };

// ---------- tombol ----------
label(64, 104, 'Button');
variants('Button', [['Primary', C.pri, '#FFFFFF'], ['Outline', C.card, C.pri, C.pri], ['Danger', C.dnT, C.dn], ['Disabled', '#C7D7F9', '#FFFFFF']].map(([v, bg, fg, st], i) => {
  const b = comp('Tipe=' + v, 64 + i * 176, 156, 160, 44, { fill: bg, cornerRadius: 16, ...(st ? { stroke: st, strokeWeight: 1.5, strokeAlign: 'inside' } : {}) });
  text(b, 0, 11, v === 'Danger' ? 'Hapus' : v === 'Outline' ? 'Kembali' : 'Simpan', 14, 'SemiBold', fg, { width: 160, align: 'center' });
  return b;
}));

// ---------- badge status ----------
label(800, 112, 'Badge status');
variants('Badge', [['Aktif', C.up, C.upT], ['Nonaktif', C.mute, '#ECECEC'], ['Menipis', C.goldInk, C.goldT], ['Habis', C.dn, C.dnT], ['Dikerjakan', C.vio, C.vioT], ['Info', C.pri, C.priTint]].map(([v, col, tint], i) => {
  const b = comp('Status=' + v, 800 + i * 100, 166, 88, 24, { fill: tint, cornerRadius: 12 });
  text(b, 0, 3, v, 12, 'SemiBold', col, { width: 88, align: 'center' });
  return b;
}));

// ---------- input ----------
label(64, 244, 'Input');
variants('Input', [['Default', '#DADADA', 'Nama customer', C.mute], ['Focus', C.pri, 'Rina Wij', C.ink], ['Error', C.dn, '', C.mute, 'Nomor HP wajib diisi'], ['Disabled', '#E6E6E6', 'Tidak bisa diubah', '#BDBDBD']].map(([v, st, val, col, err], i) => {
  const f = comp('State=' + v, 64 + i * 304, 288, 280, 86);
  text(f, 0, 0, v === 'Error' ? 'No. HP' : 'Nama', 12, 'Medium', C.ink2);
  const box = frame(f, 'kotak', 0, 22, 280, 40, { fill: v === 'Disabled' ? '#F4F4F4' : C.card, cornerRadius: 10, stroke: st, strokeWeight: v === 'Focus' || v === 'Error' ? 1.5 : 1, strokeAlign: 'inside' });
  text(box, 12, 10, val || '08xx', 13, v === 'Focus' ? 'Medium' : 'Regular', val ? col : C.mute);
  if (err) text(f, 0, 68, err, 11, 'Regular', C.dn);
  return f;
}));

// ---------- kontrol kecil ----------
label(64, 432, 'Select');
const se = comp('Select', 64, 460, 280, 40, { fill: C.card, cornerRadius: 10, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
text(se, 12, 10, 'Pilih terapis...', 13, 'Regular', C.ink); icon(se, 248, 8, I.chevron, C.mute);
label(368, 432, 'Cari');
const sr = comp('Cari', 368, 460, 280, 40, { fill: C.card, cornerRadius: 20 });
icon(sr, 12, 8, I.search, C.mute); text(sr, 44, 10, 'Cari nama atau nomor HP', 13, 'Regular', C.mute);
label(672, 432, 'Filter');
const fp = comp('Filter', 672, 460, 200, 40, { fill: C.card, cornerRadius: 20 });
icon(fp, 14, 8, I.store, C.pri); text(fp, 46, 10, 'Surabaya', 13, 'Medium', C.ink); icon(fp, 166, 8, I.chevron, C.mute);
label(896, 421, 'Toggle');
variants('Toggle', [['On', 1], ['Off', 0]].map(([v, on], i) => {
  const t = comp('State=' + v, 896 + i * 56, 469, 40, 22, { fill: on ? C.pri : '#DADADA', cornerRadius: 11 });
  node('ellipse', { parent: t, x: on ? 20 : 2, y: 2, width: 18, height: 18 }, { fill: '#FFFFFF' });
  return t;
}));
label(1024, 432, 'Jumlah');
const q = comp('Jumlah', 1024, 460, 100, 32, { fill: C.card, cornerRadius: 10, stroke: '#E2E2E2', strokeWeight: 1, strokeAlign: 'inside' });
icon(q, 4, 4, I.minus, C.ink2); text(q, 30, 6, '1', 13, 'SemiBold', C.ink, { width: 40, align: 'center' }); icon(q, 72, 4, I.plus, C.pri);
label(1148, 414, 'Metode bayar');
variants('Metode bayar', [['Default', 0], ['Disabled', 1]].map(([v, off], i) => {
  const m = comp('State=' + v, 1148 + i * 104, 462, 92, 30, { fill: off ? '#F4F4F4' : C.card, cornerRadius: 15, ...(off ? {} : { stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' }) });
  text(m, 0, 6, '+ Tunai', 12, 'Medium', off ? '#BDBDBD' : C.ink2, { width: 92, align: 'center' });
  return m;
}));

// ---------- navigasi ----------
label(64, 544, 'Tab');
const tb = comp('Tab', 64, 572, 420, 44, { fill: C.card, cornerRadius: 22 });
['Template', 'Kode voucher', 'Cek voucher'].forEach((t, i) => { if (!i) rect(tb, 4, 4, 136, 36, C.pri, 18); text(tb, 4 + i * 138, 12, t, 14, i ? 'Medium' : 'SemiBold', i ? C.ink2 : '#FFFFFF', { width: 136, align: 'center' }); });
label(520, 514, 'Nav sidebar');
variants('Nav', [['Default', 0], ['Active', 1]].map(([v, on], i) => {
  const n = comp('State=' + v, 520 + i * 88, 562, 72, 64, on ? { fill: C.priTint, cornerRadius: 16 } : { fill: C.card, cornerRadius: 16 });
  icon(n, 24, 10, I.produk, on ? C.pri : C.mute);
  text(n, 0, 39, 'Produk', 11, on ? 'SemiBold' : 'Regular', on ? C.pri : C.mute, { width: 72, align: 'center' });
  return n;
}));
label(728, 552, 'Aksi tabel');
const ak = comp('Aksi', 728, 580, 112, 28);
const e = frame(ak, 'Edit', 0, 0, 50, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' }); text(e, 0, 5, 'Edit', 12, 'SemiBold', C.ink2, { width: 50, align: 'center' });
const h = frame(ak, 'Hapus', 56, 0, 56, 28, { fill: C.dnT, cornerRadius: 14 }); text(h, 0, 5, 'Hapus', 12, 'SemiBold', C.dn, { width: 56, align: 'center' });
label(880, 552, 'Pagination');
const pg = comp('Pagination', 880, 580, 496, 32);
text(pg, 0, 7, 'Menampilkan 1-8 dari 48', 12, 'Regular', C.mute);
['‹', 1, 2, 3, '...', 6, '›'].forEach((v, i) => {
  const on = v === 1, bx = 230 + i * 38;
  const b = frame(pg, 'Hal / ' + v, bx, 0, 32, 32, v === '...' ? {} : { fill: on ? C.pri : C.card, cornerRadius: 10, ...(on ? {} : { stroke: '#E2E2E2', strokeWeight: 1, strokeAlign: 'inside' }) });
  if (v === '‹') icon(b, 4, 4, 'M14.6 5.6 L16 7 L11 12 L16 17 L14.6 18.4 L8.2 12 Z', '#C4C4C4');
  else if (v === '›') icon(b, 4, 4, 'M9.4 5.6 L8 7 L13 12 L8 17 L9.4 18.4 L15.8 12 Z', C.ink2);
  else text(b, 0, 6, String(v), 13, on ? 'SemiBold' : 'Medium', on ? '#FFFFFF' : C.ink2, { width: 32, align: 'center' });
});

// ---------- tabel ----------
label(64, 656, 'Tabel: header + baris (selang-seling)');
const th = comp('Tabel / Header', 64, 684, 800, 44);
thead(th, 0, 800, [['No', 24], ['Nama', 64], ['Harga', 300], ['Status', 460], ['Aksi', 640]]);
variants('Tabel / Baris', [['Tidak', 0], ['Ya', 1]].map(([v, z], i) => {
  const r = comp('Zebra=' + v, 64, 748 + i * 56, 800, 56, { fill: z ? '#F8F8F8' : C.card });
  text(r, 24, 18, String(i + 1), 13, 'Medium', C.mute);
  text(r, 64, 18, i ? 'Gift Voucher 500K' : 'Gift Voucher 200K', 14, 'SemiBold', C.ink);
  text(r, 300, 18, rp(i ? 475000 : 200000), 13, 'Medium', C.ink);
  badge(r, 460, 16, 76, 'Aktif', C.up, C.upT);
  const a = frame(r, 'Aksi', 640, 14, 112, 28);
  const e2 = frame(a, 'Edit', 0, 0, 50, 28, { fill: C.card, cornerRadius: 14, stroke: '#DDDDDD', strokeWeight: 1, strokeAlign: 'inside' }); text(e2, 0, 5, 'Edit', 12, 'SemiBold', C.ink2, { width: 50, align: 'center' });
  const h2 = frame(a, 'Hapus', 56, 0, 56, 28, { fill: C.dnT, cornerRadius: 14 }); text(h2, 0, 5, 'Hapus', 12, 'SemiBold', C.dn, { width: 56, align: 'center' });
  return r;
}));

// ---------- kartu, toast, modal ----------
label(64, 912, 'Kartu ringkasan');
const st = comp('Kartu ringkasan', 64, 940, 305, 124, { fill: C.card, cornerRadius: 24 });
text(st, 20, 18, 'Total penjualan', 14, 'Medium', C.ink2);
frame(st, 'ikon bg', 20, 54, 48, 48, { fill: C.pri, cornerRadius: 24 }); icon(st, 32, 66, I.cash, '#FFFFFF');
text(st, 82, 50, 'Rp 35.601.150', 22, 'SemiBold', C.ink); text(st, 82, 86, '18 - 24 Nov 2026', 12, 'Regular', C.mute);
label(400, 900, 'Toast');
variants('Toast', [['Sukses', C.up, 'Item ditambahkan ke keranjang.'], ['Peringatan', C.goldInk, 'Stok kurang, stok akan minus.'], ['Gagal', C.dn, 'Stok voucher tidak cukup.']].map(([v, bg, msg], i) => {
  const t = comp('Tipe=' + v, 400, 948 + i * 56, 320, 44, { fill: bg, cornerRadius: 14 });
  text(t, 0, 12, msg, 13, 'Medium', '#FFFFFF', { width: 320, align: 'center' });
  return t;
}));
label(760, 912, 'Modal');
const md = comp('Modal', 760, 940, 480, 240, { fill: C.card, cornerRadius: 24, stroke: '#E6E6E6', strokeWeight: 1, strokeAlign: 'inside' });
text(md, 24, 22, 'Judul modal', 20, 'SemiBold', C.ink); text(md, 24, 52, 'Keterangan singkat', 13, 'Regular', C.mute);
const x = frame(md, 'Tutup', 424, 22, 32, 32, { fill: '#F3F3F3', cornerRadius: 16 }); icon(x, 4, 4, I.close, C.ink2);
rect(md, 24, 92, 432, 64, C.soft, 14); text(md, 40, 114, 'Isi modal', 13, 'Regular', C.mute);
const k = frame(md, 'Kembali', 24, 172, 208, 48, { fill: C.card, cornerRadius: 14, stroke: '#DADADA', strokeWeight: 1.5, strokeAlign: 'inside' }); text(k, 0, 13, 'Kembali', 14, 'SemiBold', C.ink2, { width: 208, align: 'center' });
const s2 = frame(md, 'Simpan', 248, 172, 208, 48, { fill: C.pri, cornerRadius: 14 }); text(s2, 0, 13, 'Simpan', 14, 'SemiBold', '#FFFFFF', { width: 208, align: 'center' });

// ---------- jadikan component + gabung varian ----------
cmds.push({ command: 'component.createMultiple', params: { ids: comps } });
sets.forEach(([name, list], i) => {
  cmds.push({ command: 'component.combineVariants', as: 'set' + i, params: { ids: list } });
  cmds.push({ command: 'node.set', params: { ids: [{ $ref: 'set' + i, field: 'id' }], props: { name } } });
});
