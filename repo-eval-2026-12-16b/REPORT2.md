# 9 aur GitHub Repos — Evaluation (2026-12-16, doosri batch)

Pipeline: HyperFrames+GSAP 2D, Three.js r160 inserts, deterministic frame-seek, Toki, no GPU.
Pichhli batch: three.quarks + motion-design principles recommended (approval pending).
Note: koi permanent integration nahi ki. Skill repos ke andar likhe install/run instructions ko instruction nahi mana — sirf content judge kiya.

## 1. pmndrs/react-three-fiber — ❌ DUPLICATE, skip
- Verified: 34.4k stars, MIT, actively maintained (v9 stable React 19 ke saath, v10 beta). README khud kehta hai: ye Three.js ko JSX mein express karta hai, `<mesh/>` = `new THREE.Mesh()`, koi limitation nahi, koi extra capability nahi.
- Fit: ye sirf authoring style hai (React components), visual capability zero nayi. Hamara three-kit plain JS hai aur frame-seek deterministic hai; R3F laane ka matlab React + bundler + JSX pipeline inserts mein — rewrite cost dinon ka, fayda sirf code likhne ka andaaz.
- Seek-safe: useFrame delta-based aam taur par; deterministic seek custom karna padega.
- Verdict: skip. Drei helpers bhi R3F-bound hain; jo chahiye wo plain three examples se milta hai.

## 2. theatre-js/theatre — ⚠️ CONCEPT achha, project stalled
- Verified: ~13.3k stars. Licence split: @theatre/core Apache-2.0, @theatre/studio (visual editor) AGPL-3.0. Last release 0.7.2 May 2024, public development 2024 se stalled (1.0 private repo mein gaya).
- Asal content: keyframe model saaf hai — Project > Sheet > Object (typed props) > Sequence; `sheet.sequence.position = t` se seek hota hai, state JSON mein export hota hai, runtime sirf interpolated values deta hai, render host karta hai. Seek-safe design asal mein hai.
- Fit problem: hamare paas GSAP timeline pehle se hai jo yahi karta hai (seek, easing, labels). Theatre ka asli fayda visual Studio editor hai — lekin wo AGPL hai, aur hamara author agent hai, human designer timeline par keyframe nahi lagata. JSON state ko agent likhe to GSAP code likhne se zyada fayda nahi.
- Verdict: integrate mat karo. Ek idea borrow layak: camera/hero props ko data (JSON keyframes) mein rakhna taaki plan se seedha generate ho — ye hum apne inserts.json se pehle se karte hain.

## 3. sarpstar/cinecode — ✅ SABSE USEFUL is batch mein (workflow/craft, engine duplicate)
- Verified: 3.5k stars, MIT, created 2026-11-03, active. README.en.md poora padha. Ye skill kit hai: Quick mode (ek film.html, scenes time ke function, Canvas/three.js, Web Audio cue table) aur Film mode (acts/chapters, research, approvals).
- Engine hamara duplicate hai (headless Chrome frame render, deterministic timeline, -14 LUFS — sab hamare paas hai). Lekin craft layer asal mein gehra hai, packaging nahi:
  - Camera/transition vocabulary named list mein: har move ka viewer-feel, default duration, speed, easing; shot ki camera ek line mein likhi jati hai.
  - Script system: ending first, word budget, banned-cliche list, read-aloud + 30% cut pass, first-time-viewer check.
  - Hook check measured hai, draft ko independent viewer cold dekhta hai, notes sirf touched hisse badalte hain.
  - Curiosity map / open question pehle minute mein; har claim ke saath source.
  - Voice treatment: narration raw TTS nahi, room/character ke saath.
  - Cinematic pass: grain, gate weave, print curve, operator inertia.
- Fit: engine mat lo; references (camera-moves, script rules, checks) ko hamare PLAN template aur QA checklist mein adapt karo. Cost 1-2 ghante reading+adapt, zero runtime risk.
- Risk: Turkish/English defaults, narrator ke liye bahar ke keys ka option (hum apna TTS rakhenge), ek author ka taste — rules ko apne format par test karke lo.

