# Toki — original mascot rig

**Design (original, made for this studio 2026-12-15):** a squarish mint-green
robot with a cream face screen, coral ear pods + antenna bulb, and a mustard
scarf. Silhouette, palette and accessories are deliberately distinct from any
existing channel's character (no bird, no bean-head, no stick figure).
Palette: mint `#7FD1B9`, mint-dark `#57B79B`, cream `#FFF6E9`, coral `#FF6B5E`,
mustard `#FFC24B`, plum outline `#2E2240`. House background: cream paper
`#FFF4E0` or plum `#2E2240` for night/space beats.

Files: `mascot.svg` (rig, viewBox 600×700), `mascot.js` (GSAP helpers,
also copied to `assets/` for compositions), `expressions-sheet.svg` (QA sheet).

## Rig contract
| Part | Selector | Animate |
|---|---|---|
| Whole character | `#mascot-root` | bob (y), squash (scaleY, origin bottom), walk bob |
| Head | `#head-group` | tilt (rotation, origin 300px 400px), nod |
| Antenna | `#antenna` | sway (rotation) — secondary motion, always lag the head |
| Arms | `#arm-left` / `#arm-right` | rotation around shoulder (origin set inline) |
| Expressions | `.expr-eyes[data-expr]` | exactly one visible: neutral / happy / surprised / thinking / worried |
| Mouths | `#mouth-A` … `#mouth-H`, `#mouth-X` | exactly one visible; values = Rhubarb cues |

Mouth shapes (Preston Blair / Rhubarb): **A** closed M/B/P · **B** teeth-together
consonants · **C** open "eh" · **D** wide "ah" · **E** rounded "oh" ·
**F** pursed "oo/w" · **G** F/V teeth-on-lip · **H** tongue-up "L" · **X** idle smile.
Always run Rhubarb with `--extendedShapes GHX` or G/H/X never appear.

## Use in HyperFrames + GSAP
Inline the SVG into the composition (deterministic; no async fetch), load local
GSAP + helpers, drive everything from one paused timeline:

```html
<script src="../assets/gsap.min.js"></script>
<script src="../assets/mascot.js"></script>
<!-- paste mascot.svg contents here, sized via CSS width -->
<script>
  const tl = gsap.timeline({ paused: true });
  Mascot.bob(tl, 0, 6);                 // idle life for whole scene
  Mascot.wave(tl, 0.2);
  Mascot.expression(tl, "surprised", 1.6);
  Mascot.lipSync(tl, CUES, 1.6);        // CUES = Rhubarb JSON mouthCues
  Mascot.think(tl, 4.0);
  Mascot.blink(tl, [0.9, 3.1, 5.2]);
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
</script>
```
Helpers only add seekable `set`/`to` tweens — no clocks/rAF — so HyperFrames
frame-seeking stays exact. See `compositions/hello-mascot.html` (working).

## Lip-sync workflow
```bash
tools/rhubarb --extendedShapes GHX -f json -o cues.json narration.wav
# optional accuracy: -d script.txt (dialog transcript hint)
```
Then embed `cues.json`'s `mouthCues` array in the composition and call
`Mascot.lipSync(tl, cues, narrationStartSeconds)`. Rhubarb wants WAV
(convert TTS mp3: `ffmpeg -i voice.mp3 -ar 44100 voice.wav`).

## Extending
New pose = new GSAP tween on existing groups (point/think/wave are examples).
New prop = SVG group in the hand (`#arm-right` end ≈ 488,578 in rig coords),
parented inside the arm group so it follows rotation. Keep outline width 10,
round joins, flat fills — no gradients/filters (render speed + house style).
