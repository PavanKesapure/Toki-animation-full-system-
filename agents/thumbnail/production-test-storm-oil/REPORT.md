# Production Test — "Why did ships carry storm oil?" (2026-12-15)
Final stabilization test. Architecture freeze: koi naya feature/agent nahi.
Script: ~/workspace/ricksclips-style/projects/first-video/script.txt (poora padha)

## Stage 1 — Research (tier labels + URLs)
- [Tier 1] Cambridge JFM "Surfactants on troubled waters": Franklin 1757 me
  smooth wakes dekhe; teaspoon oil se half acre "smooth as a looking glass";
  earliest mention Pliny. https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/surfactants-on-troubled-waters/78B55D525684E334C24E58FC54E05590
- [Tier 1] PMC peer-reviewed: Franklin oil monolayer experiments, classical
  era se seamen ka practice. https://pmc.ncbi.nlm.nih.gov/articles/PMC3552257/
- [Tier 1] NOAA (official): steamships/lifeboats ko storm oil carry karna
  required tha; Merchant Shipping Act 1894; US requirement 1983 me hata.
  https://response.restoration.noaa.gov/about/media/some-situations-ships-dump-oil-purpose.html
- [Tier 2] Wikipedia Storm oil (references ke saath): surfactant, ancient
  use, British mandate 1998 tak. https://en.wikipedia.org/wiki/Storm_oil
- [Tier 3] ScienceABC blog: mechanism explanation ke liye sirf corroboration,
  stake is par nahi. https://www.scienceabc.com/eyeopeners/19th-century-sailors-dump-oil-seas-ocean-sailing-calm-waves-storm-immiscible
Verified facts: oil film breaking waves rokta hai (bade swells nahi),
teaspoon→half acre, Pliny-era knowledge, law se required tha, aaj banned/pollution.
Creative interpretation (fact nahi): Toki ka bag pakadna, split-ocean visual.

## Stage 2 — Script analysis
Main message: ajeeb lagne wala trick asal me kaam karta tha, centuries tak.
Strongest hook: "sailors fought storms with... a bag of oil. Not to burn.
Not to cook. To pour into the ocean."
Biggest surprise: ek teaspoon = half acre shaant; aur law se required tha.
Emotional trigger: incredulity → hairani ("ye kaise kaam kar gaya?").
Most important visual scene: oil film phailti hui, breaking crests rukte hue
ship ke aas-paas shaant patch.
Promise: title ka sawal + mechanism proof. Thumbnail stake: chhoti cheez vs
poora toofan (scale paradox), title repeat nahi.

## Stage 3 — Competitor inspection (actual images dekhi)
Evidence: competitors/ folder.
1. Ricks Clips "Why Sailors Carried Storm Oil" (~17.9M views, analytics
   sources se; views ≠ CTR) — thumbnail INSPECTED (Mz72MuPgnGY.jpg):
   Shorts frame hai, pirate captain + cannonball caption, oil/wave dikhta
   hi nahi. Matlab: is topic ke sabse bade video ka thumbnail mechanism
   bilkul nahi dikhata — gap saaf hai.
2. The Action Lab "Can a Little Oil Really Calm the Ocean?" — thumbnail
   INSPECTED (RST_ylwVrUw.jpg): split composition, left vishaal breaking
   wave red arrow ke saath, right shaant sea, aadmi beech mein baahen
   phailaye, text "How To Calm The Sea". Pattern: split storm/calm hi
   proof hai; lekin photo-real hai, character emotion nahi, oil dikhta nahi.
3. Marine Mantra wala claim purani study mein tha — video ID verify nahi
   hua, image inspect nahi hui → INFERRED label, pattern claim nahi.
Gap (observation par): split storm/calm + oil ki ek boond/bag + mascot
emotion ek frame mein kisi inspected thumbnail mein nahi hai.
Licence: competitor images EXTERNAL / UNKNOWN — sirf inspection ke liye,
reuse mana. Generated thumbnail GENERATED label hoga.

