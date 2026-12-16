// QA contact-sheet renderer for Toki v3: one headless Chromium, small
// viewport, page reload per shot (ids are global by design).
// Usage: node qa/make_contact_sheet.mjs   (from mascot-v3/)
import puppeteer from "../../node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
import { readFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const svg = readFileSync(join(root, "mascot-v3.svg"), "utf8");
const gsap = readFileSync(join(root, "../node_modules/gsap/dist/gsap.min.js"), "utf8");
const mascotJs = readFileSync(join(root, "mascot-v3.js"), "utf8");
mkdirSync(join(here, "shots"), { recursive: true });

const html = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:linear-gradient(180deg,#FFF3DF,#FFE3C2);}
  #wrap{width:480px;height:585px} svg{width:100%;height:100%;display:block}
</style><div id="wrap">${svg}</div>
<script>${gsap}<\/script><script>${mascotJs}<\/script>
<script>
window.shot = function(kind, name) {
  var tl = gsap.timeline({paused:true});
  if (kind === "expr") {
    var mouths = {celebrating:"D",happy:"C",surprised:"F",sad:"A",dizzy:"E",
                  worried:"A",determined:"B",relieved:"X",thinking:"A",neutral:"X"};
    Mascot.expression(tl, name, 0);
    Mascot.mouth(tl, mouths[name] || "X", 0);
    tl.seek(0.3);
  } else if (kind === "grain") {
    Mascot.grain(tl, true, 0); Mascot.pose(tl, "present", 0); tl.seek(0.8);
  } else {
    Mascot.pose(tl, name, 0);
    tl.seek(name === "celebrate" ? 0.62 : name === "dizzy" ? 1.05 : 0.85);
  }
};
<\/script>`;

const EXPR = ["neutral","happy","celebrating","surprised","thinking",
              "worried","sad","determined","dizzy","relieved"];
const POSES = ["idle","present","presentL","explain","pointUp","think",
               "shrug","celebrate","worried","wave","hold","thumbsUp",
               "surprised","sad","determined","dizzy","relieved","bow"];

// Chromium discovery: CHROME_PATH env > Playwright cache > Puppeteer cache
// > system Chrome/Chromium. (Pehle ek hardcoded path tha jo doosri machine
// par fail hota tha.)
import { existsSync, readdirSync } from "node:fs";
function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH))
    return process.env.CHROME_PATH;
  for (const base of [join(homedir(), ".cache/ms-playwright"),
                      join(homedir(), ".cache/puppeteer/chrome")]) {
    try {
      for (const d of readdirSync(base).sort().reverse()) {
        for (const rel of ["chrome-linux/chrome", "chrome-linux64/chrome",
                           "chrome-mac/Chromium.app/Contents/MacOS/Chromium"]) {
          const c = join(base, d, rel);
          if (existsSync(c)) return c;
        }
      }
    } catch {}
  }
  for (const c of ["/usr/bin/chromium", "/usr/bin/chromium-browser",
                   "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"])
    if (existsSync(c)) return c;
  throw new Error("Chromium nahi mila. `hyperframes browser ensure` chalao " +
                  "ya CHROME_PATH=/path/to/chrome set karo.");
}
const exe = findChrome();
const browser = await puppeteer.launch({
  executablePath: exe, headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
         "--renderer-process-limit=1", "--js-flags=--max-old-space-size=256"],
});
const page = await browser.newPage();
await page.setViewport({ width: 480, height: 585, deviceScaleFactor: 1 });

async function shot(kind, name) {
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate((k, n) => window.shot(k, n), kind, name);
  await page.screenshot({ path: join(here, "shots", `${kind}-${name}.png`) });
  console.log("shot", kind, name);
}
for (const e of EXPR) await shot("expr", e);
for (const p of POSES) await shot("pose", p);
await shot("grain", "present");
await browser.close();
console.log("DONE");
