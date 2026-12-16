# Layout QA probe — OUT / CLIP / SPILL / OVERLAP gate

Automated check that no readable element (label, caption, title, HUD,
SVG text, or anything tagged `data-qa`) is cut off, spilling, or
overlapping another readable element at sampled times. Concept
adapted from mylxsw/cinematic-video-skill's QA method (MIT);
implementation is ours (`layout-qa.mjs`, one Chromium page, sequential).

**Gate: FAILS 0 before full render** (exit 1 otherwise).

## Run it

```bash
cd ~/workspace/animation-studio

# 2D episode page (duration/frame read from data-composition attrs;
# default ~48 uniform samples)
node tools/layout-qa.mjs episodes/<ep>/index.html \
  --out episodes/<ep>/qa/layout-qa-report.json \
  --md  episodes/<ep>/qa/layout-qa-report.md

# 2 stills per scene (mid-reveal + 1 s before the cut) — preferred
# when scene boundaries are known from the plan
node tools/layout-qa.mjs episodes/<ep>/index.html --scenes 0-8,8-15,15-22

# Three.js insert page (config injection required, like render.mjs)
node tools/layout-qa.mjs episodes/<ep>/web/index.html \
  --config episodes/<ep>/configs/insert1.json --step 2

# Explicit times + screenshots of each sample for the eye pass
node tools/layout-qa.mjs episodes/<ep>/index.html --times 2,5,8 \
  --stills episodes/<ep>/qa/layout-stills
```

Options: `--step s`, `--margin px` (safe-margin WARN threshold,
default 36), `--width/--height`, `--no-gate` (report only, exit 0).

## What counts

| Type | Meaning | Severity |
|---|---|---|
| OUT | Centre outside frame, or <50% of area visible | FAIL |
| CLIP | Partly cut by frame edge or `overflow:hidden` ancestor | FAIL |
| SPILL | Text range larger than its box (pill too small for its text) | FAIL |
| OVERLAP | Two readable boxes intersect >12% of the smaller (ancestor/descendant and identical-text pairs excluded) | FAIL |
| MARGIN | Inside the safe margin but fully on frame | WARN |

Elements with effective opacity <0.08 are skipped (not yet revealed /
already gone). Tag anything readable that the default selectors miss
with `data-qa`; opt out with `data-qa="ignore"`. Seeking uses
`window.renderTime(t)` (inserts) or `window.__timelines.main.seek(t)`
(HyperFrames pages).

Sampling caveat: uniform sampling can land mid-entrance and flag a
label that is still sliding in. Prefer `--scenes` (settled moments)
for the gate; treat uniform-mode fails at a single sample as
"check that time by eye" before redesigning.

## Verified (2026-12-16)

- Fixtures `tools/layout-qa-test/`: `clean.html` → FAILS 0 PASS;
  `dirty.html` → 5 FAILS catching OUT, CLIP (frame + ancestor),
  SPILL, OVERLAP, exit 1. `--scenes` mode verified on the fixture.
- `episodes/stealth-plane/index.html`: 48 samples, 62 element-probes,
  **FAILS 0** (`episodes/stealth-plane/qa/layout-qa-report.md`).
- Stealth insert1 page with config: 27 samples, 53 element-probes,
  **FAILS 0** (`episodes/stealth-plane/qa/layout-qa-insert1.md`).
  Note: insert pages probe 0 elements without `--config` — the tool
  now waits for `window.ready` and injects config; if a run reports
  0 element-probes, it is not a pass, it is a setup error.
