# Animation Studio — 16:9 flat-vector explainer pipeline

Set up 2026-12-15 from `~/workspace/research-2d-animation/` (REPORT.md +
DEEP-RESEARCH.md). Everything free/open-source, no paid services, no
copyrighted assets. Original mascot **Toki** (mint robot, mustard scarf) —
not copied from any existing channel's character or palette.

## What's installed (verified 2026-12-15)

| Piece | Version | Where | Verified |
|---|---|---|---|
| HyperFrames (HeyGen, Apache-2.0) | **0.10.46** (pinned) | `node_modules/`, `package.json` | `--version`, `--help`, `doctor`, `lint` 0 errors |
| GSAP | **3.15.1** (pinned, vendored) | `assets/gsap.min.js` + npm dep | file present, composition references local copy (no CDN) |
| Rhubarb Lip Sync | **1.14.0** Linux binary | `tools/rhubarb` → `tools/Rhubarb-Lip-Sync-1.14.0-Linux/` | `--version`, `--help`, real run on bundled `riddle.wav` → `examples/rhubarb-riddle-cues.json` |
| Node / Python / FFmpeg | 24.22.1 / 3.12.3 / 8.1.2 | system | `hyperframes doctor` |
| PIL + numpy | 10.2.0 / 1.26.4 | system python | thumbnail + bed + captions smoke tests |

⚠️ **Deferred on purpose:** first HyperFrames snapshot/render. At setup time a
heavy storm-oil render was running (load ~6, ~0.3 GB RAM free) and headless
Chrome still needs its first download. Lint passed; do the snapshot when the
machine is free (commands below). `doctor` also flagged: `~/.cache` is
group-writable so HyperFrames refuses it for Chrome — use the private cache
dir shown below. Memory warning was the background render, not a config bug.

## Layout
```
package.json / hyperframes.json   pinned deps + project config
assets/        gsap.min.js (vendored), mascot.js (copy for compositions)
compositions/  hello-mascot.html — working 6 s example (wave, expressions,
               demo lip-sync cues, think, point). New episodes = new .html here.
mascot/        mascot.svg (rig), mascot.js (GSAP helpers), MASCOT.md,
               expressions-sheet.svg (5 expressions + 9 mouths QA sheet)
templates/     script-template.md, titles-and-description.md,
               captions-longform.ass, captions-shorts.ass
tools/         rhubarb (+ release folder), make_thumbnail.py, make_bed.py,
               make_captions.py, embed_mascot.py, make_mascot_sheet.py
examples/      thumbnails/ (3 variants), bed-curious-8s.wav,
               captions-*-demo.ass, rhubarb-riddle-cues.json
```

