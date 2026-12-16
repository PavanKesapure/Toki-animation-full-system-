# Motion Guide — house motion-graphics rules

Goal: Kurzgesagt-lite feel (smooth organic easing, nothing fully static,
camera-led transitions, 2–4 s holds) + TED-Ed clarity (one idea per scene)
+ Zack D. hook discipline — with our own mascot/palette, code-drawn in
HyperFrames + GSAP. All presets live in `motion/motion.js`; never hand-roll
a tween when a preset exists (consistency is the brand).

## Golden rules

1. **Nothing is fully static.** Every scene has ambient motion: `Motion.float`,
   `Motion.ambientParticles`, `Motion.glowPulse`, mascot `bob`+`blink`.
   If a frame could be a poster, add a layer.
2. **Three motion layers, always:** primary (hero move the eye follows),
   secondary (reactions: labels settle late, antenna/scarf follow-through),
   ambient (dust, glow, drift). Flat = only primary.
3. **Easing is the biggest quality lever.** Linear = robotic (only loops:
   `arrowFlow`, spinners). Use `Motion.EASE` tokens, never raw strings:
   enter `power3.out`, exit `power2.in`, move `power2.inOut`,
   pop `back.out(1.7)`, camera `power1.inOut`, ambient `sine.inOut`.
4. **Anticipation → action → settle** on every meaningful move. Crouch before
   jump (`Motion.jump`), dip before pop-out, overshoot ~110% then settle.
   Without anticipation it feels robotic; without settle, unfinished.
5. **Motion is locked to narration**, not wall-clock guesses. Sync preset
   starts to Whisper word times (`Motion.onBeats`); pulse the exact word the
   voice stresses. Silence beat (`Motion.silenceBeat`) before every twist.
6. **Staging:** only move what the viewer should look at. One hero move at a
   time; everything else ambient or still-ish.

## Timing / rhythm

| Thing | Rule |
|---|---|
| New visual element | every 3–5 s |
| Full scene change | every 6–10 s (6–12 s long-form) |
| Key visual hold | 2–4 s minimum (slower than instinct) |
| Entrance duration | 0.4–0.55 s (`DUR.enter`) |
| Exit duration | 0.3–0.4 s (exits faster than entrances) |
| Stagger siblings | 0.04–0.09 s (`Motion.STAGGER` = 0.06) |
| Camera push/pan | 4–8 s, scale 1.0→1.08–1.12 max |
| Blink | every 2.5–4 s, head tilt ±3–8° |
| SFX punctuation | ≤1 per 10 s, synced to preset landings |

## Preset picker (motion/motion.js)

- **Entrances:** `popIn` cards/props/icons · `riseIn` text/labels/diagram
  parts · `dropIn` heavy/funny objects (lands with squash) · `slideIn`
  side panels · `staggerIn` lists & diagram builds (the workhorse).
- **Exits:** `popOut` (anticipation dip built in) · `slideOut` · `fadeOut`
  (backgrounds only — fades alone read cheap on hero elements).
- **Emphasis/acting:** `pulse` on stressed word · `wiggle` look-here ·
  `shake` danger/impact · `jump` celebration/surprise · `landSquash` any
  landing · `sway` antenna/scarf/props follow-through · `ringPulse`
  signal/attention · `silenceBeat` pre-twist breath.
- **Kinetic type:** `kineticWords` titles/big statements · `countUp` every
  spoken number (digits on screen, words in narration) · `highlightSweep`
  marker behind the key phrase.
- **Diagrams:** `drawOn` strokes/arrows/outlines (DrawSVG) · `barGrow` charts
  · `labelPop` callout + leader line · `arrowFlow` process direction ·
  `morphTo` object→diagram match cuts (MorphSVG) · `alongPath` journeys.
- **Camera:** `cameraPush` diagram/dread beats · `cameraPan` wide scenes ·
  `parallax` 3–5 layers at depth 0.2/0.5/1.0/1.3 on wide shots.
- **Transitions (motivated, never default):** `zoomThrough` into a detail ·
  `whipPan` location change · `irisReveal` punchline/spotlight ·
  `wipeReveal` before/after. Hard cut only on a joke beat.
- **FX:** `ambientParticles` dust/stars (seeded, ≤90 nodes) ·
  `confettiBurst` payoff only, once per video max · `glowPulse` radial
  gradient glow — **never** stacked SVG blur filters (kill render fps).

## Emotion / weight / material (2026-12-16)

Principles adapted in our own words from the LottieFiles
motion-design-skill (MIT; eval `repo-eval-2026-12-16/REPORT.md`),
scaled from UI timing to explainer timing. Tokens/helpers in
`motion/motion.js`: `Motion.EMOTION / WEIGHT / MATERIAL`,
`Motion.motionProfile({emotion,weight,material})`,
`Motion.enterWith(tl, el, at, {...})`, `Motion.counterMotion(...)`,
`Motion.thirdRule(moving, total)`.

