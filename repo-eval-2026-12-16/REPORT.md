# 5 GitHub Repos — Evaluation (2026-12-16)

Pipeline: HyperFrames+GSAP 2D, Three.js r160 inserts, deterministic frame-seek, Toki, karaoke, synthesized SFX/music.
Note: koi permanent integration nahi ki — sirf test/verify. Approval ke baad hi production mein lagega.

## 1. LottieFiles/motion-design-skill — ✅ USEFUL (knowledge, code nahi)
- Verified: 4,609 stars, MIT, 40 KB repo, created 2026-03-12, pushed 2026-11-23. Sirf Markdown skill hai (SKILL.md 332 lines + director/patterns/reference), koi runtime code nahi.
- Hamare motion.js (547 lines, ~35 presets) se compare: easing tokens, enter>exit, stagger 0.06, anticipation/squash pehle se hain — overlap ~70%.
- Naya jo milega: emotion→motion map (joy=arcs/back, urgency=straight/fast), weight classification (heavy object slow, no overshoot; light fast, overshoot), material-based easing (metal rigid 1.2x duration 0% overshoot, fluid 1.5x), 1/3 rule (ek time par 1/3 elements hi move), counter-motion (hero right, ambient left 20-30%), three layers primary/secondary/ambient checklist.
- Fit: planning stage mein checklist ke roop mein + motion.js mein 2-3 naye tokens (weight/material). Seek-safe: 100% (sirf principles).
- Cost: 30-45 min adapt. Risk: UI-focused hai (button/modal durations), video ke liye scale karna padega; Creator MCP wala hissa ignore (upsell hai).

## 2. Alchemist0823/three.quarks — ✅ SABSE BADA VISUAL UPGRADE
- Verified: 1,486 stars, MIT, 2019 se, pushed 2026-11-18, npm latest 0.18.0 lekin wo three>=0.182 maangta hai; hamara vendored three r160 hai. 0.12.0 (three>=0.157) r160 ke saath chala — test kiya.
- TEST PASS: quarks-test/ mein jet wedge + amber spark burst (ConeEmitter, ColorOverLife, SizeOverLife, additive billboards), 960x540 headless Chromium. Frame: quarks-test/frame-a.png.
- Determinism: library Math.random use karti hai — seeded RNG override + fixed-step (1/60) simulation se do alag runs ke frames byte-identical aaye (sha256 2689fa22... dono). Sim cost 72 steps ~170ms.
- Seek-safe shart: stateful hai, arbitrary t par seek = t=0 se replay (lamba insert = mehenga). Sequential frame render mein har frame sirf 1/30 step — sasta. Random-access/resume ke liye checkpoint ya replay budget chahiye.
- Improvement: abhi particles haath se bane points hain; quarks se proper VFX — exhaust plume, sparks, smoke, explosion, rain, magic dust, radar scatter — behaviors (gravity, turbulence, vortex, trails) ready-made.
- Cost: 1-2 ghante wrapper (seeded RNG + sequential stepper + 3-4 preset effects) three-kit mein. Risk: purana version pin (0.12.0) — naye features nahi milenge jab tak three upgrade na ho; console deprecation warnings aati hain (updateRange) lekin render sahi hai.

## 3. wheresryan22/anatomy — ⚠️ STYLE REFERENCE, direct fit nahi
- Verified: 31,593 stars, MIT, lekin repo sirf 2026-10-08 ko bana, pushed 2026-10-18, 76 open issues, clone 40 MB. Agent skill hai (Claude Code aadi ke liye), library nahi.
- Quality asal mein high hai: raptor-engine example dekha (anatomy/.github/assets/raptor-engine-firing.webp) — isometric machine, dozens of precise parts, WebGL plume SVG ke andar. "Object is the explanation" philosophy hamare visual-explanation rule se bilkul milti hai.
- Fit problem: output interactive hover-driven web figure hai (light theme, framed card, readout), video timeline nahi. Hamara format dark, bold, Toki + camera movement hai; ye calm technical-drawing style hai. Ek Figure banane mein khud skill 1 ghanta, Hero 2-4 ghante kehta hai — hamare minimum-time rule ke khilaf.
- Seek-safe: SVG parts deterministic ho sakte hain, lekin interaction/hover model ko timeline mein badalna custom kaam hai.
- Verdict: integrate mat karo; iske craft rules (parts list pehle, har part ka kaam, 4x zoom check, four-tone shading) planning checklist mein borrow karo. Kabhi "machine anatomy" topic aaye to ek isometric cutaway scene ke liye reference.

## 4. lucasmarkes/hairline — ❌ FIT NAHI
- Verified: 4,990 stars, MIT, created 2026-10-01, npm 0.5.1, 844 KB unpacked, koi dependency nahi (React optional peer).
- 33 isometric line figures, lekin sab pointer-reactive web UI decorations hain (terrain pillars, keyboard, vault dial...). Video mein pointer nahi hota; play mode loop hai lekin seek/time control API nahi, rAF-driven hai — deterministic frame-seek ke saath nahi chalega bina fork kiye.
- Style bhi hamare bold colorful explainer se ulta hai: patli hairlines, monochrome, chhote size par video mein ghul jayegi.
- Verdict: skip. Anatomy se bhi kam relevant hai.

## 5. librosa/librosa — ⚠️ USEFUL LEKIN ABHI NAHI
- Verified: 10,133 stars, ISC, 2012 se, pushed 2026-12-15 (kal hi), PyPI 1.0.1. Install test: venv mein 69 s, 500 MB disk (numpy/scipy/numba stack) — bhaari hai.
- TEST: stealth-plane audio par chalaya (librosa-test.py). bed.wav: tempo 117.5 BPM, 283 beats, 214 onsets, analysis 21.8 s (pehli baar JIT). mix/voice par tempo 107.7 aaya jo speech par meaningless hai; onsets 603-608 (har shabd/SFX).
- Fit: beat-synced cuts/zoom-punch music bed ke beats par, SFX onset verification, loudness/energy curve se mood-shift points check karna. Lekin hamara music khud synthesized hai — beat grid humein pehle se pata hota hai jab hum banate hain; analysis ki zaroorat tab padegi jab bahar ka music use ho ya auto-QA chahiye.
- Seek-safe: offline analysis hai, render se alag — koi issue nahi.
- Cost: install + chhota script 30 min, lekin 500 MB aur slow first-run. Verdict: abhi mat lagao; jab external music ya beat-sync editing aaye tab.

## Recommendation — priority order
1. **three.quarks (0.12.0 pin)** — agli video se VFX level up: plume/sparks/smoke/trails proper particle system se. Wrapper 1-2 ghante, phir har insert mein reuse.
2. **motion-design-skill ke principles** — planning checklist + weight/material/emotion tokens motion.js mein. 30-45 min, zero risk, har scene ki choreography behtar.
3. **anatomy ke craft rules sirf reference** — parts-list-first aur detail checklist borrow; code integrate nahi.
Skip: hairline (pointer UI, seek-unsafe), librosa (abhi zaroorat nahi, bhaari).

Agli video mein dikhega: 3D hero ke saath real particle VFX (jaise engine exhaust, explosion sparks, paani ke chheente), heavy objects ka weight-feel motion (jet slow-settle, Toki bouncy), emotion ke hisaab se camera/element movement, aur background ambient layer counter-motion mein.
