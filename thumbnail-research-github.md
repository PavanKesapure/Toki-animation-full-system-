# YouTube Thumbnail — GitHub Research (code-based animation studio)

Date: 2026-12-15 · Method: web/GitHub search only. **Nothing installed or run.**
Stars/activity are as reported by search results on this date; `n/v` = not verified in results — do not quote those as fact.

## Hamara context (verified locally)

- `~/workspace/animation-studio/package.json`: Node ESM, `gsap 3.15.1`, `hyperframes 0.10.46`, `lucide-static 1.92.0`. **Satori/sharp/resvg abhi dependencies mein nahi hain** — ye research unhe add karne ka verdict deti hai.
- Current thumbnail tool: `tools/make_thumbnail.py` — Python PIL, 1280×720, 3 variants, Toki ko PIL shapes se **dobara draw** karta hai (asli `mascot-v2/mascot-v2.svg` use nahi hota), font = system DejaVu/Liberation Bold. Yahi sabse badi quality gap hai: mascot drift + generic font.
- Mascot: SVG (`mascot/`, `mascot-v2/`), palette plum/cream/mint/coral/mustard. Video: HyperFrames HTML compositions — matlab thumbnail bhi HTML/CSS se bane to design language ek rahegi, aur episode frame/snapshot background ke roop mein reuse ho sakta hai.

## TL;DR — Adopt list

| # | Adopt | Role |
|---|-------|------|
| 1 | **vercel/satori** | HTML/CSS (flex) → SVG layout engine, thumbnail template |
| 2 | **thx/resvg-js** (`@resvg/resvg-js`) | SVG → PNG; asli mascot SVG exact render |
| 3 | **lovell/sharp** | Composite, resize, JPG <2MB, small-size check-sheets |
| 4 | **natemoo-re/satori-html** (optional) | HTML string → Satori VDOM (hamare paas React nahi hai) |
| 5 | **Fontsource / Google Fonts OFL fonts** | Anton (primary), Archivo Black, Bangers — TTF files |
| 6 | **lucide-static** (already in) + **Tabler Icons** (optional) | Arrows/icons; Tabler ke filled variants thumbnail par zyada legible |
| 7 | **ravikovind/snap-x** (pattern/trial) | Satori `.mjs` design-file + format/danger-zone checker ka model |
| 8 | **Thumbnail skill rules** (rami-maalouf, social-media-skills CLICK, claude-youtube CTR guide) | Process/rules adopt karo, poori skill install mat karo |
| 9 | **Own checker script** (sharp se) | 168×94 / 320×180 / grayscale / safe-zone / <2MB checks — koi credible free CTR predictor nahi mila |

Skip: saare Gemini/Nano-Banana/Replicate/OpenAI API-key wale generators aur CTR predictors (neeche list), Konva/Canva-clone manual editors, node-canvas.

---

## 1. Agent skills for thumbnail design

### ravikovind/snap-x — **ADOPT (pattern + trial, blind dependency nahi)**
- URL: https://github.com/ravikovind/snap-x (search result URL form: http://github.com:443/ravikovind/snap-x)
- Stars/activity: **5 stars**, created 2026-09-25, npm `@snap-x/core`/`@snap-x/cli` publish ho rahe hain (0.7.1 tak ke signals), updated Dec 2026.
- License: **MIT**.
- Kya karta hai: Self-contained Satori `.mjs` design file → PNG, no browser, no account/API. Claude Code skill + CLI + MCP server. 22 built-in formats (YouTube thumbnail/Shorts/channel art samet) sizes + placement/danger-zone rules ke saath, `check` command layout validate karta hai, SVG output bhi.
- Fit: **Exact hamara stack** — Satori + resvg, design-as-code, agent-authored. Format registry + checker wala idea seedha uthane layak hai.
- Risk: Bahut naya/chhota (5★) — API badal sakta hai. Verdict: pehle apna patla wrapper banao; snap-x ko trial/reference rakho, pipeline uspar lock mat karo.

