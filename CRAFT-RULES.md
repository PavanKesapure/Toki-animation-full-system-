# Craft Rules — planning, camera, script, review

House craft layer, adopted 2026-12-16 (user-approved). Ideas adapted in
our own words from three MIT-licensed open skill kits — **cinecode**
(sarpstar), **every-frame-is-code / motion-kit** (kiselas), and
**LottieFiles motion-design-skill** — then fitted to our format
(HyperFrames+GSAP 2D, Three.js inserts, Toki, deterministic seek).
Their engines duplicate ours and were not taken; only craft rules.
Eval reports: `repo-eval-2026-12-16/REPORT.md`,
`repo-eval-2026-12-16b/REPORT2.md`. Companion docs:
`VISUAL-EXPLANATION-RULES.md` (show the mechanism), `MOTION-GUIDE.md`
(presets/tokens), `ENGAGEMENT-RESEARCH.md` (retention evidence),
`three-kit/VFX.md` (particles), `tools/layout-qa.md` (layout gate).

How to use: PLAN.md for every episode must pass §8 checklist before
production. Script stage uses §2–§4, scene planning §1+§5+§6,
pre-render QA §7.

---

## 1. Camera vocabulary — name the move, know the feel

Every shot's camera is written in the plan as **one line**:
`CAM: slow-push 1.0→1.10, 6s, on "the echo comes back"` — move name,
amount, duration, narration anchor. No unnamed drift. Default easing
is `power1.inOut` (2D, `Motion.EASE.camera`) / smoothstep (3D
`CameraRig`); a move that starts or stops abruptly is a mistake
unless it is a punch or a whip.

| Move | Viewer feel | Default duration | Easing | Use / avoid |
|---|---|---|---|---|
| `hold` | "read this" | 2–4 s | — (ambient only) | Label reading, payoff. Never >4 s fully still |
| `slow-push` | dread / importance growing | 4–8 s, scale ≤1.12 | power1.inOut | Diagram beats, reveal build. Not on jokes |
| `pull-back` | context, "see the whole thing" | 3–6 s | power1.inOut | After mechanism close-up, before payoff |
| `pan-follow` | travelling with subject | subject's move ±0.3 s | power2.inOut | Toki walks, vehicle crosses. Lead the subject slightly |
| `orbit` (3D) | inspecting an object | 3–6 s, ≤70° | smooth | Mechanism inserts. Hold before/after; no constant spin |
| `dive-in` (zoom-through) | entering the mechanism | 0.6–0.9 s | power2.in | Whole object → cross-section/micro. Pair with whoosh |
| `zoom-punch` | "THIS number" | 0.25–0.35 s in, hold, ease back | power4.out | Key number/word only, ≤2–3 per video, + ding |
| `whip` | location/time jump | 0.4–0.55 s | power4.inOut | Scene change with energy. Not for calm beats |
| `tilt-down/up` (3D el) | scale awe / threat | 2–4 s | smooth | Reveal size difference; keep horizon readable |
| `shake` | impact, danger | 0.25–0.4 s, decaying | linear steps | Explosion/landing beat only, small (±14 px) |
| `match-cut` | visual rhyme, cleverness | cut on same screen position/shape | — | Plan at script stage (gear→wheel, ∞→?) |
| `freeze` | punchline / shock breath | 0.4–0.8 s | — | After twist line, before explanation resumes |

Rules: one idea per move (orbit *or* push *or* explode); camera moves
while narration introduces the new view, holds while a label is read;
return to entry framing at insert end so the cut back to 2D matches;
idle life (bob, sway, particles) fades during label holds.

## 2. Script — ending first, then cut 30%

1. **Write the ending first.** The payoff line + final visual, in
   exact words, before drafting the middle. If the ending is weak,
   the topic or angle is wrong — fix it here, not in editing.
2. **Word budget before prose.** Target seconds × 2.6 words/s
   (~155 wpm) = hard word cap. Write the cap at the top of script.md.
3. Draft long, then a **30% cut pass**: read aloud (actually aloud /
   TTS scratch), mark every line that (a) repeats an earlier point,
   (b) explains what the visual already shows, (c) is a throat-clear
   ("so basically", "now here's the thing" twice), (d) can lose its
   first or last three words. Cut until ≥30% shorter or every
   remaining line earns its place. Short punch lines survive;
   uniform 10–16-word sentences are a pacing bug — vary length on
   purpose (3-word line after a long build).
4. **Every claim carries its source** in the fact sheet (number →
   URL). No source, no claim — or label it as pretend/estimate on
   screen, in narration.
5. Connect beats with **but / so**, never "and then". Each section
   opens the next loop before closing its own.

### Banned clichés (our format — rewrite on sight)

- "In this video…", "Have you ever wondered…", "Let's dive in",
  "Without further ado", "In today's video"
- "Imagine waking up and…" as a hook with no stakes/number after it
- "But wait, there's more", "mind-blowing", "game-changer",
  "you won't believe" (thumbnail may tease; narration must deliver)
- "As you can see here" while nothing new is shown
- Ending on a moral lecture ("so remember, kids…") instead of a
  callback to the hook
- The definition/lecture block before 0:30 — fantasy/stakes first,
  definitions interleaved later, each ≤20 s

## 3. Hook check — measured, not vibes

Score the first 30 s against numbers; all must pass before recording:

- [ ] Title/thumbnail promise **visible on screen ≤5 s** (the object,
      number, or contradiction — not just words)
- [ ] First line contains a stake, number, or contradiction
- [ ] Open loop stated ≤15 s ("…and that's not the strangest part")
      and it is the loop the ending actually closes
