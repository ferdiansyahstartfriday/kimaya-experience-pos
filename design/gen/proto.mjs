// node proto.mjs -> pasang link prototype (klik = pindah layar) di dokumen FigCraft. Aman diulang: tiap hotspot dibersihkan dulu.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const ids = JSON.parse(readFileSync(join(dir, 'ids.json'), 'utf8').replace(/^\uFEFF/, ''));

const p = spawn('C:\\Program Files\\ArtCraft\\FigCraft\\figcraft-cli.exe', ['mcp', '--attach', '47800', '--timeout', '120']);
let buf = '', id = 0; const waiting = new Map();
p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); if (line.trim()) { const m = JSON.parse(line); waiting.get(m.id)?.(m); waiting.delete(m.id); } } });
const rpc = (method, params) => new Promise(res => { const my = ++id; waiting.set(my, res); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: my, method, params }) + '\n'); });
const call = async (name, args) => { const r = await rpc('tools/call', { name, arguments: args }); if (r.error || r.result?.isError) throw new Error(name + ': ' + JSON.stringify(r.error || r.result.content)); return r.result.content[0]?.text; };
const cmd = async (command, params) => JSON.parse(await call('run_command', { command, params }) || 'null');

// cari layer pertama di dalam root; q = {name} atau {text}. "Induk > anak" = cari anak di dalam induk.
const find = async (rootKey, q) => {
  let root = ids[rootKey];
  for (const part of q.split(' > ')) {
    const [k, v] = part.startsWith('text:') ? ['text', part.slice(5)] : ['name', part];
    const r = await cmd('node.find', { root, [k]: v, limit: 1 });
    if (!r?.ids?.length) throw new Error(`tidak ketemu: ${rootKey} / ${q}`);
    root = r.ids[0];
  }
  return root;
};

