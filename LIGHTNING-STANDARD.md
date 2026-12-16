# LIGHTNING STANDARD — Har Video Ka Default Quality Bar

**User ka order (2026-12-16):** "Jo Lightning wali 3D video banai na,
waisi videos ban-ni chahiye mere GitHub repo se. Har ek video aisi
ban-ni chahiye."

Matlab: is repo se jo bhi coding agent video banaye, wo **default roop
se Lightning standard** ki ho. Ye optional upgrade nahi hai — yehi
normal hai. 2D-only ya halki video sirf tab, jab user khud saaf bole.
Agar koi hissa is standard tak nahi pahuncha, delivery par imaandari se
batao kya kam raha aur kyun — chhupao mat, badha-chadha kar mat bolo.

Reference episode: `episodes/lightning-strikes-up/` — uska `PLAN.md`,
`script.md`, `README-PRODUCTION.md`, `THUMBNAIL-BRIEF.md`, `web/`
(3D insert page), `configs/`, build/render/composite scripts. Nayi
video shuru karne se pehle ye episode padho; usi ki structure copy karo.

## Reference: Lightning Actually Strikes UP! kaisa bana tha

- 1920×1080, 30 fps, 2:20 (140.4 s), 392 words / 37 lines, English
  narration (channel voice `avocado_v2:casper`, speed 122).
- **100% Three.js 3D** — koi 2D block nahi. Ek hi 3D set (cloud
  cutaway upar, ground/tower/tree neeche), camera vertical travel karta
  hai. 3 inserts: cloud (0–40 s), leader (40–77 s), return stroke
  (77–140 s). HUD/text sirf 2D overlay hai.
- **three.quarks VFX har mechanism beat par:** return plume (hook 0:00,
  hero stroke ~1:17), charge dust (+amber/−teal), streamer burst,
  leader trail, thunder ring (~1:30), rain streaks, embers. Seeded RNG
  + fixed-step, har frame time ka pure function (deterministic).
- **Toki set ke andar, kabhi corner statue nahi:** cloud mein tairta
  hai, positive shadow ke saath bhaagta hai, leader ke saath neeche
  utarta hai, return stroke par ride karke upar jata hai. Har line par
  pose/gesture badalta hai, lip-sync Rhubarb cues se, blink + bob.
  (Asal wiring: Toki DOM SVG overlay tha jo 3D anchor se screen par
  project hota tha, poses/lip-sync paused GSAP timeline se. Ab ye wiring
  `three-kit/toki.js` mein ready-made hai — plane mode mein Toki asli
  scene ke andar bhi ja sakta hai, occlusion ke saath. `TOKI-3D.md` dekho.)
- **Camera:** har segment mein named move (CRAFT-RULES.md ki vocabulary:
  punch-in, pull-back reveal, orbit arc, crane rise/drop, tracking,
  whip, freeze, slow-mo ramp, low-angle hero, top shot, insert
  close-up, match cut). Label padhne par HOLD.
- **Hook ≤5 s:** pehle frame se giant bolt + "UP NOT DOWN" + chadhta
  voltage meter — thumbnail ka promise turant.
- **Karaoke captions:** word-level timing asal narration audio se,
  ASS `\k` tags (Lightning: 79 events / 392 words, 100% alignment).
- **SFX ~1 har 2–3 s:** Lightning mein 118 synthesized cues, 17 kinds
  (thunder/crack/fizz samet), music bed section ke hisaab se badalta
  hai (curious→dark→upbeat), final loudness ≈ −14 LUFS (−13.95 measured).
- **Layout QA gate:** `tools/layout-qa.mjs` teeno inserts par,
  **FAILS 0** (13/25, 12/11, 21/21 samples/probes). QA stills har beat
  par, asal frames inspect karke fixes.
- **Thumbnail video ke saath hi:** competitor study → 3 alag concepts →
  /35 scoring → Toki reference sheet ke saath generate → QC (spelling,
  identity, 168 px readability), JPG ≤2 MB. Locked designer-clean style.
- Render: 4,215 frames, sequential, ~1 h 47 m bina GPU ke. Frames
  done/total + measured rate se time batao, andaza mat lagao.

Imaandari wali kamzoriyan jo Lightning mein bhi thi (inse seekho, dohrao
mat): cloud kuch rock-like/dark, return plume close-up mein white blob
lag sakta hai, leader wide shots mein patla. Standard ka matlab ye
kamzoriyan copy karna nahi — in se behtar karna hai.

## Default rules (har video, bina bole)

1. **3D-first, 100% explanation 3D mein.** Jo explain ho raha hai wo
   Three.js 3D mechanism ke roop mein screen par dikhe, hero ≥50% frame.
   2D sirf HUD/labels/text overlay ke liye. 2D-only video sirf user ke
   saaf order par. Agar koi beat sach mein 3D mein nahi ban sakta, PLAN.md
   mein wajah likho aur delivery par batao.
2. **Ek rich 3D set, camera travel.** Alag-alag khaali backgrounds ki
   jagah ek jeeta-jagta set banao jisme camera ghume (crane/orbit/
   tracking). Backgrounds/poses explanation ke saath badlein.
3. **VFX har mechanism beat par** — `three-kit/vfx.js` (three.quarks
   0.12.0 + three r160; version jodi mat todo). Plume/sparks/smoke/trail
   presets, seeded + fixed-step deterministic. VFX sajawat nahi hai:
   mechanism ki energy/flow/impact dikhana uska kaam hai.
