# Toki 3D page ke andar — `three-kit/toki.js` guide

Toki ko Three.js insert page mein poses, expressions, haath movement aur
lip-sync ke saath animate karne ka ready-made raasta. **Naya character ya
naya rig mat banao** — ye module asal `mascot-v3` rig (SVG + GSAP helpers)
ko hi 3D scene se jodta hai.

## Pehle ye samjho: Lightning mein Toki asal mein kaisa tha

Lightning episode mein Toki WebGL scene ke andar **nahi** tha. Wo ek DOM
SVG overlay tha (`#mascot-wrap`, canvas ke upar z-index 20) jise har frame
3D anchor point ko screen par project karke (`projectToScreen` + distance
se scale) set ke andar rakha gaya tha. Poses/expressions/lip-sync ek paused
GSAP timeline se aate the: `Mascot.pose()` har line par, `Mascot.lipSync()`
Rhubarb cues se, `Mascot.blink()`, aur anchor par sin-bob.

Ye wiring har episode ke `main.js` mein haath se likhi gayi thi. Repo-test
episode (why-ice-floats) mein wahi wiring chhoot gayi — Toki sirf
wrap-transform se ghuma/hop kiya, pose/expression/lip-sync aaye hi nahi.
`toki.js` wahi poori wiring ek module mein band karta hai, taaki agli baar
chhoote nahi. **Sirf `#mascot-wrap` ko transform karna Toki animation
nahi hai.**

## Do modes

| | `mode: "plane"` (default) | `mode: "overlay"` |
|---|---|---|
| Toki kahan hai | Asli Three.js scene mein ek plane par (canvas texture) | DOM SVG overlay, 3D anchor screen par project |
| Occlusion | Haan — pillar/mechanism ke peeche chhupega, depth sahi | Nahi — hamesha sabke upar |
| Sharpness | Texture (default 768px) — normal size par crisp, bade close-up par halka soft | Vector, hamesha crisp + drop-shadow |
| Billboard | `billboard: true` (camera-facing), `"cylinder"` (sirf yaw), ya `false` | Hamesha camera-facing (2D hai) |
| acting.js travel/hopTo | Nahi (wo wrapper px mein chalte hain) | Haan, `toki.wrap` par |
| Cost | Har frame SVG rasterize (~50–190 ms software render mein measure; episode render ~1.25 s/frame ke saamne chhota) | Lagbhag free |
| Kab use karo | Default. Toki set ke andar mechanism se interact kare, peeche/aage jaaye | Toki hamesha presenter layer par chahiye, ya render time tight hai |

Dono modes mein API ek hi hai; mode badalne se acting code nahi badalta.

## Episode page mein wiring (copy-list)

Insert page (`episodes/<name>/web/`) ke liye:

1. `three-kit/toki.js` → `web/lib/toki.js` copy karo (saath mein
   `kit.js`, `three.module.js` r160 jaise pehle se hota hai).
2. Build script (`build_insert_page.py` pattern, Lightning wala) page mein
   inline kare: mascot SVG, `assets/gsap.min.js`, `mascot-v3/mascot-v3.js`,
   `mascot-v3/acting.js` (optional), aur `window.CUES = cues.json ke
   mouthCues`.
3. `main.js` mein:

```js
import * as THREE from "three";
import { createToki } from "./lib/toki.js";

// scene/camera/renderer banane ke baad:
const toki = await createToki({
  THREE, scene, camera,
  mode: "plane",                       // ya "overlay"
  svgText: document.querySelector("#mascot-wrap svg").outerHTML,
  height: 2.6,                         // world units (padded rig height)
  cues: window.CUES, cueOffset: -cfg.start,   // insert ka start offset
  duration,                            // blink auto-pattern ke liye
  anchorAt: (t) => tokiAnchorAt(t),    // [x,y,z] ya {pos, scale, flip, rot}
});
toki.segments(SEG_POSES, segTimes);    // har line: pose + explain-beat

window.renderTime = async (t) => {     // ASYNC rakho (neeche note)
  rig.apply(camera, t);
  // ... mechanism state ...
  await toki.update(t);                // pose/expr/mouth/blink/bob/position
  renderer.render(scene, camera);
};
```

**Async note:** plane mode mein `update()` SVG rasterize karta hai, isliye
promise return karta hai. `renderTime` ko `async` rakho aur `await
toki.update(t)` renderer se pehle karo. Episode `render.mjs` /
`tools/render_insert.mjs` `page.evaluate` use karte hain jo promise ko
await karta hai — isliye async renderTime bina render-script badle chalta
hai. Overlay mode mein bhi wahi signature rakho.

Anchor = Toki ke **pair** (feet/shadow centre), dono modes mein. Zameen par
khada hai to anchor y = ground y. `height` poori padded rig height hai
(antenna + jump padding samet), body uska ~80%. Toki frame width ka ≤25%
rakho — explained object hero hai.

