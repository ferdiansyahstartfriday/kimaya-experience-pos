// node run.mjs m03-beranda [kunci-lama...] -> gambar layar dari m03-beranda.mjs di FigCraft (port 47800),
// hapus versi lamanya (id di ids.json), simpan ../kimaya-member.figcraft, ekspor ../png/<key>.png (skala 2).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect } from './fc.mjs';
const dir = dirname(fileURLToPath(import.meta.url));
const key = process.argv[2];
const { cmds, tail } = await import('./lib.mjs');
await import(`./${key}.mjs`);
cmds.push(...tail);

const idsFile = join(dir, 'ids.json');
const ids = existsSync(idsFile) ? JSON.parse(readFileSync(idsFile, 'utf8')) : {};
const fc = await connect();
try {
  const aktif = JSON.parse(await fc.call('run_command', { command: 'doc.list', params: {} })).find(d => d.active);
  if (aktif?.name !== 'kimaya-member') throw new Error('dokumen aktif ' + aktif?.name + ', bukan kimaya-member: batal');
  for (const k of [key, ...process.argv.slice(3)]) if (ids[k]) { await fc.call('run_command', { command: 'edit.delete', params: { ids: [ids[k]] } }).catch(() => {}); if (k !== key) delete ids[k]; }
  const res = JSON.parse(await fc.call('batch', { label: key, commands: cmds }));
  ids[key] = res[0].id ?? res[0].ids[0];
  writeFileSync(idsFile, JSON.stringify(ids, null, 2));
  const out = join(dir, '..').split('\\').join('/');
  await fc.call('save_file', { path: out + '/kimaya-member.figcraft' });
  await fc.call('export', { ids: [ids[key]], format: 'png', scale: 2, path: `${out}/png/${key}.png` });
  console.log(key, 'ok, id', ids[key], 'nodes', cmds.length);
} finally { fc.close(); }
