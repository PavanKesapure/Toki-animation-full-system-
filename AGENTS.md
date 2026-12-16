# AGENTS.md — Instructions for Coding Agents

You are a coding agent (Claude Code / Cursor / Codex / similar) given this
repository. Your job: **make animated explainer videos with mascot Toki,
exactly the way this system does it.** Read this file fully, then SETUP.md,
then start. Do not invent a different pipeline.

## What this system is

16:9 animated what-if / how-it-works explainer videos (2:00–2:45,
1920×1080, 30 fps) with an original mascot **Toki** (mint-green robot,
cream face screen, amber eyes, coral ear pods, single antenna with coral
orb + cream star, mustard scarf, chest heartbeat panel, coral sneakers).
Explained mechanisms are built as Three.js 3D inserts. **Default quality
bar = the Lightning standard** (`LIGHTNING-STANDARD.md`): 100% of the
explanation in Three.js 3D (2D only for HUD/labels/text overlay, or when
the user explicitly asks for 2D), three.quarks VFX on every mechanism
beat, Toki moving inside the 3D set, karaoke captions, synthesized SFX
(~1 per 2–3 s), layout QA FAILS 0, thumbnail delivered with the video.
Every video must meet this bar; if any part falls short, say so plainly
on delivery with the reason — never silently ship below standard. Narration is TTS
(channel voice: Muse `avocado_v2:casper`, speed 122 — if unavailable, use
any clear TTS and note the substitution). Music and SFX are synthesized
(zero copyright). Every video ships with an AI-generated thumbnail and an
upload pack (title/description/tags).

## Read these first (in order)

1. `LIGHTNING-STANDARD.md` — the default quality bar every video must
   meet, the Lightning reference episode dissected, and the pre-delivery
   self-check you must fill in and report
2. `SETUP.md` — install, prerequisites, first sample render, full pipeline
3. `VISUAL-EXPLANATION-RULES.md` — the 10 non-negotiable visual rules
4. `CRAFT-RULES.md` — camera vocabulary (12 named moves), script craft,
   hook check, cold viewer, curiosity map
5. `THUMBNAIL-GUIDE.md` + `agents/thumbnail/` — thumbnail system
6. `episodes/lightning-strikes-up/` — the reference episode for the
   Lightning standard; most complete example episode
   (PLAN.md, script.md, RESEARCH.md, THUMBNAIL-BRIEF.md, build/render/
   composite scripts, web/ 3D insert pages). Copy its structure for new
   episodes.

## Folder map

```
agents/thumbnail/   7 thumbnail agents + TOKI-REFERENCE.md (identity lock v2)
                    + toki-reference/ (reference PNGs, binary, regenerate)
skills/             threejs + thumbnail skill instructions
three-kit/          kit.js (CameraRig, LabelProjector), vfx.js (three.quarks
                    wrapper: plume/sparks/smoke/trail), toki.js (Toki ko 3D
                    page ke andar animate karna — TOKI-3D.md), VFX.md, vendor/
motion/             motion.js (~35 seek-safe GSAP presets), engagement.js
world/              world.js layered parallax environments
mascot-v3/          Toki rig: SVG, 10 expressions, 18 poses, lip-sync, acting.js
compositions/       HyperFrames HTML compositions (hello-mascot.html = sample)
templates/          script, title/description, caption templates
tools/              layout-qa.mjs (QA gate), render_insert.mjs (generic 3D frame renderer), setup_rhubarb.sh (lip-sync binary download), make_words.py (word timings), make_bed.py (music),
                    make_captions.py, make_mascot_sheet.py, embed_mascot.py
episodes/<name>/    per-episode PLAN, script, research, brief, scripts, web/
assets-pack/        binary assets (base64 chunks) — python3 tools/unpack_assets.py se restore
ASSETS-MANIFEST.md  assets-pack mein kya hai + jo ab bhi bahar hai
```

## Setup (once)

