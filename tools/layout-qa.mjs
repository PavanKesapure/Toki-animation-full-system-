// layout-qa.mjs — automated layout gate for episode pages.
//
// Probes every READABLE element (labels, captions, titles, HUD text,
// SVG text, or anything tagged data-qa) at sampled times and reports:
//   OUT     element centre outside the frame, or >50% of its area outside
//   CLIP    element partly cut by the frame edge or an overflow:hidden
//           ancestor (safe-margin crossings are WARN, not FAIL)
//   SPILL   text range extends beyond its own box (label pill too small)
//   OVERLAP two readable elements intersect (>12% of the smaller box)
// Gate: FAILS 0 (exit 1 otherwise, unless --no-gate). Concept adapted
// from mylxsw/cinematic-video-skill qa.md (MIT); implementation is ours.
//
// Usage:
//   node tools/layout-qa.mjs episodes/<ep>/index.html
//   node tools/layout-qa.mjs episodes/<ep>/index.html --scenes 0-8,8-15,15-22
//   node tools/layout-qa.mjs episodes/<ep>/web/index.html --config episodes/<ep>/configs/insert1.json --step 2
//   node tools/layout-qa.mjs page.html --step 2 --out report.json --md report.md
//
// Sampling: --scenes gives the house 2-stills-per-scene (mid-scene +
// 1 s before the cut); --times is explicit; default is ~48 uniform
// samples across the composition duration. Seeking uses
// window.renderTime(t) if present, else window.__timelines.main.seek(t).
// Sequential, one Chromium page, no screenshots unless --stills.
import http from 'http'; import fs from 'fs'; import path from 'path';

const args = process.argv.slice(2);
const opt = { gate: true, margin: 36 };
let htmlFile = null;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--no-gate') opt.gate = false;
  else if (a.startsWith('--')) opt[a.slice(2)] = args[++i];
  else htmlFile = a;
}
if (!htmlFile) { console.error('usage: node tools/layout-qa.mjs <episode.html> [--scenes a-b,c-d | --times t,t | --step s] [--stills dir] [--out json] [--md md] [--no-gate]'); process.exit(2); }
htmlFile = path.resolve(htmlFile);
const root = path.dirname(htmlFile);

const { chromium } = await import(
  process.env.PLAYWRIGHT_PATH || '/home/hatch/workspace/bench-dof/node_modules/playwright/index.mjs');

const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
               '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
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
const pg = await b.newPage({ viewport: { width: +(opt.width || 1920), height: +(opt.height || 1080) } });
const pageErrors = [];
pg.on('pageerror', e => pageErrors.push(e.message));
await pg.goto(`http://localhost:${srv.address().port}/${path.basename(htmlFile)}`);
// Insert pages build a Three scene before exposing renderTime/ready —
// probing before that sees an empty page and false-passes. Wait for it.
await pg.waitForFunction(
  () => window.ready || window.renderTime || window.__timelines?.main,
  null, { timeout: 20000 }).catch(() => {});
await pg.waitForTimeout(300);

const meta = await pg.evaluate(() => {
  const rootEl = document.querySelector('[data-composition-id]');
  return {
    duration: rootEl ? parseFloat(rootEl.dataset.duration) : null,
    width: rootEl ? parseInt(rootEl.dataset.width) : innerWidth,
    height: rootEl ? parseInt(rootEl.dataset.height) : innerHeight,
    seekable: !!(window.renderTime || window.__timelines?.main),
  };
});
if (meta.width !== +(opt.width || 1920) || meta.height !== +(opt.height || 1080))
  await pg.setViewportSize({ width: meta.width, height: meta.height });
let duration = +(opt.duration || meta.duration || 0);
// Three.js insert pages need their config injected (segments/duration)
// before renderTime means anything — same as their render.mjs does.
if (opt.config) {
  const cfg = JSON.parse(fs.readFileSync(path.resolve(opt.config), 'utf8'));
  const d = await pg.evaluate(c => window.setConfig && window.setConfig(c), cfg);
  if (d) duration = duration || d;
}
if (!meta.seekable) console.log('WARN: no window.renderTime/__timelines.main — probing static t=0 only');

