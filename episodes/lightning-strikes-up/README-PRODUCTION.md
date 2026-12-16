# README-PRODUCTION — lightning-strikes-up
1920×1080, voice 139.48s (casper speed 122, atempo 1.07), composition 140.48s,
final 140.44s, 392 words / 37 lines, 125 MB.
Alignment 392/392 (100%), cues 823, karaoke captions 79 events / 392 \k tags.
Inserts (100% Three.js, ek hi set, no 2D block): cloud L1–10 0–40.05s,
leader L11–20 40.05–77.21s, return L21–37 77.21–140.48s.
SFX 118 cues, 17 synthesized kinds (incl. thunder/crack/fizz naye);
bed curious→dark (40.0s)→upbeat (112.0s); mix/final measured −13.95 LUFS, TP −1.43.
Render sequential only, no resume-skip (VFX): insert1 1202 frames 1.400 s/frame,
insert2 1115 frames 1.341 s/frame, insert3 1898 frames 1.504 s/frame
(total 4215 frames, ~1h47m incl. encodes; composite 7m17s, ek baar service
restart se composite marr gaya tha, sirf composite dobara chala).
Layout QA gate: insert1 13 samples/25 probes FAILS 0, insert2 12/11 FAILS 0,
insert3 21/21 FAILS 0 (qa/layout-qa-insert*.md). 2D page hai hi nahi
(100% 3D plan), isliye probe teeno inserts par chala.
QA stills: qa/stills1-sheet.jpg, stills1b, stills2, stills3, fix-check.jpg,
final-sheet.jpg — sab inspect kiye, fixes: cloud lighten+cutaway particles
front, labels Toki se hata kar right, leader brighter, L33 Toki crop fix,
sun left sky, HUD text shorten.

## Top-4 improvements applied
- three.quarks VFX (wrapper vfx.js, seeds 11/22/33, vfx.seek per frame):
  returnPlume=plume (hook 0:00, hero 1:17, flicker 1:45, replay 2:01,
  callback 2:14–2:20), chargeDust=sparks amber+/teal− (0:07–0:40, end warm),
  streamerBurst=sparks (crack 0:36, tower/tree 0:59–1:04, tower again 1:52),
  leaderTrail=trail ribbon (0:40–0:53, replay 0:56, dart 1:41, road 1:58),
  thunderRing=sparks circling emitter + torus rings (1:30–1:38, map 2:08),
  rainStreaks=sparks streaks ambient counter-motion (tez 0:53, 2:05),
  embers=sparks (dark beat 1:14, superheat 1:25, hero still 2:12).
- Craft rules: named camera move har segment (punch-in, pull-back reveal,
  orbit arc, crane rise/drop, tracking, whip, freeze, slow-mo ramp, low-angle
  hero, top shot, insert close-up, match-cut L16→L30), hold label-read par,
  hook ≤5s (UP NOT DOWN + arrow + voltage meter frame 1 se), anti-default
  warm amber dusk / slate-teal cloud / cream bolt, hero = mechanism,
  transitions as data (whip/freeze/match-cut plan table se).
- Layout QA probe gate FAILS 0 (upar numbers).
- Motion-design: cloud heavy-slow settle no overshoot, Toki light-bouncy,
  leader electric stepped pauses, return stroke straight/no-overshoot,
  1/3 rule (ek time par hero+ambient rain counter-motion), emotion poses
  per line (shrug honest beat, dizzy timer, worried thunder, celebrate ride).
Toki set ke andar: cloud me tairta, shadow ke saath bhaagta, leader ke saath
neeche, return stroke par ride upar, counting close-up — corner statue kabhi nahi.
Lip-sync rhubarb cues, gestures per segment + explainBeats, blink, bob.

## Thumbnail
lightning-thumbnail-final.jpg (1280×720) brief ke exact prompt se generated,
inspect kiya: "IT STRIKES UP!" text sahi, cream UP arrow, Toki bolt par ride,
hair static, tower+tree streamers, amber dusk, bottom-right clear.
Weakness: thumbnail Toki cream round hai, video wala mint robot+mustard scarf
nahi (brief prompt khud cream describe karta tha).

## Honest weaknesses
- Cloud ab bhi thoda rock-like dark slate hai; cutaway particles front layer
  me hain, asal volumetric cutaway nahi.
- Return plume kabhi-kabhi bada white blob lagta hai (close-up L22), bolt
  channel uske peeche chhup jata hai.
- Leader channel wide shots me patla hai; branches scratch jaise lag sakte hain.
- L7 top shot me Toki kuch pal caption zone ke paas neeche chala jata hai.
- Hills/pine cones midground me bade hain, kuch beats me hero se compete karte hain.
- Streamer growth opacity-ramp hai, asal length-growth nahi.
- Cold-viewer independent pass nahi hua (builder ne khud stills inspect kiye).
