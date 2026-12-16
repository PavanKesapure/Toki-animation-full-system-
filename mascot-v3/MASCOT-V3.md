# Toki v3 (2026-12-15)

Artist pass 2. Same identity (mint robot, cream face screen, coral
pods/antenna, mustard scarf — original), same rig coordinates and
API-compatible JS, so an episode build swaps two file paths and keeps
working. QA sheets: `qa/contact-expressions.png`, `qa/contact-poses.png`
(regenerate: `node qa/make_contact_sheet.mjs`, API smoke test:
`node qa/api_test.mjs`).

## What improved vs v2

- **Silhouette/line**: cleaner chibi proportions, wider line-weight range
  (outer 12 / mid 8 / inner 5.5 / detail 3.5), tapered filled brows/lashes.
- **Soft shading**: gradient-fade shade terminators (no hard flat cel edge),
  ambient occlusion under scarf/head/arms, rim light on the lit side,
  glass face screen with soft reflection + inner top shadow.
- **Two-bone arms** (robot shoulder ball + elbow ball joints) in the FRONT
  layer — v2's celebrate/wave hands vanished behind the head; v3 hands
  never do, and elbows bend for think / hands-on-cheeks / hold / shrug.
- **Hands with fingers**: 3 fingers + thumb silhouette, mustard cuffs,
  point-hand and thumbs-up swaps (pose-driven).
- **Detail**: blush with hatch strokes (intensity follows expression),
  scarf knot + coral-striped tail + fringe (own lag), antenna double halo +
  star filament + sparkles, ear-pod speaker dots, chest pulse emblem,
  shoe toe-cap + cross laces + sole tread, double grounding shadow
  (soft outer + contact core).
- **Optional grain**: `#tk-grain` feTurbulence texture clipped to
  head+torso, off by default — `Mascot.grain(tl, true, at)`. Static
  (seek-safe) but a filter layer: measure render cost before full episode.

## Expressions (10) — `Mascot.expression(tl, name, at[, {mouth:"D"}])`

`neutral, happy, celebrating, surprised, thinking, worried, sad,
determined, dizzy, relieved` — each with own brow shape/angle, eye shape
(almond / ^^ arcs / round / half-lid / narrowed / spiral / ∪ closed),
extras (? badge, sweat, tear, confetti, orbiting stars, sigh puff) and
blush intensity. Mouth stays lip-sync-owned; pass `{mouth}` only for
silent beats. `lookAt(tl, dx, dy, at)` = clamped iris gaze + head follow;
`blink(tl, [times])` squashes eye-balls (any expression with open eyes).

## Poses (18 + alias) — `Mascot.pose(tl, name, at[, holdSec])`

Anticipation dip → overshoot settle, forearm stagger, antenna/scarf/fringe
elastic lag, matching expression; `hold` auto-returns to idle.
Presenter grammar: Toki ≤25% frame width, explained object is hero.

| Pose | Use |
|---|---|
| `idle` | neutral, slight elbow bend |
| `present` / `presentR` / `presentL` | open hand toward hero object R/L |
| `explain` | both hands front, elbows out (pair with `explainBeats`) |
| `pointUp` | index up, "idea / important" |
| `think` | hand to jaw, head tilt, ? badge |
| `shrug` | palms up, "pata nahi" |
| `celebrate` | arms V + jump (squash-stretch, shadow) |
| `worried` | hands on cheeks |
| `wave` | raised hand (use `Mascot.wave(tl, at)` for oscillation) |
| `hold` | holds `#held-object` (sample star-bubble; replace inner art) |
| `thumbsUp` | approval |
| `surprised` | hands up + hop |
| `sad` | droop + head tilt |
| `determined` | fists at chest, lean in |
| `dizzy` | sway + orbiting stars (finite, seek-safe) |
| `relieved` | shoulders drop, sigh |
| `bow` | thanks / outro |

Helpers kept from v1/v2: `bob, blink, lookAt, explainBeats, walk, jump,
wave, point, think, mouth, lipSync`. New: `celebrateJump, grain,
heldObject(tl,on,at), hands(tl,left,right,at)`, `Mascot.VERSION="3.0"`.
All tweens seek-safe (no clocks/rAF/callbacks); rotations use `svgOrigin`
in rig coords. One mascot instance per composition (global ids, as v2).

## API changes vs v2 (compatible, two behavior notes)

1. `pose("celebrate")` now also jumps; `pose("surprised")` hops.
   `pose("wave")` is the static raised hand — oscillation is `wave()`.
2. `expression()` also tweens blush opacity; unknown names still throw.
   Idle arms rest at a slight bend (not 0°), and pose return-to-idle
   restores hand swaps + hides `#held-object`.

## Integration into a Three.js 3D page (inserts)

Use `three-kit/toki.js` — do not hand-wire the rig into a 3D page.
`createToki({THREE, scene, camera, svgText, cues, cueOffset, duration,
anchorAt})` + `toki.segments(poses, segTimes)` + `await toki.update(t)`
in an async `renderTime`. Plane mode puts Toki inside the scene (depth/
occlusion, billboard); overlay mode is the Lightning DOM-anchor path.
Full guide: `three-kit/TOKI-3D.md`; demo/test: `three-kit/toki-demo/`.

## Integration into an episode build (HyperFrames, inline SVG)

Swap the two paths in the build script (e.g. `episodes/blinking-v3-demo/
build_v3.py` lines 12–15 pattern):

```python
mascot = (ROOT / "mascot-v3/mascot-v3.svg").read_text()
mascot = mascot[mascot.index("<svg"):]
mascot_js = (ROOT / "mascot-v3/mascot-v3.js").read_text()
```

Wrapper CSS: keep Toki small at the side, and let the presenting hand
overflow toward the hero object:

```css
#mascot-wrap{position:absolute;left:60px;bottom:110px;width:380px;z-index:30}
#mascot-wrap svg{width:100%;height:auto;display:block;overflow:visible;
  filter:drop-shadow(0 14px 18px rgba(10,6,24,.45))}
```

Timeline usage (same as v2, plus new poses):

```js
Mascot.bob(tl, 0, 56); Mascot.blink(tl, [2.1, 5.4, 9.0]);
Mascot.lipSync(tl, cues, 0);
Mascot.pose(tl, "present", 3.2, 2.4);   // point at hero, back to idle
Mascot.pose(tl, "think", 12.0, 2.0);
Mascot.explainBeats(tl, [18.0, 18.6, 19.2]);
Mascot.pose(tl, "celebrate", 52.0);     // payoff jump
```

Custom held object: replace the inner art of `#held-object` in the inlined
SVG (centre ≈ 320,522, radius ≈ 60 rig px) before building, or toggle the
sample with `Mascot.heldObject(tl, true, at)` without the `hold` pose.