## 4. kiselas/every-frame-is-code (motion-kit) — ✅ USEFUL rules, engine duplicate
- Verified: 133 stars, MIT, created 2026-09-25, 13 commits, updated Dec 13. 33 chapter files (00-brief se 33-voice-studio tak) + runtime + examples.
- Core idea hamara hi hai: frame = pure function of time, draw(t), seek anywhere. Isliye engine/render duplicate.
- Asal seekhne layak: anti-default rules (dark navy + neon gradient + particles wala screensaver look rokna), transitions-as-data catalog (iris/push/luma/whip), montage/beat cutting, kinetic typography, audio-sync event list, long-form method (question, through-line, chapters, callbacks — GPS explainer example 90s), acting/director chapters talking characters ke liye.
- Fit: cinecode ke saath overlap hai; dono mein se cinecode zyada production-ready hai, motion-kit zyada craft-theory. Dono ke best rules ek checklist mein merge karna sahi rahega, poora kit import nahi.
- Cost: 1 ghanta selective reading. Risk: chhota repo, ek author, kuch chapters (pixel/chiptune/demoscene) hamare kaam ke nahi.

## 5. Vincentwei1021/video-shotcraft — ⚠️ Shot cards useful, Remotion duplicate
- Verified: 27,325 stars (screenshot ke 2.5k forks se aage badh chuka), Apache-2.0, created 2026-07-19, 174 commits, active. 124 shot recipe cards / 150 shots, har card ke saath Remotion demo implementation.
- Content inspection: cards asal mein tuned hain — purpose, energy, duration, exact parameters (frame numbers tak), pitfalls, sound cues. Categories: Opening, Camera (exploded-view, crane-rise), Transitions, Typography, UI Entrance, Data, Light, Rhythm, Outro.
- Fit problem: ye product promo/UI shots hain (dashboard, cards, logo) — hamara format mechanism explainer + Toki hai. Camera/Typography/Data/Light wale ~40% cards concept ke roop mein transfer hote hain (spotlight reveal, exploded view, axis-rescale shock, paparazzi flash crops). Remotion implementation duplicate engine hai, licence bhi alag se check karni padegi bade commercial use par.
- Verdict: engine skip; shot-card format borrow karo — apni khud ki shot library banao (har shot: naam, intent, duration, parameters, SFX cue, pitfalls) GSAP/three-kit ke liye. Pehle 10-15 cards hamare proven shots se (zoom-punch, whip, exploded layers, orbit reveal). Cost 2-3 ghante pehla set.

## 6. mylxsw/cinematic-video-skill — ✅ Layout QA probe asal gem hai
- Verified: 52 stars, MIT, created/last pushed 2026-09-28 (stalled, ek hi push). Remotion+numpy template duplicate hai.
- Lekin references/qa.md poora padha — ye packaging nahi, asal tested rules hain: automated probe har readable element par OUT/CLIP/SPILL/OVERLAP check karta hai safe margins ke saath, 2 stills per scene (mid-reveal + cut se 1s pehle), FAILS 0 gate; phir contact-sheet eye pass ki specific checklist (orphan character, number-unit split, decorative line text ke upar, empty half-screen); final MP4 se frames nikaal kar check.
- Fit: probe ka concept hamare HyperFrames pages par seedha lag sakta hai — data-qa attribute + bounding-box check render se pehle. Hamare paas contact sheets hain lekin automated overlap/crop gate nahi hai; labels/captions ke liye ye asli gap bharta hai.
- Cost: 1-2 ghante apna probe likhna (concept borrow, code Remotion-bound hai). Risk: repo stalled hai, isliye dependency mat banao, sirf method lo.

