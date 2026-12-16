---
name: threejs-mechanism-inserts
description: Build deterministic Three.js mechanism inserts (10–20s) for the animation-studio 16:9 explainer pipeline — procedural geometry/textures, eased camera rig, 2D HTML labels with leader lines to projected 3D anchors, explode layers, clipping cross-sections, software-GL performance budgets, Playwright frame-seek rendering. Use for any Three.js/WebGL/shader/camera work in ~/workspace/animation-studio. Not for interactive pages, games, React Three Fiber, or WebGPU/TSL.
license: MIT (own work; general principles paraphrased from MIT-stated community skills — see RESEARCH.md)
metadata:
  author: animation-studio
  three-version: r160 (vendored at three-eye-demo/web/lib/three.module.js)
  based-on: CloudAI-X/threejs-skills, emalorenzo/three-agent-skills (three-best-practices), three-eye-demo lessons
---

# Three.js Mechanism Inserts — animation-studio skill

Hybrid model (user-approved): episode is 80–90% 2D (Toki + flat SVG world,
HyperFrames/GSAP). Three.js appears only as 1–2 **mechanism inserts** of
10–20 s where 3D genuinely explains better: orbit around an object, zoom into
a mechanism, explode layers apart, clipping-plane cross-section, particle
flow. Labels are **always 2D overlay** (HTML + SVG leader lines), never 3D
text. Reference implementation: `../../three-eye-demo/` (12 s eye, measured
**1.42 s/frame** at 1920×1080 on this no-GPU machine; a 10–20 s insert =
300–600 frames ≈ 7–15 min background render). Reusable helpers:
`../../three-kit/kit.js` (CameraRig, LabelProjector, seg/envelope/pulseAt,
seededRandom, applyExplode, createClip). Particles:
`../../three-kit/vfx.js` on vendored three.quarks 0.12.0
(plume/sparks/smoke/trail; seeded, fixed-step — render sequentially,
backwards seek replays from t=0; see `../../three-kit/VFX.md`).
Camera-move vocabulary + naming: `../../CRAFT-RULES.md` §1. Copy-paste skeleton:
`references/insert-template.md`. Why no external skill was adopted wholesale:
`RESEARCH.md`.

## Rule zero: deterministic frame-seek rendering

The renderer is offline: Playwright calls `window.renderFrame(frame)` per
frame and screenshots. Frame N must be a **pure function of N** — identical
whether rendered first, last, backwards, or after a resume.

- **No** `requestAnimationFrame` loop, `THREE.Clock`, `Date.now()`,
  `performance.now()`, delta-time accumulation, or physics stepping inside
  `renderFrame`. Time is `t = frame / FPS` and nothing else.
- **No** `Math.random()`. Build-time randomness uses a seeded RNG
  (`seededRandom(7)` from three-kit) so textures/particles are identical
  every run.
- Every animated value (camera, rotations, opacities, shader uniforms, label
  opacity) is computed from `t` via `seg(t,a,b)` / `envelope(...)` /
  `pulseAt(...)` each call — never incremented, never left over from the
  previous frame. If a value depends on "previous state", rewrite it as a
  function of t (precompute simulation curves at build time if needed).
- Set `window.ready = true` only after scene build + one `renderFrame(0)`.
  Render script waits for `window.ready`, then seeks frames in any order;
  support `RESUME=1` (skip existing frame files) — renders are long and the
  machine is shared. Never stack a Three render on another heavy job
  (4 cores, ~7.8 GB RAM).
- Layout gate before full render: `node tools/layout-qa.mjs
  episodes/<ep>/web/index.html --config episodes/<ep>/configs/insert<N>.json`
  must report FAILS 0 (labels/HUD OUT/CLIP/SPILL/OVERLAP;
  `../../tools/layout-qa.md`).
- QA before full render: render stills at each narration beat (start, each
  camera move end, explode peak, label peaks, end), view them, fix, *then*
  render the sequence. Also render 2–3 frames out of order and confirm they
  match the in-order stills (seek-determinism check).

## Renderer setup (software GL — this machine has no GPU)

Headless Chromium falls back to software WebGL even with `--use-gl=egl`.
Budget accordingly; the eye demo's numbers are the ceiling, not a floor.

```js
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(1920, 1080, false);
renderer.setPixelRatio(1);                       // never >1 offline
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
```

- `antialias: true` is worth it (MSAA in software is cheaper than fixing
  jagged silhouettes in post). `preserveDrawingBuffer` only if reading the
  canvas directly — Playwright screenshots don't need it; it costs memory.
