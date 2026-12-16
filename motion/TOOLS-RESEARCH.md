# Motion Tools Research — HyperFrames + GSAP + SVG pipeline

Date: 2026-12-15 · Context: 16:9 flat-vector animated explainer channel.
Stack: HyperFrames 0.10.46 (HTML + GSAP seek-render, headless Chrome), GSAP 3.15.1
(all plugins free), SVG mascot rig, Rhubarb lip-sync, no GPU, 4 vCPU.
Constraint that decides everything: **deterministic seek-render** — frame at time `t`
must be a pure function of `t`, reproducible in any order, any worker, any run.
Anything driven by its own `requestAnimationFrame` clock, unseeded `Math.random`,
or a running simulation is a liability unless it exposes a synchronous seek API
or can be pre-baked into plain values GSAP can tween.

---

## 1. "Motion Max / Motion Maxing" — mila ya nahi?

**Short answer: haan, mila — lekin naam exactly "Motion Max" nahi hai, "motionmaxxing" hai,
aur ye ek animation *engine* nahi, ek agent *skill* hai jo bilkul hamare stack par chalta hai.**

### 1.1 motionmaxxing (sabse kareeb aur sabse relevant match)

- URL: https://github.com/Tejashmakwana/motionmaxxing
- Author: Tejas Makwana · License: **Apache-2.0** (bundled GSAP apni GreenSock Standard
  License par hai, Three.js/opentype.js MIT, Inter SIL OFL 1.1)
- Status (Dec 2026): repo 2026-10-06 ko create/push hua, uske baad koi commit/release nahi
  (ek open issue, macOS par Chrome processes reh jaane ka). Stars ~1,200–2,044 alag-alag
  snapshots mein (Nov 20 par 1,712; Dec 8 par 2,044). Author khud kehta hai: early release,
  sirf apni machine + kuch briefs par tested.
- Kya hai: Claude Code / koi bhi `SKILL.md` padhne wala agent skill. Launch films, product
  promos, brand stings, kinetic-type pieces banata hai — plain HTML, local render
  (headless Chrome + ffmpeg), **HyperFrames ya plain HTML dono mein kaam karta hai**,
  Remotion/After Effects tool nahi hai.
