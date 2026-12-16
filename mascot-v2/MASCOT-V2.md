# Toki v2 + World system (2026-12-15)

User feedback on the blinking test video: assets/background/creativity weak,
character not artist-made looking, poses + backgrounds must change during
explanation like reference channels (rich world), eyes more detailed,
animation/effects better. Research: `../research-visual-quality.md`
(Twitter/X + web techniques) and `../research-github-assets.md`
(GitHub/free assets). This is the implementation.

## What changed

### Character — `mascot-v2.svg` + `mascot-v2.js`
Same identity (mint robot, cream face screen, coral pods/antenna, mustard
scarf — original, no channel copy), redrawn artist-style:
- Tapered organic shapes instead of plain rects; varied line weight
  (outer 11 / inner 6.5 / detail 4)
- Cel shading on shadow side + rim light on lit side (one light direction),
  gradient fills, glass face screen with reflection streak
- **Detailed eyes**: almond sclera, radial-gradient amber iris with spoke
  ticks, pupil, twin highlights, thick upper lid + lashes + crease line,
  lower-lid line; gaze moves (`lookAt`), blink squashes whole eye-ball
- Hands with thumb + finger grooves, shoe soles + highlights, scarf folds +
  flowing tail, ear-pod inner detail, chest glass panel, glowing antenna
- Grounding shadow ellipse that squashes with bob/jump

### Pose library (`Mascot.pose(tl, name, at, hold)`)
10 poses: `idle, present, presentL, explain, think, surprised, celebrate,
shrug, worried, wave` — each with anticipation dip → overshoot settle,
head tilt, body lean, antenna/scarf secondary lag, matching expression,
optional auto-return to idle. Plus `explainBeats(tl, times)` (alternating
open-hand gestures on speech beats), `walk` (leg/arm swing cycle), `jump`
(squash-stretch + shadow), `lookAt` (iris + head follow), `blink`.
⚠️ GSAP SVG rotation needs `svgOrigin` in rig coords — baked into helpers.
v1 API (`expression/mouth/lipSync/bob/wave/point/think/blink`) still works.

### Worlds — `../world/world.js`
`World.svg(name)` → layered 1920×1080 SVG, 4 parallax planes
(`.layer-far/.layer-mid/.layer-near/.layer-fg`):
- `eyeworld` — inside-the-eye: iris sun, eyelash forest, oil droplets,
  tear-film strata, tear lake
- `lab` — study interior: bookshelf, flasks, plant, arched night window,
  hanging lamp + light cone, rug
- `meadow` — day exterior: sun, clouds, hills, round trees, grass, flowers
- `night` — plum space/brain: stars, nebula, moon, glowing ground
`World.camera(tl, scene, at, dur, {x, zoom})` = true parallax move;
`World.ambient(tl, scene, at, dur)` = drifting motes (seek-safe).
New topic = new world function (30–60 min) or reuse + recolor.

### Effects — added to `../motion/motion.js`
`lightRays` (god-ray fan), `sparkleBurst` (4-point stars), `shadowBlob`,
`filmFinish` (vignette + feTurbulence grain overlay — cheapest
"not-a-slide-deck" upgrade), `depthBlur` (soft foreground).
Note: never put a literal closing script tag in motion.js comments —
compositions inline the file.

## Demo
`../episodes/blinking-v2-demo/` — first 42 s of the blinking episode
re-staged in v2 (same narration/lip-sync/captions, so comparison is honest):
eyeworld hook → lab layers → night payoff. `build_demo.py` regenerates the
single-file composition; `before-after.jpg` = side-by-side frames.
Full episode redo only after user approves demo.

## Per-episode time impact (honest)
- Pose/world/effects are reusable systems: staging a scene is now picking a
  world + 2–4 poses + camera, not drawing from scratch.
- New world per topic: +30–60 min first time, then reusable/recolorable.
- Full 4–6 min episode: was 2.5–4 h → now ~3–4.5 h (extra staging/QA),
  render similar (grain/blur add some capture cost; measure on full render).
- Quality ceiling unchanged in kind: polished flat-vector "lite", not
  frame-by-frame cartoon or Kurzgesagt studio output — but no longer
  slide-deck: character acts inside a lit, layered place.

## Next upgrades (from research, not yet built)
Kenney/OpenClipart/Bioicons CC0 props (recolor to palette, log licenses),
Rough.js annotation layer, 2-bone IK arms, pose-per-phrase automation from
word timings, shot-variety template (wide/medium/close/diagram-in-world).