```bash
npm install
npx playwright install chromium   # 3D insert render + layout QA ke liye (playwright devDep hai; pehle ye hardcoded path tha, doosri machine par fail hota tha)                      # HyperFrames 0.10.46 + GSAP 3.15.1 pinned
python3 -m venv .venv && .venv/bin/pip install pillow numpy  # Ubuntu/Debian par seedha pip PEP 668 se fail hota hai; venv use karo (ya packages pehle se installed hon to skip)
./node_modules/.bin/hyperframes doctor
# NOTE (2026-12-16 OpenCode test mein verify): render file nahi, project
# folder leta hai — composition -c se do. Cache dir private hona chahiye
# (group-writable parent ho to HyperFrames refuse karta hai), isliye
# $PWD/.cache ki jagah ~/.hf-private/cache use karo:
mkdir -p ~/.hf-private/cache .tmp
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache

> **Cache private-parent rule (2026-12-16 fresh-agent test mein verify):**
> HyperFrames cache ke **saare parent folders** private maangta hai. Agar
> home folder group-writable hai to `~/.hf-private/cache` bhi refuse hoga
> aur tool chup-chaap default `~/.cache` par gir jayega. Us halat mein home
> ke bahar koi private path use karo, jaise
> `mkdir -p /root/hf-private/cache && chmod 700 /root/hf-private /root/hf-private/cache`
> phir `HYPERFRAMES_CACHE_DIR=/root/hf-private/cache`. Normal laptop par
> home group-writable nahi hota, wahan `~/.hf-private/cache` chalega.
export HYPERFRAMES_EXTRACT_CACHE_DIR=$PWD/.tmp/extract TMPDIR=$PWD/.tmp
./node_modules/.bin/hyperframes browser ensure
```

Binary assets repo mein hi hain, `assets-pack/` ke andar base64 chunks mein
(GitHub snapshot route UTF-8 text-only hai). Clone ke baad ek baar chalao:

```bash
python3 tools/unpack_assets.py   # 120 files restore + sha256 verify
```

Isse Toki reference PNGs, mascot pose/expression shots, saare thumbnails,
narration MP3s aur Rhubarb Lip Sync 1.14.0 binary + resources asal jagah
par aa jayenge (Linux build; macOS/Windows par `bash tools/setup_rhubarb.sh`
se apne OS ka build lo). Sirf node_modules bahar hai (npm install).
If something binary is missing,
regenerate/download it per the manifest — do not skip the stage silently.

Verify setup by rendering the sample:
```bash
./node_modules/.bin/hyperframes lint compositions/hello-mascot.html
./node_modules/.bin/hyperframes render . -c compositions/hello-mascot.html
```

## Pipeline — make a video in this exact order

1. **Topic research.** Score ~6 candidate topics (curiosity, visual
   potential, saturation, fact strength). Verify facts from Tier 1/2
   sources (official/peer-reviewed/reputable); record claim + source.
   Write `episodes/<name>/RESEARCH.md`.
2. **Script, ending-first.** Write the ending/loop line first. Draft
   ~560 words, cut 30% to ~390–420 words (2:20–2:30). Hook must deliver
   the thumbnail promise in the first 5 seconds. Curiosity loop every
   30–90 s. No banned cliches (CRAFT-RULES.md). Run the hook check and a
   cold-viewer pass. Save `script.md`.
3. **Planning loop — mandatory before any render.** For every script line,
   a table row: visual shown, 3D or 2D, camera angle + named camera move,
   Toki position/gesture, transition, SFX. Then recheck → improve →
   recheck until excellent. Save `PLAN.md`. Never render an unplanned video.
4. **Narration + timing.** TTS the script, extract word-level timings
   (`words.json`, `cues.json` — see lightning episode). Music bed:
   `python3 tools/make_bed.py`, mood changes per section. SFX synthesized
   from a cue list (`sfx_cues.json`), ~1 cue per 2–3 s (Lightning: 118).
   Karaoke captions from the actual word timings (ASS `\k` tags).
5. **3D inserts — the whole explanation, Lightning-style.** One web page
   per mechanism insert in
   `episodes/<name>/web/`, using `three-kit/kit.js` + `vfx.js`.
   Three.js is **r160**; three.quarks is **0.12.0** (newer quarks needs
   three ≥0.182 — do not upgrade one without the other).
   **Determinism rule:** every frame is a pure function of time — seeded
   RNG, fixed-step VFX, no wall-clock, no Math.random. Re-rendering any
   frame must give identical output.
   **Toki in the 3D page — use `three-kit/toki.js`, do not hand-wire it.**
   Copy it to the insert's `web/lib/toki.js`; the build script inlines the
   mascot SVG + gsap + mascot-v3.js (+ acting.js) + `window.CUES` (Rhubarb
   mouthCues) as in Lightning's `build_insert_page.py`. Then
   `const toki = await createToki({THREE, scene, camera, svgText, cues,
   cueOffset: -cfg.start, duration, anchorAt})`,
   `toki.segments(poses, segTimes)` for a pose + explain-beat per line, and
   `await toki.update(t)` inside an **async** `renderTime` before
   `renderer.render`. Default `mode:"plane"` puts Toki inside the scene
   (real depth/occlusion, billboard); `mode:"overlay"` is the Lightning
   DOM-overlay path. Full guide: `three-kit/TOKI-3D.md`; test:
   `node three-kit/toki-demo/run.mjs`. Only transforming `#mascot-wrap`
   (rotate/hop) is NOT Toki animation — poses, expressions and lip-sync
   must come from the rig timeline via toki.js.
