# Three.js 3D Eye v2 — explanation insert

Improved version of `../three-eye-demo/` (demo untouched). Same idea — hybrid
2D episode + 3D mechanism insert — with the demo's weak points fixed:
floating eyeball / peach lid bands / straight leader lines.

## What changed vs demo

**Shapes**
- Socket context: polar skin sheet around the eye with brow ridge + instanced
  brow hairs, cheek mound, nose-bridge hint, temple falloff, feathered edges
  (stylized close-up, no uncanny face). Vertex-colour AO: socket recess,
  under-brow shadow, under-eye line, cheek warmth.
- Eyelids with real thickness: parametric almond bands whose profile runs
  inner pink surface → rolled margin rim → outer skin with crease groove
  (radius dip + AO), rosy margin, canthus tuck + AO. Closed lid bulges over
  the cornea. Fake contact shadow of lid on sclera, glossy tear meniscus
  along both margins, puncta dots, caruncle (tear-duct mound) + canthus wedges.
- Lashes: 61 upper / 31 lower instanced bent tapered hairs, fanned + jittered,
  re-posed from the margin curve every frame.
- Eyeball: cornea dome bulge (apex proud of iris, limbal gloss ring, iridescence),
  iris as a shallow cone recessed behind the cornea (real anterior-chamber
  depth in profile), pupil recess + rim, warmer sclera with veins, catchlights.
- Tear-film layers are solid curved slices (lathe profile: inner arc →
  bevelled rim → outer arc) with distinct thickness (oil .032 / water .072 /
  mucin .044), opaque rim rings, clean gaps, staggered peel-out / reverse
  merge, fake soft shadow each slice casts back on the eye.

**Camera** — keyframed track (az/el/radius/fov/lookAt) sampled with
smootherstep: anticipation counter-move before the orbit, eased swing to
profile, hold with micro-drift, swing + dolly overshoot into the explode,
settle, slow push during label hold, eased return. FOV compression +
velocity-driven focus vignette on fast moves. No linear pans. Gaze saccades
(90 ms hops) in the front segment; ball and face are separate groups so the
brow/lids don't rotate with gaze.

**Labels / leader lines** — cards with numbered chips + accent bar, elbow
routing (anchor → horizontal → vertical → label edge), dot + expanding ring
exactly on the 3D anchor (layer rim / lid body / cornea rim), line draw-in
(dashoffset) synced with label fade/slide. Labels: Eyelid = wiper,
Oil / Water / Mucin, Cornea, final "Blink = fresh tear film". Fixed slots
ordered to match anchor heights, so lines never cross text.

## Timeline (default 14.8 s @ 30 fps = 444 frames)

`front 3.2` gaze saccades + blink → `wiper 3.6` orbit to profile, slow blink,
"Eyelid = wiper" → `explode 4.6` swing/dolly, layers peel out staggered,
Oil/Water/Mucin + Cornea labels → `merge 3.4` layers merge, return front,
blink + tear shine sweep, final label.

## API

Browser (`web/index.html`, deterministic — pure function of time):
```js
window.setConfig({...})   // merge over defaults, rebuild timeline+labels, returns duration (s)
window.renderFrame(frame) // frame at config fps
window.renderTime(t)      // seconds
window.duration()         // seconds
window.getConfig()
window.ready              // true when loaded
// or preview: index.html?config=<urlencoded JSON>
```

Config shape (all optional, deep-merged):
```json
{
  "fps": 30,
  "segments": { "front": 3.2, "wiper": 3.6, "explode": 4.6, "merge": 3.4 },
  "show": { "title": false, "badge": false, "corneaLabel": true, "finalLabel": true },
  "title": { "t": "THE 3D EYE", "s": "Why blinking keeps your eyes wet" },
  "badge": "3D INSERT",
  "skinTone": "#e0a678",
  "labels": {
    "lid":    { "t": "Eyelid = wiper", "s": "spreads the tear film" },
    "oil":    { "t": "Oil layer",   "s": "stops evaporation",  "chip": "1" },
    "water":  { "t": "Water layer", "s": "oxygen + nutrients", "chip": "2" },
    "mucin":  { "t": "Mucin layer", "s": "grips the cornea",   "chip": "3" },
    "cornea": { "t": "Cornea",      "s": "clear window of the eye" },
    "final":  { "t": "Blink = fresh tear film", "s": "every 3–4 seconds" }
  }
}
```
Segment durations drive everything (camera keys, blinks, label windows), so a
15–20 s insert = e.g. `{"segments":{"front":4,"wiper":4.5,"explode":6,"merge":4}}`
(18.5 s). Keep `explode` ≥ ~3.8 s so labels have time to read.
See `config.example.json`.

## Render

```bash
# full insert (all frames) -> frames/f0000.jpg ...
node render.mjs --out frames --resume
# frame range / list
node render.mjs --out frames --frames 0-443
node render.mjs --out frames --frames 10,50,90
# QA stills at given seconds -> stills/t10_20.jpg ...
node render.mjs --out stills --times 0.9,5.15,10.2
# custom config / fps / quality
node render.mjs --out frames --config my-config.json --fps 30 --quality 92 --resume
```
Then mux as usual, e.g.
`ffmpeg -framerate 30 -i frames/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 17 eye-insert.mp4`

Headless Chromium (Playwright from `bench-dof`), software WebGL, 1920×1080.
Three.js r160 vendored via symlink `web/lib/three.module.js` → bench-dof.

## Measured

- QA stills in `stills/` (7 key times + `contact.jpg`), visually verified.
- Render speed: ~3.0–3.6 s/frame measured 2026-12-15 **while the machine was
  contended** (load ~3/4 cores from other work; demo measured 1.42 s/frame
  uncontended). Scene JS+GL queue is ~10 ms/frame; cost is software
  rasterization + screenshot flush. Budget a 444-frame insert at roughly
  15–25 min background render depending on machine load; `--resume` makes it
  restartable. No shadow maps (fake AO/shadows) to keep it deterministic.

## Honest limits

- Skin is stylized/airbrushed medical-model, not photoreal; socket ring
  shading is deliberate but visible. Brow hairs read as strokes at full res.
- Profile wiper view shows the mask sheet edge feathering into the backdrop
  on the temple side — reads as vignette, not a head.
- Iris is large/stylized (matches demo + 2D v3 grammar).