- **No post-processing chain** (no EffectComposer/bloom/DOF — measured
  ~5.6–9.8 s/frame in the Ricks kit benchmarks). Fake glow with additive
  sprite textures (radial-gradient canvas), fake vignette with a CSS overlay
  div, fake DOF by keeping background elements dim/large/soft-textured.
- **Lights ≤ 4, no shadow maps by default.** Hemisphere (sky/ground tint) +
  one directional key + 1–2 coloured point rims is the house rig. If a
  contact shadow is essential: one directional shadow, 1024 map, tight
  frustum — and measure s/frame before/after.
- **Draw calls < 100**, ideally < 50. Reuse geometries/materials; share one
  cap geometry across explode layers (eye demo does). Repeats (lashes,
  particles, fibres-as-geometry) → `InstancedMesh` or `THREE.Points`, never
  hundreds of Meshes.
- **Geometry segments are CPU vertex cost.** Hero sphere 96×64 is fine;
  background/secondary parts 32–48. Parametric BufferGeometry bands
  (eyelids) recompute positions + `computeVertexNormals()` per frame — keep
  grids small (eye: 57×14) and only update when the driving parameter
  actually changes (quantize `close` to ~1/240 steps and cache).
- **Transparent overdraw is the silent killer** in software GL: every
  transparent layer shades every covered pixel. ≤ 4–5 stacked transparent
  surfaces over the hero, `depthWrite: false`, explicit `renderOrder`
  (opaque → shells → glow sprites → labels are DOM anyway).
- Materials by cost: `MeshStandardMaterial` default; `MeshPhysicalMaterial`
  (clearcoat/transmission) only for the one hero shell that needs it, never
  with `transmission` (extra render pass). `MeshBasicMaterial`/sprites for
  glow/particles. Custom `ShaderMaterial` for fresnel/iridescence/dissolve —
  keep fragment math cheap, no loops over noise octaves at 1080p.

## Procedural art only (original, no model files, no stock textures)

- All textures are **canvas-generated at build** (iris fibres, sclera veins,
  skin speckle in the eye demo). Power-of-two sizes (512/1024), colour maps
  get `texture.colorSpace = THREE.SRGBColorSpace`, `anisotropy` ≤ 4
  (software), `RepeatWrapping` only where tiling is intended.
- Geometry from primitives + parametric `BufferGeometry` + lathe/extrude/
  tube-style sweeps. Sphere caps for domes/layers: `SphereGeometry(r, w, h,
  0, 2π, 0, capAngle)` rotated to face camera; remap UVs planar
  (`u = x/2R + .5`) when a radial texture (iris) must map undistorted.
- Stylized-real medical-model look is the target: convincing materials and
  lighting, clean shapes, no attempt at photoreal anatomy (uncanny + slow).
  Match the episode palette/background gradient so the insert cuts in
  seamlessly from the 2D scene (same bg CSS gradient behind the canvas).

## Camera: authored moves, narration-timed

- Use three-kit `CameraRig` with spherical keyframes `{t, az, el, rad,
  target}`. Author moves as **hold → move → hold** aligned to narration
  beats: camera moves only while narration introduces the new view, holds
  still while a label is being read. Constant drift/orbit = seasick + labels
  unreadable.
- FOV 35–40 for mechanism work (less distortion, product-photo feel).
  Push-in = decrease `rad`; prefer that over FOV zoom. Target may drift
  (e.g. toward cornea) — keyframe it, don't parent camera to moving parts.
- One idea per move: orbit *or* push-in *or* explode, not all at once.
  Return to the entry framing at the end so the cut back to 2D matches.
- Idle life is subtle and sinusoidal from t (gaze wander, breathing bob
  ±0.03, pupil pulse) and **fades out** during label-reading holds
  (multiply by `1 - seg(...)`).

## Labels & leader lines (2D overlay, always)

- HTML label divs (episode label style: dark pill, coloured dot, title +
  small sub-line) at **fixed authored screen positions** in clear areas;
  SVG line/polyline + anchor dot track the 3D part. three-kit
  `LabelProjector` does this; `anchor` returns a **world-space** point
  (use `localToWorld(obj, {x,y,z})` for parts inside a rotated group).
- Order per frame: update scene from t → `scene.updateMatrixWorld(true)` →
  `renderer.render(...)` → `labels.update(t)`. Projecting before
  `updateMatrixWorld` is the #1 cause of leader lines lagging one frame /
  pointing at empty space.