- Asli value hamare liye — `runtime/motion.js`: GSAP ke upar ek plain `<script>`,
  no build step, **seek-safe** ("every frame is a pure function of time; jumping to any
  frame equals playing to it", `Motion.selfTest` canvas pixels tak prove karta hai).
  Isme **12 measured eases** hain (`M.ease.softLand`, `snapSettle`, `accelExit`, …)
  jo 53 professional motion moments ko frame-by-frame seek karke nikale gaye
  4,288 moves se fit kiye gaye hain, plus ~150 designer rules (WHEN / DO / BECAUSE)
  aur quality gates G0–G5. Words, typing, cursor, count, camera, snap, dive, whip,
  smear — sab frame-authored measured defaults ke saath.
- Craft laws jo seedhe hamare explainer par apply hote hain (genre SaaS launch clips hai,
  isliye numbers ko andha copy nahi, direction lena hai):
  - Land decelerates, leave accelerates — entry ka zyada travel pehle 4–8 frames mein,
    phir lambi tail, no bounce; median move ~10 frames (0.33 s); poori film mein
    ek visible spring se zyada nahi.
  - Cut on motion, never on rest; beat N ka last frame = beat N+1 ka first frame
    (carried object / handoff).
  - Almost nothing fades; arrival oversize se decelerate hota hai, kuch bhi zero se grow nahi hota.
  - Held frame mein bhi ek cheez zinda rakho (drift/caret/ambient).
- Caveats: (a) ek hi upload, maintenance abhi proven nahi; (b) taste layer ek hi rater par
  based; (c) voice/SFX/music ke liye ElevenLabs key maangta hai (hamare paas nahi hai —
  woh hissa skip); (d) 3D hero renders slow hain (~7–11 fps) — hamare 4 vCPU par 3D avoid;
  (e) ye FinalMotion (author ka commercial product) ke andar rehta hai.
- **Verdict: TRIAL → likely ADOPT (sirf runtime + rules, poora skill workflow nahi).**
  Hamara renderer already HyperFrames hai; iska `motion.js` + 12 eases + rules hamare
  GSAP timelines ke upar director layer ki tarah baithte hain. Yehi woh cheez hai jo
  "AI slide-deck" look ko "motion designer" look mein badalti hai, bina naya engine laaye.

### 1.2 Naam ke dusre matches (relevant nahi / paid / alag cheez)

| Naam | URL | Kya hai | Hamare liye? |
|---|---|---|---|
| MotionMax (motionmax.io) | https://www.motionmax.io/ | Paid AI video generator SaaS (text→cinematic/explainer video, credits) | Skip — hosted AI generator, hamara code pipeline nahi |
| Motion Maxer | https://motionmaxer.oddbirds.dev/ | Premiere Pro panel, real easing bake + one-click animations, Windows, $8 one-time | Skip — Premiere/Windows only |
| Motion Graphics MAX | https://damianodesu.gumroad.com/l/max | Paid ($67, abhi not for sale) Claude Code director skill, HyperFrames par render | Skip — paid, aur motionmaxxing free mein wahi kaam karta hai |
| "motion maxing" (style) | https://www.creatoros.ca/blog/motion-maxing-github/ | Talking-head editing style ka naam (cutout speaker + animated captions/cards); repo OPEN VIDEO EDIT hai | Skip — Shorts talking-head style, hamara 16:9 explainer nahi |
| Motionity | https://github.com/alyssaxuu/motionity | Free web motion-graphics editor (After Effects × Canva), MIT, ~4k stars | Skip — Sep 2022 se koi code push nahi; GUI editor hai, code pipeline nahi |
| Motion Canvas | https://github.com/motion-canvas/motion-canvas | Dekho §2 | Skip (duplicate engine) |

Toh user ne jo naam suna, woh almost certainly **motionmaxxing** hi hai — Oct 2026 mein
launch hua, HyperFrames + GSAP community mein hi viral hua, aur "looksmaxxing for motion
graphics" iski tagline hai.

---

## 2. Motion Canvas aur Revideo — integrate karein ya duplicate engine hai?

### 2.1 Motion Canvas

- URL: https://github.com/motion-canvas/motion-canvas · License: **MIT**
- Status Dec 2026: ~19.7–20.1k stars, not archived, lekin **dormant**: last stable release
  v3.17.2 (14 Dec 2024), v3.18.0-alpha.0 (16 Feb 2025), uske baad sirf ek docs commit
  (2 Jul 2026). Feature work Feb 2025 se band.
- Model: TypeScript generator functions (`yield*`) + canvas 2D scene graph + browser editor
  jisme voiceover sync ke liye visual preview/timeline hai. Render editor se hota hai
  (image sequence ya FFmpeg exporter), server/API-first nahi hai.
- Hamare pipeline se takraav: ye ek **poora dusra engine** hai — apna scene graph, apna
  timing model, apna editor, canvas rendering. Hamare SVG mascot rig, GSAP timelines,
  HyperFrames seek-render — kuch bhi reuse nahi hoga. Jo cheez Motion Canvas achhi karta hai
  (voiceover-synced vector diagram timing, generator-based sequencing), woh hamare paas
  GSAP timeline labels + Rhubarb timing se already hai. Canvas par jaane se SVG DOM ki
  crispness, CSS, SplitText, MorphSVG sab chhoot jayega.
- **Verdict: SKIP.** Dormant project + duplicate engine + zero reuse. Sirf ek cheez seekhne
  layak hai: iska "animation ko voiceover ke against author karo" wala workflow — woh hum
  apne timeline labels se already kar sakte hain.

### 2.2 Revideo

- URL: https://github.com/midrender/revideo · License: **MIT** (license mein abhi bhi
  Motion Canvas ka copyright hai — ye usi ka fork hai)
- Status Dec 2026: ~4.1–4.3k stars, npm par 0.11.0 (Jul 2026), GitHub releases nahi.
  Team ab mainly Midrender (paid product) banati hai; open-source repo usse peeche hai,
  recent engine changes OSS mein nahi aaye. README kehta hai scene plain TypeScript hai,
  headless `renderVideo()` API + parallel rendering + React player hai, aur render ke
  anonymous counts PostHog se jaate hain (telemetry — apne pipeline mein laana ho to band
  karna padega).