## How each piece is used
- **HyperFrames**: a video = one HTML file; root `data-composition-id`,
  `data-width/height/duration`; timed elements `class="clip"` +
  `data-start/data-duration`; one paused GSAP timeline registered on
  `window.__timelines["main"]`. Renderer seeks frames in headless Chrome +
  FFmpeg — deterministic, narration sync exact.
  ```bash
  cd ~/workspace/animation-studio
  ./node_modules/.bin/hyperframes lint compositions/hello-mascot.html
  HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache ./node_modules/.bin/hyperframes browser ensure
  HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache ./node_modules/.bin/hyperframes snapshot \
      compositions/hello-mascot.html --at 0.8,2.6,5.4 --no-end --output examples/snapshots
  HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache ./node_modules/.bin/hyperframes render \
      compositions/hello-mascot.html --output examples/hello-mascot.mp4
  ```
  (Check `render --help` for fps/worker flags; research says set workers
  explicitly — auto chose 1 and lost 1.7×. Don't stack renders on other jobs.)
- **Mascot**: inline `mascot.svg` into the composition
  (`python3 tools/embed_mascot.py compositions/<ep>.html` at a
  `<!--MASCOT_SVG-->` marker), load `../assets/gsap.min.js` +
  `../assets/mascot.js`, drive with `Mascot.expression/lipSync/wave/point/
  think/bob/blink` — see `mascot/MASCOT.md`.
- **Rhubarb**: `tools/rhubarb --extendedShapes GHX -f json -o cues.json voice.wav`
  (WAV only; `-d script.txt` transcript hint improves accuracy). Embed
  `mouthCues` in the composition, `Mascot.lipSync(tl, cues, startSec)`.
- **Captions**: `python3 tools/make_captions.py words.json --style shorts|longform --out captions.ass`
  (words.json = faster-whisper word timestamps, whatif-pipeline shape).
  Long-form: prefer SRT upload + on-screen labels; burned style is fallback.
- **Thumbnail**: `python3 tools/make_thumbnail.py "STOP BLINKING?" outdir/`
  → 3 variants, 1280×720, PIL-drawn Toki + big text.
- **Music bed**: `python3 tools/make_bed.py --duration 420 --mood curious --out bed.wav`
  (moods: calm/curious/dark/upbeat; fully synthesized, zero copyright risk).
  Duck under narration with sidechain + loudnorm −14 LUFS (recipe in script header).

## Workflow: topic → final video
1. **Topic + fact sheet** — question people ask aloud; sources per number
   (`templates/script-template.md`).
2. **Script** — 2 s hook → tension by 0:30 → escalating beats (1 concept /
   30–45 s, new visual every 3–5 s) → twist → loop-back payoff. ~150–160 wpm.
3. **Voice** — Muse TTS (casper, approved); respell TTS trouble words.
4. **Timing** — faster-whisper word timestamps (existing whatif timing.py).
5. **Lip-sync** — Rhubarb on the narration WAV.
6. **Scenes** — one HyperFrames HTML per episode; Toki rig + flat SVG diagrams;
   AI images only for painted backgrounds/props if needed. Lint as you go.
7. **QA stills + gates** — `snapshot` key frames → inspect → fix, before full
   render. Layout probe FAILS 0 (`tools/layout-qa.md`), cold-viewer pass,
   mute test (`CRAFT-RULES.md` §7). Planning/script/camera craft:
   `CRAFT-RULES.md`; particles in inserts: `three-kit/VFX.md`.
8. **Music/SFX** — `make_bed.py` + ducking; captions via `make_captions.py`.
9. **Render** — HyperFrames, workers explicit, machine otherwise idle.
   Research estimate: 1080p30 ≈ 18 captured fps on 4 cores → 6 min ≈ 10–12 min.
10. **Publish pack** — title (formulas in templates), 3 thumbnails, description
    with chapters + sources, pinned question; cut 2–3 Shorts (hook/twist/diagram).

## Known limitations
- Flat-vector "lite" ceiling: clean shapes, simple acting, lip-sync — not
  frame-by-frame character animation or 3D spectacle. Script + character +
  consistency carry it.
- HyperFrames is pre-1.0, near-daily releases → versions pinned; upgrade
  deliberately and re-lint/re-snapshot after.
- Chrome not yet downloaded (deferred, see above); first snapshot/render will
  fetch it into `.cache/` — needs network + free RAM.
- Rhubarb is ~0.8× realtime single-threaded normally; during setup a 14 s clip
  took ~2.4 min at `nice -n 10 --threads 1` under the background render.
  Use default threads when machine is free.
- GSAP license is GreenSock's standard license (free incl. commercial since
  Apr 2025, not MIT) — fine for videos; don't build a competing no-code tool.
- TTS narration is a known "faceless" signal; personality must come from script.

## Still missing / next steps
1. First snapshot + 6 s render of hello-mascot (verify Chrome path + real fps)
   once storm-oil render finishes — also visually approve Toki.
2. Test video (60–90 s): "What if you stopped blinking for a day?" per
   DEEP-RESEARCH §5.1 — proves rig + lip-sync + diagram + doodle beats.
3. Scene/prop library growth (backgrounds, diagram parts) as episodes demand.
4. Optional later: Manim for math-heavy inserts; Hindi dub; paid music only
   once channel earns. Not installed now (keeps setup light).
