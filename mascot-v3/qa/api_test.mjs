// API-compat smoke test: v2 method names + v3 additions, seek a full timeline.
import puppeteer from "../../node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, "..");
const html = `<div style="width:320px">${readFileSync(join(root,"mascot-v3.svg"),"utf8")}</div>
<script>${readFileSync(join(root,"../node_modules/gsap/dist/gsap.min.js"),"utf8")}<\/script>
<script>${readFileSync(join(root,"mascot-v3.js"),"utf8")}<\/script>`;
const browser = await puppeteer.launch({ executablePath:
  join(homedir(), ".cache/ms-playwright/chromium-1148/chrome-linux/chrome"),
  headless: true, args: ["--no-sandbox","--disable-gpu","--disable-dev-shm-usage"] });
const page = await browser.newPage();
page.on("pageerror", e => { console.error("PAGEERROR", e.message); process.exitCode = 1; });
await page.setContent(html, { waitUntil: "load" });
const out = await page.evaluate(() => {
  const tl = gsap.timeline({ paused: true });
  // every v2 call pattern
  Mascot.bob(tl, 0, 4); Mascot.blink(tl, [1, 2.5]); Mascot.lookAt(tl, 20, -30, 0.5);
  Mascot.expression(tl, "happy", 1); Mascot.mouth(tl, "C", 1);
  Mascot.lipSync(tl, [{start:0,value:"A"},{start:.2,value:"D"}], 2);
  Mascot.wave(tl, 3); Mascot.point(tl, 6); Mascot.point(tl, 8, "left");
  Mascot.think(tl, 10); Mascot.walk(tl, 13, 1.68); Mascot.jump(tl, 16);
  Mascot.explainBeats(tl, [18, 18.5, 19]);
  // every pose + expression
  let t = 20;
  Object.keys(Mascot.POSES).forEach(n => { Mascot.pose(tl, n, t, 1.2); t += 2; });
  Mascot.EXPRESSIONS.forEach(e => { Mascot.expression(tl, e, t); t += 0.3; });
  Mascot.grain(tl, true, t); Mascot.celebrateJump(tl, t + 1, 1.5);
  for (let s = 0; s <= tl.duration(); s += 0.37) tl.seek(s); // scrub all
  tl.seek(0); tl.seek(tl.duration());
  return { version: Mascot.VERSION, poses: Object.keys(Mascot.POSES),
           expressions: Mascot.EXPRESSIONS, duration: +tl.duration().toFixed(2) };
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