### rami-maalouf/skills — `youtube-thumbnail` — **ADOPT rules, SKIP install (license n/v)**
- URL: https://verified-skill.com/skills/rami-maalouf/skills/youtube-thumbnail
- Stars/license: n/v.
- Kya karta hai: "Title + thumbnail = one promise" workflow — pehle promise, phir 5 title lanes, phir thumbnail text jo title ko complete kare (repeat nahi), 0–5 words/~30 chars, 3–4 concepts jo ek bade element mein differ karein. HTML template render karke 2560×1440 master + 1280×720 JPG (<2MB) + **check sheet** (home feed, search, up-next, 120px glance, mobile, duration badge ke saath) + compare sheet.
- Fit: Check-sheet idea gold hai — thumbnail asal size par judge hota hai. Render script Python (`uv run render.py`) hai, hamare Node stack se alag; concept port karo, code nahi.

### social-media-skills/skills — `thumbnail-design` (CLICK framework) — **ADOPT rules, SKIP dependency**
- URL: https://github.com/social-media-skills/skills/blob/main/skills/thumbnail-design/SKILL.md
- Stars/license: n/v. Version 1.0.0.
- Kya karta hai: Brief + A/B plan skill (raster koi aur tool banata hai). CLICK: Clarify promise, Lead with one focal point, Invoke emotion, Contrast + concise text (0–4 words, outline, 168×94 par legible, YouTube red/white avoid, 60-30-10, B&W test), Keep testing (3 concepts, native Test & Compare watch-time share se winner).
- Fit: Hamari apni thumbnail checklist/skill likhne ke liye best skeleton. Koi code dependency nahi.

### AgriciDaniel/claude-youtube — **ADOPT reference only**
- URL: https://github.com/AgriciDaniel/claude-youtube
- Stars/activity: **~988–1,007 stars**, 197–200 forks, created 2026-03-05, last pushed 2026-12-14, beta.
- License: **MIT**.
- Kya karta hai: Poora YouTube creator skill (audit, SEO, scripts, thumbnails, analytics). `/youtube thumbnail` = brief with 3 A/B variants, hex colors, composition specs, title-thumbnail synergy check. `references/thumbnail-ctr-guide.md` (CTR by niche, face psychology, A/B testing).
- Fit: Sirf thumbnail-ctr-guide reference ke roop mein. Poora skill hamare studio se overlap karega. **Optional NanoBanana MCP = Gemini API key → skip** (brief mode free hai).

### arnavpuri/designskills — `thumbnail-design` — **SKIP (ideas only)**
- URL: https://skillsadd.com/arnavpuri/designskills/thumbnail-design · install source https://github.com/arnavpuri/designskills
- Stars/activity: **6 stars**, active, ~33 installs recorded Sep 2026.
- License: "LICENSE" listed, type n/v.
- Kya karta hai: AI image-gen + code-gen dono routes, 3-second rule, ≤3 visual elements, min 60px font at 1280×720, self-contained HTML fixed dimensions.
- Fit: Rules generic aur sahi hain lekin upar wale skills se kamzor; AI-gen route API-based. Alag se adopt karne ki wajah nahi.

### DUT-MAKER/video-rag — `ckm:youtube-thumbnail-design` — **SKIP (paid/API)**
- URL: https://github.com/dut-maker/video-rag/blob/HEAD/.agent/skills/youtube-thumbnail-design/SKILL.md
- License: MIT (skill), lekin generation **Gemini Nano Banana Pro** se — API key + per-image cost. 17 styles/niche guides ka taxonomy reference ke roop mein dekha ja sakta hai, pipeline nahi.

### hauntinghd/studionyptixd — `thumbnail-design` — **SKIP / reference only**
- URL: https://github.com/hauntinghd/studionyptixd/blob/HEAD/studio/skills/thumbnail-design/SKILL.md
- Stars/license: n/v.
- Kya karta hai: 12 canonical patterns (Face+Arrow+Number, Before/After, Mystery Object…) + competitor-mining protocol (top channels ke thumbnails pull karke DNA extract).
- Fit: Pattern list brainstorming ke liye theek; lekin bade unverified algorithm claims ("watch-time-per-impression 4:1") aur competitor-copying workflow hamare original-mascot channel ke liye sahi nahi. Dependency bilkul nahi.

