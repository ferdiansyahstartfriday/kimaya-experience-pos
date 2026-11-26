// Render ../../prd.md (Markdown + Mermaid) menjadi PDF A4 lewat Chrome headless.
// Pakai: node build.mjs   -> ../../PRD_Kimaya-Experience-POS.pdf
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { Marked } from 'marked';
import puppeteer from 'puppeteer-core';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const md = readFileSync(join(root, 'prd.md'), 'utf8');
const toc = [];
const marked = new Marked({
  renderer: {
    code({ text, lang }) {
      return lang === 'mermaid'
        ? `<figure class="diagram"><pre class="mermaid">${esc(text)}</pre></figure>`
        : `<pre class="code"><code>${esc(text)}</code></pre>`;
    },
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens);
      const id = slug(html);
      if (depth === 2 || depth === 3) toc.push({ depth, id, html });
      return `<h${depth} id="${id}">${html}</h${depth}>`;
    },
  },
});

// Judul dan tabel metadata di atas file dipindah ke sampul.
const body = marked.parse(md.replace(/^# .*\n+(\|[^\n]*\n)+/, ''));
const head = md.match(/^# .*\n+((?:\|[^\n]*\n)+)/)[1]; // hanya tabel metadata di atas file
const meta = Object.fromEntries([...head.matchAll(/^\| (Versi|Tanggal|Status|Menggantikan|Stack) \| (.+?) \|$/gm)].map((m) => [m[1], m[2]]));

const tocHtml = toc
  .map((t) => `<li class="l${t.depth}"><a href="#${t.id}">${t.html}</a></li>`)
  .join('');

const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>PRD Kimaya Experience POS</title>
<style>
@page { size: A4; margin: 18mm 16mm 20mm; }
:root { --ink:#2b2420; --muted:#7a6d64; --accent:#785841; --soft:#f8f1ec; --line:#e6dbd2; }
* { box-sizing: border-box; }
body { font-family: "Segoe UI", Arial, sans-serif; color: var(--ink); font-size: 10pt; line-height: 1.55; margin: 0; }
.cover { height: 257mm; display: flex; flex-direction: column; justify-content: center; page-break-after: always; border-left: 6px solid var(--accent); padding-left: 14mm; }
.cover .kicker { color: var(--accent); letter-spacing: .18em; text-transform: uppercase; font-size: 9pt; font-weight: 600; }
.cover h1 { font-size: 34pt; line-height: 1.1; margin: 6mm 0 3mm; }
.cover .sub { font-size: 13pt; color: var(--muted); margin-bottom: 14mm; }
.cover table { width: auto; border: 0; }
.cover td { border: 0; padding: 1.5mm 8mm 1.5mm 0; font-size: 10pt; }
.cover td:first-child { color: var(--muted); }
.toc { page-break-after: always; }
.toc h2 { border: 0; margin-top: 0; }
.toc ul { list-style: none; padding: 0; margin: 0; }
.toc li { padding: 1.2mm 0; border-bottom: 1px dotted var(--line); }
.toc li.l3 { padding-left: 7mm; font-size: 9pt; color: var(--muted); }
.toc a { color: inherit; text-decoration: none; }
h2 { font-size: 17pt; color: var(--accent); border-bottom: 2px solid var(--line); padding-bottom: 2mm; margin: 0 0 4mm; page-break-before: always; }
h3 { font-size: 12.5pt; margin: 7mm 0 2.5mm; page-break-after: avoid; }
h4 { font-size: 11pt; margin: 5mm 0 2mm; }
p, ul, ol { margin: 0 0 3mm; }
li { margin-bottom: 1mm; }
strong { color: #1d1714; }
code { font-family: Consolas, monospace; font-size: 8.8pt; background: var(--soft); padding: .3mm 1.2mm; border-radius: 1mm; }
table { width: 100%; border-collapse: collapse; margin: 2mm 0 4mm; font-size: 9pt; page-break-inside: auto; }
tr { page-break-inside: avoid; }
th { background: var(--soft); color: var(--accent); text-align: left; font-weight: 600; }
th, td { border: 1px solid var(--line); padding: 1.6mm 2.2mm; vertical-align: top; }
hr { display: none; }
p > strong:only-child { display: block; margin-top: 5mm; page-break-after: avoid; color: var(--accent); }
.diagram { margin: 2mm 0 6mm; padding: 4mm; border: 1px solid var(--line); border-radius: 2mm; background: #fffdfb; text-align: center; page-break-inside: avoid; }
.diagram svg { max-width: 100% !important; max-height: 232mm; height: auto; }
.mermaid { margin: 0; font-family: inherit; }
.err { color: #b42318; text-align: left; white-space: pre-wrap; font-size: 8pt; }
</style></head><body>
<section class="cover">
  <div class="kicker">Product Requirements Document</div>
  <h1>Kimaya Experience POS</h1>
  <div class="sub">Sistem kasir multi-cabang pengganti Zenwel untuk spa &amp; wellness</div>
  <table>${Object.entries(meta).map(([k, v]) => `<tr><td>${k}</td><td>${marked.parseInline(v)}</td></tr>`).join('')}</table>
</section>
<section class="toc"><h2 id="toc">Daftar Isi</h2><ul>${tocHtml}</ul></section>
${body}
<script src="${pathToFileURL(join(here, 'node_modules/mermaid/dist/mermaid.min.js')).href}"></script>
<script>
mermaid.initialize({
  startOnLoad: false, securityLevel: 'loose', theme: 'base',
  themeVariables: {
    fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: '14px',
    primaryColor: '#f8f1ec', primaryBorderColor: '#785841', primaryTextColor: '#2b2420',
    secondaryColor: '#f2ebdf', tertiaryColor: '#ffffff', lineColor: '#8a6a52',
    clusterBkg: '#fcf8f5', clusterBorder: '#d9c8bb', edgeLabelBackground: '#ffffff',
    actorBkg: '#f8f1ec', actorBorder: '#785841', noteBkgColor: '#f2ebdf', noteBorderColor: '#c9b29f'
  },
  flowchart: { htmlLabels: true, curve: 'basis', padding: 12 },
  er: { fontSize: 13, useMaxWidth: true },
  sequence: { useMaxWidth: true }
});
mermaid.run({ querySelector: '.mermaid', suppressErrors: false })
  .then(() => { window.__done = 'ok'; })
  .catch((e) => { window.__done = 'err:' + (e && e.message || e); });
</script>
</body></html>`;

const htmlPath = join(here, 'prd.html');
writeFileSync(htmlPath, html);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  await page.waitForFunction('window.__done', { timeout: 120000 });
  const status = await page.evaluate(() => window.__done);
  const total = await page.$$eval('pre.mermaid', (els) => els.length);
  const rendered = await page.$$eval('pre.mermaid svg', (els) => els.length);
  console.log(`mermaid: ${status}, ${rendered}/${total} diagram`);
  if (status !== 'ok' || rendered !== total) process.exitCode = 1;
  const out = join(root, 'PRD_Kimaya-Experience-POS.pdf');
  await page.pdf({
    path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="width:100%;font-size:8px;color:#9a8b80;padding:0 16mm;display:flex;justify-content:space-between;font-family:Segoe UI,Arial"><span>PRD Kimaya Experience POS v1.0</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
  });
  console.log('PDF:', out);
} finally {
  await browser.close();
}
