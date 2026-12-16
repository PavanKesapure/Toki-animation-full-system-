# Thumbnail System Upgrade v3 — Report (2026-12-16)
User brief: AUDIT → RESEARCH → PLAN → IMPLEMENT → TEST → VERIFY.
Replacement nahi, existing system improve. Architecture wahi (7 agents),
working cheezein preserve: competitor study mandatory, /35 scoring,
source tiers, licence rules, Design Critic, QC gate.

## 1. Audit — weaknesses mili
1. **Identity lock galat tha (sabse badi jad).** Lock kehta tha "two
   coral-pink antennae, big glossy black eyes". Asal Toki (mascot-v3
   reference se verify): EK antenna coral orb+cream star ke saath,
   amber-brown eyes, coral ear pods, chest heartbeat panel, coral
   sneakers. Prompt galat character maang raha tha; QA checklist bhi
   "2 coral antennae" check karti thi — galat output PASS hota tha.
2. **Reference handling ulta tha.** Pichla approved thumbnail reference
   banta tha — identity ke saath purani composition bhi copy hoti thi
   (generic repeat ki wajah). Asal Toki reference kabhi pass hi nahi
   hua; `images` param ka koi protocol docs mein tha hi nahi.
3. **Style docs purane the.** Flat vector + deep navy + canary yellow
   fixed defaults, jabki user 2026-12-16 ko designer-clean realistic
   style lock kar chuka tha. Docs aur locked style alag bol rahe the.
4. **Composition template fixed.** Default A hero+mascot / B hero /
   C split, hero 40–60%, Toki bust, background ek rang+glow — har
   thumbnail ek jaisa lagne ki system-level wajah.
5. **Metaphor/camera/palette ka koi step nahi tha.** Creativity
   concept designer ke mood par thi, process mein nahi.
6. **Asset research sirf licence rule tha**, retrieval ka tareeka nahi.

## 2. Implement kiya
- `TOKI-REFERENCE.md` + `toki-reference/` pack: reference sheet (3 poses),
  canonical present/surprised images, identity lock v2 verbatim,
  reference-image handoff protocol (sheet `images` mein pehle, pichla
  thumbnail reference mana, reference na use ho to saaf likho).
- `CREATIVE-INTELLIGENCE.md`: metaphor-first brainstorm (5), 8
  composition archetypes, anti-repeat rule (pichle 3 archetypes se alag),
  camera menu, topic-driven palette/lighting/environment, visual design
  engine checklist, asset research (Wikimedia/Openverse, licence verify).
- Galat identity lock teeno jagah fix: PROMPT-TEMPLATE, SKILL, 05-QA.
  Template style line locked designer style par update.
- v3 sections append: 00, 02, 03, 04, 05, 06, README, SKILL, GUIDE.
- Koi naya dependency nahi. rembg installed nahi hai — background
  removal ki jagah generation ke andar environment; heavy tool bina
  wajah nahi joda.

## Locked style vs variety (balance)
Locked rakha: designer-clean, restrained colours, no glossy AI,
detailed realistic Toki, topic-creative background, big bold text,
giant hero+Toki action (signature archetype #1), bottom-right khaali,
mobile readability, competitor study, /35, QC.
Variety kholi: composition archetype, camera angle, palette family,
environment, Toki ka role (andar/uper/POV/chhota), text colour cream
family ke andar. Navy ab ek option hai, default nahi.

## 3. Test — 3 topics, asal generation, reference ke saath
Teeno `media.image_gen` se reference sheet `images` mein dekar banaye,
phir khol kar inspect kiye (168px versions bhi bane):
1. Lightning — archetype POV over-shoulder, slate-teal palette.
   `test1-lightning-pov.webp` — Toki peeche se, star antenna/scarf/
   ear pod/sneaker sahi, text "IT STRIKES UP!" saaf. PASS.
2. Deep ocean — archetype scale shock + environment hero, dark teal.
   `test2-deep-ocean-scale.webp` — amber eyes, star antenna, chest
   heartbeat, coral sneakers sab sahi. Chhoti kami: gauge par extra
   chhota text ("PRESSURE", numbers) — QC mein minor, regenerate par
   negative mein "no gauge labels" jodna hoga. PASS with minor note.
3. Gravity off — archetype split world diagonal, warm brown palette.
   `test3-gravity-split.webp` — identity poori sahi, composition
   pichle dono se bilkul alag. PASS.
Old vs new: purane prompts bina reference, galat lock ke saath generic
robot dete the (user ne khud lightning thumbnail dobara banane ko kaha
tha). Naye teeno mein Toki pehchana jata hai aur teeno compositions
genuinely alag hain.

## 4. Remaining limitations
- Reference conditioning model par nirbhar hai; identity har baar
  perfect guarantee nahi — isiliye QC checklist point-by-point hai.
- Chhota background text (gauge labels) kabhi aa sakta hai; negative
  list mein topic-specific "no small labels" jodna padega.
- Competitor study test topics par nahi chalayi (ye system test tha,
  asal episode nahi) — asal video par mandatory rule barkarar hai.
- Asset retrieval abhi process hai, automated tool nahi; licence
  verify manual hai (purana rule).

## Files modified/created
Created: TOKI-REFERENCE.md, CREATIVE-INTELLIGENCE.md,
toki-reference/ (3 images), upgrade-2026-12-16/ (report + 3 test +
168px). Modified: 00,02,03,04,05,06,README,PROMPT-TEMPLATE,
skills/thumbnail/SKILL.md, THUMBNAIL-GUIDE.md.
