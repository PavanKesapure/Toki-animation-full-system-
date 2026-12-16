# Toki Animation — Full System

Poora start-to-end system jisse **Toki** (mint-green robot mascot) ke 16:9
animated explainer videos bante hain — topic research se lekar script,
planning, Three.js 3D mechanism inserts, render, captions/SFX/music,
thumbnail aur upload pack tak. Ye wahi setup hai jisse *Lightning Actually
Strikes UP!*, *Stealth Plane*, *Fall Through Earth*, *Infinite IQ* jaise
videos bane.

> **Coding agent ko dena hai?** Bas repo do aur bolo:
> *"Read AGENTS.md and make a video with this system."*
> [AGENTS.md](AGENTS.md) mein kisi bhi coding agent (Claude Code, Cursor,
> Codex) ke liye poori instructions hain — pipeline, rules, commands, QA.
>
> **Khud chalana hai?** Pehle ye padho: [SETUP.md](SETUP.md) — beginner
> step-by-step, clone se pehli video tak.
> Jo binary assets (videos, images, audio) is repo mein nahi aa sakte, unki
> list [ASSETS-MANIFEST.md](ASSETS-MANIFEST.md) mein hai — kya hai, kitna
> bada hai, aur kaise regenerate hoga.

## Quality bar: Lightning standard (default, har video)

**Har video *Lightning Actually Strikes UP!* ke standard ki banni
chahiye** — ye user ka order hai (2026-12-16) aur is repo ka default hai:
100% explanation Three.js 3D mein (2D sirf HUD/labels/text overlay, ya
jab user khud 2D bole), three.quarks VFX har mechanism beat par, Toki
3D set ke andar move/interact karta hua (corner statue kabhi nahi),
karaoke captions, synthesized SFX (~1 har 2–3 s), layout QA FAILS 0,
thumbnail video ke saath hi. Poora standard, Lightning episode ka
dissection aur delivery se pehle ki self-check checklist:
[LIGHTNING-STANDARD.md](LIGHTNING-STANDARD.md). Jo hissa standard se kam
rahe, delivery par imaandari se batao.

## Core principle

**Jo explain karo, wahi screen par dikhao.** Explained object/mechanism
screen ka hero hota hai (≥50% frame), Toki presenter hai jo explain karte
hue move karta hai. Poore rules: [VISUAL-EXPLANATION-RULES.md](VISUAL-EXPLANATION-RULES.md).

## Structure

```
README.md / SETUP.md / ASSETS-MANIFEST.md   repo docs (ye file + setup + assets)
LIGHTNING-STANDARD.md                       har video ka default quality bar + self-check
STUDIO-README.md                            studio ka original setup note
CRAFT-RULES.md                              camera vocabulary, script craft, hook check
VISUAL-EXPLANATION-RULES.md                 10 visual-explanation rules
MOTION-GUIDE.md                             motion preset library guide
THUMBNAIL-GUIDE.md                          thumbnail system guide
ENGAGEMENT-RESEARCH.md                      retention/engagement research
TOPIC-RESEARCH-*.md                         topic selection research
package.json / hyperframes.json             pinned deps (HyperFrames 0.10.46, GSAP 3.15.1)

agents/thumbnail/     Thumbnail designer system (7 agents: orchestrator,
                      topic analyst, competitor scout, concept designer,
                      prompt writer, QA reviewer, design critic) +
                      TOKI-REFERENCE.md (identity lock v2 + protocol) +
                      toki-reference/ (reference PNGs, binary, regenerate)
skills/               threejs skill + thumbnail skill (agent instructions)
three-kit/            Three.js kit: kit.js (CameraRig, LabelProjector),
                      vfx.js (three.quarks wrapper), VFX.md, vendor/
motion/               motion.js (~35 seek-safe GSAP presets) + engagement.js
world/                world.js — layered parallax environments
mascot-v3/            Toki v3: rig, 10 expressions, 18 poses, lip-sync, acting.js
mascot/ mascot-v2/    purane mascot versions (history)
compositions/         HyperFrames example compositions
templates/            script / title-description / caption templates
thumbnail-references/ thumbnail principles + channel pattern notes
tools/                layout-qa.mjs (QA gate), make_bed.py (music),
                      make_captions.py, make_toki_reference_sheet.py,
                      make_mascot_sheet.py (purana v1 QA), embed_mascot.py
examples/             chhote working examples
repo-eval-*/          GitHub repo evaluations (kya integrate kiya, kya nahi, kyun)

episodes/             har video ka poora text record:
  blinking/ blinking-final-v4/     script, plan, composition HTML
  moon-week/ sneeze/ infinite-iq/
  fall-through-earth/ stealth-plane/
  lightning-strikes-up/           PLAN.md, script.md, RESEARCH.md,
                                  THUMBNAIL-BRIEF.md, build/composite/render
                                  scripts, web/ (3D insert pages), configs
```

## Quick start

```bash
git clone https://github.com/PavanKesapure/Toki-animation-full-system-.git
cd Toki-animation-full-system-
npm install            # HyperFrames 0.10.46 + GSAP 3.15.1 (pinned)
# Rhubarb Lip Sync 1.14.0 alag se install karo — SETUP.md dekho
./node_modules/.bin/hyperframes doctor
```

Phir [SETUP.md](SETUP.md) ki pipeline follow karo: topic → script →
line-by-line plan → 3D inserts → render → composite → thumbnail → upload pack.

## Stack (sab free/open-source)

| Piece | Version | Kaam |
|---|---|---|
| HyperFrames | 0.10.46 (pinned) | HTML composition → video render (headless Chrome + FFmpeg) |
| GSAP | 3.15.1 (pinned, vendored) | saari animation, seek-safe timelines |
| Three.js | r160 | 3D mechanism inserts |
| three.quarks | 0.12.0 (r160-compatible) | VFX particles — sparks, smoke, trails, plume |
| Rhubarb Lip Sync | 1.14.0 | Toki lip-sync cues |
| Node / Python / FFmpeg | 24 / 3.12 / 8.1 | runtime, audio/caption tools, composite |
| TTS narration | Muse built-in, `avocado_v2:casper`, speed 122 | channel voice (ElevenLabs nahi hai) |

## Rules jo kabhi nahi todne

0. **Lightning standard default hai** — 100% 3D explanation, VFX har
   beat par, Toki set ke andar; 2D-only sirf user bole tab
   (LIGHTNING-STANDARD.md ki self-check delivery se pehle bharo).
1. Planning loop: plan → recheck → improve → recheck, phir render.
2. Script-first: har line ke liye visual, 3D hai ya nahi, camera angle + move.
3. Thumbnail har video ke saath, locked designer-clean style, Toki reference
   image ke saath generate, competitor study pehle.
4. Layout QA gate: `tools/layout-qa.mjs` par FAILS 0, warna render nahi.
5. Bina dekhe quality pass nahi bolna — frames/thumbnail asal mein inspect karo.