- **Emotion → path + tempo:** joy = arcs + back.out overshoot;
  urgency/shock = straight + fast (power4.out); dread = slow creep
  (power1.inOut, 1.7x duration); wonder/calm = drift, sine easing.
- **Weight → settle:** feather/light bounce (overshoot 0.12-0.18);
  heavy/massive **never overshoot** and take 1.45-1.9x longer
  (jet/planet/machine must not bounce like Toki); squash shrinks
  with weight.
- **Material → rigidity:** metal 1.2x duration, 0% overshoot,
  power3.out; fluid 1.5x, sine; rubber springy; stone slowest.
  Precedence: material > weight > emotion for ease/overshoot;
  duration scales multiply.
- **1/3 rule:** at most ~1/3 of visible elements in deliberate
  motion at once (ambient drift excluded). Check at plan stage with
  `Motion.thirdRule(moving, total)`.
- **Counter-motion:** ambient layer drifts opposite the hero move at
  20-30% of its travel (`Motion.counterMotion`, ratio 0.25 default).
- Three layers always: primary / secondary follow-through / ambient.

Craft layer around this (camera vocabulary, hook check, curiosity
map, anti-default look): `../CRAFT-RULES.md` §1, §5, §8.

## Character acting (Toki)

- Emotion = brows/expression swap + head tilt + body squash, not face rig.
- Gesture on the stressed word (`Mascot.point/wave/think` + `Motion.pulse`).
- Secondary motion always on: `Mascot.bob`, antenna sway, blink schedule.
- Reaction delay: Toki reacts 0.15–0.3 s *after* the event (reads alive).
- Lip-sync from Rhubarb cues; mouth swaps alone = "talking sticker" without
  the above.

## Sound-synced motion

- Pop/whoosh/sting land exactly on preset settle frames.
- Music ducked under narration (−14 LUFS export); swell only at payoff.
- Counter ticks, wiper sweeps, button slams get diegetic SFX; ambience
  (room tone / wind) under every scene so cuts don't sound empty.

## Determinism / render safety (HyperFrames)

- Seekable only: paused GSAP timeline, no rAF, no clocks, seeded PRNG.
- Callbacks are suppressed under frame-seeking — presets use stepped
  `tl.set`/CSS interpolation instead of `onUpdate` (see `countUp`).
- Cap DOM particles (≤90 ambient, ≤60 confetti); glow = gradients, not blur.
- Vendor GSAP + plugins locally (`assets/`), no CDN. Plugins in use:
  DrawSVG, MorphSVG, SplitText, MotionPath, CustomEase, TextPlugin
  (all free since GSAP 3.13, commercial included).
- ScrollTrigger/Draggable/Flip: web-interaction plugins — **not** for
  seek-rendered video. GL shader transitions: skip as default (software GL).

## Pre-render checklist

- [ ] Every scene: primary + secondary + ambient layer present
- [ ] No linear easing except loops; no raw ease strings (tokens only)
- [ ] Every spoken number has `countUp`/label; every claim has a visual
- [ ] Preset starts synced to word times; silence beat before twist
- [ ] Camera never fully still >4 s; scene change every 6–10 s
- [ ] Emotion/weight/material profile chosen per hero move; heavy = no overshoot
- [ ] 1/3 rule holds; ambient counter-moves against hero
- [ ] Layout QA gate FAILS 0 (`node tools/layout-qa.mjs <episode.html>`, see tools/layout-qa.md)
- [ ] `node motion/test-motion.mjs` passes; `hyperframes lint` 0 errors

## Tools adopted / pending (2026-12-15)

- **GSAP plugins vendored** in `assets/`: DrawSVG, MorphSVG, SplitText,
  MotionPath, CustomEase, TextPlugin (free since GSAP 3.13).
- **Lucide icons** (`lucide-static` npm, ISC): diagram icon family, DrawSVG-able.
- **motionmaxxing** (github.com/Tejashmakwana/motionmaxxing, Apache-2.0):
  the "Motion Max" the user heard of — an agent skill + seek-safe runtime with
  12 measured eases, built for HyperFrames+GSAP. Cloned to
  `tools/motionmaxxing/` but **not run/integrated**: the clone failed an
  execution-risk check, so its code must not be executed/copied until the
  user explicitly approves. Our own `motion/motion.js` covers the same
  ground meanwhile. See `motion/TOOLS-RESEARCH.md`.
- **Motion Canvas / Revideo: skip** — duplicate engines, Motion Canvas
  dormant; HyperFrames already does seek-render.
- **Rough.js: deferred** — npm registry here only offers rough@3.0.1
  (research target was 4.6.6); revisit when available.
- Render env notes: `HYPERFRAMES_BROWSER_PATH` = Playwright headless_shell,
  `HYPERFRAMES_CACHE_DIR=~/.hf-private/cache`, `TMPDIR=$PWD/.tmp`
  (system /tmp is 512 MB). Compositions inline all JS (single-file).
  Measured: 86 s 1080p30 render = 7m25s, 3 workers, software GL.
