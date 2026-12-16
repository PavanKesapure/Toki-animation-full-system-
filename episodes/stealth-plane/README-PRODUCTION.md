# README-PRODUCTION — stealth-plane
1920×1080, voice 146.32s (casper speed 122, atempo 1.07), composition 147.32s,
final 147.16s, 420 words / 37 lines, 112 MB.
Alignment 420/420 (100%), cues 893, karaoke captions 85 events / 424 \k tags.
Inserts: mechanism 0–54.41s, secret 78.43–109.19s, payoff 109.19–146.57s
(3D = 122.5s, 83%). 2D only history block lines 16–21.
SFX 113 cues, 16 synthesized kinds (incl. ping/blip/scrape/click/lock/zap/beep);
bed curious→dark (78.4s)→upbeat (122.3s); mix measured −14.19 LUFS, TP −1.39.
Render: inserts 1632+923+1121 frames at 0.89/0.94/0.97 s/frame, sequential
render_all.sh total ~81 min incl. 2D hyperframes + composite. QA stills
per insert beat inspected before full render (qa/stills*-sheet.jpg,
qa/fix-check.jpg, qa/2d-sheet.jpg); final contact sheet qa/final-sheet.jpg.

## Pipeline
prep_audio.py (whisper base.en + rhubarb + karaoke ASS) → build_episode.py
(2D HTML + inserts.json/configs/sfx_cues.json) → cp stealth-plane.html
index.html → build_insert_page.py (web/index.html) → make_audio.py →
render_all.sh (hyperframes 2D → 3 inserts → composite.py). Sequential only.
three.module.js r160 COPIED into web/lib (not symlink), kit.js copied from
three-kit. composite/render.mjs generalised (insert names mechanism/secret/
payoff, audio map index from insert count).

## Camera/3D improvements implemented (vs fall-through-earth)
- CameraRig spherical keys per segment: hold→move→hold, orbit ±0.35–0.6 rad
  on part introduction, dolly close-ups (plate/RAM/panels), push-punch hook/
  59/100x, whip 0.18-fraction moves into dish/plate/hall sections, labels
  faded during whips (envelope gaps). One idea per move.
- LabelProjector elbow leader lines to real 3D anchors (localToWorld),
  colour-matched, max 3 on screen, staggered, caption zone clear.
  Fall-through had no leader lines — fixed.
- Toki inside inserts projected from 3D anchors (wing/dish/plate/cockpit/
  hall), scale by camera distance, poses+lip-sync per segment; 2D block
  travel/paceExplain/hopTo. No corner statue.
- Faceted original jet from panel primitives + canvas panel texture, varied
  tints, flatShading, cyan rim + warm key + hemisphere, fake glow sprites,
  no shadow maps/bloom/DOF. Rays = real reflection math r=d−2(d·n)n off
  panel normals, pulse points travel paths, hit glows.
- Mechanism moves: dish sweep + pulse rings, normal-plane echo return,
  mirror plate tilt with echo meter 96%→7%, facets assemble, edge spikes,
  59 mini-jet grid, unstable wobble + correction arrows + counter, RAM
  soak shell, torch beam chain in mirror hall, range rings shrink,
  50→15 mi / 100x echo HUD, blip grows on approach, 1999 lock reticle,
  modern smooth jet deflection, scope HUD sweep + bird/jet blips.

## Honest weaknesses
- Radar dish still reads a bit lamp/UFO-like from some angles (bowl+rim
  geometry), though feed glow + sweep + label sell it.
- Rays are 1px lines + dotted pulses; visible but thinner than ideal
  (no bloom/tubes by budget rule).
- Jet is dark against night bg in a few wide shots; rim/edge lines help.
- Chip (bottom-centre) sits close above karaoke captions in some beats.
- Mirror-hall beam chain is stylised (plate-centre to plate-centre), not
  full reflection-solved like panel/plate rays.