### ncreighton/empire-skills — thumbnail A/B analyzer — **SKIP (API keys)**
- URL: https://github.com/ncreighton/empire-skills/blob/HEAD/skills/youtube-thumbnail-a-b-test-analyzer-winner-predictor/SKILL.md
- Requires: `YOUTUBE_API_KEY`, `GOOGLE_VISION_API_KEY`, `OPENAI_API_KEY`. CTR prediction ka daava, lekin teen paid/key services. Skip.

### nmc192-ux/scoopfeeds — `video-factory` skill — **Reference only**
- URL: https://github.com/nmc192-ux/scoopfeeds/blob/HEAD/.claude/skills/video-factory/SKILL.md
- Note: Ek aur real pipeline jo ffmpeg + satori + resvg locally chalati hai, thumbnail ffmpeg-authored. Hamare chosen stack ki independent confirmation hai; code unke backend se bandha hai, adopt nahi.

---

## 2. Thumbnail generator repos

### yoanbernabeu/NanoThumbnail — **SKIP (BYO API key)**
- URL: https://github.com/yoanbernabeu/NanoThumbnail
- Stars/activity: **55 stars**, 18 forks, active Dec 2026. License: **MIT**.
- Kya karta hai: Browser studio, Nano Banana models se generate/edit/test; layered thumbnails, A/B compare, 1280×720 <2MB export, MCP.
- Skip reason: Apni **Replicate / Gemini / OpenRouter key** chahiye — paid per generation, aur AI raster mein mascot consistency nahi rahegi. Ek useful cheez: bundled thumbnail fonts ki list (Montserrat, Anton, Bebas Neue, Archivo Black, Oswald, Poppins, Bangers, Luckiest Guy, Inter, Permanent Marker) — hamari font shortlist se match karti hai.

### vydyas/youtube-thumbnail-creator — **SKIP**
- URL: https://github.com/vydyas/youtube-thumbnail-creator
- License: **Apache-2.0**, created 2024-10-16, stars n/v.
- Kya: Next.js + react-konva manual canvas editor (templates/text/images drag-drop).
- Skip: Manual editor hamari agent/code pipeline ke ulta hai; React/Next bojh alag.

### mir-ashiq/canvix — **SKIP**
- URL: https://github.com/mir-ashiq/canvix
- Stars/activity: **963 stars**, 182 forks, last push 2026-12-11. License: **MIT**.
- Kya: Canva-clone drag-drop editor (Konva), 366 templates, AI features apni API keys par.
- Skip: Poora design app hai, library nahi. Manual workflow; template style hamari brand se match nahi karega.

### nodaysidle/levele — **SKIP**
- URL: repo: nodaysidle/levele (GitHub)
- License: **MIT**, created 2026-10-19, stars n/v.
- Kya: Browser Canva-style studio (Next.js/Konva), thumbnail template samet.
- Skip: Wahi manual-editor wajah.

### loijgtnhfv-afk/quickthumb-app — **SKIP (SaaS/API)**
- URL: https://github.com/loijgtnhfv-afk/quickthumb-app/blob/HEAD/CLAUDE.md
- Kya: AI thumbnail SaaS; current engine Replicate `google/nano-banana-2` (paid). Legacy pipeline interesting thi: Flux background + **Satori overlay + @resvg/resvg-js + sharp** — phir se wahi stack confirmation, lekin code SaaS-bound hai.

---

## 3. Image composition libraries

### vercel/satori — **ADOPT (core)**
- URL: https://github.com/vercel/satori
- Stars/activity: **14,265 stars**, MPL-2.0, actively pushed (Dec 2026 releases).
- License: **MPL-2.0** (commercial use OK; sirf satori ki apni files modify karke distribute karo to wohi share karni padti hain — hamara code unaffected).
- Kya karta hai: JSX/VDOM + CSS subset (flex/grid/block, Taffy layout) → SVG string. Browser nahi chahiye, milliseconds mein render. Text glyphs paths ban jaate hain (font embedding ki tension khatm).
- Fit: HyperFrames HTML design language ka static cousin. Template = ek function (title text, accent, layout variant) → 3 A/B variants free mein.
- Limits (parent ko dhyaan): CSS subset hai — filters, complex grid, pseudo-elements nahi; text stroke/outline support limited hai (thumbnail text outline ke liye ya to backing shape/shadow, ya canvas layer — neeche @napi-rs/canvas dekho); images base64 data-URI se embed karni padti hain.

