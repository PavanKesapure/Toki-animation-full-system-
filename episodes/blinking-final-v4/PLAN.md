# Blinking FINAL v4 — planning loop (plan → recheck → improve → recheck)

User instructions 2026-12-15: 3D eye improve (shapes, smooth camera,
slices + leader lines proper), Three.js skills setup mein add/customize,
Toki aur achha, phir EK VIDEO. Direction final: explained cheez hero,
realistic visuals, Toki presenter, hybrid 80-90% 2D + 3D mechanism inserts.
Poori narration 85s reuse (voice/cues/words/captions/music existing).

## Iteration 0 — first plan
| Time | Claim | Visual | Type |
|---|---|---|---|
|0-3|Stop blinking, burn|2D real eye frozen, veins/heat|SHOW|
|3-7|15-20/min|blinks+ticks+counter|COMPARE|
|7-11|20,000 wipes/day|lid wiper+counter|MECHANISM|
|11-15|screens 5-7|screen glow, slow blink|CAUSE|
|15-27|tear film, oil/water/mucin, breaks|**3D INSERT 1**: orbit wiper spreads film, layers explode w/ leader labels, merge, cracks/dry|MECHANISM+DIAGRAM|
|27-32|scatter/blur/dust|2D eye rays blur dust|MECHANISM|
|32-37|flood tears spill|2D flood|CAUSE|
|37-42|cornea O2 thru tears|2D cross-section O2 bubbles|DIAGRAM|
|42-47|cells dry crack infect|cells+germs|CAUSE|
|47-52|day: sores scar sight|eye progression|COMPARE|
|52-60|brain pain forces blink|signal chain, rescue blink, timer feels long|CAUSE|
|60-68|champion 41 min|stopwatch 41:00, Toki straining, tears|COMPARE|
|68-73|snakes goggles, fish drops|snake w/ clear goggle eye, fish in drops|SHOW|
|73-80|you have eyelids rescue|**3D INSERT 2**: orbit, slow wiper blink, shine|MECHANISM|
|80-85|eyes saving 20,000/day|2D eye clear, counter, celebrate, loop hook|COMPARE|

## Recheck 1 — critique
1. 3D insert 1 narration sync risk: oil/water/mucin words 18.5/19.9/21.3
   par labels aane chahiye; explode timing usi par lock karo, generic
   12s demo timeline nahi chalegi.
2. Insert transitions: hard cut 2D->3D cheap lagega. Zoom/push transition
   + same bg color family + caption continuity rakho.
3. 52-68 stretch: brain+timer do alag claims, visual change har 3-5s.
   Timer scene mein second hand slow + Toki strain progression.
4. Snakes/fish: sirf icons = v1 fail repeat. Snake eye par clear scale
   zoom, fish ke chaaron taraf drops/bubbles — mechanism dikhao.
5. Toki v3 presenter har 2D scene, pose per claim, <=25% width; 3D insert
   mein Toki nahi (hero eye), captions chalti rahengi.
6. End loop: final blink = opening eye, "20,000" counter wapas — loop feel.
7. Mute test + label readability 168px sidebar size par bhi.

Sudhaar v1: 3D timeline word-locked; push transitions; timer strain arc;
snake/fish mechanism zooms; loop ending.

## Recheck 2 — production critique
1. Render budget: 2D 85s HyperFrames ~8-10min; 3D inserts 12s+7s=19s
   @~1.4-2s/frame = 570 frames ~15-20min. Total feasible, sequential
   renders (RAM tight, parallel nahi).
2. Composite: 3D full-frame overlay via ffmpeg at exact windows,
   captions burned AFTER composite taaki continuity rahe. 2D build mein
   caption layer alag rakho / ya captions .ass se burn karo final par.
   Decision: 2D silent bina caption, final ffmpeg: overlay 3D + ass
   captions + mix.wav. Lip-sync sirf 2D hisse mein dikhega (theek hai,
   presenter insert mein off-screen).
3. Audio: mix.wav existing (voice+bed ducked) reuse, loudnorm check.
4. QA gates: snapshots har scene, 3D stills, contact sheet, mute test,
   ffprobe duration/fps, loudness.

## Recheck 3 — final gate
- [x] Har sentence visual type, REACT akela nahi
- [x] Hero = explained cheez; Toki presenter
- [x] 3D inserts word-synced labels/leader lines
- [x] Planning loop documented; ab implement

## Final QA (render ke baad)
- Video 84.94s, 1920x1080, 30fps, h264+aac, loudness -14.4 LUFS.
- Contact sheet + 14 frames check: hook, counters, 3D insert labels
  (oil/water word-sync), blur/flood/O2/cells, brain, timer 41:00,
  snake goggles, fish drops, 3D wiper insert, final 20,000x payoff.
- Renders: 2D 10m15s, insert1 366f @3.40s/f, insert2 194f @2.56s/f.
