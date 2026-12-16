# PLAN — What if you had infinite IQ? (planning loop)
User direction: zyada se zyada Three.js 3D, Toki presenter explain kare.
Constraint abhi: Moon render chal raha hai — ye plan sirf document hai, koi render nahi.

## Planning loop iterations
**v1 (story-only):** Infinite-IQ story beats (school, control, hide genius) 2D mein.
Recheck: VISUAL-EXPLANATION-RULES fail — "IQ kya hai / impossible kyun" ka koi
mechanism visual nahi, sirf Toki talking. Reject.
**v2 (science-first):** Bell curve + brain energy + memory limits front-load.
Recheck: hook kamzor (fantasy pehle chahiye), 3D sirf brain insert. Improve.
**v3 (final structure):** Hook fantasy (0–10s) → IQ ranking/bell curve (2D diagram,
yahi sahi medium hai) → 3D brain/energy → 3D memory cubes → "pretend" pivot →
school (2D, fast comedy) → 3D chess tree → 3D invention assembly → 3D city grid →
control/hide/boredom downsides (2D story) → curiosity payoff. Har sentence tagged,
koi akela REACT nahi (2 bridges <2s, SHOW ke saath).
**v3 recheck:** Mute test pass design-level par; numbers sab visual objects
(100 counter, 20W meter, 4 cubes, 10^120 counter); hypothetical "pretend" se
labelled; accuracy guardrails RESEARCH.md mein. Gate: PASS for production
(user approval ke baad, Moon render khatm hone par).

## 3D insert list (three-kit + three-eye-v2 pattern)
Pattern: deterministic renderFrame(t), CameraRig keyframes, LabelProjector HTML
labels + leader lines, seededRandom, no post-processing, ≤4 lights, no shadow
maps, InstancedMesh/Points for repeats, draw calls <100, 1920×1080, 30fps.
Toki 2D presenter corner overlay (compositing stage mein), hero = 3D object ≥50%.

| # | Insert (sentences) | Build approach | Feasibility | Dur. | Frames |
|---|---|---|---|---|---|
| 3D-1 | Brain + neurons firing + 20W/overheat (8–11) | Stylized brain = displaced sphere halves (procedural), neuron network = Points + LineSegments pulses (seeded), watt meter = HTML label, heat = emissive lerp | Medium — brain silhouette sabse risky; fallback: translucent head-profile shell + glowing network andar (silhouette problem hi khatm) | 18s | 540 |
| 3D-2 | Working-memory cubes / phone digits (12–13) | Rounded boxes (instanced), digit textures canvas-generated, drop/snap via seg() easing | Easy — primitives only | 8s | 240 |
| 3D-3 | Chess board + branching move tree (17–18) | Board = instanced tiles, pieces = lathe profiles (pawn/king silhouettes), tree = LineSegments branching generations, counter HTML | Medium — piece models simple lathe, tree generation seeded/deterministic | 12s | 360 |
| 3D-4 | Invention assembly (19) | Generic machine: gears (extruded), rings, core sphere; applyExplode reverse = parts assemble | Easy-Medium — three-kit explode helper ready hai | 7s | 210 |
| 3D-5 | City + power grid optimization (20–21) | Instanced building boxes (seeded heights, emissive windows texture), grid lines + red/green node pulses, camera orbit | Easy-Medium — instancing, ek canvas texture | 10s | 300 |
| | **Total 3D** | | | **55s** | **1650** |

3D share: ~55s / ~155s episode ≈ 35% screen time, plus 2D diagrams (bell curve
etc.) — user ke "zyada se zyada 3D" ke hisaab se ye practical max hai bina
story beats (control/hide/boredom, jo 2D acting maangte hain) ko kharab kiye.
Option agar user chahe: sentence 15–16 school bhi 3D classroom bana sakte hain
(+10s, +300 frames) — v3 mein comedy timing ke liye 2D rakha hai.

## Render time estimate (honest, measured base par)
- three-eye-v2 measured: 1.42 s/frame uncontended (demo), 3.0–3.6 s/frame
  contended machine par. Hamare scenes eye se simple hain (primitives/instancing,
  kam transparent overdraw) → budget **~1.5–2 s/frame uncontended**.
- 1650 frames ≈ **41–55 min** sequential background render (ek insert ek time par,
  `--resume` ke saath), contended ho to ~1.5–1.7 h. Moon render ke saath kabhi
  parallel nahi (4 cores).
- QA stills pehle har insert ke beats par (5 inserts × ~6 stills = 30 frames,
  ~1 min) + seek-determinism check, phir full sequence.

## Production order (approval ke baad)
1. Voice + words.json timing → insert durations lock.
2. 3D-2, 3D-4, 3D-5 (easy) → stills QA → render. 3. 3D-3, 3D-1 (medium) same.
4. 2D scenes + Toki presenter overlay + compositing + captions.
5. Mute test + final gate.
Estimated total production: ~4–5.5 h (3D-heavy episode, pehli baar ke 5 inserts).