### thx/resvg-js (`@resvg/resvg-js`) — **ADOPT**
- URL: https://github.com/thx/resvg-js
- Stars/activity: **~2,020 stars**, ~9.5M npm downloads/week, lekin last **stable 2.6.2 = Mar 2024**, 2026 mein sirf alphas (v2.7.0-alpha.2). Pushed 2026-06-30 ke signals.
- License: **MPL-2.0**.
- Kya karta hai: Rust resvg ka napi-rs binding — SVG → PNG, prebuilt binaries, no C++ toolchain. Satori output ke liye standard partner.
- Fit: Do kaam — (1) Satori SVG → PNG, (2) **asli `mascot-v2.svg` ko exact PNG render** karke composite (PIL redraw khatm).
- Risk: Stable release purana hai; version pin karo, alpha mat lo. Sharp bhi SVG render kar sakta hai (librsvg), lekin resvg ka text/path rendering Satori output ke saath zyada predictable mana jaata hai — dono rakhna theek hai, roles alag hain.

### lovell/sharp — **ADOPT**
- URL: https://github.com/lovell/sharp
- Stars/activity: **32,910 stars**, Apache-2.0, last push 2026-12-14, v0.35.x line. Node ≥20.9.
- License: **Apache-2.0**.
- Kya karta hai: libvips-based image processing — composite (mascot PNG ko background par), resize, blur/sharpen, format convert, quality control.
- Fit: Pipeline ka finisher — 2560×1440 master → 1280×720 JPG **<2MB** guarantee, check-sheet banana (chhote sizes side-by-side), grayscale/B&W test, background frame ko darken/blur karke text contrast. Ye sab satori/resvg nahi karte.

### natemoo-re/satori-html — **ADOPT (optional, chhota)**
- URL: https://github.com/natemoo-re/satori-html
- Stars/activity: **329 stars**, updated Apr 2025, last npm release 0.3.2 (Dec 2022) — purana lekin stable/chhota.
- License: **MIT**.
- Kya karta hai: HTML string (tagged template) → Satori-compatible VDOM. Inline styles chahiye, class-based nahi.
- Fit: Hamare paas React nahi hai aur HyperFrames compositions HTML hain — thumbnail template HTML string mein likhna sabse natural hoga. Alternative: haath se VDOM objects likho aur ye dependency hi mat lo. Parent ka call; risk low hai kyunki kaam chhota hai.

### Brooooooklyn/canvas (`@napi-rs/canvas`) — **ADOPT-LATER (conditional)**
- URL: repo Brooooooklyn/canvas (search results mein direct repo URL nahi aaya; npm package `@napi-rs/canvas`)
- Stars/activity: **~2,380 stars**, MIT, v1.2.1 Nov 2026, bahut active (48 releases/year), Skia backend, zero system deps.
- License: **MIT**.
- Kya karta hai: Node mein Canvas 2D API — `strokeText` (mota text outline!), shadows, gradients, Path2D.
- Fit: Sirf tab jab Satori text-outline/shadow thumbnail look ke liye kaafi na ho. Pehle Satori+backing-shape try karo; outline ki kami lage to text layer canvas se render karke sharp se composite kar sakte ho. Abhi add mat karo — ek aur native dep hai.

### node-canvas (Automattic) — **SKIP**
- Stars: ~10.7k, MIT, Cairo-backed.
- Skip: System libraries (Cairo/Pango) chahiye, install dard; @napi-rs/canvas usi kaam ka modern replacement hai.

### Konva / Fabric.js (editor libraries) — **SKIP**
- Browser drag-drop editors ke liye hain (upar ke generator repos inhi par bane hain). Hamari pipeline headless/code-first hai; inka koi role nahi.

---

## 4. CTR / thumbnail analysis tools

