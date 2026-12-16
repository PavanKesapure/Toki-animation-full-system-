# three-kit — helpers for deterministic Three.js mechanism inserts

One dependency-free module: [`kit.js`](kit.js). Copy it into an insert's
`web/lib/kit.js` (next to vendored `three.module.js` r160) and import from
there — no npm, no build step, works with any Three version via duck-typing.

| Export | Use |
|---|---|
| `seg(t,a,b,ease?)`, `envelope(t,a,b,c,d)`, `pulseAt(t,start,dur)` | Narration-beat timing; every animated value as a pure function of t |
| `smooth`, `easeInOutCubic`, `easeOutCubic`, `easeInCubic`, `easeOutBack`, `lerp`, `clamp01` | Easings |
| `seededRandom(seed)` | Deterministic build-time randomness (textures, particles) — never `Math.random` |
| `CameraRig` | Spherical keyframes `{t, az, el, rad, target, fov?, ease?}` (or `pos:[x,y,z]`); `rig.apply(camera, t)`, `rig.poseAt(t)` |
| `LabelProjector` | HTML labels at fixed positions + SVG leader lines/dots tracking world-space anchors; `labels.update(t)` after render. Supports `elbow` polylines |
| `projectToScreen(point, camera, w, h)` | World → px, with `behind` flag (manual mat4, no THREE import) |
| `localToWorld(object, {x,y,z})` | Anchor points inside rotated groups |
| `applyExplode(items, k)`, `explodeFactor(t,...)` | Explode layers along authored dirs with opacity/scale |
| `createClip(THREE, renderer, {normal, from, to})` | Clipping-plane cross-section; `clip.set(k)`. Add inner surface/cap — clipping shows a hollow shell |

Toki in the scene: [`toki.js`](toki.js) — mascot-v3 rig ko Three.js page ke
andar animate karta hai (poses/expressions/lip-sync/blink/bob, plane mode
mein asli depth/occlusion + billboard, overlay mode mein Lightning wala DOM
raasta). Guide: [`TOKI-3D.md`](TOKI-3D.md). Test:
`node three-kit/toki-demo/run.mjs` (frames + determinism asserts).

Particles: [`vfx.js`](vfx.js) + vendored three.quarks 0.12.0
([`vendor/VENDOR.md`](vendor/VENDOR.md)) — plume/sparks/smoke/trail
presets, seeded + fixed-step deterministic. API + sequential-render
constraint: [`VFX.md`](VFX.md). Test: `node vfx-test/run.mjs`
(stills + sha256 determinism checks in `vfx-test/frames/`).

Rules + budgets: [`../skills/threejs/SKILL.md`](../skills/threejs/SKILL.md).
Skeleton: [`../skills/threejs/references/insert-template.md`](../skills/threejs/references/insert-template.md).

Test (pure math, plain Node): `node test.mjs` → `three-kit: all tests passed`
(verified 2026-12-15, incl. seek determinism, hold keyframes, projection,
behind-camera flag, explode).
