# Regression test — Audit ke 5 improvements (2026-12-15)
Implementation ke baad do purane cases par naya workflow chalaya:
original DAY 11?! aur IT BURNS! real-world test. Jo actually test hua
wahi "working" likha hai.

## 1. Source quality labels — IT BURNS sources re-labelled
| Claim | Tier | Source |
|---|---|---|
| ~15 blinks/min, screen par aadha | Tier 1 official | https://www.aao.org/eye-health/tips-prevention/digital-devices-your-eyes |
| Tear film 3 layers + functions | Tier 1 official | https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work/how-tears-work |
| Exposure keratopathy damage progression | Tier 2 academic chapter | https://www.intechopen.com/chapters/1221960 |
| Film thickness 2–5.5 µm | Tier 3 commercial/education site — corroboration bina stake nahi | https://www.opterio.com/learn/tear-film-structure-ncle |
| 14,400 blinks/day hisaab | Tier 3 blog — arithmetic hai, citation kamzor | https://bluefigdaily.com/how-many-times-do-you-blink-a-day/ |
| Cornea oxygen claim (LADbible) | Tier 3 tabloid — research se hatao | https://www.ladbible.com/community/what-happens-if-stop-blinking-simulation-186650-20250120 |
| 40:59 record | Tier 3 hobby site — unverified | https://dontblink.fun/blinking-contest-world-record |
Natija: stake "IT BURNS!" Tier 1/2 par khada hai; Tier 3 claims ab
label ke saath hain aur stake nahi ban sakte. **Working — labels appear.**

## 2. Competitor thumbnail inspection — ACTUALLY kiya
6 thumbnail images `i.ytimg.com/vi/<id>/maxresdefault.jpg` se download
karke khol kar dekhi (evidence: `competitors/*.jpg`, sab 1280×720):
- **Lurking Facts** (1inRW27hFAk, blinking Short): vertical centre crop,
  realistic blue eye close-up, laal circle annotation, ek shabd "BLINK"
  peela text. Koi character nahi, koi timeline nahi.
- **ATOMTOON** (wBrc7jMLqKQ, "What If You Could Never Blink Again?"):
  cartoon character laal rote hue aankhon ke saath left, khidki mein
  vishaal laal eye right, text "EYES OPEN FOREVER?" bottom-right mein
  (duration badge zone mein — unki galti), channel logo top-left.
- **Peekaboo Kidz entry (XIHhcRVH2qU): GALAT VIDEO nikla** — thumbnail
  coloring-book/markers ka hai, blinking se koi lena-dena nahi. Purani
  report ki ye entry bina dekhe likhi gayi thi; inspection ne pakad
  liya. Entry invalid mark.
- **TED-Ed** (dqONk48l5vY, sleep): beige background, ~20 chhoti aankhein
  pattern mein, beech mein bada text "THE EFFECTS OF SLEEP
  DEPRIVATION", laal TED-Ed logo top-right. Koi character/emotion nahi.
- **Sleep brain-scans** (YxyGHbme8jE): split before/after — neela
  "RESTED" brain vs aag-jaisa "72 HOURS" brain, upar lamba text
  "SLEEP LOSS vs. BRAIN HEALTH: SCANS" (6 shabd).
- **Hour 0/264** (qot2dD4mJiI): split comparison, wahi character fresh
  vs thaka, "11 DAYS AWAKE" bada peela text neeche poori width.
**Observed patterns (ab observation hai, inference nahi):** sleep topic
par split before/after + number stake saturated hai (2/3 inspected);
blinking par realistic eye close-up aur cartoon character+giant eye
dono maujood hain; kisi inspected thumbnail mein mascot ka
paused-in-action pal (palak rokna) nahi dikha — gap claim ab inspected
evidence par hai, lekin sirf in 5 valid samples tak seemit.
WatchData/Zack D./Helix^2 ke video IDs verify nahi hue — unki entries
**INFERRED — image not inspected** label rahengi. **Working, partial
coverage ke saath.**

## 3. Scoring breakdown — consistent /35
IT BURNS concepts dobara score kiye, har criterion + wajah ke saath.
Scores subjective design judgments hain, CTR predictions NAHI.
Concept A "IT BURNS!" (selected):
| Criterion | /5 | Wajah |
|---|---|---|
| Topic accuracy | 5 | Jalan Tier 1/2 research + script hook dono se |
| Curiosity | 4 | Stake saaf, lekin eye visual common hai |
| Emotional impact | 5 | Pleading expression + action pal |
| Originality | 4 | Inspected competitors mein ye pal nahi dikha |
| Mobile readability | 5 | 2 shabd, bada hero |
| Audience relevance | 4 | Screen-users ke liye direct |
| Design quality | 4 | Hierarchy saaf, scarf bottom-right mein ghusta hai |
| **Total** | **31/35** | (purana total-only 32 tha — breakdown se 31, farq judgment ka hai) |
Concept B eye close-up "20,000?!": accuracy 3 (number Tier 3 hisaab),
curiosity 4, emotion 2, originality 2 (eye close-up inspected mein
maujood), mobile 4, relevance 3, design 4 = **22/35**.
Concept C brain button: accuracy 4, curiosity 3, emotion 3,
originality 4, mobile 3, relevance 3, design 3 = **23/35**.
Accuracy <3 disqualify rule test: koi concept disqualify nahi hua
(B accuracy exactly 3 — borderline note). **Working.**

## 4. Rendered image QC — asal images dekh kar
- **DAY 11 original** (`thumb-test-never-slept`): spelling sahi;
  FAIL points — text clock ki bells cover karta hai, clock neeche se
  crop, ungliyaan detailed/ajeeb, cracks clutter. Bottom-right khaali.
  Verdict naye gate par: **REVISE**.
- **DAY 11 v3** (`thumb-day11-v3`): spelling sahi, text reserved zone
  mein, clock poora frame ke andar, mitten hands, expression exhausted
  saaf; minor — Toki ka shareer/scarf bottom-right tak jata hai.
  Verdict: **PASS with minor note**.
- **IT BURNS v2**: spelling sahi, eye hero pehli nazar, mitten hands,
  pleading expression, tear drop; minor — scarf ki poonchh aur shareer
  bottom-right zone mein hai (duration badge se takra sakta hai).
  Verdict: **PASS with minor note / regenerate optional**.
**Working — critic ab asal image par gate lagata hai.**

## 5. Asset/licence verification
| Asset | Type | Licence status |
|---|---|---|
| Saare test thumbnails (.webp) | GENERATED | Model-generated, external asset nahi |
| Competitor thumbnails (competitors/*.jpg) | EXTERNAL | **UNKNOWN — sirf inspection/reference, use/republish mana hai** |
| Alamy eye photos (purani report) | EXTERNAL | Paid — use mana (pehle se sahi tha) |
| IntechOpen tear-film figure | EXTERNAL | **UNKNOWN** — figure-level licence verify nahi hua, purana "CC-BY" claim wapas liya |
**Working — bina evidence koi licence claim nahi bacha.**

## Remaining limitations (honest)
- WatchData/Zack D./Helix^2 competitor IDs abhi bhi unverified —
  entries INFERRED rahengi jab tak asal video ID + image na mile.
- CTR data ab bhi unavailable; views ≠ CTR. Scores judgment hain.
- Image generation parent-dependent hai; loop tabhi chalega jab
  generated image critic ko wapas di jaye (workflow mein likh diya).
- Source tier rule agent instructions mein hai; har run mein agent
  follow karega iski guarantee process discipline par hai, code par nahi.