- Model: Motion Canvas wala hi generator-scene model, lekin library/headless-first:
  ek template, badalte inputs, baar-baar MP4 — personalized/templated video ke liye bana hai.
- Hamare pipeline se takraav: Motion Canvas wali hi baat — dusra engine, dusra scene graph,
  canvas rendering. HyperFrames already headless seek-render karta hai; Revideo ka ekmatra
  extra (parallel workers) hum HyperFrames ke frame ranges split karke khud kar sakte hain.
  Templated-mass-render hamari zaroorat nahi hai (har video hand-authored explainer hai).
- **Verdict: SKIP.** Agar kabhi "ek template, 1000 personalized videos" wali zaroorat aaye
  to Revideo dobara dekhenge; explainer channel ke liye ye duplicate engine hai.

**§2 ka bottom line:** Motion quality engine badalne se nahi aayegi — hamara engine
(HyperFrames + GSAP) already seek-deterministic hai aur GSAP ke saare plugins free hain.
Quality aayegi (a) better eases/timing rules se, (b) chhoti seek-safe helper libraries se,
(c) technique se (§4). Naya engine = mahino ka rewrite, zero visual gain.

---

## 3. Free/open-source tools jo sach mein motion quality badhayein

Har tool ke saath: URL (verbatim), license, activity, seek-render compatibility, verdict.
Seek rating: ✅ pure function / synchronous seek API · ⚠️ seekable lekin sharton ke saath ·
❌ apna clock/simulation, risky.

### 3.0 Pehle: jo already hamare paas hai — GSAP plugins (koi naya install nahi)

GSAP 3.13 (Apr 2025) se saare former Club plugins free hain, commercial use included,
public npm package mein — lekin license GreenSock Standard "no charge" hai, MIT nahi
(restriction sirf itni: GSAP se Webflow-competing no-code animation tool nahi bana sakte;
video banana bilkul fine hai). Hamare node_modules mein 3.15.1 already hai, toh ye sab
**zero-cost adopt** hai aur aksar neeche wali libraries ki zaroorat hi khatm kar deta hai:

- **SplitText** — kinetic typography (chars/words/lines stagger, masking).
- **DrawSVG** — diagram/arrow/underline draw-on (Vivus ka kaam, better).
- **MorphSVG** — shape morph, alag point-count wale paths bhi (flubber ka kaam, better —
  bezier curves preserve hote hain).
- **MotionPath** — arc motion, mascot flight paths, orbit.
- **Flip** — layout transitions (diagram re-arrange, before/after).
- **CustomEase / CustomWiggle / CustomBounce / EasePack** — apne measured eases define karne ke liye.
- **ScrambleText, TextPlugin** — counter/label effects.
- **Physics2D / Inertia** — dhyaan se: simulation-based hain; seek-render mein tabhi use
  karo jab tween ke andar values precomputed hon, warna ❌ category mein girte hain.

### 3.1 motionmaxxing runtime (upar §1.1) — ✅ seek-safe by design
URL: https://github.com/Tejashmakwana/motionmaxxing · Apache-2.0 · Oct 2026, single upload.
**Verdict: TRIAL (top priority).** 12 measured eases + camera/whip/smear/count helpers +
150 rules. Hamare GSAP ke upar baithta hai, engine nahi badalta.

### 3.2 Lucide icons — ✅ static SVG, seek ka sawal hi nahi
- URL: https://github.com/lucide-icons/lucide · License: **ISC** (Feather-derived ~115 icons
  par MIT notice bhi; LICENSE file saath rakho)
- Activity: bahut active — ~2,000+ icons, hafte mein ~2 releases, v1.0 Mar 2026 mein aaya.
- Fit: diagram labels, UI-ish props, arrows/checks/warnings ke liye ek consistent
  stroke-icon family. SVG paths hain, toh DrawSVG se draw-on, GSAP se pop/stagger — sab seek-safe.
  Brand icons v1 mein hata diye gaye hain (legal) — logos ke liye alag source lagega.
- **Verdict: ADOPT.** Explainer diagrams mein icon consistency hi "professional" feel deti hai;
  haath se har icon banana time waste hai.