## Stage 4 — Teen concepts + scoring (7 criteria x 1-5 = /35)
Scores subjective design judgments hain, CTR predictions nahi.
A. Split ocean + Toki bag se boond: accuracy 5 (film/split sach hai),
   curiosity 5 (1 boond vs toofan), emotion 4 (hairan Toki), originality 4
   (split Action Lab se seekha, mascot+bag apna), mobile 5 (2 words),
   audience 5, design 4 → 32/35
B. Franklin teaspoon pond close-up: accuracy 5, curiosity 3 (pond chhota
   stake), emotion 3, originality 4, mobile 3 (teaspoon chhota), audience 3,
   design 4 → 25/35
C. Lifeboat + oil bag law angle "IT WAS LAW?!": accuracy 5, curiosity 4,
   emotion 3, originality 5, mobile 4, audience 4, design 3 (lifeboat
   pehchan mushkil) → 28/35
Selected: A. Accuracy sab >=3, koi disqualify nahi.

## Stage 5 — Design Critic evaluation (prompt stage, 5 perspectives)
- Creative Director: split ek second mein samajh aata hai; weakness: text
  "1 DROP?!" title se alag hai lekin bag se boond girti dikhni chahiye warna
  text jhooth lagega → fix: boond bag ke munh se girti hui, golden glow.
- Graphic Designer: do aadhe hisse + Toki = clutter risk → fix: Toki sirf
  right calm side par, left sirf wave; background ek navy sky.
- Typography: text top-left reserved zone, wave ke crest ko cover na kare.
- Audience Psychology: emotion hairani hai, darr nahi — brows upar, munh
  chhota khula; generic shocked nahi.
- Image Gen Quality: ship + wave + bag + mascot zyada objects = artefact
  risk → fix: ship hatao, sirf wave/calm/bag/Toki; mitten hands.
Delete-list: ship, Franklin, lifeboat, particles, dusra text.
Verdict: REVISE ke baad PASS (upar fixes final prompt mein shaamil).

## Stage 6 — Final prompt (parent generate karega)
Reference: approved IT BURNS thumbnail, same mascot design, new composition.
```
YouTube thumbnail, 16:9, flat vector illustration, bold clean shapes,
high contrast, readable at very small size. Simple split composition:
the left half is one giant dark storm wave curling and breaking with
white foam, the right half is perfectly glass-calm smooth sea, and a
thin glowing golden oil line separates the two halves. Top strip of
the frame is reserved only for text. Huge ultra-bold condensed
ALL-CAPS canary-yellow text with thick black outline in the top-left
reading exactly "1 DROP?!", not overlapping the wave crest. On the
right, standing on the calm side, Toki, a cute mint-green robot
mascot with a round head, two coral-pink antennae with round tips,
big glossy black eyes, small open mouth, and a mustard-yellow scarf,
shown bust-up and large, simple rounded mitten hands with no detailed
fingers holding a small canvas oil bag upside down, one single golden
oil drop falling from the bag into the calm water, eyebrows raised,
amazed expression, looking directly at the viewer. Deep navy storm
sky, warm golden glow only around the oil drop and line. Only three
elements: the text, the split sea, the mascot with the bag. Bottom
right corner completely empty. Nothing important cropped, clear margin
from all edges. No other text, no logo, no watermark, no ship, no
pirates, no extra characters, no busy background, no photorealism,
no gore, no horror, no oil spill disaster, no black crude oil.
```

## Stage 7 — Image QC (PENDING, manual handoff)
Automatic handoff supported nahi hai. Parent image generate karke file
path Design Critic ko dega; critic asal image inspect karke PASS/REVISE
dega (spelling "1 DROP?!", split saaf, boond dikhe, Toki pehchan,
bottom-right khaali, anatomy, artefacts). Fail → exact corrections +
revised prompt → regenerate. Tab tak gate PENDING hai, PASS nahi.