**Seedha verdict: koi credible, free, local CTR predictor nahi mila.** Jo mile woh ya API-key wale hain ya heuristic toy apps. Asli CTR data sirf YouTube ke paas hai — sahi raasta native **Test & Compare** (3 variants, winner watch-time share se) + apna pre-publish checker hai.

### AlperNab/thumbnail-analyzer — **SKIP (checklist borrow karo)**
- URL: https://github.com/AlperNab/thumbnail-analyzer
- License: **MIT**, created 2026-05-30, stars n/v.
- Kya: Browser app — CTR heuristic score, text readability, face/emotion, safe overlay, color/contrast critique; optional local/cloud LLM.
- Skip: Standalone app hai, library nahi; heuristic score ka koi validation nahi. Uski checklist (readability/safe-zone/contrast) apne checker mein daal lo.

### empire-skills A/B analyzer — **SKIP** (upar §1 — 3 API keys)

### claude-youtube thumbnail-ctr-guide — **ADOPT as reference** (upar §1)

### Apna checker (build, sharp se) — **ADOPT (yehi asli tool hai)**
rami-maalouf skill + CLICK framework se derived checks, sab local/free:
1. 1280×720, JPG/PNG **<2MB**
2. Check sheet: 320×180 (home), 168×94 (sidebar), 120px glance — text padha ja raha hai?
3. Grayscale version — contrast bina rang ke bhi hai? (B&W test)
4. Bottom-right corner safe zone (duration badge wahan aata hai) — wahan text/face nahi
5. Text ≤4 words, title se repeat nahi, complement karta hai
6. Ek focal point (Toki expression), ≤3 visual elements
7. 3 variants jo ek bade element mein differ karein → YouTube Test & Compare

---

## 5. Fonts & icon/illustration assets (free license)

### Fontsource — **ADOPT (font source ke roop mein, format caveat ke saath)**
- URL: https://github.com/fontsource/fontsource
- Stars/activity: **6,331 stars**, MIT (tooling), daily active. 2,100+ families npm packages mein.
- License: Tooling MIT; **har font apna license** — zyadatar **SIL OFL 1.1**, kuch Apache-2.0.
- Caveat: Fontsource packages mukhyatah **WOFF2** dete hain. Satori ko font data ArrayBuffer ke roop mein chahiye; purane pipelines mein WOFF2 Satori mein nahi chalta tha (quickthumb ko wawoff2 se TTF banana pada), naye Satori docs WOFF2 support kehte hain — **parent implementation par verify kare**. Safe raasta: chune hue 2–3 fonts ki **TTF files** Google Fonts (github.com/google/fonts) se lekar repo mein rakho, OFL license file saath mein.

### Thumbnail display fonts (sab SIL OFL 1.1, commercial OK)
| Font | Kyun |
|------|------|
| **Anton** | Tall condensed heavy — zyada words chhoti jagah mein; thumbnail standard. **Primary recommendation.** |
| **Archivo Black** | 1–2 bade words ke liye brutal weight |
| **Bangers** | Comic/cartoon energy — Toki ke flat style se match |
| Bebas Neue | Saaf all-caps, Anton se halka |
| Luckiest Guy / Titan One | Playful chunky, kids/explainer vibe |
| Montserrat ExtraBold / Poppins Bold | Agar kabhi saaf modern look chahiye |
- Hindi/Devanagari thumbnail text kabhi chahiye ho to alag Devanagari display font lagega (e.g. Noto Sans Devanagari family) — license/use se pehle verify, is research mein check nahi hua.

### Lucide (lucide-static, already installed) — **KEEP**
- Repo: lucide-icons/lucide · **26,494 stars**, release Dec 12 2026 ke aas-paas, ~2,000 outline icons, 24px grid 2px stroke.
- License: **ISC** (Feather-derived icons MIT) — notice rakho.
- Fit: Already `package.json` mein hai. Arrows, eye, moon, clock jaise topic icons ke liye kaafi. Outline style thumbnail size par patla pad sakta hai — stroke badha kar use karo.

### Tabler Icons — **ADOPT (optional dusra set)**
- Repo: tabler/tabler-icons · **23,036 stars**, MIT, 6,500+ icons (outline + **~1,373 filled**).
- License: **MIT**.
- Fit: Filled variants + zyada variety (arrows, badges) thumbnail par zyada legible. Ek hi thumbnail mein Lucide+Tabler mix mat karo — style clash hoga; per-thumbnail ek set.