let times;
if (opt.times) times = opt.times.split(',').map(Number);
else if (opt.scenes) {
  times = [];
  for (const part of opt.scenes.split(',')) {
    const [a, bb] = part.split('-').map(Number);
    times.push((a + bb) / 2, Math.max(a, bb - 1)); // mid-reveal + pre-cut
  }
} else if (duration > 0) {
  const step = +(opt.step || Math.max(1, duration / 48));
  times = [];
  for (let t = step / 2; t < duration; t += step) times.push(+t.toFixed(2));
} else times = [0];

// In-page probe: returns raw readable-element boxes + spill/clip facts.
function probeInPage() {
  const SEL = '[data-qa],.label,.caption,.captions,#mega,#hud,#chip,#stamp,' +
    '#loop-chip,#scope-lab,[class*="label"],[class*="caption"],svg text,h1,h2';
  const els = [...document.querySelectorAll(SEL)];
  const out = [];
  const seen = new Set();
  for (const el of els) {
    if (seen.has(el) || el.dataset?.qa === 'ignore') continue;
    seen.add(el);
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ');
    if (!text) continue;
    // effective visibility: opacity chain + display/visibility
    let opacity = 1, node = el, hidden = false;
    while (node && node !== document.body) {
      const cs = getComputedStyle(node);
      if (cs.display === 'none' || cs.visibility === 'hidden') { hidden = true; break; }
      opacity *= parseFloat(cs.opacity || '1');
      node = node.parentElement;
    }
    if (hidden || opacity < 0.08) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3) continue;
    // ancestor clip (overflow hidden/auto/scroll, excluding full-frame roots)
    let clipAncestor = null;
    node = el.parentElement;
    while (node && node !== document.body) {
      const cs = getComputedStyle(node);
      if (/(hidden|auto|scroll)/.test(cs.overflow + cs.overflowX + cs.overflowY)) {
        const ar = node.getBoundingClientRect();
        if (ar.width < innerWidth - 4 || ar.height < innerHeight - 4) {
          if (r.left < ar.left - 4 || r.right > ar.right + 4 ||
              r.top < ar.top - 4 || r.bottom > ar.bottom + 4)
            clipAncestor = node.id || node.className?.toString().slice(0, 40) || node.tagName;
          break;
        }
      }
      node = node.parentElement;
    }
    // spill: text range bigger than the element box (HTML only)
    let spill = null;
    if (!(el instanceof SVGElement) && el.children.length === 0) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const tr = range.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const boxed = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
                    parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.paddingLeft) > 0;
      if (boxed && (tr.width > r.width + 6 || tr.height > r.height + 6))
        spill = { textW: Math.round(tr.width), boxW: Math.round(r.width),
                  textH: Math.round(tr.height), boxH: Math.round(r.height) };
      if (el.scrollWidth > el.clientWidth + 4 && cs.overflowX === 'hidden')
        spill = spill || { scrollW: el.scrollWidth, clientW: el.clientWidth };
    }
    const id = el.id ? '#' + el.id
      : (el.className?.baseVal ?? el.className ?? el.tagName).toString().trim().split(/\s+/)[0];
    out.push({
      id: id + ' "' + text.slice(0, 42) + '"',
      text: text.slice(0, 80),
      x: r.x, y: r.y, w: r.width, h: r.height,
      opacity: +opacity.toFixed(2), clipAncestor, spill,
      path: (() => { const p = []; let n = el;
        while (n && n !== document.body) { p.unshift(n.tagName + (n.id ? '#' + n.id : '')); n = n.parentElement; }
        return p.join('>'); })(),
    });
  }
  return out;
}