6. **Layout QA gate.** `node tools/layout-qa.mjs <page>` — OUT/CLIP/SPILL/
   OVERLAP checks must report **FAILS 0** before rendering. Fix, don't waive.
7. **Render.** Inserts frame-by-frame via the episode `render.mjs` /
   `render_all.sh` (1920×1080, 30 fps, sequential — software rendering is
   ~40 frames/min without GPU; report frames done/total and measured rate,
   never guess times). 2D via HyperFrames render (command above).
8. **Composite.** Episode `composite.py` pattern: inserts + 2D + narration
   + music + SFX + karaoke captions (`tools/make_captions.py`), loudness
   ≈ −14 LUFS. Then **inspect actual frames** (hook, hero shot, ending)
   and verify duration/resolution/loudness. Never claim quality you did
   not look at.
9. **Thumbnail — always, with every video, unasked.** Follow
   `agents/thumbnail/` (orchestrator → topic analyst → competitor scout →
   concept designer → prompt writer → QA reviewer → design critic):
   - Inspect same-topic competitor thumbnails as actual images first.
   - 3 genuinely different concepts (different idea/composition, not
     colours), scored 7 criteria × 1–5 = /35 with reasons.
   - Generate with the **Toki reference sheet as a reference image**
     (`agents/thumbnail/toki-reference/toki-reference-sheet.png`).
     Identity lock v2 in `agents/thumbnail/TOKI-REFERENCE.md` is the
     truth: ONE antenna (coral orb + cream star), amber eyes. Never use a
     previous thumbnail as the character reference.
   - Locked style: human-designer clean, restrained palette, no glossy AI
     look, detailed realistic Toki in action, giant topic hero, creative
     topic background, big bold text 2–4 words, bottom-right corner empty,
     composition different from the previous 3 thumbnails.
   - QC the generated image by looking at it: spelling, hierarchy, Toki
     identity point-by-point, readability at 168 px. JPG ≤2 MB.
10. **Upload pack.** Recommended + backup titles, description with
    chapters from narration timing, tags, pinned comment
    (`templates/titles-and-description.md`). **Do not upload/publish
    without the user's explicit approval for that specific video.**

## Hard rules

- **Show, don't tell:** whatever is explained must be visible on screen as
  the real object/mechanism/diagram, hero ≥50% of frame. Toki presents and
  **moves while explaining** — never a statue in the corner. Poses and
  backgrounds change during explanation.
- **Lightning standard by default** (`LIGHTNING-STANDARD.md`): 100% of
  the explanation in Three.js 3D, VFX on every mechanism beat, Toki
  inside the set interacting with the mechanism. 2D only for HUD/labels/
  text overlay — a 2D-only video only when the user explicitly asks.
  Fill in the LIGHTNING-STANDARD self-check before delivery and report
  it; any unchecked box gets fixed or explained on delivery.
- **Planning loop before rendering**, script-first, camera moves planned.
- **Honesty:** never claim research, competitor inspection, visual QC, or
  a working feature you did not actually do. Label inferred/unverified
  things as such. Report render progress as frames done/total + measured
  rate + recalculated remaining time.
- **Originality:** borrow craft grammar from top creators, never their
  assets, characters, palettes, or scripts. Toki is original; keep him so.
- **No copyrighted music/assets.** Synthesize or generate everything.
- **Secrets:** never commit credentials/API keys. Sync metadata files
  (`*.muse-github-snapshot-sync.json`) are excluded from pushes.

## Common failures

- three.quarks import error → version mismatch (r160 needs quarks 0.12.0).
- HyperFrames cache refused → cache dir private chahiye (group-writable
  parent refuse hota hai). `mkdir -p ~/.hf-private/cache` karke
  `HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache` use karo; chhota /tmp ho
  to `HYPERFRAMES_EXTRACT_CACHE_DIR=$PWD/.tmp/extract TMPDIR=$PWD/.tmp` bhi.
- Render `Not a directory` error → render project folder leta hai, file
  nahi: `hyperframes render . -c compositions/<file>.html`.
- Toki sirf ghum/hop kar raha hai, pose/expression/lip-sync nahi → rig
  timeline wired nahi hai. `three-kit/toki.js` use karo (TOKI-3D.md):
  `toki.segments()` + har frame `await toki.update(t)`. Mouth na hile to
  cues khaali/offset galat hai — Rhubarb `bash tools/setup_rhubarb.sh` se.
- Toki wrong in thumbnail → reference sheet not attached, or old identity
  lock used. Use identity lock v2 in `agents/thumbnail/TOKI-REFERENCE.md`.
- Render very slow → normal without GPU. Sequential only; parallel renders
  OOM. Estimate from measured frames/min.
- Captions out of sync → word timings must come from the actual narration
  audio, not the script text alone.