### Phosphor Icons — **OPTIONAL**
- License: **MIT**, ~1,248 icons × 6 weights (thin→bold→fill/duotone), stars ~8k (secondary source, approx).
- Fit: Bold/fill weight thumbnail ke liye Lucide outline se behtar padh sakta hai. Tabler le liya to Phosphor ki alag zaroorat nahi — dono mein se ek.

### Open Doodles / Open Peeps — **OPTIONAL, sparingly**
- License: **CC0** (public domain, attribution bhi nahi chahiye).
- Fit: Hand-drawn characters/props. Lekin style Toki se alag hai — background props tak seemit rakho, hero hamesha Toki.

### unDraw — **SKIP for pipeline**
- License: Custom unDraw license (commercial OK, no attribution) — lekin kuch sources automation/AI-use restrictions note karte hain, aur style generic corporate hai jo hamare cartoon world se clash karega. Manual one-off ke liye bhi pehle current license padho.

### Simple Icons (brand logos) — **SKIP**
- CC0 hai lekin brand trademark alag cheez hai; explainer thumbnails mein zaroorat nahi.

---

## 6. Paid / API-key wale — skip list (summary)

| Tool | Kyun skip |
|------|-----------|
| DUT-MAKER ckm thumbnail skill | Gemini Nano Banana Pro API |
| NanoThumbnail | Replicate/Gemini/OpenRouter BYO key, per-image cost |
| quickthumb-app | Replicate SaaS |
| empire-skills A/B analyzer | YouTube + Google Vision + OpenAI keys |
| claude-youtube NanoBanana MCP (optional part) | Gemini key — brief mode free hai, wahi use karo |
| canvix AI features | Apni API keys (editor waise bhi skip) |

Ek aur wajah: AI-raster thumbnails mein Toki har baar alag dikhega — channel ki pehchan (consistent mascot) code-rendered SVG se hi banti hai. AI background kabhi chahiye ho to woh alag decision hai; text+mascot layer hamesha code se.

---

## 7. Proposed pipeline (parent ke implementation ke liye)

```
episode data (title promise, thumb text ≤4 words, accent, expression, bg frame)
  → Satori template (HTML via satori-html ya VDOM; Anton TTF; flex layout; backing shapes)
  → SVG ──resvg──► PNG layer
  → mascot-v2.svg ──resvg──► Toki PNG (expression variant)
  → sharp composite (bg frame darken/blur + text layer + Toki + icon)
  → 2560×1440 master PNG
  → sharp → 1280×720 JPG <2MB  ×3 variants (ek bada element differ)
  → sharp check-sheet (320×180 / 168×94 / 120px / grayscale / safe-zone overlay)
  → user pick / YouTube Test & Compare
```

Implementation notes:
- `make_thumbnail.py` (PIL) ko isse replace karo — mascot drift aur DejaVu dono khatm. Python tool tab tak fallback rahe jab tak Node version approve na ho.
- Background: episode ke HyperFrames snapshot frame ko reuse karo (video aur thumbnail ek duniya lagenge) + plum/cream flat variants bhi rakho.
- Fonts repo mein TTF + OFL license file ke saath rakho; Fontsource WOFF2 Satori mein chale to woh bhi theek — pehle ek chhota test.
- resvg-js version pin karo (2.6.2 stable), alpha nahi.
- Text outline ki kami lage tabhi @napi-rs/canvas add karo — pehle backing-shape/shadow design se kaam chalao.
- Apni thumbnail checklist skill/doc banao CLICK + rami-maalouf promise workflow se; bahari skill install mat karo (license/quality unverified).

## Caveats
- Stars/activity search-result snapshots hain (2026-12-15), kuch repos ke stars/license verify nahi hue (`n/v` marked) — adopt se pehle parent repo page par confirm kare, khaaskar snap-x (5★, naya) aur satori-html (purana release).
- Koi code run/install nahi kiya gaya; Satori CSS limits aur WOFF2 support implementation test mein confirm honge.