const W = meta.width, H = meta.height, margin = +opt.margin;
const fails = new Map(), warns = new Map(); // key -> {type,id,detail,times:[]}
function record(map, type, id, detail, t) {
  const key = type + '|' + id + '|' + detail;
  if (!map.has(key)) map.set(key, { type, id, detail, times: [] });
  map.get(key).times.push(t);
}
let probed = 0;
if (opt.stills) fs.mkdirSync(opt.stills, { recursive: true });
for (const t of times) {
  await pg.evaluate(tt => {
    if (window.renderTime) window.renderTime(tt);
    else if (window.__timelines?.main) window.__timelines.main.seek(tt, false);
  }, t);
  await pg.waitForTimeout(30);
  const els = await pg.evaluate(probeInPage);
  probed += els.length;
  if (opt.stills)
    await pg.screenshot({ path: path.join(opt.stills, `t${t.toFixed(2).replace('.', '_')}.jpg`),
                          type: 'jpeg', quality: 85 });
  for (const e of els) {
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
    const visW = Math.max(0, Math.min(e.x + e.w, W) - Math.max(e.x, 0));
    const visH = Math.max(0, Math.min(e.y + e.h, H) - Math.max(e.y, 0));
    const visFrac = (visW * visH) / (e.w * e.h);
    const box = `[${Math.round(e.x)},${Math.round(e.y)} ${Math.round(e.w)}x${Math.round(e.h)}]`;
    if (cx < 0 || cx > W || cy < 0 || cy > H || visFrac < 0.5)
      record(fails, 'OUT', e.id, `${box} visible ${Math.round(visFrac * 100)}%`, t);
    else if (e.x < -2 || e.y < -2 || e.x + e.w > W + 2 || e.y + e.h > H + 2)
      record(fails, 'CLIP', e.id, `${box} cut by frame edge`, t);
    else if (e.x < margin || e.y < margin || e.x + e.w > W - margin || e.y + e.h > H - margin)
      record(warns, 'MARGIN', e.id, `${box} inside ${margin}px safe margin`, t);
    if (e.clipAncestor)
      record(fails, 'CLIP', e.id, `${box} cut by ancestor ${e.clipAncestor}`, t);
    if (e.spill)
      record(fails, 'SPILL', e.id, `${box} text ${JSON.stringify(e.spill)}`, t);
  }
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], c = els[j];
    if (a.path.startsWith(c.path + '>') || c.path.startsWith(a.path + '>')) continue; // ancestor
    if (a.text === c.text) continue; // duplicate render of same label
    const ix = Math.max(0, Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x));
    const iy = Math.max(0, Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y));
    const area = ix * iy, smaller = Math.min(a.w * a.h, c.w * c.h);
    if (area > 800 && area / smaller > 0.12)
      record(fails, 'OVERLAP', a.id, `overlaps ${c.id} by ${Math.round(area / smaller * 100)}% of smaller`, t);
  }
}
await b.close(); srv.close();

const failList = [...fails.values()], warnList = [...warns.values()];
const report = {
  file: htmlFile, duration, frame: [W, H], samples: times.length,
  sampleTimes: times, elementsProbed: probed,
  FAILS: failList.length, WARNS: warnList.length,
  fails: failList, warns: warnList, pageErrors,
};
console.log(`layout-qa ${path.basename(htmlFile)}: ${times.length} samples, ${probed} element-probes, frame ${W}x${H}`);
for (const f of failList)
  console.log(`FAIL ${f.type} ${f.id} — ${f.detail} @ t=${f.times.slice(0, 6).join(',')}${f.times.length > 6 ? ` (+${f.times.length - 6} more)` : ''}`);
for (const w of warnList.slice(0, 12))
  console.log(`WARN ${w.type} ${w.id} — ${w.detail} @ t=${w.times.slice(0, 4).join(',')}`);
if (pageErrors.length) console.log('page errors:', pageErrors.slice(0, 3));
console.log(`FAILS ${failList.length}  WARNS ${warnList.length}  gate=${opt.gate ? 'FAILS 0' : 'off'} -> ${failList.length === 0 ? 'PASS' : 'FAIL'}`);
if (opt.out) fs.writeFileSync(opt.out, JSON.stringify(report, null, 1));
if (opt.md) {
  const lines = [`# Layout QA — ${path.basename(htmlFile)}`, '',
    `${times.length} samples · ${probed} element-probes · frame ${W}x${H} · **FAILS ${failList.length}** · WARNS ${warnList.length}`, ''];
  for (const f of failList) lines.push(`- FAIL ${f.type} ${f.id} — ${f.detail} @ t=${f.times.join(', ')}`);
  for (const w of warnList) lines.push(`- WARN ${w.type} ${w.id} — ${w.detail} @ t=${w.times.join(', ')}`);
  if (!failList.length) lines.push('No fails. Gate PASS.');
  fs.writeFileSync(opt.md, lines.join('\n') + '\n');
}
process.exit(opt.gate && failList.length ? 1 : 0);
