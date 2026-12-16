# README-PRODUCTION — infinite-iq ("What if you had infinite IQ?")

Code written 2026-12-16 (code-only session: **nothing rendered yet** —
sneeze render was running). 1920×1080, voice 164.283 s →
composition **165.283 s** (voice + 1 s), 30 scenes = 30 script sentences.
19 scenes full 2D; sentences 8–13 + 17–21 are placeholder stages covered
by 5 Three.js inserts in composite. Toki presenter throughout (corner
crop re-overlay during inserts), captions ASS burned after composite.

## Files

| File | What |
|---|---|
| `script.md` / `PLAN.md` / `narration.txt` / `voice.mp3` | locked inputs |
| `prep_audio.py` | words.json (faster-whisper) + cues.json (rhubarb) + bed.wav (curious, seed 11) + mix.wav + captions.ass |
| `build_episode.py` | single-file 2D HTML builder; also locks insert windows → `inserts.json` + segment configs → `configs/insert{1..5}.json` |
| `web/index.html` + `web/main.js` | 5 inserts, one page, `config.insert` selects; deterministic `renderFrame(t)` |
| `web/lib/kit.js` | copy of `three-kit/kit.js` (CameraRig, LabelProjector, seg/envelope…) |
| `web/lib/three.module.js` | symlink → bench-dof vendored r160 (same as three-eye-v2) |
| `render.mjs` | insert renderer (adapted three-eye-v2): `--insert`, `--config`, `--times`, `--resume` |
| `configs/insert{1..5}.json` | **PLAN durations now** (18/8/12/7/10 s); overwritten word-locked by real `build_episode.py` |
| `composite.py` | inserts overlay + Toki corner crop + ASS captions + mix.wav |
| `render_all.sh` | full sequence after QA stills pass |
| `infinite-iq-dummy.html`, `inserts.dummy.json`, `configs-dummy/` | structure-test build, FAKE timing — do not render |

## How the composite works (read before changing backgrounds)

1. 2D render has **no captions** (`--captions ass` default) and the
   insert sentences are placeholder stages whose background is the
   **identical CSS radial gradient + vignette** as `web/index.html`
   (no film grain — grain would break the seam).
2. `composite.py` overlays each `insertN.mp4` full-frame at its
   `inserts.json` window, then re-overlays Toki's corner crop
   (`crop=480:580:0:500`) from the 2D render during the same windows.
   Inserts keep bottom-left 480×580 and the caption zone clear, so the
   crop blends into the matching gradient. Toki's poses/lip-sync in the
   2D timeline therefore play over the 3D hero.
3. `captions.ass` burns last → caption continuity across 2D/3D.
   `--captions html` exists for preview only (would be covered by inserts).

Insert windows: `[L(first) − 0.25, L(next) − 0.25]`; segments are
word-locked spans (line starts; invention splits on "seeing"/"touching").
Within-segment beats are fractions, so re-timing is safe. Dummy timing
suggests real windows may run **longer than PLAN** (voice is 164 s vs
~155 s estimate; dummy total 3D ≈ 64 s ≈ 1920 frames vs PLAN 55 s/1650).
Budget render time from the real build printout, not PLAN.

## Exact production sequence

```bash
cd ~/workspace/animation-studio
EP=episodes/infinite-iq
PY=$HOME/workspace/ricksclips-style/.venv/bin/python

# 1) Audio prep (whisper base.en CPU int8 + rhubarb + bed + mix + ASS)
$PY $EP/prep_audio.py
#    timing only:  $PY $EP/prep_audio.py --skip-bed

# 2) Build 2D HTML + lock insert windows/configs.
#    CHECK printout: alignment %, sync points, insert windows vs PLAN.
python3 $EP/build_episode.py
#    structure test without timing:  python3 $EP/build_episode.py --dummy

# 3) 2D snapshot QA (update --at from step-2 line starts; one per scene,
#    incl. one placeholder stage to verify Toki corner + chip)
export HYPERFRAMES_BROWSER_PATH=$HOME/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache
export TMPDIR=$PWD/.tmp
./node_modules/.bin/hyperframes snapshot $EP/infinite-iq.html \
  --at 1.0,6.0,11.0,16.0,21.0,27.0,33.0,73.0,77.0,83.0,118.0,123.0,129.0,134.0,139.0,144.0,150.0,156.0,161.0 \
  --output $EP/snapshots --no-end

# 4) 3D stills QA per insert at segment beats (times are fractions of
#    the locked segments — recompute from step-2 printout; PLAN-based
#    examples below). Check: hero ≥50%, Toki corner + caption zone clear,
#    label/leader-line placement, HUD not colliding with labels.
node $EP/render.mjs --insert brain     --out $EP/stills1 --times 1.5,4.5,7.0,11.5,15.5,17.5
node $EP/render.mjs --insert memory    --out $EP/stills2 --times 1.5,3.2,5.0,7.2
node $EP/render.mjs --insert chess     --out $EP/stills3 --times 2.0,5.0,8.0,11.0
node $EP/render.mjs --insert invention --out $EP/stills4 --times 1.0,3.5,5.5,6.7
node $EP/render.mjs --insert city      --out $EP/stills5 --times 1.5,4.0,7.0,9.5
#    seek-determinism: re-render 2-3 stills out of order, compare.

# 5) Full renders + composite (sequential; or just: bash $EP/render_all.sh)
./node_modules/.bin/hyperframes render $EP/infinite-iq.html \
  --output $EP/render-2d-silent.mp4 --workers 2
for i in 1 2 3 4 5; do
  node $EP/render.mjs --config $EP/configs/insert$i.json \
    --out $EP/insert$i-frames --fps 30 --quality 92 --resume
  ffmpeg -y -v error -framerate 30 -i $EP/insert$i-frames/f%04d.jpg \
    -c:v libx264 -pix_fmt yuv420p -crf 17 $EP/insert$i.mp4
done
python3 $EP/composite.py        # validates insert durations vs windows
ffprobe -v error -show_entries format=duration,size \
  -show_entries stream=width,height,r_frame_rate,codec_name \
  -of default=noprint_wrappers=1 $EP/infinite-iq-final.mp4
```