### 3.3 Rough.js — ✅ seed ke saath deterministic
- URL: https://github.com/rough-stuff/rough · License: **MIT** · ~21k stars
- Activity: mature/stable; current release 4.6.6 (Nov 2023), repo Jul 2024 se push nahi —
  lekin library complete hai, Excalidraw isi par chalta hai.
- Fit: hand-drawn sketchy shapes (boxes, circles, arrows, hachure fills) Canvas ya SVG par.
  `seed` option (1 se 2^31) randomness lock kar deta hai — same seed = identical shape,
  har render mein. **Rule: shape init par ek baar generate karo, node cache karo,
  per-frame regenerate kabhi nahi** (warna boil/wobble hoga jo seek mein bhi dikhega).
- Use-case hamare liye: whiteboard/annotation moments — "teacher ki red pen" wale circle/
  underline, sketch diagram builds. Poori film sketchy mat karo; flat-vector style ke
  andar annotation layer ki tarah use karo.
- **Verdict: ADOPT (annotation layer ke liye).**

### 3.4 Rough Notation — ⚠️ show() apni animation chalata hai
- URL: https://github.com/rough-stuff/rough-notation · License: **MIT** · ~9.8k stars,
  last push Mar 2024 (stable)
- Fit: text par hand-drawn underline/box/circle/highlight/strike-through/bracket —
  Vox/TED-Ed style emphasis ke liye perfect. Lekin iski animation `show()` se trigger
  hoti hai aur apne duration par chalti hai — seek API nahi hai.
- Seek-safe tareeka: `animate: false` se final annotation render karo, phir uske SVG path
  ko GSAP DrawSVG / clip se apni timeline par reveal karo. Ya annotation ko init par
  pre-render karke opacity/clip tween karo.
- **Verdict: TRIAL.** Agar upar wala workaround saaf chale to adopt; warna Rough.js se
  khud annotation banana zyada control dega.

### 3.5 perfect-freehand — ✅ pure function
- URL: https://github.com/steveruizok/perfect-freehand · License: **MIT** · ~5.7k stars,
  activity slow (commits ~6 mahine pehle ke aas-paas, Oct 2026 snapshot)
- Fit: `getStroke(points)` pressure-sensitive freehand stroke ka polygon deta hai —
  marker/brush underline, swoosh arrow, signature-style draw-on ke liye. Pure function hai:
  points do, polygon lo, SVG path banao, DrawSVG/clip se timeline par reveal karo.
  Rough.js se zyada "smooth marker" feel, kam "sketchy".
- **Verdict: TRIAL.** Annotation style decide karte waqt Rough.js vs perfect-freehand
  ek hi scene mein A/B karo; dono rakhne ki zaroorat nahi.

### 3.6 Lottie: lottie-web / dotLottie — ✅ synchronous seek API hai
- lottie-web URL: https://github.com/airbnb/lottie-web · License: **MIT** · ~32k stars,
  last release 5.13.0 (May 2025) — slow lekin stable. `anim.goToAndStop(frame, true)` +
  `totalFrames` seedha `__seek(t)` mein fit hota hai; `autoplay: false` rakho,
  JSON ko `animationData` se inline karo (path se load nahi), frame
  `progress * (totalFrames - 1)` use karo (totalFrames overshoot karta hai).
- dotLottie URL: https://github.com/LottieFiles/dotlottie-web · License: **MIT** (player) ·
  Rust/WASM (ThorVG) core, active development, ~0.82–0.83 versions late 2026 mein.
  `setFrame(f)` synchronously render karta hai — seek-safe. WASM file khud serve karni
  padegi (`setWasmUrl`), CDN par bharosa nahi.
- Fit ki asal baat: Lottie tab kaam ka hai jab **After Effects se bana asset** drop karna ho
  (ready-made icon animations, loader, checkmark bursts). Khud author karne ke liye hum
  GSAP/SVG mein hi tez hain. Aur dhyaan: player MIT hai, lekin **downloaded animation files
  ka license alag hai** (LottieFiles free animations par Lottie Simple License, plan terms
  commercial use ko restrict kar sakte hain) — har asset ka license alag se check karo.
- **Verdict: TRIAL (sirf asset-drop ke liye).** Ek ready-made Lottie asset pipeline mein
  daal kar seek test karo; agar asset library ki zaroorat hi nahi padi to skip hi rahega.
  dotLottie > lottie-web agar adopt karna pade (active + tez), lottie-web zyada battle-tested.