// [layar asal, hotspot, layar tujuan, pakai efek dissolve?]
const NAV = { Beranda: '01-beranda', Kasir: '02-kasir', Agenda: '03-agenda', Voucher: '04-voucher', Produk: '05-produk', Customer: '06-customer', Analitik: '07-analitik', Komisi: '08-komisi', Pengaturan: '09-pengaturan', 'Toko Online': '10-toko-pesanan', Layanan: '09c-layanan-varian', Terapis: '09f-pengaturan-terapis', Void: '09d-pengaturan-void' };
// Toko Online (PRD M15): tab utama + layar detail/modal
const TOKO_TAB = { Pesanan: '10-toko-pesanan', Produk: '10e-toko-produk', Kupon: '10g-toko-kupon', 'Keranjang tertinggal': '10i-toko-keranjang', Settlement: '10l-toko-settlement', 'Pengaturan toko': '10j-toko-pengaturan' };
const links = [
  ['02-kasir', 'Layanan / Traditional Massage', '02a-kasir-varian', 1],
  ['02a-kasir-varian', 'Modal varian > Varian / 90 menit', '02-kasir', 1],
  ['02a-kasir-varian', 'Modal varian > Tutup', '02-kasir', 1],
  ['02-kasir', 'Layanan / Body Scrub', '02b-kasir-pilihan', 1],
  ['02b-kasir-pilihan', 'Modal pilihan produk > Tambah', '02-kasir', 1],
  ['02b-kasir-pilihan', 'Modal pilihan produk > Kembali', '02-kasir', 1],
  ['02b-kasir-pilihan', 'Modal pilihan produk > Tutup', '02-kasir', 1],
  ['02-kasir', 'Metode / Tunai', '02c-kasir-bayar'],
  ['02c-kasir-bayar', 'Bayar & Simpan', '06b-faktur-detail'],
  ['02c-kasir-bayar', 'Bayar nanti', '03-agenda'],
  ['03-agenda', 'Agenda / Rina Wijaya', '03b-agenda-detail', 1],
  ['03b-agenda-detail', 'Panel detail agenda > Tutup', '03-agenda', 1],
  ['03b-agenda-detail', 'Panel detail agenda > Tombol / Bayar', '02c-kasir-bayar'],
  ['04-voucher', 'Tabel template > Aksi / Edit', '04b-voucher-form'],
  ['04-voucher', 'Template baru', '04b-voucher-form'],
  ['04b-voucher-form', 'Kembali / Voucher', '04-voucher'],
  ['04b-voucher-form', 'Tombol / Batal', '04-voucher'],
  ['04b-voucher-form', 'Tombol / Simpan perubahan', '04-voucher'],
  ['05-produk', 'Tabel produk > text:Coffee Body Scrub 200 gr', '05b-produk-detail'],
  ['05b-produk-detail', 'Kembali / Produk', '05-produk'],
  ['06-customer', 'Detail customer > text:24 Nov 2026', '06b-faktur-detail'],
  ['06b-faktur-detail', 'Kembali / Rina Wijaya', '06-customer'],
  ['07-analitik', 'Tab > text:Settlement', '07b-analitik-settlement'],
  ['07b-analitik-settlement', 'Tab > text:Laporan', '07-analitik'],
  ['09-pengaturan', 'Aksi / Edit', '09b-cabang-form', 1],
  ['09b-cabang-form', 'Modal edit cabang > Tutup', '09-pengaturan', 1],
  ['09b-cabang-form', 'Modal edit cabang > Tombol / Batal', '09-pengaturan', 1],
  ['09b-cabang-form', 'Modal edit cabang > Tombol / Simpan perubahan', '09-pengaturan', 1],
  // halaman detail gelombang 2
  ['02-kasir', 'Shift aktif', '02d-kasir-shift', 1],
  ['02d-kasir-shift', 'Modal tutup shift > Tutup', '02-kasir', 1],
  ['02d-kasir-shift', 'Modal tutup shift > Tombol / Batal', '02-kasir', 1],
  ['02d-kasir-shift', 'Modal tutup shift > Tombol / Tutup shift', '02-kasir', 1],
  ['03-agenda', 'Agenda baru', '03c-agenda-baru', 1],
  ['03c-agenda-baru', 'Panel agenda baru > Tutup', '03-agenda', 1],
  ['03c-agenda-baru', 'Panel agenda baru > Tombol / Batal', '03-agenda', 1],
  ['03c-agenda-baru', 'Panel agenda baru > Tombol / Simpan agenda', '03-agenda', 1],
  ['04-voucher', 'Tab > text:Cek voucher', '04c-voucher-cek'],
  ['04c-voucher-cek', 'Tab > text:Template', '04-voucher'],
  ['05-produk', 'Restock', '05c-produk-restock'],
  ['05b-produk-detail', 'Tombol / Restock', '05c-produk-restock'],
  ['05c-produk-restock', 'Kembali / Produk', '05-produk'],
  ['05c-produk-restock', 'Tombol / Batal', '05-produk'],
  ['05c-produk-restock', 'Tombol / Simpan restock', '05-produk'],
  ['06-customer', 'Customer baru', '06c-customer-baru', 1],
  ['06c-customer-baru', 'Modal customer baru > Tutup', '06-customer', 1],
  ['06c-customer-baru', 'Modal customer baru > Tombol / Batal', '06-customer', 1],
  ['06c-customer-baru', 'Modal customer baru > Tombol / Simpan customer', '06-customer', 1],
  ['01-beranda', 'text:Laporan harian', '07c-laporan-harian'],
  ['07-analitik', 'text:Laporan harian', '07c-laporan-harian'],
  ['07c-laporan-harian', 'Kembali / Analitik', '07-analitik'],
  ...[['Performa treatment & terapis', '07d-laporan-performa'], ['Log pergerakan stok', '07e-laporan-stok'], ['Saldo poin', '07f-laporan-poin']].flatMap(([t, k]) => [['07-analitik', 'text:' + t, k], [k, 'Kembali / Analitik', '07-analitik']]),
  ['08-komisi', 'text:Aturan komisi', '08b-komisi-aturan'],
  ['08b-komisi-aturan', 'Kembali / Komisi', '08-komisi'],
  // bayar pakai kode voucher: klik isian kode = ganti contoh (berhasil -> ditolak -> sisa hangus -> berhasil)
  ['02-kasir', 'Metode / Voucher', '02e-kasir-voucher'],
  ['02e-kasir-voucher', 'Kode voucher', '02f-kasir-voucher-tolak'],
  ['02f-kasir-voucher-tolak', 'Kode voucher', '02g-kasir-voucher-hangus'],
  ['02g-kasir-voucher-hangus', 'Kode voucher', '02e-kasir-voucher'],
  ['02e-kasir-voucher', 'Bayar & Simpan', '06b-faktur-detail'],
  ['02g-kasir-voucher-hangus', 'Bayar & Simpan', '06b-faktur-detail'],
  ['02e-kasir-voucher', 'Bayar nanti', '03-agenda'],
  ['02f-kasir-voucher-tolak', 'Bayar nanti', '03-agenda'],
  ['02g-kasir-voucher-hangus', 'Bayar nanti', '03-agenda'],
  // tab Kode voucher
  ['04-voucher', 'Tab > text:Kode voucher', '04d-voucher-kode'],
  ['04c-voucher-cek', 'Tab > text:Kode voucher', '04d-voucher-kode'],
  ['04d-voucher-kode', 'Tab > text:Template', '04-voucher'],
  ['04d-voucher-kode', 'Tab > text:Cek voucher', '04c-voucher-cek'],
  ['04d-voucher-kode', 'Aksi / Detail', '04c-voucher-cek'],
  // sub-menu Pengaturan: Persetujuan void, Membership & poin
  ...['09-pengaturan', '09c-layanan-varian', '09d-pengaturan-void', '09e-pengaturan-membership', '09f-pengaturan-terapis', '09h-pengaturan-akun', '09j-pengaturan-metode', '09k-pengaturan-diskon', '09l-pengaturan-alasan', '09m-pengaturan-wa'].flatMap(s => [
    ['Sub / Cabang & pajak', '09-pengaturan'], ['Sub / Layanan & varian', '09c-layanan-varian'], ['Sub / Persetujuan void', '09d-pengaturan-void'], ['Sub / Membership & poin', '09e-pengaturan-membership'],
    ['Sub / Terapis & jadwal', '09f-pengaturan-terapis'], ['Sub / Akun staf', '09h-pengaturan-akun'],
    ['Sub / Metode bayar', '09j-pengaturan-metode'], ['Sub / Tipe diskon', '09k-pengaturan-diskon'], ['Sub / Alasan pembatalan', '09l-pengaturan-alasan'], ['Sub / Template WhatsApp', '09m-pengaturan-wa'],
  ].filter(([, to]) => to !== s).map(([q, to]) => [s, q, to])),
  // modal terapis & akun
  ['09f-pengaturan-terapis', 'Aksi / Edit', '09g-terapis-form', 1],
  ['09f-pengaturan-terapis', 'Terapis baru', '09g-terapis-form', 1],
  ...['Tutup', 'Tombol / Batal', 'Tombol / Simpan perubahan'].map(b => ['09g-terapis-form', 'Modal edit terapis > ' + b, '09f-pengaturan-terapis', 1]),
  ['09h-pengaturan-akun', 'Akun baru', '09i-akun-form', 1],
  ...['Tutup', 'Tombol / Batal', 'Tombol / Simpan akun'].map(b => ['09i-akun-form', 'Modal akun baru > ' + b, '09h-pengaturan-akun', 1]),
  // Toko Online
  ...Object.values(TOKO_TAB).flatMap(s => Object.entries(TOKO_TAB).filter(([, to]) => to !== s).map(([t, to]) => [s, 'Tab > text:' + t, to])),
  ['10-toko-pesanan', 'Tabel pesanan > Aksi / Detail', '10b-toko-pesanan-cek'],
  ['10-toko-pesanan', 'Tabel pesanan > text:KO-261127-0030', '10d-toko-aktivasi'],
  ['10b-toko-pesanan-cek', 'Kembali / Pesanan', '10-toko-pesanan'],
  ['10b-toko-pesanan-cek', 'Tombol / Tandai lunas manual', '10c-toko-lunas-manual', 1],
  ['10b-toko-pesanan-cek', 'Aksi / Pilih', '10c-toko-lunas-manual', 1],
  ...['Tutup', 'Tombol / Batal'].map(b => ['10c-toko-lunas-manual', 'Modal lunas manual > ' + b, '10b-toko-pesanan-cek', 1]),
  ['10c-toko-lunas-manual', 'Modal lunas manual > Tombol / Tandai lunas', '10-toko-pesanan', 1],
  ['10d-toko-aktivasi', 'Kembali / Pesanan', '10-toko-pesanan'],
  ['10e-toko-produk', 'Aksi / Edit', '10f-toko-produk-form'],
  ['10e-toko-produk', 'Tombol / + Produk baru', '10f-toko-produk-form'],
  ['10e-toko-produk', 'Tombol / Buat dari template', '10k-toko-dari-template', 1],
  ...['Tutup', 'Tombol / Batal'].map(b => ['10k-toko-dari-template', 'Modal buat dari template > ' + b, '10e-toko-produk', 1]),
  ['10k-toko-dari-template', 'Modal buat dari template > Tombol / Buat 2 produk', '10f-toko-produk-form', 1],
  ...['Kembali / Produk', 'Tombol / Batal', 'Tombol / Simpan perubahan'].map(b => ['10f-toko-produk-form', b, '10e-toko-produk']),
  ['10g-toko-kupon', 'Aksi / Edit', '10h-toko-kupon-form', 1],
  ['10g-toko-kupon', 'Tombol / + Kupon baru', '10h-toko-kupon-form', 1],
  ...['Tutup', 'Tombol / Batal', 'Tombol / Simpan kupon'].map(b => ['10h-toko-kupon-form', 'Modal kupon > ' + b, '10g-toko-kupon', 1]),
];
// sidebar: hanya layar tanpa lapisan gelap (layar modal ditutup lewat tombolnya)
for (const s of ['01-beranda', '02-kasir', '02c-kasir-bayar', '02e-kasir-voucher', '02f-kasir-voucher-tolak', '02g-kasir-voucher-hangus', '03-agenda', '04-voucher', '04b-voucher-form', '04c-voucher-cek', '04d-voucher-kode', '05-produk', '05b-produk-detail', '05c-produk-restock', '06-customer', '06b-faktur-detail', '07-analitik', '07b-analitik-settlement', '07c-laporan-harian', '07d-laporan-performa', '07e-laporan-stok', '07f-laporan-poin', '08-komisi', '08b-komisi-aturan', '09-pengaturan', '09c-layanan-varian', '09d-pengaturan-void', '09e-pengaturan-membership', '09f-pengaturan-terapis', '09h-pengaturan-akun', '09j-pengaturan-metode', '09k-pengaturan-diskon', '09l-pengaturan-alasan', '09m-pengaturan-wa', '10-toko-pesanan', '10b-toko-pesanan-cek', '10d-toko-aktivasi', '10e-toko-produk', '10f-toko-produk-form', '10g-toko-kupon', '10i-toko-keranjang', '10j-toko-pengaturan', '10l-toko-settlement'])
  for (const [label, dest] of Object.entries(NAV)) if (dest !== s) links.push([s, 'Sidebar > Nav / ' + label, dest, 0, true]);

await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'proto', version: '1' } });
p.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
try {
  let ok = 0;
  for (const [from, q, to, fade, optional] of links) {
    const hot = await find(from, q).catch(e => { if (optional) return null; throw e; });
    if (!hot) continue; // menu yang memang tidak ada untuk role itu (mis. CS tanpa Komisi)
    await cmd('proto.interaction.clear', { ids: [hot] });
    await cmd('proto.interaction.add', { id: hot, trigger: { type: 'onClick' }, action: { type: 'navigate', dest: ids[to] }, transition: { type: fade ? 'dissolve' : 'instant' }, durationMs: 200 });
    ok++;
  }
  for (const [start, name] of [['01-beranda', 'Admin - mulai dari Beranda'], ['02-kasir', 'CS - alur Kasir'], ['10-toko-pesanan', 'Admin - Toko Online']]) {
    await cmd('proto.flow.remove', { start: ids[start] }).catch(() => {});
    await cmd('proto.flow.add', { start: ids[start], name });
  }
  await call('save_file', { path: join(dir, '..', 'kimaya-experience-pos.figcraft').replace(/\\/g, '/') });
  console.log('link terpasang:', ok);
} finally { p.stdin.end(); p.kill(); }