- [ ] No QA still at t=2/5/8 s is >50% empty frame
- [ ] Hook works muted (visual alone poses the question)
- [ ] Hook does not repeat the title word-for-word

## 4. Curiosity map

Fill this table at plan stage; it is the retention skeleton. One row
per section. A section with no open question is a lecture — merge or
cut it. Sag point (40–60% runtime) gets the biggest re-hook.

| Time | Question opened | Answered at | New question it opens | Visual receipt |
|---|---|---|---|---|
| 0:00 |  |  |  |  |
| … |  |  |  |  |

Pattern interrupt every 25–40 s (scale jump, Toki close-up, format
change 2D↔3D, direct question, sting+freeze). Palette/set change
every ~45–60 s. New visual element every 3–5 s.

## 5. Anti-default look — don't ship the screensaver

The failure mode of code-made video is a recognisable default:
dark navy/purple gradient + neon glow + floating particles + centred
text + corner mascot, unchanged for minutes. Rules against it:

- Every section has its **own set**: place, palette, props, light.
  Background is a location (classroom, sky, inside the machine),
  not a gradient with dust.
- Hero object ≥50% of frame and the brightest thing in it; Toki is
  inside the scene (walks, touches, reacts at scale), not a corner
  watermark. At least one Toki close-up per video.
- Particles/glow are seasoning tied to a mechanism (sparks off the
  jet, vapour off the film) — ambient dust alone does not count as
  a visual beat. (Real VFX: `three-kit/VFX.md`.)
- Text on screen = labels/numbers/keywords only. Never duplicate the
  narration line as a headline *and* a caption.
- If a still could be from any other episode, the set is not done.

## 6. Transitions as data

Transitions are chosen from this catalog in the plan (name + intent),
never defaulted to fade. Each entry: when, duration, easing, sound.
Implementation: `Motion.*` presets (2D) / `CameraRig` (3D).

| Transition | Intent | Duration | Easing | Sound |
|---|---|---|---|---|
| hard cut | joke beat, shock | 0 | — | none or sting |
| `zoomThrough` | into the mechanism/detail | 0.7 s | power2.in | whoosh in |
| `whipPan` | new place/time, energy | 0.55 s | power4.inOut | whoosh, starts 3–5 frames pre-cut |
| `irisReveal` | spotlight / punchline | 0.65 s | power2.inOut | pop |
| `wipeReveal` | before/after comparison | 0.6 s | power2.inOut | soft sweep |
| `morphTo` | object→diagram, symbol→symbol | 0.7 s | power2.inOut | sparkle |
| match-cut | visual rhyme | 0 (planned) | — | continuity sound |
| fade | time passing, mood reset only | 0.4 s | sine | bed crossfade |

## 7. Review gates — cold viewer + layout probe + contact sheet

1. **Cold viewer review.** Before final render, an independent pass
   (different agent/session than the builder, no plan context) watches
   QA stills + script cold and answers only: What is this video
   promising? Where did you get bored/confused? What do you think
   happens next at 0:30 / midpoint? Fixes touch only the flagged
   sections — no wholesale rework on cold notes.
2. **Layout QA probe (automated gate).** `tools/layout-qa.mjs` checks
   every readable element (labels, captions, titles, HUD) at sampled
   times for OUT / CLIP / SPILL / OVERLAP. **Gate: FAILS 0** before
   full render. Usage: `tools/layout-qa.md`.
3. **Contact-sheet eye pass** (2 stills per scene: mid-reveal + 1 s
   before the cut). Look specifically for: orphan character/word,
   number split from its unit, decorative line crossing text, empty
   half-screen, label pointing at nothing, Toki statue-corner.
4. **Mute test** (visual-explanation rule 10) + final-MP4 frame
   extraction spot-check after render.

## 8. Motion character checklist (emotion / weight / 1-3 rule)

Detail + tokens: `MOTION-GUIDE.md`, `Motion.EMOTION/WEIGHT/MATERIAL`,
`Motion.motionProfile/enterWith/counterMotion/thirdRule`.

- [ ] Each hero move has an emotion (joy arcs, urgency goes straight
      and fast, dread creeps) — not one house pop for everything
- [ ] Weight classified: heavy/massive = slow settle, **zero
      overshoot** (jet, planet, machine); light = bouncy (Toki, props)
- [ ] Material considered: metal rigid, fluid slow, rubber springy
- [ ] **1/3 rule:** at most ~1/3 of visible elements in deliberate
      motion at once (ambient drift excluded) — check with
      `Motion.thirdRule(moving, total)` at plan stage
- [ ] Three layers present: primary / secondary (follow-through) /
      ambient; ambient counter-moves at 20–30% against the hero

## 9. PLAN.md gate (all must be true before production)

- [ ] Ending line + final visual written; word budget stated
- [ ] Hook check (§3) passes on paper; curiosity map (§4) filled
- [ ] Every narration sentence tagged SHOW/MECHANISM/DIAGRAM/COMPARE/
      CAUSE/REACT (visual-explanation rules); no lone REACT
- [ ] Every shot has a one-line `CAM:` and named transition (§1, §6)
- [ ] Sets/palettes per section listed (anti-default, §5); Toki
      locomotion + close-up planned, not corner-statue
- [ ] Motion character per hero (§8); SFX cues listed (≥1 per 6–10 s,
      whoosh pre-cut); music mood segments listed
- [ ] Sources per claim in fact sheet; banned clichés absent (§2)
- [ ] QA plan: layout probe gate, 2 stills/scene, cold viewer, mute
      test (§7) — scheduled before full render, not after