- Label timing = `envelope(t, in, in+0.5, out-0.5, out)` matched to the
  narration word that names the part. Stagger multi-label reveals 0.2 s
  apart in narration order. Max ~3 labels on screen at once.
- Anchor on the part's visible surface, offset toward camera-facing side;
  during explode, anchor follows the layer's current position (compute from
  the same explode factor, don't hardcode). Check the anchor isn't behind
  the object from the current camera (`projectToScreen` returns `behind`;
  fade the label out if its part rotates away).
- Safe margins: labels ≥ 60 px from frame edges, clear of caption zone
  (bottom ~140 px) and of Toki's usual corner if composited over.

## Explode layers & cross-sections

- Explode: duplicate the shell geometry per layer (shared geometry, own
  material), translate along the mechanism axis with `applyExplode`, fade
  opacity in with the same factor, slight scale grow per layer for
  separation readability. Colour-code layers and match label dot colours
  exactly. Merge back before the insert ends (viewer must see it whole
  again) unless the narration ends on the exploded state.
- Clipping cross-section: `createClip(THREE, renderer, {normal, from, to})`,
  assign `material.clippingPlanes = [clip.plane]` per material to cut,
  animate `clip.set(seg(t,...))`. **Clipping reveals a hollow shell** —
  always add an inner surface or cap disc in a contrasting "cut" material,
  or it reads as broken geometry. `side: THREE.DoubleSide` on cut parts
  helps but doubles fragment cost; apply selectively.
- Shader effects (tear-film fresnel/iridescence, shine sweep, dissolve):
  uniforms are pure functions of t (`uTime = t`, `uGlow = f(t)`), set every
  frame. Fresnel = `pow(1 - abs(dot(V, N)), p)`; additive blending +
  `depthWrite: false` for glow shells.

## Version discipline

- Vendored Three is **r160** (`three-eye-demo/web/lib/three.module.js`),
  loaded via import map (`"three": "./lib/three.module.js"`). Copy that lib
  into each insert's `web/lib/` — no CDN (offline render), no npm install.
- External skills/docs target r182–r187 and recommend WebGPU/TSL/R3F APIs
  that **do not exist in r160** (`THREE.Timer`, node materials,
  `WebGPURenderer`). Before using any API from memory or the web, grep the
  vendored file: `grep -n "class Foo" web/lib/three.module.js`.
- Don't upgrade Three mid-episode. If an insert truly needs a newer API,
  that's a deliberate, separately-tested change with before/after stills.

## Insert workflow (per episode)

1. **Plan first** (house process): which mechanism, why 3D beats 2D here,
   narration beats → camera/label timeline on paper. 10–20 s, one mechanism.
2. Scaffold `episodes/<ep>/three-<name>/web/{index.html,main.js,lib/}` from
   `references/insert-template.md`; reuse eye-demo `render.mjs` pattern
   (Playwright, `--use-gl=egl --ignore-gpu-blocklist --disable-dev-shm-usage`,
   frame spec `"a-b"`, `RESUME=1`, JPEG q92 frames).
3. Build hero object procedurally; stills at beats; iterate on stills only.
4. Add camera rig + labels timed to narration word timestamps; stills again
   (check label/leader-line placement at every beat).
5. Full frame render in background (machine otherwise idle); assemble with
   FFmpeg; composite into episode (insert as video segment or image
   sequence in HyperFrames); check entry/exit cuts against 2D scenes.
6. Record s/frame + frame count in the episode notes; if > ~2.5 s/frame,
   profile before accepting (segments? transparent stack? shadow map?
   per-frame geometry rebuild?).

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Leader line points at empty space / lags | Projected before `scene.updateMatrixWorld(true)`, or anchor is local not world space |
| Frame differs when rendered out of order | Hidden state: accumulated rotation, `Math.random`, Clock, uninitialized uniform |
| Colours washed out / too dark | Missing `SRGBColorSpace` on renderer or colour texture; ACES exposure |
| Transparent shell invisible or black | `depthWrite` left true, wrong `renderOrder`, opacity animated but material not `transparent: true` |
| Cross-section looks hollow/broken | No inner surface/cap behind clipping plane (expected — add one) |
| Render suddenly 3× slower | Shadow map added, `transmission`, post-processing, segment counts, transparent overdraw, pixelRatio > 1 |
| API `undefined` / not a constructor | r182+ API used against vendored r160 — grep the lib file |
| Labels jitter | Anchor on a part with idle-life motion; damp or anchor to a steadier point |
