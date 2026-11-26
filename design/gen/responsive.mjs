// node responsive.mjs [key...] -> pasang constraints di semua layer tiap layar (default: semua layar di ids.json),
// supaya layar ikut melar dari 1440x810 ke layar lebih besar (mis. 1920x1080). Aman diulang.
// Urutan pipeline: run.mjs -> responsive.mjs -> proto.mjs
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const ids = JSON.parse(readFileSync(join(dir, 'ids.json'), 'utf8').replace(/^\uFEFF/, ''));

// ponytail: aturan dari posisi/ukuran, bukan per-modul. Elemen yang salah tebak -> tambah pola nama di FIXED/khusus.
const FIXED = /^(Tab\b|Segmen|badge|Aksi|Halaman|Tombol|Filter|icon|Checkbox|Tutup|Kembali|Cari|Scan|Prioritas|Pilih|Sub \/|Metode \/|Toast|Shift aktif|Ekspor|Jumlah|Input kode|QR)/;
export function rule(n, p, isRoot) {
  const pw = p.width, ph = p.height, L = n.x, T = n.y, B = ph - (n.y + n.height);
  const txt = n.type === 'TEXT', fixed = txt || FIXED.test(n.name);
  if (n.name === 'Konten') return ['leftRight', 'topBottom'];
  if (/^Modal/.test(n.name)) return ['center', 'center'];
  const sib = p.children || [];
  // baris daftar: ada saudara di atasnya dengan x dan tinggi sama -> tetap ikut atas, jangan lepas ke bawah
  const same = s => n.type === 'TEXT' ? s.fontSize === n.fontSize && s.fontStyle === n.fontStyle : s.name.split(' / ')[0] === n.name.split(' / ')[0];
  const listItem = !/^Halaman/.test(n.name) && sib.some(s => s !== n && s.type === n.type && same(s) && Math.abs(s.x - n.x) <= 2 && Math.abs(s.height - n.height) <= 1 && s.y < n.y && n.y - s.y <= 140);
  if (/^(Panel|Keranjang)/.test(n.name)) return ['right', 'topBottom'];
  let h;
  if (p.name === 'Sidebar') return ['left', n.y > ph - 120 ? 'bottom' : 'top']; // profil tetap di bawah
  if (/^Halaman/.test(n.name) && n.x > pw / 2) h = 'right';                  // tombol pager rapat kanan
  else if (/^Kalender/.test(p.name)) h = 'scale';                                // kolom terapis ikut melebar
  else if (n.width >= pw - 64 && L <= 40) h = 'leftRight';                  // bar penuh: stripe, header tabel, garis
  else if (p.theadY != null && n.y >= p.theadY - 2 && B > 40 && L >= 40) h = 'scale'; // kolom tabel melebar rata
  else if (!fixed && n.width >= 200 && !(isRoot && T < 70)) h = 'scale';    // kartu/blok konten
  else if (txt && n.textAutoResize === 'height' && n.width >= pw / 2) h = 'leftRight';
  else if (txt && sib.some(s => s.type === 'FRAME' && s.width >= 200 && !FIXED.test(s.name) && Math.abs(s.x - n.x) <= 2 && s.y > n.y && s.y - (n.y + n.height) < 12)) h = 'scale'; // label form ikut kotaknya
  else {
    const a = txt && n.textAlign === 'right' ? n.x + n.width : txt && n.textAlign === 'center' ? n.x + n.width / 2 : n.x;
    h = a < pw / 3 ? 'left' : a > (2 * pw) / 3 ? 'right' : 'center';
  }
  let v;
  if (n.height >= ph - 64 && T <= 40) v = 'topBottom';                      // sidebar, overlay, kolom setinggi layar
  else if (!fixed && n.height >= 120 && B <= 40 && (isRoot || n.height >= ph / 2)) v = 'topBottom'; // kartu paling bawah ikut memanjang
  else if (listItem) v = 'top';
  else if (B <= 40) v = 'bottom';                                           // pager, frame Footer, tombol bawah
  else v = 'top';
  return [h, v];
}

const p = spawn('C:\\Program Files\\ArtCraft\\FigCraft\\figcraft-cli.exe', ['mcp', '--attach', '47800', '--timeout', '120']);
let buf = '', id = 0; const waiting = new Map();
p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); if (line.trim()) { const m = JSON.parse(line); waiting.get(m.id)?.(m); waiting.delete(m.id); } } });
const rpc = (method, params) => new Promise(res => { const my = ++id; waiting.set(my, res); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: my, method, params }) + '\n'); });
const call = async (name, args) => { const r = await rpc('tools/call', { name, arguments: args }); if (r.error || r.result?.isError) throw new Error(name + ': ' + JSON.stringify(r.error || r.result.content)); return r.result.content[0]?.text; };

await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'responsive', version: '1' } });
p.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
try {
  const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ids).filter(k => k !== '00-komponen');
  for (const key of keys) {
    let root = JSON.parse(await call('get_node', { id: ids[key], depth: 1 }));
    // isi layar (selain sidebar, lapisan gelap, modal, panel kanan) dibungkus frame Konten: skala dihitung dari area konten,
    // jadi kolom kiri tetap sejajar judul dan kolom kanan tetap mepet tepi kanan.
    if (!root.children.some(c => c.name === 'Konten')) {
      const keep = c => c.name === 'Sidebar' || /^(Modal|Panel|Keranjang)/.test(c.name) || (c.width >= root.width - 1 && c.height >= root.height - 1);
      const inside = root.children.filter(c => !keep(c)).map(c => c.id);
      const r = JSON.parse(await call('run_command', { command: 'object.frameSelection', params: { ids: inside, name: 'Konten' } }));
      const kid = r?.id ?? r?.ids?.[0];
      await call('run_command', { command: 'node.set', params: { ids: [kid], props: { fill: 'none', clip: false } } });
      const low = root.children.findIndex(c => !keep(c)); // Konten di urutan lapisan semula (di bawah overlay/modal)
      await call('run_command', { command: 'node.reparent', params: { ids: [kid], parent: root.id, index: low } });
    }
    root = JSON.parse(await call('get_node', { id: ids[key], depth: 30 }));
    const groups = new Map(); // "h|v" -> [ids], satu node.set per pasangan
    const walk = (par, isRoot) => (par.theadY = (par.children || []).find(c => c.type === 'RECTANGLE' && c.name === 'Header tabel')?.y, par.children || []).forEach(c => {
      const k = rule(c, par, isRoot).join('|');
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(c.id);
      if (c.children) walk(c, c.name === 'Konten');
    });
    walk(root, true);
    const commands = [...groups].map(([k, list]) => { const [horizontal, vertical] = k.split('|'); return { command: 'node.set', params: { ids: list, props: { constraints: { horizontal, vertical } } } }; });
    await call('batch', { label: 'responsive ' + key, commands });
    console.log(key, [...groups].map(([k, l]) => `${k}:${l.length}`).join(' '));
  }
  await call('run_command', { command: 'proto.settings', params: { responsive: true } });
  await call('save_file', { path: join(dir, '..', 'kimaya-experience-pos.figcraft').replace(/\\/g, '/') });
} finally { p.stdin.end(); p.kill(); }