4. **Toki andar, move karta hua.** Toki set ke andar mechanism ke saath
   interact kare (tairna, bhaagna, ride, point, react). Har line par
   pose/gesture; lip-sync; kabhi corner mein statue nahi. Wiring ke liye
   `three-kit/toki.js` use karo (`toki.segments()` + `await toki.update(t)`,
   guide `three-kit/TOKI-3D.md`) — sirf mascot wrapper ko ghumana/hop
   karana is rule ko poora nahi karta.
5. **Script-first planning loop.** Pehle poora script, phir har line ke
   liye table: visual, 3D mechanism, camera angle + named move, Toki
   position/gesture, transition, SFX, VFX. Plan → recheck → improve →
   recheck, phir render. Bina plan render nahi.
6. **Hook ≤5 s** thumbnail promise ke saath; curiosity loop har 30–90 s;
   ending pehle likho; 30% cut pass; ~390–420 words (2:20–2:30).
7. **Karaoke captions** word timing asal audio se (`words.json` →
   `tools/make_captions.py` pattern, ASS `\k`).
8. **SFX + music synthesized**, ~1 SFX har 2–3 s, cue list
   `sfx_cues.json`, bed `tools/make_bed.py` se section-wise mood,
   loudness ≈ −14 LUFS measure karke.
9. **Layout QA gate FAILS 0** har insert page par render se pehle
   (`node tools/layout-qa.mjs <page>`). Fix karo, waive mat karo.
10. **Thumbnail har video ke saath, bina maange** — `agents/thumbnail/`
    system, competitor thumbnails asal mein inspect karke, 3 genuinely
    alag concepts, Toki reference sheet reference image ke roop mein,
    identity lock v2 (`agents/thumbnail/TOKI-REFERENCE.md`), locked
    designer-clean style, pichle 3 thumbnails se alag composition.
11. **Upload pack saath mein** (titles, chapters wali description, tags,
    pinned comment). Publish sirf user ki explicit approval se.
12. **Honesty:** jo inspect nahi kiya use pass mat bolo. Render progress
    frames done/total + measured rate se. Jo standard se kam raha,
    delivery par saaf batao.

## Delivery se pehle self-check (agent khud bhare, report mein de)

Har point par haan/na + saboot (number/file/frame). Ek bhi "na" ho to
ya fix karo, ya delivery par wajah ke saath batao — chup-chaap deliver
mat karo.

- [ ] Explanation ka ≥90% hissa Three.js 3D hai (lines gin kar % likho;
      Lightning = 100%). 2D beats hain to har ek ki wajah PLAN.md mein hai.
- [ ] Har mechanism beat par VFX hai (beat list ke saamne preset ka naam).
- [ ] Toki har segment mein set ke andar move/interact karta hai; koi
      segment corner-statue nahi (frames inspect karke confirm).
- [ ] Toki ke poses/expressions har line par badalte hain aur mouth
      lip-sync cues se khulta hai (frames mein mouth shapes alag dikhe;
      `toki.debugState()` ya frame inspection se confirm — sirf hop/rotate
      pass nahi hai).
- [ ] Har segment ka camera angle + named move PLAN.md table mein hai.
- [ ] Hook pehle 5 s mein thumbnail promise deta hai (frame 0–5 s dekha).
- [ ] Karaoke captions word-sync hain (alignment % likho).
- [ ] SFX count + music bed + measured LUFS likha hai (~1 SFX/2–3 s).
- [ ] Layout QA har insert par FAILS 0 (output file/report hai).
- [ ] QA stills: hook, hero shot, ending ke asal frames inspect kiye.
- [ ] Thumbnail: competitor study, 3 concepts /35, reference sheet se
      generate, QC pass, JPG ≤2 MB, video ke saath deliver.
- [ ] Upload pack taiyaar hai; publish nahi kiya (approval baaki hai).
- [ ] Duration/resolution/fps ffprobe se verify (1920×1080, 30 fps).
- [ ] Jo kuch standard se kam hai, wo delivery note mein saaf likha hai.

## Jo repo guarantee nahi kar sakta (imaandari)

- **Binary assets repo mein nahi hain** (videos, frames, images, audio,
  Rhubarb binary, node_modules) — `ASSETS-MANIFEST.md` se regenerate/
  download karna padega.
- **Channel voice** Muse ki built-in TTS hai (`avocado_v2:casper`).
  Doosre agent ke paas wo na ho to koi clear TTS use karo aur
  substitution delivery par batao.
- **Thumbnail generation** ke liye reference-image support wala image
  model chahiye. Agent ke paas na ho to brief + prompt taiyaar karke do,
  aur saaf batao ki image generate nahi ho payi — code se thumbnail
  bana kar standard ka daava mat karo.
- **Render time** machine par nirbhar hai: bina GPU ~1.5 s/frame,
  2:20 ki video ≈ 1.5–2 ghante sirf render. Sequential render karo,
  parallel mein RAM khatm hogi.
- Standard ka matlab har video Lightning jitni hi achhi hogi ye
  guarantee nahi hai — ye quality bar aur checklist hai. Asal quality
  agent ki mehnat, topic aur visual judgement par bhi nirbhar hai.
