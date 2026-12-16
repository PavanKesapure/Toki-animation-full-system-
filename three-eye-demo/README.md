# Three.js 3D Eye — Prototype

Sawal: kya Three.js se 3D eye bana kar explanation mein use kar sakte hain?
Jawab: **haan, feasible hai — lekin poori video 3D nahi, hybrid model best hai**
(2D character/world + 3D mechanism inserts + 2D labels).

## Files
- `three-eye-demo.mp4` — 12s, 1920×1080, 30fps, 360 frames, 7.5 MB
- `compare-2d-vs-3d.jpg` — v3 2D eye frame vs 3D eye frame side-by-side
- `web/index.html` + `web/main.js` — scene (procedural iris/sclera/skin textures,
  cornea dome, iridescent tear-film shader, parametric almond eyelid bands + lashes,
  optic nerve, explode layers, HTML labels with SVG leader lines to projected 3D anchors)
- `render.mjs` — Playwright headless Chromium, `--use-gl=egl` (bench-dof approach),
  deterministic `renderFrame(frame)`, RESUME=1 supported
- `frames/`, `stills/` — rendered frames + QA stills

## Timeline (12s)
0–3s front view, gaze + blink → 3–6s camera orbit side, slow wiper blink
("Eyelid = wiper") → 6–9.5s zoom, tear-film 3 layers explode with 2D labels →
9.5–12s layers merge, blink + shine sweep, return front.

## Measured
- Render: **1.42 s/frame** at 1920×1080 (360 frames ≈ 8.6 min) on this no-GPU machine.
  Note: Chromium logged software-WebGL fallback despite EGL flags; speed still fine
  because scene is small. Screenshot (HTML labels) is part of the cost.
- Ek 10–20s ka 3D insert = 300–600 frames = ~7–15 min background render.

## Quality — honest
- Iris (procedural fibres), sclera veins, cornea gloss, tear-film iridescence:
  convincing, stylized-real medical-model look.
- Eyelids: smooth peach bands, koi face/socket nahi — floating eyeball model lagta
  hai. Side view mein lid edge hard hai. Poori video isi style mein uncanny/cheap
  lag sakti hai; 10–20s insert ke roop mein premium lagta hai.

## Kahan 3D best / kahan 2D best
- 3D: mechanism zoom, rotation/orbit, layers explode view, cross-section
  (clipping plane se lens/retina andar se), particle flow (oxygen, tears),
  scale/speed ke physical demos.
- 2D: character acting, labels/diagrams, numbers, comparisons, emotion, story beats.

## Hybrid proposal
Episode ka 80–90% v3 grammar (Toki + 2D explanatory visuals), beech mein
1–2 Three.js mechanism inserts (10–20s each) jahan 3D sach mein samjhata hai.
Labels hamesha 2D overlay (is demo mein proof hai — leader lines 3D anchors ko track karti hain).

## Time par asar
- Pehla mechanism template banane mein zyada time (ye prototype iterations samet bana);
  reuse par naya mechanism insert ~45–90 min build + 7–15 min render.
- Per episode: 1 insert ke saath kul +30–60 min vs sirf-2D (3.5–5h → ~4–5.5h),
  lekin mechanism wale scenes ki quality/clarity mein bada jump.
