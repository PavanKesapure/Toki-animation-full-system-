# VFX — deterministic particles (three.quarks 0.12.0)

Particle effects for Three.js inserts: exhaust **plume**, impact
**sparks**, **smoke**, ribbon **trail**. Built on three.quarks 0.12.0
(MIT, pinned — see `vendor/VENDOR.md`), wrapped by
[`vfx.js`](vfx.js) so it obeys our frame-seek determinism rules.

## Setup in an insert

Copy into the episode's `web/lib/` (next to the vendored three r160):

```
three-kit/kit.js                  -> web/lib/kit.js
three-kit/vfx.js                  -> web/lib/vfx.js
three-kit/vendor/three.quarks.esm.js -> web/lib/three.quarks.esm.js
```

Import map in `web/index.html` (quarks imports bare `three` internally,
so both entries are required):

```html
<script type="importmap">{"imports":{
  "three":"./lib/three.module.js",
  "three.quarks":"./lib/three.quarks.esm.js"}}</script>
```

## API

```js
import * as THREE from 'three';
import * as Q from 'three.quarks';
import { createVFX } from './lib/vfx.js';

const vfx = createVFX({ THREE, Q, scene, seed: 7 });   // step: 1/60 default

vfx.add('plume',  { position: [-2.1, 0, 0], direction: [-1, 0.05, 0] });
vfx.add('sparks', { position: [0.4, 0.7, 0.4], direction: [-0.7, 0.8, 0.3],
                    start: 2.4, end: 3.1 });            // emission window, sim s
vfx.add('smoke',  { position: [-2.6, -1.7, -1], direction: [0.15, 1, 0] });
vfx.add('trail',  { path: t => [x(t), y(t), z(t)] });  // path REQUIRED

// in renderFrame(t), BEFORE renderer.render() and labels.update(t):
vfx.seek(t);
```

Preset options (all optional): `position [x,y,z]`, `direction [x,y,z]`
(cone axis; default +Z), `scale` (emitter scale), `rate` (particles/s),
`colorFrom` / `colorTo` (`[r,g,b,a]` 0..1, over particle life),
`start` / `end` (emission window in sim seconds — existing particles
finish their life), `intensity: t => 0..1` (emission envelope, e.g. tie
to throttle), `path: t => [x,y,z]` (emitter motion as a pure function
of t — plume nozzle following the jet, trail head, etc.), `gravity`
(sparks only), `length` (trail only, ribbon points, default 40).

Custom effect: `vfx.add(factoryFn, opts)` where
`factoryFn({THREE, Q, texture}, opts)` returns
`{ systems: [new Q.ParticleSystem({...}), ...] }`. The wrapper owns
stepping, seeding and rebuilds; the factory must be pure (same opts →
same systems, no outside state). Gotchas learned the hard way, already
handled in the presets: `ColorOverLife` wants a `Q.Gradient` and
multiplies by `startColor` (keep startColor white);
`Q.ColorRange` is a per-call random lerp, **not** an over-life ramp;
trail ribbons need `followLocalOrigin: true` and no sprite map.

## Determinism contract (the important part)

- Sim advances in **fixed steps** (1/60 s). `seek(t)` simulates forward
  from the last simulated time. Rendering frames sequentially
  (0, 1, 2, … at 30 fps) costs 2 steps/frame — cheap.
- **Backwards seek / cold seek to a still** rebuilds every system,
  re-seeds, and replays from t=0. Same seed + same seek sequence =
  byte-identical frames (proven in `vfx-test/`, see below).
- Replay cost grows with t: a cold still at t=10 s = 600 steps
  (order 1–2 s of CPU for a combo scene on this machine; measured
  cold seek to 1.2 s ≈ 200–500 ms including render at 960×540).
  **Render VFX inserts sequentially; do not resume-skip frames**
  (`RESUME=1` frame-skipping would replay from 0 for the first
  unrendered frame — correct output, but you pay the replay once;
  stills QA at late beats pays it per still).
- The wrapper installs its seeded RNG as `Math.random` only while
  creating/stepping systems and restores it after. Anything else in
  the insert must still never call `Math.random` (kit.js
  `seededRandom`), and `path`/`intensity` must be pure functions of t.
- Add all effects before the first `seek()`; adding later forces a
  rebuild+replay to the current time (correct, just not free).

## Budgets (software GL, no GPU)

Preset rates: plume 260/s, sparks 200/s, smoke 60/s, trail 3/s.
Keep total live particles ≲ 1500 and ≤ 3 presets per insert unless
measured. Additive billboards are transparent overdraw — plume+sparks
over the hero is fine, stacking smoke+plume+sparks full-frame is not.
Measure s/frame on QA stills before committing (skill rule: >2.5
s/frame = profile first).

## Test evidence

`node three-kit/vfx-test/run.mjs` (headless Chromium, 960×540,
sequential) renders each preset + a combo at t=1.2 s into
`vfx-test/frames/` and checks determinism by sha256. Last run
2026-12-16: all 5 checks PASS — cold seek twice identical,
sequential frames 0..36 == cold seek, forward-to-2.0-then-back ==
cold seek, different seed differs, no page errors. Frame hashes
(combo, seed 7): `e88466f23d4f1f53`. Console shows the known
`updateRange` deprecation warnings from quarks 0.12 on r160 —
harmless, render is correct.