## Insert map (segments = narration beats)

- **3D-1 brain** (8–11) `watt/body/neurons/overheat`: displaced-sphere
  hemispheres + 260-neuron network + pulse instances; 20 W HUD + bulb
  compare → brain shrinks onto body figure, 2% vs 20% bars → camera
  pushes in, shell fades, 86 billion label → density/emissive/meter
  into red overheat.
- **3D-2 memory** (12–13) `chunks/digits`: 4 shape cubes drop on shelf,
  5th bounces off → 10 digit cubes (555 014 8826) rain scattered, grey
  out, snap into 3·3·4 groups with brackets.
- **3D-3 chess** (17–18) `tree/atoms`: instanced board + lathe pieces,
  seeded move-tree grows above board (drawRange) → pull-back into
  900-dot atom field, HUD exponent counts 10⁰→10¹²⁰ vs 10⁸⁰ bars.
- **3D-4 invention** (19) `scatter/assemble/glow`: exploded machine
  (gears/rings/core/arms/panel/pipe) reverse-explodes together,
  gears spin, core glows; wrench untouched on pedestal.
- **3D-5 city** (20–21) `broken/redesign`: instanced night city,
  red pulsing waste nodes + power lines, slow traffic → green sweep
  left→right, traffic smooths/speeds, traffic/batteries/hospitals labels.

2D scene map: S01 problem cards unlock · S02 4 domain cards · S03 IQ
counter spins to ∞ + ? · S04 brainpower tank crossed · S05 ranking line
+ reasoning/memory/speed chips · S06 bell curve, 85–115 band, 100
counter · S07 ∞ marker slides off ranking, falls · S08–13 stages ·
S14 FREE PASS stamp · S15 textbook flips to picture book · S16 board
pattern completes before teacher · S17–21 stages · S22 crowd hands +
camera flashes · S23 3 doors → one brain · S24 thought-bubble 42 vs
slow spoken answer · S25 grey slow clock/confetti · S26 punchline
before surprise box, balloon deflates · S27 sentence → 10 meaning
chips · S28 crowded room, empty circle · S29 ∞ morphs to ? · S30
curiosity/practice/problems cards + thumbs-up.

## Validation done (code-only session, no Chrome/render)

- `build_episode.py --dummy`: 30 scenes (11 stages), 105 anchors resolve,
  alignment 100% dummy / 95% synthetic whisper-variant test (split
  "eighty six", digit "20", 5% drops); episode JS `node --check` clean,
  no duplicate ids, all `#id` refs resolve, poses all valid mascot-v3
  names, no `Math.random`/`repeat:-1`.
- `web/main.js` + `render.mjs` + `kit.js`: `node --check` clean.
  Runtime smoke test in Node with real three r160 + stub DOM: all 5
  inserts build, PLAN durations exact (540/240/360/210/300 frames),
  `renderTime`/`renderFrame` swept incl. backwards seeks, no errors.
- `composite.py --dry-run` with dummy windows: filter graph builds;
  segment sums = window durations asserted.

## QA checklist before full render

- [ ] Step-2 printout: alignment ≥ ~90 %, insert windows sane; if total
      3D ≫ 55 s, re-budget render time (~1.5–2 s/frame uncontended).
- [ ] 2D snapshots: label overflow (DejaVu metrics assumed), S06 band
      vs curve, S07 ∞ exit, S22 hands not covering Toki, S27 chips.
- [ ] 3D stills: brain silhouette reads as brain (biggest art risk —
      fallback per PLAN: head-profile shell + network); chess tree not
      tangled; city nodes readable at 168 px sidebar; HUD/label overlap.
- [ ] Composite seam: extract 1 frame mid-insert from a test composite
      (or overlay stills) — Toki crop edge invisible?
- [ ] Mute test: bell curve, 20 W, 4 cubes, 10¹²⁰, red→green receipts.
- [ ] mix.wav loudness/ducking by ear; bed mood `curious` seed 11.

## Known risks

1. **No visual QA yet** — all coordinates blind; expect 1 fix round
   after snapshots/stills (brain shape, label overlaps most likely).
2. Toki-crop seam depends on identical gradients + inserts keeping the
   corner clear; JPEG/H.264 noise may show a faint edge. Fallback:
   feathered mask in composite.py, or drop Toki during inserts
   (blinking-v4 precedent).
3. Real insert durations unknown until prep; invention segment is the
   shortest (dummy 5.8 s, assemble ≈ 2 s) — if real assemble < 1.5 s,
   beats will feel rushed; consider stealing time from scatter/glow
   fractions in `web/main.js`.
4. Whisper `initial_prompt` = narration.txt can bias timestamps;
   step-2 sync printout is the check. Rhubarb `-d` hint: if it errors,
   rerun cues step without `-d` (moon-week note).
5. `web/lib/three.module.js` is a symlink into bench-dof (eye-v2
   pattern); if bench-dof moves, re-link before rendering.