### 3.7 flubber — ✅ pure interpolator, lekin MorphSVG already hai
- URL: https://github.com/veltman/flubber · License: **MIT** · last push Nov 2022 (stable, complete)
- Fit: `flubber.interpolate(a, b)` ek function deta hai jo t∈[0,1] par in-between path deta hai —
  seek ke liye perfect shape. Lekin ye shapes ko polygon-sample karta hai (bezier curves
  jaati rehti hain), holes/compound paths handle nahi karta, aur GSAP MorphSVG yehi kaam
  better karta hai aur already hamare paas hai. Flubber ka ek edge: `separate()`/`combine()`
  (ek shape → kai shapes) jo MorphSVG mein nahi hai.
- **Verdict: SKIP** (MorphSVG use karo). Sirf separate/combine wale khaas shot ke liye yaad rakho.

### 3.8 anime.js v4 — ✅ seek hai, lekin duplicate tween engine
- URL: https://github.com/juliangarnier/anime/ · License: **MIT** · ~73k stars, active
  (v4.5.0 Jun 2026; v5 betas late 2026 mein)
- Fit: v4 modular hai, timeline + `seek()` hai, SVG helpers (`morphTo`, `createDrawable`,
  `createMotionPath`), text splitting bhi. Seek-render mein chal sakta hai.
- Lekin: ye GSAP ka competitor hai, complement nahi. Do tween engines = do easing vocabularies,
  do timeline models, confusion. GSAP ke plugins (MorphSVG/DrawSVG/SplitText/Flip) anime.js
  se aage hain.
- **Verdict: SKIP.** Sirf tab socho agar kabhi GSAP license kabhi problem bane (abhi nahi hai).

### 3.9 tsParticles — ❌ apna rAF clock + running simulation
- URL: https://github.com/tsparticles/tsparticles · License: **MIT** · ~9.1k stars, bahut active
  (v4.x line 2026 mein, frequent releases)
- Fit problem: engine `requestAnimationFrame` par tick karta hai, har step frame timestamp
  se derive hota hai, particles ek running simulation hain — backwards seek par replay
  karna padta hai. Deterministic banane ka documented tareeka hai (Math.random seed karo,
  rAF ko apni queue se badlo, har video frame par `frame × 1000/fps` timestamp se flush karo,
  frames order mein render karo) — lekin ye HyperFrames ke parallel/out-of-order seek model
  se seedha takrata hai aur 4 vCPU par canvas particles mehenga bhi padega.
- Better alternative: particles khud likho as pure function — seeded RNG se particle ki
  birth position/velocity fix karo, position = f(t) closed-form (gravity ke saath bhi
  quadratic formula hai). 30–50 lines mein confetti/sparkle/dust sab seek-safe ban jata hai.
- **Verdict: SKIP** (library), **ADOPT technique** (closed-form seeded particles, §4).

### 3.10 svg.js — ✅ seekable runner, lekin GSAP DOM ko already sambhalta hai
- URL: https://github.com/svgdotjs/svg.js · License: **MIT** · ~11.8k stars, active
  (3.2.8 Aug 2026 ke aas-paas)
- Fit: programmatic SVG banana/manipulate karna chainable API se; animation runner seekable hai.
  Lekin hum SVG authoring haath se/templates se karte hain aur animation GSAP karta hai —
  svg.js beech mein ek aur abstraction layer hoga bina visual gain ke.
- **Verdict: SKIP.** Agar kabhi data-driven diagram generation (charts from JSON) bada ho jaye
  to dobara dekho; tab bhi pehle d3-shape jaisi pure-function library zyada fit hogi.

### 3.11 Vivus — ✅ setFrameProgress hai, lekin DrawSVG already hai
- URL: https://github.com/maxwellito/vivus · License: **MIT** · purana/stable (0.4.6 line)
- Fit: SVG line draw-on; `start: 'manual'` + `setFrameProgress(0..1)` se seek-safe hai.
  Lekin ye sirf strokes draw karta hai, SVG ko mutate karta hai, aur GSAP DrawSVG yehi kaam
  zyada control (drawSVG: "20% 80%" jaise segments) ke saath karta hai.
- **Verdict: SKIP** (DrawSVG use karo).

