// VFX preset test: render stills headless + determinism proof.
// Sequential only (one Chromium, one page). Run from animation-studio/:
//   node three-kit/vfx-test/run.mjs
// Frames -> three-kit/vfx-test/frames/. Exit 1 if determinism fails.
import { chromium } from '/home/hatch/workspace/bench-dof/node_modules/playwright/index.mjs';
import http from 'http'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import { fileURLToPath } from 'url';

const studio = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const framesDir = path.join(studio, 'three-kit/vfx-test/frames');
fs.mkdirSync(framesDir, { recursive: true });
const mime = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = http.createServer((q, s) => {
  const p = path.join(studio, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(studio) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    s.writeHead(404); return s.end();
  }
  s.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise(r => srv.on('listening', r));
const base = `http://localhost:${srv.address().port}`;

const b = await chromium.launch({ args: ['--use-gl=egl', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
const errors = [];
pg.on('pageerror', e => errors.push(e.message));
await pg.goto(`${base}/three-kit/vfx-test/index.html`);
await pg.waitForFunction(() => window.ready, null, { timeout: 30000 });

async function shot(preset, t, file, seed = 7) {
  const t0 = Date.now();
  await pg.evaluate(([p, s]) => window.setup(p, s), [preset, seed]);
  await pg.evaluate(tt => window.renderAt(tt), t);
  const buf = await pg.screenshot({ type: 'png' });
  if (file) fs.writeFileSync(path.join(framesDir, file), buf);
  const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
  console.log(`${preset.padEnd(7)} t=${t.toFixed(2)} seed=${seed} ${String(Date.now() - t0).padStart(5)}ms sha256:${sha} ${file || ''}`);
  return sha;
}

for (const p of ['plume', 'sparks', 'smoke', 'trail', 'combo'])
  await shot(p, 1.2, `${p}-t1.2.png`);

// Determinism 1: cold seek to t=1.2 twice (rebuild+replay each time)
const a1 = await shot('combo', 1.2, null);
const a2 = await shot('combo', 1.2, null);
// Determinism 2: sequential frames 0..36 @30fps vs one cold seek to 1.2
await pg.evaluate(() => window.setup('combo', 7));
for (let f = 0; f <= 36; f++) await pg.evaluate(tt => window.renderAt(tt), f / 30);
const seqBuf = await pg.screenshot({ type: 'png' });
const seqSha = crypto.createHash('sha256').update(seqBuf).digest('hex').slice(0, 16);
console.log(`combo   sequential 0..36f sha256:${seqSha}`);
// Determinism 3: seek forward past, then BACK to 1.2 (rebuild+replay)
await pg.evaluate(tt => window.renderAt(tt), 2.0);
await pg.evaluate(tt => window.renderAt(tt), 1.2);
const backBuf = await pg.screenshot({ type: 'png' });
const backSha = crypto.createHash('sha256').update(backBuf).digest('hex').slice(0, 16);
console.log(`combo   fwd-to-2.0-then-back sha256:${backSha}`);
// Different seed must differ (seed actually drives the sim)
const other = await shot('combo', 1.2, null, 99);

const checks = [
  ['cold seek twice identical', a1 === a2],
  ['sequential == cold seek', seqSha === a1],
  ['backwards seek == cold seek', backSha === a1],
  ['different seed differs', other !== a1],
  ['no page errors', errors.length === 0],
];
let fail = 0;
for (const [name, ok] of checks) { console.log(ok ? 'PASS' : 'FAIL', name); if (!ok) fail++; }
if (errors.length) console.log('page errors:', errors);
await b.close(); srv.close();
process.exit(fail ? 1 : 0);
