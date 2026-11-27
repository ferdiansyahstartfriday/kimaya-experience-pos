// Helper bersama layar 10 Toko Online (PRD M15, Admin). Kolom kanvas x = 13860, tiap layar beda y.
import { C, cmds, frame, rect, text, icon, I, screen, badge, back, SH, NAV_ADMIN } from './lib.mjs';

export const X = 13860;
export const TABS = [['Pesanan', 100], ['Produk', 96], ['Kupon', 88], ['Keranjang tertinggal', 180], ['Settlement', 110], ['Pengaturan toko', 150]];

export function toko(name, y) {
  const root = screen(name, X, SH, 'Toko Online', 'Admin', NAV_ADMIN);
  if (y) cmds.push({ command: 'node.set', params: { ids: [root], props: { y } } });
  return root;
}

// judul menu + tab + tombol Lihat etalase (buka order.kimayaexperience.com)
export function head(root, tab, sub) {
  text(root, 128, 24, 'Toko Online', 26, 'SemiBold', C.ink);
  text(root, 128, 62, sub, 13, 'Regular', C.mute);
  const tabs = frame(root, 'Tab', 128, 96, TABS.reduce((s, [, w]) => s + w, 0) + 8, 44, { fill: C.card, cornerRadius: 22 });
  let x = 4;
  TABS.forEach(([t, w]) => {
    const on = t === tab;
    if (on) rect(tabs, x, 4, w, 36, C.pri, 18);
    text(tabs, x, 12, t, 14, on ? 'SemiBold' : 'Medium', on ? '#FFFFFF' : C.ink2, { width: w, align: 'center' });
    x += w;
  });
  const e = frame(root, 'Lihat etalase', 1212, 30, 196, 44, { fill: C.card, cornerRadius: 22, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
  icon(e, 20, 10, I.bag, C.pri); text(e, 52, 12, 'Lihat etalase', 14, 'SemiBold', C.pri);
}

// kepala halaman detail pesanan: kembali + judul + status + keterangan
export function detailHead(root, title, st, meta) {
  back(root, 128, 20, 'Pesanan');
  text(root, 128, 46, title, 26, 'SemiBold', C.ink);
  const w = sbadge(root, 128, 86, st);
  text(root, 128 + w + 12, 88, meta, 13, 'Regular', C.mute);
}

export const ST = {
  'Menunggu bayar': [C.goldInk, C.goldT], 'Perlu dicek': [C.dn, C.dnT], 'Menunggu aktivasi': [C.vio, C.vioT],
  Selesai: [C.up, C.upT], Kedaluwarsa: [C.mute, '#ECECEC'], Dibatalkan: [C.mute, '#ECECEC'], Refund: [C.pri, C.priTint],
  Aktif: [C.up, C.upT], Berakhir: [C.mute, '#ECECEC'], Nonaktif: [C.dn, C.dnT], Belum: [C.goldInk, C.goldT],
};
export const sbadge = (p, x, y, st, h = 24) => { const w = st.length * 7 + 26; badge(p, x, y, w, st, ...ST[st], h); return w; };

// tombol kecil di baris tabel
export const mini = (p, x, y, label, kind = 'out', w = label.length * 7 + 28) => {
  const st = { out: [C.card, C.ink2, '#DDDDDD'], wa: [C.upT, C.up], pri: [C.priTint, C.pri], off: ['#F4F4F4', '#B5B5B5'] }[kind];
  const b = frame(p, 'Aksi / ' + label, x, y, w, 28, { fill: st[0], cornerRadius: 14, ...(st[2] ? { stroke: st[2], strokeWeight: 1, strokeAlign: 'inside' } : {}) });
  text(b, 0, 5, label, 12, 'SemiBold', st[1], { width: w, align: 'center' });
  return b;
};

// chip filter status [label, jumlah]; aktif = biru
export const chips = (p, x, y, list, active = 0) => {
  let fx = x;
  list.forEach(([t, n], i) => {
    const lab = n == null ? t : `${t}  ${n}`, w = lab.length * 8 + 28, on = i === active;
    const f = frame(p, 'Status / ' + t, fx, y, w, 36, { fill: on ? C.pri : C.soft, cornerRadius: 18 });
    text(f, 0, 8, lab, 13, on ? 'SemiBold' : 'Medium', on ? '#FFFFFF' : C.ink2, { width: w, align: 'center' });
    fx += w + 8;
  });
  return fx;
};
export const cari = (p, x, y, w, ph) => { const s = frame(p, 'Cari', x, y, w, 40, { fill: C.soft, cornerRadius: 20 }); icon(s, 12, 8, I.search, C.mute); text(s, 44, 10, ph, 13, 'Regular', C.mute); return s; };

// daftar riwayat pesanan (jam + kejadian)
export const riwayat = (p, x, y, list) => list.forEach(([t, s], i) => {
  text(p, x, y + i * 30, t, 12, 'Medium', C.mute);
  text(p, x + 56, y - 1 + i * 30, s, 13, 'Regular', C.ink2, { width: 336 });
});