## Production-readiness draft assessment
Ready: research tiers, script analysis, competitor inspection (jab ID
mile), scoring breakdown, critic prompt gate, licence labels — sab is
test mein asal mein chale. Manual: image generation + QC handoff parent
par nirbhar. Limitations: CTR data nahi, unverified competitor INFERRED
rahega, rules process discipline par hain code enforcement nahi.
Architecture freeze: iske baad koi naya agent/feature nahi, sirf istemal.

## Stage 8 — Image QC (manual handoff complete, asal image inspected)
Image: thumbnail-tests/media-generation-thumb-storm-oil-production-0-5516c961-59f7-4720-b2cd-09ccd6a5a8e9.webp (2048x1152)
Critic ne file khol kar dekhi + 168px resize par small-size test kiya.

Checks:
- Text: "1 DROP?!" spelling sahi, akshar-akshar; peela ultra-bold, top-left
  reserved zone mein, wave crest cover nahi karta. 168px par bhi saaf.
  Minor: "1" left edge ke bahut paas hai (margin ~1-2%, rule 4%).
- Split storm/calm: bilkul saaf — left vishaal curling wave white foam ke
  saath, right glass-calm banded sea, beech mein patli golden vertical line.
  Ek second mein samajh aata hai.
- Golden oil drop: dikh raha hai — bag ke neeche chamakti boond glow+sparkle
  ke saath. Minor: boond frame ka sabse chhota element hai; 168px par sirf
  chhota golden glow bachta hai, boond ki shape gayab.
- Toki pehchan: mint-green, 2 coral antennae round tips, mustard scarf —
  teeno saaf. Expression amazed hai (brows upar, aankhein badi, munh chhota
  khula O) — generic shocked se behtar, intended hairani match karti hai.
- Anatomy: mitten hands, ungliyaan nahi, koi artefact nahi. Bag canvas
  sack jaisa hai, dono haathon mein pakda; minor: bag ulta (upside-down)
  saaf nahi lagta, seedha latka hua lagta hai — boond phir bhi bag se
  girti dikhti hai isliye kahani toot-ti nahi.
- Cropping/margins: Toki aur text frame ke andar; wave left/bottom edge se
  bleed hoti hai (compositional, crest poora dikhta hai) — prompt ke
  "nothing important cropped" se halka deviation, lekin hero pehchan
  (crest/foam) surakshit hai.
- Bottom-right: khaali — sirf calm water hai, duration badge ke liye saaf.
- Clutter: 3 elements (text, split sea, Toki+bag), background ek navy sky,
  clouds sirf storm side par kahani support karte hain. Delete-list khaali.
- Topic accuracy: split + boond script/research se supported (oil film
  breaking waves rokta hai, teaspoon→half acre). "1 DROP" scale paradox
  hai, jhooth nahi — bag se boond girna asal practice se milta hai.
- Artefacts: extra text/fingers/melted shapes nahi mile.

5 perspectives:
1. Creative Director: PASS — pehli nazar text→wave→Toki, curiosity gap
   "1 boond se toofan?" ek pal mein. Minor: boond chhoti hai.
2. Graphic Designer: PASS — hierarchy saaf, negative space right-top par
   hai; minor: text left margin tang, wave bleed.
3. Typography: PASS — spelling sahi, contrast zabardast, title repeat nahi.
4. Audience Psychology: PASS — hairani sahi emotion hai, stake sach hai,
   fake clickbait nahi.
5. Image Gen Quality: PASS — anatomy/artefact saaf; minor: bag orientation
   ambiguous, boond size.

Verdict: **PASS (minor notes ke saath)** — koi blocker/major nahi, regenerate
zaroori nahi. Agar kabhi regen ho to sirf ye teen minor fixes: boond 1.5x
badi, text ko left edge se thoda andar, bag ka munh neeche ki taraf saaf.
Gate PENDING se PASS mein badla — manual handoff loop complete hua.
