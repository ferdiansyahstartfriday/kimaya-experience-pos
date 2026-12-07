// Klien MCP stdio kecil ke FigCraft (app dibuka: figcraft.exe --control 47800 --automation-write-root <design>).
// Port 47800 sengaja beda dari Kimaya POS (47800) supaya dua file bisa terbuka bersamaan.
import { spawn } from 'node:child_process';
export const PORT = '47800';
export async function connect() {
  const p = spawn('C:\\Program Files\\ArtCraft\\FigCraft\\figcraft-cli.exe', ['mcp', '--attach', PORT, '--timeout', '120']);
  let buf = '', id = 0; const waiting = new Map();
  p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); if (!line.trim()) continue; const m = JSON.parse(line); waiting.get(m.id)?.(m); waiting.delete(m.id); } });
  const rpc = (method, params) => new Promise(res => { const my = ++id; waiting.set(my, res); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: my, method, params }) + '\n'); });
  await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'hai', version: '1' } });
  p.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  // call() lempar error kalau tool gagal, kembalikan teks hasil
  const call = async (name, args) => { const r = await rpc('tools/call', { name, arguments: args }); if (r.error || r.result?.isError) throw new Error(name + ': ' + JSON.stringify(r.error || r.result.content)); return r.result.content[0]?.text; };
  return { rpc, call, close: () => { p.stdin.end(); p.kill(); } };
}