### 3.12 Baaki jo dekhe aur skip kiye
- **Motionity** (https://github.com/alyssaxuu/motionity, MIT): GUI editor, 2022 se dead. Skip.
- **Theatre.js**: visual keyframe editor for web/3D; last release 0.7.2 (May 2024), stale;
  GUI authoring hamare code-first flow se match nahi karta. Skip.
- **Rive**: runtime MIT hai lekin authoring proprietary editor mein hai; mascot rig hum
  SVG mein khud bana chuke hain. Skip.
- **Canvas-confetti / p5.js type libraries**: rAF/simulation based, tsParticles wali hi
  problem. Skip — closed-form particles likho.

### 3.13 Summary table

| Tool | License | Seek | Verdict |
|---|---|---|---|
| motionmaxxing runtime + rules | Apache-2.0 | ✅ by design | **Trial → Adopt** |
| GSAP plugins (already hai) | GreenSock no-charge | ✅ | **Adopt (use karo!)** |
| Lucide icons | ISC (+MIT parts) | ✅ static | **Adopt** |
| Rough.js (seeded) | MIT | ✅ | **Adopt (annotation layer)** |
| Rough Notation | MIT | ⚠️ workaround | Trial |
| perfect-freehand | MIT | ✅ pure fn | Trial |
| dotLottie / lottie-web | MIT (player) | ✅ setFrame/goToAndStop | Trial (asset-drop only) |
| flubber | MIT | ✅ pure fn | Skip (MorphSVG hai) |
| anime.js v4 | MIT | ✅ | Skip (duplicate engine) |
| tsParticles | MIT | ❌ rAF simulation | Skip (closed-form likho) |
| svg.js | MIT | ✅ | Skip (no gain) |
| Vivus | MIT | ✅ setFrameProgress | Skip (DrawSVG hai) |
| Motion Canvas | MIT | — (own engine) | Skip (dormant + duplicate) |
| Revideo | MIT | — (own engine) | Skip (duplicate; templating ke liye hai) |
| Motionity | MIT | — (GUI) | Skip (dead since 2022) |


---

## 4. Motion design techniques — top explainer channels se, code pipeline mein feasible

Neeche har technique ke saath: kya hai, kaun use karta hai, aur hamare
HyperFrames+GSAP+SVG seek pipeline mein exact implementation. Sab kuch pure function
of time hai — koi simulation, koi rAF clock nahi.

### 4.1 Easing vocabulary (sabse bada single lever)
- Linear motion = amateur. Har move ka ek named ease hona chahiye, aur poori film mein
  wahi 5–7 eases repeat hon — consistency hi "professional polish" hai (Vox ki pehchan
  yahi consistent easing curves hain).
- motionmaxxing ke measured numbers direction dete hain: entry decelerate karti hai
  (zyada travel pehle 4–8 frames, lambi tail), exit accelerate karti hai, median move
  ~0.33 s, bounce lagbhag kabhi nahi, ek film mein ek spring se zyada nahi.
- Kurzgesagt iske opposite pole par hai: smooth organic easing, kuch snap nahi karta,
  elements gentle weight ke saath drift karte hain, hold 2–4 s per key visual.
  Hamara channel in dono ke beech hai: diagram builds mein snappy-decelerate,
  mascot/ambient mein organic-drift.
- Implementation: ek `EASE` token file banao (CustomEase se ya motionmaxxing ke 12 eases
  se shuru karke): `enter`, `exit`, `pop` (halka overshoot), `drift` (sine in-out),
  `slam` (power4.out, oversize se), `settle`. Scene code mein raw `"power2.out"` likhna band.

### 4.2 Anticipation → Action → Settle
- Har meaningful move ke teen phase: coil (ulta chhota move), action, overshoot+settle.
  Bina anticipation motion robotic, bina settle unfinished lagta hai.
- Mascot jump se pehle crouch, machine on hone se pehle compress/shake, arrow fire hone
  se pehle peeche khinche. Anticipation ka size = aane wale force ka signal.
- Implementation: GSAP timeline mein har hero action se pehle 0.08–0.15 s ka chhota
  reverse tween (scale 0.94 / y +6px), phir main tween, phir back.out(1.4) settle.
  Ye teen-beat pattern ek helper `anticipate(tl, el, ...)` mein band karo taaki har scene
  mein free mile.

### 4.3 Overshoot aur squash-stretch (volume preserve karke)
- Overshoot: element target se thoda aage jaakar wapas settle — `back.out(1.2–2.4)`.
  Stamp/slam ke liye scale 3→1 power4.out + background flash (flip-reveal pattern).
- Squash-stretch: landing par compress, speed par stretch — lekin **volume constant**:
  2D mein height ×k ho to width ×1/k. Non-cartoony content mein 5–15% deformation kaafi hai;
  mascot par zyada chalega. Transform-origin hamesha contact point (pairon ke neeche) rakho,
  center par squash = galti dikhti hai.
- Implementation: scaleX/scaleY pair hamesha saath tween karo, transformOrigin scene ke
  hisaab se set karo. Drop-with-weight pattern: y:-300 se `bounce.out` + stagger 0.09 —
  stagger+bounce hi physics feel hai, asli physics engine ki zaroorat nahi.

### 4.4 Secondary motion aur ambient aliveness
- Kurzgesagt ki pehchan: frame kabhi static nahi — particles, breathing backgrounds,
  subtle loops hamesha. Primary motion secondary reactions trigger kare: connected arrow
  flex, paas wala label nudge, ripple.
- Mascot idle: breathe (scale 1→1.025, ~3 s sine), blink har 2.5–4 s, head tilt ±3–8°,
  body bob. Ye sab `sin(t)` closed-form hai — seek-safe aur free.
- Implementation: har scene mein ek `ambient(t)` layer — seeded dust/sparkle particles
  (position = f(t)), glow pulse (radial gradient radius ±5%), slow parallax drift,
  camera ka slow push-in (scale 1→1.045 poori scene mein). Rule: held frame mein bhi
  ek cheez zinda.

### 4.5 Parallax camera aur continuous space
- Kurzgesagt transitions scene-cut se nahi, ek continuous space mein camera movement se
  hote hain. Vox 5–10 pre-comped layers ko alag speeds par chalata hai (parallax depth)
  aur tracking transition mein camera peeche jaata hai + blur peak cut point par.
- Implementation: scene ko depth layers mein rakho (sky → far → mid → subject → foreground
  particles), camera = ek wrapper transform; har layer ka offset = camera × depthFactor.
  Zoom-to-detail: camera scale+translate ek hi tween mein, layers apne factor se peeche.
  Blur mehenga hai 4 vCPU par — sirf transition ke 6–10 frames par, chhota radius,
  ya scale+opacity se fake karo.

### 4.6 Transitions: cut on motion, object handoff
- Beat N ka last frame = beat N+1 ka first frame: ek carried object same pose mein
  agle scene mein jaata hai, ya transition A mein shuru hokar B mein khatm hota hai.
  Hard cut tabhi jab uska matlab ho. Fade default nahi hai.
- Morph transition: shared object jagah par rehta hai, duniya uske aas-paas badal jaati hai
  (MorphSVG / Flip iske liye bane hain). Whip-pan / smear: tez move mein stretch +
  motion-blur fake (scaleX badha kar) — strobing bhi cure hota hai.
- Implementation: scene boundaries ko timeline labels par rakho, handoff object ko
  dono scenes mein same id/pose do; transition tween label ke dono taraf faila ho.

### 4.7 Kinetic typography
- Vox style: bold geometric type, anchor point har naye word se pehle reposition,
  word slide-in; text animators range selectors ke saath. TED-Ed: type illustration
  ke saath integrate hoti hai, alag caption nahi lagti.
- Implementation: SplitText (words/chars) + stagger 40–80 ms + mask reveal
  (overflow hidden wrapper, yPercent 110→0, enter ease). Ek line mein ek hi emphasis
  word accent color/underline (Rough Notation style) ke saath. Counters: GSAP se
  object value tween + snap, tabular numbers taaki width na hile.
- Dhyaan: typewriter effect aur har word par bounce = amateur markers. Type blocks
  ki tarah aaye, padhne ka exact time mile, phir jaaye.

### 4.8 Diagram builds (explainer ka core)
- Diagram ek saath nahi, narration ke saath step-by-step banta hai: node pop
  (scale 0→1 overshoot), connector DrawSVG se draw-on, label uske baad, agla node.
  Har visual change voiceover ke emphasis word par timed (Vox: audio-driven keyframing,
  waveform markers). Rhubarb/word timings hamare paas already hain — timeline labels
  unhi par rakho.
- Patterns: build-in (arced path + squash + settle), materialize (scale+overshoot),
  forced-overlap/collision proof, pour/transform (MotionPath arcs par items ek-ek karke),
  before/after (same frame, chip flip), label call-out (marker circle draw-on → label).
- Arcs: organic cheezein straight line mein nahi chalti — MotionPath curviness 1.2–1.6.
- Stagger: sab ek saath kabhi nahi; 60–120 ms stagger hi hierarchy banata hai.

### 4.9 Particles, glow, depth (bina simulation ke)
- Closed-form seeded particles: har particle ka seed se birth pos/velocity/life fix;
  pos(t) = p0 + v·τ + ½gτ², opacity/size τ ka function. Confetti burst, sparkle,
  dust, embers — sab pure f(t), backwards seek bhi sahi, parallel render bhi sahi.
- Glow: radial-gradient sprite + opacity pulse; SVG filter blur sirf chhote areas par
  (poore frame par filter = 4 vCPU par render time phat jayega). Layered gradients
  (light top-left → saturated bottom-right) + white highlight 25–40% = flat-vector
  glossy look jo Kurzgesagt/Infographics Show use karte hain.
- Vignette + halka grain overlay poori film par ek jaisa — scenes ko ek duniya mein
  baandhta hai. Grain seeded rakho (per-frame random grain seek mein flicker karega;
  ya to fixed grain texture, ya frame-index-seeded).

### 4.10 Sound-sync (motion aadha audio mein hota hai)
- Har visual change ek sound event ke saath: pop par soft tick, land par thud,
  draw-on par pencil scratch, transition par whoosh (cut se ~0.15 s pehle J-cut style).
  Bina sound ke explainer unfinished lagta hai, chahe motion kitna bhi achha ho.
- Implementation: timeline labels hi SFX cue sheet hain — label time par SFX place karo,
  music bed neeche ducked. Motionmaxxing bhi picture+sound ek saath cut karta hai
  (uske liye ElevenLabs chahiye, hum apne SFX library se wahi karenge).

### 4.11 Timing discipline (numbers jo yaad rakhne hain)
- Entry 0.4–0.8 s, stagger 60–120 ms, median chhota move ~0.33 s.
- Key visual hold 2–4 s (Kurzgesagt) — padhne/samajhne ka time do; jaldi cut = confusion.
- Ek frame mein ek hero; emphasis spend hoti hai, spread nahi.
- Stepped motion (on-twos, 12 fps graphics) Vox ki pehchan hai — hamare smooth
  flat-vector style mein ye optional hai; sirf khaas editorial moments par trial karo,
  poori film par nahi (seek-render mein stepped = time ko quantize karna, aasan hai:
  t ko 1/12 par floor karke scene function ko do).

---

## 5. Recommended adoption order

1. **GSAP plugins ko asal mein use karo** (SplitText, DrawSVG, MorphSVG, MotionPath, Flip,
   CustomEase) — zero install, sabse bada turant gain. EASE token file banao.
2. **motionmaxxing trial**: sirf `runtime/motion.js` + rules references lo; ek existing
   scene ko uske eases se re-time karke A/B render karo. ElevenLabs/3D hisse skip.
   Apache-2.0 hai, NOTICE/license saath rakho.
3. **Lucide icons** diagram vocabulary ke liye adopt karo (ISC notice rakho).
4. **Annotation layer**: Rough.js (seeded) vs perfect-freehand vs Rough Notation —
   ek scene mein teeno ka chhota trial, ek chuno.
5. **Closed-form particle helper** khud likho (seeded, f(t)) — tsParticles ki jagah.
6. **Lottie** sirf tab jab ready-made asset ki asal zaroorat pade; pehle ek asset ka
   seek test + license check.
7. Motion Canvas / Revideo / anime.js / svg.js / Vivus / flubber: **skip** — duplicate
   engine ya already-covered kaam.

Ek line mein: **naya engine nahi chahiye; measured eases + GSAP plugins + icon/annotation
vocabulary + technique discipline hi motion ko "max" karegi.**