## Acting API

```js
toki.segments(poses, segTimes)   // Lightning pattern: har segment pose +
                                 // explainBeat, hold baad khud idle
toki.pose("present", at, hold)   // 18 poses: idle present presentL explain
                                 // pointUp think shrug celebrate worried
                                 // wave hold thumbsUp surprised sad
                                 // determined dizzy relieved bow
toki.expression("happy", at)     // 10: neutral happy celebrating surprised
                                 // thinking worried sad determined dizzy relieved
                                 // (mouth lip-sync ke paas rehta hai;
                                 //  silent beat par {mouth:"D"} do)
toki.lipSync(cues, offset)       // Rhubarb array ya poora {mouthCues:[...]}
toki.explainBeats([t1, t2])      // speech-beat haath gestures
toki.blink([2.4, 6.3])           // ya createToki mein blinks:"auto"
toki.lookAt(dx, dy, at)          // gaze + head follow (clamped)
toki.wave(at); toki.jump(at);
toki.schedule([{at, pose, hold}, {at, expr}, {at, beats:[...]},
               {at, look:[dx,dy]}, {at, wave:true}])
toki.setAnchor([x,y,z], {scale, flip, rot})  // anchorAt ki jagah per-frame
toki.debugState()                // {mouth, expr} — QA assert ke liye
toki.tl / toki.Mascot / toki.wrap / toki.mesh  // escape hatch
```

Idle life built-in hai: blink (auto pattern fixed hai — deterministic),
anchor bob + sway (Lightning jaisa sin), pose ke saath antenna/scarf lag
rig ke andar se aata hai.

## Lip-sync cues kahan se aayein

Rhubarb binary repo mein nahi hai (87 MB). Ek baar:

```bash
bash tools/setup_rhubarb.sh        # official 1.14.0, OS build, size-verify
```

Phir episode audio prep mein (Lightning `prep_audio.py` pattern):

```bash
tools/rhubarb --extendedShapes GHX -f json -o episodes/<name>/cues.json \
  -d episodes/<name>/narration.txt episodes/<name>/voice.wav
```

`--extendedShapes GHX` zaroori hai — rig ke mouth shapes A–H + X hain.
Build script `cues.json` ke `mouthCues` page mein `window.CUES` banakar
daale, aur insert ke hisaab se `cueOffset: -cfg.start` do.

## Determinism

Har frame time ka pure function hai: paused GSAP timeline `tl.seek(t)`,
fixed blink pattern, koi clock/rAF/`Math.random` nahi. Seek peeche karke
wahi frame dobara render karo to byte-identical aata hai (demo test mein
sha256 se verify). Plane mode mein SVG string same ho to raster cache se
skip hota hai.

## Demo / test

```bash
node three-kit/toki-demo/run.mjs
```

12 s ka chhota 3D set: present → explain → think → pillar ke peeche
(occlusion) → presentL → surprised → celebrate, synthetic lip-sync cues,
camera orbit (billboard proof), phir overlay mode ka ek frame. Asserts:
mouth shapes badle, pause mein X, expressions sahi, seek-back determinism.
Frames `three-kit/toki-demo/frames/` mein (test output — repo mein mat
daalo). Chahiye: `npm install` (playwright devDep) +
`npx playwright install chromium`.

## Troubleshooting

- **Toki sirf ghum/hop kar raha hai, pose/mouth nahi** — tum wrap-transform
  kar rahe ho, timeline nahi. `createToki` + `toki.segments()` use karo aur
  har frame `await toki.update(t)` call karo.
- **Mouth nahi hil raha** — cues khaali hain ya offset galat hai. Console
  warning dekho; `cues.json` bana? `cueOffset` insert start ke hisaab se
  hai? `toki.debugState().mouth` alag-alag t par check karo.
- **Pose nahi badal raha** — `segments()`/`pose()` ke `at` times insert ke
  local time mein hain (0 = insert start), episode ke global time mein nahi.
- **Haath/antenna kata hua (plane mode)** — rig ke bahar jaane wale hisse
  padded viewBox se bachte hain; agar phir bhi kate to pose jump height
  zyada hai. `textureWidth` badhane se sharpness badhegi, kata hua theek
  nahi hoga.
- **Toki ulta dikh raha hai** — `flip: -1` anchor mein do (left-facing).
- **Chromium renderer crash / page ready nahi** — chhota `/tmp` bhar gaya
  hoga. `TMPDIR=$PWD/.tmp` set karke chalao (demo runner khud karta hai).
- **Render slow** — `textureWidth: 512` karo (chhote Toki ke liye kaafi),
  ya overlay mode lo. Pehle measure karo: `toki.stats` raster count/ms
  deta hai.
