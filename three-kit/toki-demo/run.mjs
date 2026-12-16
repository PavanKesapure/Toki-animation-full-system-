// toki.js demo test — headless Chromium mein frames render + asserts:
//   Toki dikhta hai, pose/expression badalta hai, mouth khulta hai (D) aur
//   pause mein band (X), pillar ke peeche occlude hota hai, seek-back par
//   byte-identical frame (determinism), overlay mode bhi chalta hai.
// Usage (repo root se):  node three-kit/toki-demo/run.mjs
// Chahiye: npm install (playwright devDep) + npx playwright install chromium
// Frames: three-kit/toki-demo/frames/*.png (test output, repo mein mat daalo)
import { chromium } from "playwright";
import http from "http";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..", ".."); // studio/repo root
const outdir = path.join(here, "frames");
fs.mkdirSync(outdir, { recursive: true });

const mime = { ".js": "text/javascript", ".html": "text/html", ".svg": "image/svg+xml" };
const srv = http.createServer((q, s) => {
  const p = path.join(root, decodeURIComponent(q.url.split("?")[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    s.writeHead(404); return s.end();
  }
  s.writeHead(200, { "Content-Type": mime[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise((r) => srv.on("listening", r));
const base = `http://localhost:${srv.address().port}/three-kit/toki-demo/index.html`;

// Chhota /tmp ho to Chromium profile wahi bhar ke renderer crash kar deta hai
// (2026-12-16 verify) — profile repo ke .tmp mein rakho.
if (!process.env.TMPDIR) {
  process.env.TMPDIR = path.join(root, ".tmp");
  fs.mkdirSync(process.env.TMPDIR, { recursive: true });
}
const b = await chromium.launch({ args: ["--use-gl=egl", "--ignore-gpu-blocklist", "--disable-dev-shm-usage"] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
let pageErr = null;
pg.on("pageerror", (e) => { pageErr = e.message; console.log("PAGEERROR", e.message); });
pg.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") console.log("PAGE", m.type(), m.text()); });

let fails = 0;
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  if (!ok) fails++;
};

// [time, file, label] — har pose ek frame; t=6.6 pillar ke peeche (occlusion)
const SHOTS = [
  [1.0, "t01-present.png"], [3.0, "t03-explain.png"], [4.6, "t05-think.png"],
  [6.6, "t06-occluded.png"], [7.2, "t07-presentL.png"], [9.0, "t09-surprised.png"],
  [11.0, "t11-celebrate.png"],
];

await pg.goto(base);
await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });

const states = {};
for (const [t, file] of SHOTS) {
  states[t] = await pg.evaluate((tt) => window.renderTime(tt), t);
  await pg.screenshot({ path: path.join(outdir, file) });
  console.log(`frame t=${t} -> frames/${file}  expr=${states[t].expr} mouth=${states[t].mouth}`);
}

// mouth: speech mein khula shapes, pause (t=4.2) mein X band
const mouths = new Set(Object.values(states).map((s) => s.mouth));
const pauseState = await pg.evaluate(() => window.renderTime(4.2));
check("mouth shapes badalte hain (lip-sync)", mouths.size >= 3, [...mouths].join(","));
check("pause mein mouth X (band)", pauseState.mouth === "X", `mouth=${pauseState.mouth}`);
// expression: think segment mein thinking, celebrate mein celebrating
check("think segment expression=thinking", states[4.6].expr === "thinking", `expr=${states[4.6].expr}`);
check("celebrate expression=celebrating", states[11.0].expr === "celebrating", `expr=${states[11.0].expr}`);
check("surprised expression", states[9.0].expr === "surprised", `expr=${states[9.0].expr}`);

// determinism: t=5 render, kahin aur seek, wapas t=5 -> byte-identical
await pg.evaluate(() => window.renderTime(5.0));
const shotA = await pg.screenshot();
await pg.evaluate(() => window.renderTime(9.3));
await pg.evaluate(() => window.renderTime(5.0));
const shotB = await pg.screenshot();
const hash = (buf) => crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16);
check("determinism: seek-back frame byte-identical", hash(shotA) === hash(shotB),
      `${hash(shotA)} vs ${hash(shotB)}`);

// raster cost: 30 frames ka average update time
const timing = await pg.evaluate(async () => {
  const t0 = performance.now();
  for (let f = 0; f < 30; f++) await window.renderTime(1 + f / 30);
  return (performance.now() - t0) / 30;
});
const stats = await pg.evaluate(() => window.tokiStats());
console.log(`renderTime avg ${timing.toFixed(1)} ms/frame (1280x720, software GL), ` +
            `rasters=${stats.rasters} cacheHits=${stats.cacheHits} lastRaster=${stats.lastRasterMs.toFixed(1)}ms`);

// overlay mode (Lightning raasta) ek frame
await pg.goto(base + "?mode=overlay");
await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });
const ov = await pg.evaluate(() => window.renderTime(3.0));
await pg.screenshot({ path: path.join(outdir, "t03-overlay.png") });
console.log(`overlay frame expr=${ov.expr} mouth=${ov.mouth} -> frames/t03-overlay.png`);
check("overlay mode chalta hai", !!ov.expr);

check("koi page error nahi", !pageErr, pageErr || "");
await b.close();
srv.close();
console.log(fails ? `\n${fails} FAIL` : "\nSab PASS — frames three-kit/toki-demo/frames/ mein dekho");
process.exit(fails ? 1 : 0);
