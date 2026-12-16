// Render one infinite-iq Three.js insert deterministically
// (headless Chromium, software GL). Adapted from three-eye-v2/render.mjs.
//
// Usage:
//   node render.mjs --insert brain [--out DIR] [--frames a-b|1,2,3]
//                   [--times t1,t2,...] [--fps N] [--config config.json]
//                   [--quality 92] [--resume]
//   node render.mjs --config configs/insert1.json --out insert1-frames --resume
//
// --insert brain|memory|chess|invention|city (or config.insert).
// Default config: configs/insert<N>.json for the chosen insert
// (PLAN durations until build_episode.py locks them from words.json).
// Default out: insert<N>-frames. --times = QA stills t<seconds>.jpg.
// RESUME=1 also works. Never run while another render is going (4 cores).
import { chromium } from '/home/hatch/workspace/bench-dof/node_modules/playwright/index.mjs';
import http from 'http'; import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const INSERT_NO = { brain: 1, memory: 2, chess: 3, invention: 4, city: 5 };
const args = process.argv.slice(2);
const opt = { quality: '92', resume: !!process.env.RESUME };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--resume') opt.resume = true;
  else if (a.startsWith('--')) opt[a.slice(2)] = args[++i];
  else if (!opt.frames) opt.frames = a;           // positional frame spec
  else opt.out = a;
}

let cfg = {};
const cfgPath = opt.config ||
  (opt.insert && INSERT_NO[opt.insert]
    ? path.join(here, 'configs', `insert${INSERT_NO[opt.insert]}.json`) : null);
if (cfgPath) cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
if (opt.insert) cfg.insert = opt.insert;
if (opt.fps) cfg.fps = +opt.fps;
if (!cfg.insert || !INSERT_NO[cfg.insert]) {
  console.error('need --insert brain|memory|chess|invention|city ' +
    '(or --config with "insert")');
  process.exit(2);
}
const outdir = path.resolve(opt.out || path.join(here, `insert${INSERT_NO[cfg.insert]}-frames`));
fs.mkdirSync(outdir, { recursive: true });

const root = path.join(here, 'web');
const mime = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = http.createServer((q, s) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise(r => srv.on('listening', r));

const b = await chromium.launch({ args: ['--use-gl=egl', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
pg.on('console', m => console.log('PAGE', m.text()));
pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html`);
await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });

const dur = await pg.evaluate(c => window.setConfig(c), cfg);
const fps = await pg.evaluate(() => window.getConfig().fps);
console.log(`insert ${cfg.insert}: duration ${dur.toFixed(2)}s @ ${fps}fps = ${Math.round(dur * fps)} frames`);

let jobs = []; // {file, frame} or {file, time}
if (opt.times) {
  jobs = opt.times.split(',').map(Number).map(t => ({
    file: path.join(outdir, `t${t.toFixed(2).replace('.', '_')}.jpg`), time: t }));
} else {
  let frames = [];
  const spec = opt.frames || `0-${Math.round(dur * fps) - 1}`;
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
  if (done % 60 === 0) console.log(`${done}/${jobs.length}  ${((Date.now() - t0) / done / 1000).toFixed(2)} s/frame`);
}
console.log(`done ${done} frames, ${done ? ((Date.now() - t0) / done / 1000).toFixed(3) : 0} s/frame -> ${outdir}`);
await b.close(); srv.close();
