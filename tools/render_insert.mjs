#!/usr/bin/env node
// Generic deterministic Three.js insert renderer (headless Chromium).
// Usage:
//   node tools/render_insert.mjs episodes/<ep>/web/index.html \
//     --config episodes/<ep>/configs/insert1.json --out episodes/<ep>/frames
//   node tools/render_insert.mjs <page> --config <cfg> --times 1,5,10 --out qa
// Page must expose window.ready, window.setConfig(cfg)->duration,
// window.renderTime(t), window.renderFrame(f), window.getConfig().
// Requires: npm install (playwright devDep) + npx playwright install chromium
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';

const args = process.argv.slice(2);
const opt = { quality: '92' }; let page = null;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--resume') opt.resume = true;
  else if (a.startsWith('--')) opt[a.slice(2)] = args[++i];
  else if (!page) page = a;
}
if (!page || !opt.config || !opt.out) {
  console.error('usage: node tools/render_insert.mjs <web/index.html> --config <cfg.json> --out <dir> [--times t,t] [--frames a-b] [--resume]');
  process.exit(2);
}
const cfg = JSON.parse(fs.readFileSync(opt.config, 'utf8'));
const root = path.dirname(path.resolve(page));
const outdir = path.resolve(opt.out);
fs.mkdirSync(outdir, { recursive: true });
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, s) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    s.writeHead(404); return s.end();
  }
  s.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise(r => srv.on('listening', r));

const b = await chromium.launch({ args: ['--use-gl=egl', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
pg.on('console', m => { if (!m.text().includes('deprecated')) console.log('PAGE', m.text()); });
pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/${path.basename(page)}`);
await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });
const dur = await pg.evaluate(c => window.setConfig(c), cfg);
const fps = await pg.evaluate(() => window.getConfig().fps || 30);
console.log(`duration ${dur.toFixed(2)}s @ ${fps}fps = ${Math.round(dur * fps)} frames`);

let jobs = [];
if (opt.times) {
  jobs = opt.times.split(',').map(Number).map(t => ({
    file: path.join(outdir, `t${t.toFixed(2).replace('.', '_')}.jpg`), time: t }));
} else {
  const spec = opt.frames || `0-${Math.round(dur * fps) - 1}`;
  const frames = [];
  for (const part of spec.split(',')) {
    if (part.includes('-')) { const [a, bb] = part.split('-').map(Number); for (let f = a; f <= bb; f++) frames.push(f); }
    else frames.push(+part);
  }
  jobs = frames.map(f => ({ file: path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`), frame: f }));
}
const t0 = Date.now(); let done = 0;
for (const job of jobs) {
  if (opt.resume && fs.existsSync(job.file)) continue;
  if (job.time !== undefined) await pg.evaluate(t => window.renderTime(t), job.time);
  else await pg.evaluate(f => window.renderFrame(f), job.frame);
  await pg.screenshot({ path: job.file, type: 'jpeg', quality: +opt.quality });
  done++;
  if (done % 60 === 0) console.log(`${done}/${jobs.length} ${((Date.now() - t0) / done / 1000).toFixed(2)} s/frame`);
}
console.log(`done ${done}/${jobs.length}, ${done ? ((Date.now() - t0) / done / 1000).toFixed(3) : 0} s/frame -> ${outdir}`);
await b.close(); srv.close();
