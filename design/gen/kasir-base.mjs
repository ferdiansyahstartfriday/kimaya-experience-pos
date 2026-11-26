// Layar Kasir (CS) dengan alur Kimaya Reserve (Pos/Screen.tsx): katalog kiri, keranjang + pembayaran di panel kanan (tanpa modal bayar).
// state 'atur' = memilih item & mengatur baris; 'bayar' = panel discroll ke bawah, pembayaran diisi.
import { C, cmds, node, frame, rect, text, icon, I, rp, screen, badge, note, SH } from './lib.mjs';

const trash = 'M9 3 H15 V4 H20 V6 H4 V4 H9 Z M6 8 H18 L17 21 H7 Z';
const cal = I.agenda;

export function kasir(name, y0, state) {
  const root = screen(name, 1540, SH, 'Kasir', 'CS');
  if (y0) cmds.push({ command: 'node.set', params: { ids: [root], props: { y: y0 } } });

  // ---------- katalog ----------
  text(root, 128, 24, 'Kasir', 26, 'SemiBold', C.ink);
  text(root, 128, 62, 'Kimaya Experience Surabaya  ·  Selasa, 24 Nov 2026', 13, 'Regular', C.mute);
  const sh = frame(root, 'Shift aktif', 712, 26, 224, 44, { fill: C.upT, cornerRadius: 22 });
  node('ellipse', { parent: sh, x: 18, y: 18, width: 8, height: 8 }, { fill: C.up });
  text(sh, 34, 12, 'Shift aktif sejak 09.02', 13, 'Medium', C.up);

  const tabs = frame(root, 'Tab', 128, 96, 448, 44, { fill: C.card, cornerRadius: 22 });
  ['Layanan', 'Produk', 'Voucher', 'Magic Card'].forEach((t, i) => {
    if (!i) rect(tabs, 4, 4, 108, 36, C.pri, 18);
    text(tabs, 4 + i * 110, 12, t, 14, i ? 'Medium' : 'SemiBold', i ? C.ink2 : '#FFFFFF', { width: 108, align: 'center' });
  });
  const kat = frame(root, 'Kategori', 588, 96, 164, 44, { fill: C.card, cornerRadius: 22 });
  text(kat, 18, 12, 'Semua kategori', 13, 'Medium', C.ink); icon(kat, 130, 10, I.chevron, C.mute);
  const sr = frame(root, 'Cari', 764, 96, 172, 44, { fill: C.card, cornerRadius: 22 });
  icon(sr, 14, 10, I.search, C.mute); text(sr, 44, 12, 'Cari...', 13, 'Regular', C.mute);

  // kartu: satu per layanan; banyak varian = "N varian · mulai Rp ..", grup pilihan produk ditulis di bawahnya
  [
    ['Traditional Massage', 'Massage', '3 varian  ·  mulai Rp 180.000'],
    ['Lymphatic Massage', 'Massage', '2 varian  ·  mulai Rp 429.000'],
    ['Balinese Massage', 'Massage', '2 varian  ·  mulai Rp 250.000'],
    ['Hot Stone Therapy', 'Massage', '90 menit  ·  Rp 420.000'],
    ['Body Scrub', 'Body Care', '60 menit  ·  Rp 220.000', '4 pilihan aroma'],
    ['Signature Body Wrap', 'Body Care', '120 menit  ·  Rp 350.000', '4 pilihan aroma'],
    ['Hair Creambath', 'Hair', '75 menit  ·  Rp 165.000', '3 pilihan aroma'],
    ['Facial Glow', 'Facial', '60 menit  ·  Rp 275.000'],
    ['Foot Reflexology', 'Reflexology', '2 varian  ·  mulai Rp 150.000'],
    ['Back Massage', 'Massage', '45 menit  ·  Rp 140.000'],
    ['Couple Massage', 'Massage', '2 varian  ·  mulai Rp 480.000'],
    ['Head & Shoulder', 'Massage', '30 menit  ·  Rp 110.000'],
    ['Totok Wajah', 'Facial', '45 menit  ·  Rp 120.000'],
    ['Ear Candle', 'Add-on', '30 menit  ·  Rp 90.000'],
    ['Kerokan Tradisional', 'Add-on', '30 menit  ·  Rp 75.000'],
  ].forEach(([n, cat, info, opt], i) => {
    const k = frame(root, 'Layanan / ' + n, 128 + (i % 3) * 276, 156 + Math.floor(i / 3) * 122, 256, 112, { fill: C.card, cornerRadius: 18 });
    text(k, 16, 12, n, 15, 'SemiBold', C.ink);
    badge(k, 16, 38, cat.length * 7 + 24, cat, C.ink2, '#F1F1F1', 22);
    text(k, 16, opt ? 68 : 76, info, 12, 'Regular', C.ink2);
    if (opt) text(k, 16, 86, opt, 12, 'Medium', C.pri);
  });
  if (state === 'atur') { // notifikasi singkat setiap item masuk keranjang
    const t = frame(root, 'Toast', 352, 742, 360, 44, { fill: C.up, cornerRadius: 14 });
    text(t, 0, 12, 'Body Scrub (60 menit) ditambahkan ke keranjang.', 13, 'Medium', '#FFFFFF', { width: 360, align: 'center' });
  }

  // ---------- panel keranjang & pembayaran ----------
  // V = state voucher (vok berhasil, vtolak ditolak, vhangus sisa nilai hangus): customer bukan member, 1 layanan
  const V = state[0] === 'v';
  const P = frame(root, 'Keranjang & pembayaran', 960, 0, 480, SH, { fill: C.card });
  const cu = frame(P, 'Customer', 24, 24, 432, 64, { fill: C.soft, cornerRadius: 16 });
  text(cu, 16, 12, V ? 'Dewi Lestari' : 'Rina Wijaya', 15, 'SemiBold', C.ink);
  if (!V) badge(cu, 118, 13, 66, 'Member', C.goldInk, C.goldT, 20);
  text(cu, 16, 37, V ? '0813 2233 4455  ·  bukan member' : '0812 3456 7890  ·  MC-SBY-00418  ·  1.240 poin', 11, 'Regular', C.mute);
  icon(cu, 394, 20, I.close, C.mute);

  // daftar item (bisa discroll)
  // 'bayar': daftar diciutkan & discroll ke item terakhir supaya baris pembayaran muat
  const listH = state === 'atur' ? 372 : 140;
  const L = frame(P, 'Daftar item', 0, 104, 480, listH, { clip: true });
  const cH = V ? 276 : 754; // tinggi isi daftar (V: 1 item)
  const content = frame(L, 'isi', 0, state === 'atur' ? 0 : listH - cH, 480, cH);
  const sel = (p, x, y, w, v, col = C.ink, ph) => {
    const f = frame(p, 'Pilih', x, y, w, 32, { fill: C.card, cornerRadius: 10, stroke: '#E2E2E2', strokeWeight: 1, strokeAlign: 'inside' });
    text(f, 12, 7, v, 12, ph ? 'Regular' : 'Medium', ph ? C.mute : col);
    icon(f, w - 28, 4, ph ? cal : I.chevron, C.mute);
  };
  const item = (y, n, title, fields) => {
    let fy = 54;
    const h = 54 + fields.reduce((s, f) => s + 40 + (f.hint ? 18 : 0), 0) + 4;
    const c = frame(content, `Item ${n}`, 24, y, 432, h, { fill: C.card, cornerRadius: 16, stroke: '#E6E6E6', strokeWeight: 1, strokeAlign: 'inside' });
    text(c, 14, 14, n + '.', 13, 'SemiBold', C.mute);
    text(c, 36, 14, title, 14, 'SemiBold', C.ink);
    icon(c, 394, 10, trash, C.dn);
    rect(c, 14, 44, 404, 1, C.line);
    fields.forEach(f => {
      text(c, 14, fy + 8, f.label, 12, 'Regular', C.mute);
      if (f.qty) {
        const q = frame(c, 'Jumlah', 96, fy, 100, 32, { fill: C.card, cornerRadius: 10, stroke: '#E2E2E2', strokeWeight: 1, strokeAlign: 'inside' });
        icon(q, 4, 4, I.minus, C.ink2); text(q, 30, 6, String(f.qty), 13, 'SemiBold', C.ink, { width: 40, align: 'center' }); icon(q, 72, 4, I.plus, C.pri);
        text(c, 220, fy + 7, f.value, 14, 'SemiBold', C.ink, { width: 198, align: 'right' });
      } else sel(c, 96, fy, 322, f.value, f.col, f.ph);
      if (f.hint) text(c, 96, fy + 37, f.hint, 11, 'Regular', C.mute);
      fy += 40 + (f.hint ? 18 : 0);
    });
    return h;
  };
  let iy = 0;
  if (V) item(0, 1, 'Balinese Massage', [
    { label: 'Durasi', value: '90 menit - Rp 350.000' },
    { label: 'Jadwal', value: 'Pilih tanggal & jam', ph: 1, hint: 'Sekarang  ·  selesai 15.50' },
    { label: 'Terapis', value: 'Laila (Tersedia 14.20)' },
    { label: 'Jumlah', qty: 1, value: rp(350000) },
    { label: 'Diskon', value: 'Tanpa diskon' },
  ]);
  else {
  iy += item(iy, 1, 'Traditional Massage', [
    { label: 'Durasi', value: '90 menit - Rp 250.000' },
    { label: 'Jadwal', value: 'Pilih tanggal & jam', ph: 1, hint: 'Sekarang  ·  selesai 15.50' },
    { label: 'Terapis', value: 'Laila (Tersedia 14.20)' },
    { label: 'Jumlah', qty: 1, value: rp(250000) },
    { label: 'Diskon', value: 'Member 15% (otomatis)', col: C.up },
  ]) + 12;
  iy += item(iy, 2, 'Body Scrub', [
    { label: 'Durasi', value: '60 menit - Rp 220.000' },
    { label: 'Aroma', value: 'Gayo Coffee (stok 4.250 gr)' },
    { label: 'Jadwal', value: 'Pilih tanggal & jam', ph: 1, hint: 'Sekarang  ·  selesai 15.20' },
    { label: 'Terapis', value: 'Rika (Tersedia 14.20)' },
    { label: 'Jumlah', qty: 1, value: rp(220000) },
    { label: 'Diskon', value: 'Member 15% (otomatis)', col: C.up },
  ]) + 12;
  item(iy, 3, 'Aromatherapy Oil Lavender 30 ml', [
    { label: 'Jumlah', qty: 2, value: rp(240000) },
    { label: 'Diskon', value: 'Tanpa diskon' },
  ]);
  }
  // scrollbar
  rect(L, 470, 0, 4, listH, '#F1F1F1', 2);
  rect(L, 470, state === 'atur' ? 4 : listH - 34, 4, state === 'atur' ? 180 : 30, '#CFCFCF', 2);

  // ---------- bagian bawah: ringkasan, pembayaran, tombol ----------
  const by = 104 + listH + 12;
  rect(P, 24, by - 6, 432, 1, C.line);
  // voucher = cara bayar, bukan diskon: pajak & service charge tetap dari harga penuh
  const total = V ? 404250 : 738623;
  const rows = V ? [['Subtotal', rp(350000), C.ink2], ['Service charge 5%', rp(17500), C.ink2], ['Pajak 10%', rp(36750), C.ink2]]
    : [['Subtotal', rp(710000), C.ink2], ['Diskon member', '-' + rp(70500), C.up], ['Service charge 5%', rp(31975), C.ink2], ['Pajak 10%', rp(67148), C.ink2]];
  rows.forEach(([l, v, col], i) => {
    text(P, 24, by + 6 + i * 22, l, 13, 'Regular', col);
    text(P, 256, by + 6 + i * 22, v, 13, 'Medium', col, { width: 200, align: 'right' });
  });
  const ty = by + 12 + rows.length * 22;
  text(P, 24, ty, 'Total', 16, 'SemiBold', C.ink);
  text(P, 216, ty - 4, rp(total), 20, 'SemiBold', C.ink, { width: 240, align: 'right' });

  let y = ty + 36;
  if (state === 'bayar') { // diskon transaksi tidak bisa digabung diskon member (PRD M13)
    text(P, 24, y + 8, 'Diskon transaksi', 13, 'Regular', C.mute);
    const d = frame(P, 'Diskon transaksi', 150, y, 306, 32, { fill: '#F4F4F4', cornerRadius: 10 });
    text(d, 12, 7, 'Tidak bisa digabung diskon member', 12, 'Regular', C.mute);
    y += 48;
  }
  // tombol metode bayar: klik = tambah baris pembayaran berisi sisa tagihan
  let mx = 24, my = y;
  // Voucher abu: member (tak bisa digabung) atau sudah ada 1 baris voucher (maks 1). Poin abu: bukan member.
  [['Tunai'], ['QRIS'], ['EDC BCA'], ['EDC Mandiri'], ['Transfer'], ['Voucher', state === 'bayar' || V], ['Poin', V]].forEach(([m, off]) => {
    const w = m.length * 8 + 34;
    if (mx + w > 456) { mx = 24; my += 38; }
    const b = frame(P, 'Metode / ' + m, mx, my, w, 30, { fill: off ? '#F4F4F4' : C.card, cornerRadius: 15, ...(off ? {} : { stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' }) });
    text(b, 0, 6, '+ ' + m, 12, 'Medium', off ? '#BDBDBD' : C.ink2, { width: w, align: 'center' });
    mx += w + 8;
  });
  y = my + 42;

  if (V) {
    const tolak = state === 'vtolak', hangus = state === 'vhangus';
    const val = hangus ? 500000 : 200000, pakai = Math.min(val, total);
    text(P, 24, y + 9, 'Voucher', 13, 'Medium', C.ink);
    const k = frame(P, 'Kode voucher', 104, y, 196, 36, { fill: C.card, cornerRadius: 10, stroke: tolak ? C.dn : C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
    text(k, 10, 9, tolak ? 'KEV-3MZP-8QTA' : hangus ? 'KEV-9XRT-2LWB' : 'KEV-7H2K-9PQM', 13, 'SemiBold', C.ink);
    const sc = frame(P, 'Scan QR', 308, y, 84, 36, { fill: C.priTint, cornerRadius: 10 });
    icon(sc, 8, 6, 'M3 3 H9 V5 H5 V9 H3 Z M15 3 H21 V9 H19 V5 H15 Z M3 15 H5 V19 H9 V21 H3 Z M19 15 H21 V21 H15 V19 H19 Z M3 11 H21 V13 H3 Z', C.pri);
    text(sc, 36, 9, 'Scan', 13, 'SemiBold', C.pri);
    icon(P, 432, y + 6, I.close, C.mute);
    y += 46;
    if (tolak) { // alasan penolakan dari urutan validasi (PRD M6)
      const e = frame(P, 'Voucher ditolak', 24, y, 432, 74, { fill: C.dnT, cornerRadius: 12 });
      text(e, 14, 9, 'Voucher tidak bisa dipakai', 13, 'SemiBold', C.dn);
      text(e, 14, 31, 'Sudah dipakai 12 Nov 2026 di Kimaya Experience Malang', 11, 'Regular', C.dn);
      text(e, 14, 49, 'Invoice KE-MLG-261112-0004', 11, 'Regular', C.dn);
      y += 86;
    } else {
      const r = frame(P, 'Voucher valid', 24, y, 432, 58, { fill: C.upT, cornerRadius: 12 });
      text(r, 14, 9, hangus ? 'Gift Voucher 500K  ·  Nominal' : 'Gift Voucher 200K  ·  Nominal', 13, 'SemiBold', C.up);
      text(r, 14, 31, 'Berlaku s/d 31 Des 2026  ·  semua cabang', 11, 'Regular', C.ink2);
      text(r, 250, 18, '-' + rp(pakai), 15, 'SemiBold', C.up, { width: 168, align: 'right' });
      y += 68;
    }
    if (hangus) {
      note(P, 24, y, 432, 72, `Nilai voucher ${rp(val)}, terpakai ${rp(pakai)}. Sisa ${rp(val - pakai)} hangus karena voucher sekali pakai. Informasikan ke customer sebelum simpan.`);
      y += 84;
    } else if (!tolak) {
      text(P, 24, y + 9, 'QRIS', 13, 'Medium', C.ink);
      const q = frame(P, 'Jumlah', 104, y, 140, 36, { fill: C.card, cornerRadius: 10, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
      text(q, 10, 9, rp(total - pakai), 13, 'SemiBold', C.ink);
      text(P, 256, y + 10, 'sisa tagihan', 12, 'Regular', C.mute);
      icon(P, 432, y + 6, I.close, C.mute);
      y += 50;
    }
    if (tolak) text(P, 24, y, '•  Pembayaran masih kurang ' + rp(total) + '.', 12, 'Medium', C.goldInk);
    else text(P, 24, y, 'Pembayaran pas.', 13, 'SemiBold', C.up);
  } else if (state === 'bayar') {
    text(P, 24, y - 4, 'Kode voucher tidak bisa dipakai bersama diskon member.', 11, 'Regular', C.mute);
    y += 20;
    const inp = (x, yy, w, v, lab) => {
      const f = frame(P, lab, x, yy, w, 36, { fill: C.card, cornerRadius: 10, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
      text(f, 10, 9, v, 13, 'SemiBold', C.ink);
    };
    text(P, 24, y + 9, 'Poin', 13, 'Medium', C.ink);
    inp(104, y, 140, rp(20000), 'Jumlah'); text(P, 256, y + 10, '1.000 poin', 12, 'Regular', C.mute);
    icon(P, 432, y + 6, I.close, C.mute);
    y += 46;
    text(P, 24, y + 9, 'Tunai', 13, 'Medium', C.ink);
    inp(104, y, 140, rp(718623), 'Jumlah'); inp(252, y, 140, rp(720000), 'Uang diterima');
    icon(P, 432, y + 6, I.close, C.mute);
    text(P, 252, y + 40, 'kembali ' + rp(1377), 11, 'Medium', C.up);
    y += 64;
    text(P, 24, y, 'Pembayaran pas.', 13, 'SemiBold', C.up);
    y += 28;
    const nt = frame(P, 'Catatan', 24, y, 432, 36, { fill: C.card, cornerRadius: 10, stroke: '#DADADA', strokeWeight: 1, strokeAlign: 'inside' });
    text(nt, 12, 9, 'Catatan (opsional)', 13, 'Regular', C.mute);
  } else {
    // alasan tombol Bayar belum aktif
    text(P, 24, y, '•  Pembayaran masih kurang ' + rp(total) + '.', 12, 'Medium', C.goldInk);
  }

  // tombol (selalu di dasar panel)
  const ok = ['bayar', 'vok', 'vhangus'].includes(state);
  const b1 = frame(P, 'Bayar nanti', 24, SH - 76, 180, 52, { fill: C.card, cornerRadius: 16, stroke: C.pri, strokeWeight: 1.5, strokeAlign: 'inside' });
  text(b1, 0, 8, 'Bayar nanti', 14, 'SemiBold', C.pri, { width: 180, align: 'center' });
  text(b1, 0, 28, '(masuk Agenda)', 11, 'Regular', C.mute, { width: 180, align: 'center' });
  const b2 = frame(P, 'Bayar & Simpan', 216, SH - 76, 240, 52, { fill: ok ? C.pri : '#C7D7F9', cornerRadius: 16 });
  text(b2, 0, 16, 'Bayar & Simpan', 15, 'SemiBold', '#FFFFFF', { width: 240, align: 'center' });
  return root;
}
