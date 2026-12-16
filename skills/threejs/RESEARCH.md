# Three.js agent skills — research & evaluation (2026-12-15)

Question: are there existing Three.js `SKILL.md` agent skills we can drop into the
animation-studio pipeline (16:9 explainer, 80–90% 2D + 1–2 Three.js mechanism
inserts, deterministic Playwright frame-seek rendering, no GPU / software GL,
original procedural art only, free/open tools)?

Short answer: **several good general skills exist, none fits our rendering model.**
All of them assume an interactive page: `requestAnimationFrame` loop, wall-clock
delta time, user controls, often React Three Fiber or WebGPU/TSL. None covers
deterministic offline frame rendering (`renderFrame(frame)` as a pure function),
2D label/leader-line overlays projected from 3D anchors, or software-GL budgets.
So we wrote our own skill (`SKILL.md` in this folder) that merges their general
best practices (paraphrased, attributed below) with lessons from
`../../three-eye-demo/`. No external code was run or copied verbatim; only
public docs/listings were read.

Local version reality check: our vendored Three.js is **r160**
(`three-eye-demo/web/lib/three.module.js`, `REVISION = '160'`). Most external
skills target r182–r187 — APIs they recommend (e.g. `THREE.Timer`, TSL node
materials, `BatchedMesh` refinements, WebGPU renderer) may not exist locally.
Verify any API against the vendored file before using it; do not upgrade
mid-episode.

## Candidates evaluated

| Skill / repo | URL | License (as stated) | Target | Verdict for us |
|---|---|---|---|---|
| CloudAI-X/threejs-skills (13 skills: fundamentals, geometry, materials, lighting, textures, animation, loaders, shaders, postprocessing, interaction, performance, R3F, asset pipeline) | https://github.com/CloudAI-X/threejs-skills | MIT per README/frontmatter (some listings note no LICENSE file in older snapshots — treat as MIT-stated, don't redistribute verbatim) | three r186, WebGL + WebGPU/TSL section, R3F 9 | **Best general reference.** Markdown-only, no scripts. Fundamentals/geometry/shaders/performance ideas merged (paraphrased) into our SKILL.md. rAF/controls/R3F parts rejected. |
| emalorenzo/three-agent-skills — `three-best-practices` (120+ rules, 18 categories) + `r3f-best-practices` | https://github.com/emalorenzo/three-agent-skills | MIT in SKILL.md frontmatter; listings note no LICENSE file in tree — same caution | three 0.182+, WebGL/WebGPU | **Best perf checklist.** Draw-call, dispose, geometry/material/texture, shader rules merged (paraphrased). R3F skill irrelevant (no React). Last pushed 2026-01-28 per listings. |
| wolffe/three.js-skills (30 specialist skills: procedural geometry, TSL materials, sky/weather, water, character, physics…) | https://github.com/wolffe/three.js-skills | MIT (LICENSE file present) | three 0.187, **WebGPU only, no WebGL fallback, no GLSL** | **Rejected as a base** — WebGPU-only is unusable on this no-GPU/software-GL machine. Procedural-geometry vocabulary (sweeps/lofts/revolves, polygon budgets) noted as inspiration only. Ships scripts — not run. |
| majidmanzarpour/threejs-game-skills (10 game skills + director) | https://github.com/majidmanzarpour/threejs-game-skills | MIT (per bundle attribution in efeislekel/game-forge) | Browser games, Vite+TS scaffold, optional paid AI asset APIs | **Rejected** — gameplay/UI/AAA-game scope, paid asset generation conflicts with original-art/free-only rules. |
| efeislekel/game-forge-claude-skill (bundle of the above + 2D modules) | https://github.com/efeislekel/game-forge-claude-skill | MIT modules, curated bundle | Games | Rejected, same reasons. Useful only as license/attribution cross-check. |
| MengTo/Skills — `threejs` | via `npx skills add MengTo/Skills --skill threejs` (listing: https://affpapa.org/en/nevibecode/skills/mengto-threejs) | MIT per listing | Interactive scenes, glTF, controls | General scene/camera/lights guidance; glTF-loading and controls focus doesn't match procedural inserts. Not adopted. |
| oakoss/agent-skills — `threejs` | via `npx skills add oakoss/agent-skills --skill threejs` (listing: https://affpapa.org/en/nevibecode/skills/oakoss-threejs) | MIT per listing | WebGPU + TSL + R3F, React 19 | Rejected — WebGPU/R3F stack we don't have. |
| iart-ai/webgl-animation-skills — `shader-glsl` etc. | https://github.com/iart-ai/webgl-animation-skills | not verified | Fragment-shader generative motion, standalone HTML | Shader-cookbook ideas (noise/fbm, fresnel-style math, avoid branching) are standard practice already in our tear-film shader. Not adopted; license unverified. |
| omspradippatil/Claude-Skills — `3d-visuals` | https://agentlefs.com/context/omspradippatil/Claude-Skills/.agents/skills/3d-visuals/SKILL.md | MIT per listing | Three/R3F/GLSL/glTF | Generic rules (InstancedMesh, POT textures, dispose). Already covered by better sources above. |

## What we took (paraphrased principles, not copied text)

From CloudAI-X + emalorenzo (both MIT-stated): import-map module loading,
renderer/color-space/tone-mapping setup, geometry reuse & merging, instancing
for repeats, POT canvas textures with correct `colorSpace`, material choice by
cost, light budgets, fresnel/dissolve shader patterns, uniform-driven effects,
dispose discipline, draw-call targets, avoiding per-frame allocations.

From our own three-eye-demo (measured 1.42 s/frame at 1920×1080, software GL):
deterministic `renderFrame(frame)`, seeded RNG, spherical camera path with
smoothstep segments, HTML labels + SVG leader lines to projected anchors,
explode layers with renderOrder/depthWrite handling, parametric BufferGeometry
bands, procedural canvas textures (iris/sclera/skin), fake glow sprites instead
of post-processing bloom.

## What we deliberately did NOT take

- WebGPU renderer / TSL node materials (wolffe, oakoss, parts of CloudAI-X):
  no GPU here; headless Chromium already falls back to software WebGL.
- React Three Fiber / drei / zustand: pipeline is vanilla modules + HyperFrames.
- OrbitControls / interaction / raycasting: inserts are authored, not interactive.
- glTF/Draco/KTX2 asset pipelines: original procedural art only, no model files.
- Game skills, physics engines, character controllers: out of scope.
- Any `npx skills add …` installer or repo scripts: untrusted code, not run.
  Skills were evaluated from public listings/README/SKILL.md text only.