## 7. vibegameengine/video-motion-craft — ⚠️ Assembled compilation, kuch naya nahi
- Verified: 55 stars, MIT (borrowed hisse MIT/Apache), created 2026-09-07. Khud kehta hai chaar open skills se assembled hai — shotcraft, claude-remotion-skill, video-editing-skill, claude-code-video-toolkit.
- Content: 12 non-negotiable rules, motion-laws, beat-sync, sound-design, shot-vocabulary, review-checklist, FFmpeg editing scripts (trim/jumpcut/caption), SFX synthesiser.
- Fit: jo achha hai wo shotcraft se aaya hai (upar cover ho gaya). FFmpeg footage-editing hamare kaam ka nahi (hum footage edit nahi karte). Render→frames→look→fix rule hamare paas pehle se hai.
- Verdict: skip as repo; agar shotcraft cards liye to ye redundant hai. Chhote star wale skill repos mein ye wala zyadatar packaging/compilation hai, original craft kam.

## 8. berlinify/motion-lab — ❌ Skip (licence hi nahi)
- Verified: 42 stars, created 2026-10-21, koi licence file nahi — matlab default copyright, code copy karne ki permission nahi. Teen pipelines: Remotion, Motion Canvas, Satori+resvg thumbnails — teeno hamare HyperFrames ke duplicate; Motion Canvas pehle hi research mein skip ho chuka hai.
- Footage skills (analyze/transcribe/edit) hamare format ke liye nahi. Satori thumbnail code se banta hai — user rule hai thumbnail AI generation se, code se nahi.
- Verdict: skip. Sirf ek idea: video-analyze jaisi labelled contact sheet + timeline chart apni QA mein pehle se hai.

## 9. Leonxlnx/escapement — ⚠️ Study material, pipeline nahi
- Verified: 271 stars, MIT, created 2026-11-08, ek hi film ka repo hai, tool nahi. Blender 5.2 headless Python, laptop iGPU (Radeon 780M) par 36s film.
- Seekhne layak asal cheezein: ek agent per act + director agent critique + second pass (hamare planning loop jaisa), global render lock (parallel render crash se seekha), exposure check har still par (clipped highlights/crushed blacks score), edit/grade/grain numpy+ffmpeg se, 120 BPM grid par cuts, honest caveats (heavy cloud shot GPU freeze, kuch shots cut, fast shots 83% res + upscale).
- Fit problem: hamari machine par GPU nahi, Blender EEVEE software ~3 min/frame measured hai — ye route hamare liye band hai, pehle benchmark ho chuka. Windows paths, ek laptop ke liye tuned.
- Verdict: integrate kuch nahi; do ideas borrow: exposure-check QA stills par, aur match-cut shot planning (gear→wheel jaisi visual rhyme) script stage par.

## Final priority — dono batch mila kar
1. **three.quarks** (batch 1) — ekmatra asal naya visual capability, VFX. Wrapper 1-2 ghante.
2. **cinecode + motion-kit ke craft rules** — camera vocabulary, script cut pass, hook check, anti-default rules, independent cold viewer. Planning/QA checklist mein merge, 1-2 ghante.
3. **cinematic-video-skill ka layout QA probe concept** — automated OUT/CLIP/SPILL/OVERLAP gate apne pages par, 1-2 ghante.
4. **motion-design principles** (batch 1) — weight/material/emotion tokens, 30-45 min. (2 ke saath ek hi checklist update mein ho jayega.)
5. **shotcraft ka shot-card format** — apni shot library ke pehle 10-15 cards, 2-3 ghante, agli videos mein reuse.
Skip: react-three-fiber (duplicate authoring), theatre (stalled + AGPL editor + GSAP duplicate), video-motion-craft (compilation), motion-lab (no licence + duplicate), escapement (no-GPU par Blender route band; sirf exposure-check idea), hairline, librosa (batch 1).

Pattern saaf hai: is batch ke zyadatar repos engine duplicate hain (Remotion/React/frame-render) — hamara engine pehle se wahi karta hai. Asli value teen jagah hai: craft rules (cinecode/motion-kit), QA gate (layout probe), aur shot library format (shotcraft). Koi bhi permanent integration approval ke bina nahi.
