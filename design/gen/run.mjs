// node run.mjs 02-kasir  -> gambar layar dari 02-kasir.mjs di FigCraft (app --control 47800),
// hapus versi lamanya, simpan .figcraft, ekspor ../02-kasir.png. id layar dicatat di ids.json.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const key = process.argv[2];
const { cmds } = await import('./lib.mjs');
await import(`./${key}.mjs`);

const idsFile = join(dir, 'ids.json');
const ids = existsSync(idsFile) ? JSON.parse(readFileSync(idsFile, 'utf8').replace(/^﻿/, '')) : {};
const p = spawn('C:\\Program Files\\ArtCraft\\FigCraft\\figcraft-cli.exe', ['mcp', '--attach', '47800', '--timeout', '120']);
let buf = '', id = 0; const waiting = new Map();
p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line.trim()) continue; const m = JSON.parse(line); waiting.get(m.id)?.(m); waiting.delete(m.id); } });
const rpc = (method, params) => new Promise(res => { const my = ++id; waiting.set(my, res); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: my, method, params }) + '\n'); });
const call = async (name, args) => { const r = await rpc('tools/call', { name, arguments: args }); if (r.error || r.result?.isError) throw new Error(name + ': ' + JSON.stringify(r.error || r.result.content)); return r.result.content[0]?.text; };

await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'run', version: '1' } });
p.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
try {
  // argumen tambahan = key layar lama yang dibuang: node run.mjs 02c-kasir-bayar 02b-kasir-bayar
  for (const k of [key, ...process.argv.slice(3)]) if (ids[k]) { await call('run_command', { command: 'edit.delete', params: { ids: [ids[k]] } }).catch(() => {}); if (k !== key) delete ids[k]; }
  const res = JSON.parse(await call('batch', { label: key, commands: cmds }));
  ids[key] = res[0].id ?? res[0].ids[0]; // langkah pertama: node.create (id) atau edit.duplicate (ids)
  writeFileSync(idsFile, JSON.stringify(ids, null, 2));
  await call('save_file', { path: join(dir, '..', 'kimaya-experience-pos.figcraft').replace(/\\/g, '/') });
  const png = join(dir, '..', key + '.png').replace(/\\/g, '/');
  await call('export', { ids: [ids[key]], format: 'png', scale: 1, path: png });
  console.log(key, 'ok, id', ids[key], 'nodes', cmds.length, '->', png);
} finally { p.stdin.end(); p.kill(); }
