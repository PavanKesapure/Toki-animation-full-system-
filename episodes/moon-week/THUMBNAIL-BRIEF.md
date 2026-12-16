# THUMBNAIL-BRIEF — "What if the Moon disappeared for a week?"
Pipeline: agents/thumbnail (orchestrator v2). Script+research pehle padhe
(script.md 347 words, RESEARCH.md). Thumbnail AI image se banega, code se
nahi; parent generate karega. Views ≠ CTR; scores subjective judgment hain,
CTR prediction nahi.

## 1. Topic / script analysis (01)
- Promise: 7 raatein bina Moon — andhera, chhoti tides, calendar khaali;
  lekin Earth palat-ti nahi. Honest what-if, disaster-bait nahi.
- Strongest script moment: pehli raat, Toki torch liye khaali aasmaan ko
  dekh raha hai (L1–4). Dusra: tide gauge 146→46 (L11).
- Emotion: hairani + halki si udaasi (personal pal), darr nahi.
- Visual inventory (research se): khaali night sky, torch beam, tide gauge,
  phase wheel, reef. Stake: "ek hafta" — week hi hamara alag angle hai.

## 2. Competitor scout (02) — mandatory study
Thumbnail inspection: 2 chhoti images (mqdefault, kul ~34 KB) download karke
**asal mein dekhi** gayin — `thumb-inspect/` folder mein. Baaki INFERRED.

| Video | Channel | Views | URL | Thumbnail |
|---|---|---|---|---|
| What If The Moon Disappeared? (4:02, 8 Sep 2025) | Life Noggin (3.12M subs) | 23,643 (vidIQ, 12 Dec 2026) | https://www.youtube.com/watch?v=1WzzDanWybw | **INSPECTED:** kaala starfield, neeche-left pixel Earth, bada safed text "GONE", arrow ek **dashed-outline circle** ki taraf jismein "?" hai. |
| What Happens if the Moon Crashes into Earth? (10:28, Feb 2022) | Kurzgesagt – In a Nutshell | 22,636,578 (vidIQ) | https://vidiq.com/youtube-stats/channel/@kurzgesagt/videos/lheapd7bgLA/ | **INSPECTED:** Moon Earth se takra raha hai, aag/impact hero, text "NOT THIS..." + bada arrow. (Crash topic hai, disappearance nahi — adjacent competitor.) |
| SolarBalls Moon video (title unverified) | SolarBalls (2.3M subs) | 10.1M (aggregator table) | title/URL verify nahi hua | INFERRED — inspect nahi kiya, visual claim nahi. |
| BRIGHT SIDE Moon video (title unverified) | BRIGHT SIDE (44.5M subs) | 1.8M (aggregator table) | title/URL verify nahi hua | INFERRED. |
| Recent AI what-if copies (Dec 2026, kai) | chhote faceless channels | zyada-tar <100K, kuch 68K breakout (ByShowFact, 1,450 subs) | e.g. https://www.youtube.com/watch?v=0mER9tx1N_4 , https://www.youtube.com/watch?v=8LQP5sPYtk0 | INFERRED (descriptions se): sab "dark night + tides + tilt 85°" ek hi formula. |

**Correction note:** purani STUDY-AND-BRIEFS.md mein "Kurzgesagt disappeared
~36M" likha tha. Is research mein uska koi Tier1/2 saboot nahi mila — sirf
ek Tier 3 blog (kitcut.ai) wahi number dohrata hai, aur Kurzgesagt ka asal
bada Moon video crash wala hai (22.6M, upar). 36M claim ko **unverified**
maano; thumbnail decision us par based nahi hai.

### Patterns
- Jeetne wala frame: dark void + glowing Moon/Earth, text kam ya ek shabd.
- "Gayab jagah" dikhane ka default tareeka dashed outline + "?" ban chuka
  hai (Life Noggin) — STUDY ka purana gap ab **bhar chuka hai**. Wahi
  composition copy karna originality marega.
- AI copies sab consequence-list (tides/tilt) par hain, personal pal koi
  nahi dikhata; aur "ek hafta" wala time-bound angle kisi ke paas nahi —
  sab "forever/tomorrow" par hain.
- Views ka sabak: bade channel ka crash-disaster 22.6M, sahi-topic
  disappearance sirf 23.6K (Life Noggin) — topic akela nahi, frame+stake
  jeet-ta hai. Chhote channel ka 68K breakout dikhata hai topic travel karta hai.

### Gap (hamara angle)
**Pehli raat ka personal pal + week ka stake:** Toki torch liye khaali
aasmaan dekh raha hai jahan Moon hona chahiye tha — bina dashed outline ke
(woh competitor ka hai), negative space + torch beam hi "gayab" bolta hai.
Text week ko stake banata hai: "7 DARK NIGHTS".

## 3. Concepts + scoring (03) — 7 criteria × 1–5 = /35
Criteria: Accuracy / Curiosity / Emotion / Originality / Mobile readability /
Audience relevance / Design quality. Accuracy <3 = disqualify.

### Concept A — "7 DARK NIGHTS" (personal first night)
Khaali gehra-neela aasmaan hero, Toki neeche-left chhat par torch beam
khaali jagah ki taraf, text upar "7 DARK NIGHTS".
Scores: 5 / 4 / 4 / 4 / 5 / 5 / 4 = **31/35**
Wajah: script ke L1–4 ka asal moment (accuracy 5, legitbait); week-stake
sabse alag; negative space mobile par bhi padhta hai; emotion hairani+udaasi.

### Concept B — "WHERE'S THE MOON?" (dashed outline)
Dashed circle khaali aasmaan mein, Toki torch liye, text "WHERE'S THE MOON?".
Scores: 5 / 5 / 4 / 2 / 5 / 5 / 4 = **30/35**
Wajah: curiosity sabse zyada, lekin inspected Life Noggin thumbnail
(dashed + "?" + "GONE") se takrata hai — originality 2. A/B variant ke
liye rakho, primary nahi.

### Concept C — "TIDES AT 1/3?" (tide gauge)
Bada tide gauge, paani ki line neeche giri hui, Toki hairan, text "TIDES AT 1/3?".
Scores: 3 / 4 / 3 / 5 / 3 / 4 / 3 = **25/35**
Wajah: sabse original lekin "1/3 of what" thumbnail par samajh nahi aata
(accuracy/readability kam), emotion thanda, diagram chhote size par marta hai.

**Selected: Concept A (31/35).** B A/B-test variant, C reject.

## 4. Final generation prompt (04) — parent AI image se generate kare
Research trace: hero=empty sky (script L1–4, gap analysis), emotion=
hairani+udaasi (audience psychology), text=week stake (title se alag,
title mein "disappeared for a week" hai, text "7 DARK NIGHTS" usi ka
consequence hai, repeat nahi), dashed outline jaan-bujh kar NAHI
(competitor-inspected wajah).

```
YouTube thumbnail, 16:9, flat vector illustration, bold clean shapes,
high contrast, readable at very small size.

Hero: a vast empty deep-navy night sky filling most of the frame, with
one clearly empty patch of sky in the upper right where the Moon should
be — no Moon, no outline, just stars and darkness, so the absence itself
is the subject. A single warm flashlight beam rises from the lower left
and points into that empty patch, ending in nothing.

Camera and composition: low angle looking up, one clear focal point —
the empty patch of sky where the flashlight beam ends. The mascot is
small in the lower left, the empty sky dominates. Primary focal point:
the beam hitting empty sky; everything else smaller and lower contrast.

Mascot: Toki, a cute mint-green robot mascot with a round head, two
coral-pink antennae with round tips, big glossy black eyes, small open
mouth, and a mustard-yellow scarf. Toki stands on a simple dark rooftop
silhouette in the lower left, bust-up visible, holding a small
flashlight with simple rounded mitten hands, no detailed fingers.
Expression: worried wonder — raised brows, wide glossy eyes looking up
at the empty sky, small open mouth. Toki physically holds the
flashlight; the beam connects Toki to the empty sky.

Text: the exact words "7 DARK NIGHTS" in huge ultra-bold condensed
ALL-CAPS canary-yellow letters with thick black outline, placed across
the top left, not covering the empty patch of sky or Toki's face.

Background and lighting: deep navy night background, tiny white stars,
one soft warm glow around the flashlight and Toki against the cool dark
sky. Three dominant colors only: deep navy, canary yellow, mint green
with coral-pink accents.

Style unity: hero sky, mascot and text belong to one flat illustration
world — same clean shapes, same soft lighting, mascot part of the scene,
not a pasted sticker.

Only three elements: the empty night sky with flashlight beam, the
mascot, the text. Bottom right corner completely empty. Every important
element fully inside the frame with a clear margin from all edges,
nothing important cropped.

No Moon, no dashed outline circle, no question mark, no Earth, no other
text, no logo, no watermark, no extra characters, no busy background,
no photorealism, no gore, no explosion, no crashing planet.
```

Reference note (prompt ke bahar): pichla approved Toki thumbnail reference
ke roop mein do — "same mascot design and art style as reference,
completely new composition".

## 5. QC gate (05+06) — prompt stage
- [x] ≤3 elements, bottom-right khaali, text title se alag (≤3 words).
- [x] Toki identity lock verbatim; ek emotion; gaze hero ki taraf.
- [x] Competitor se alag: dashed/"?"/"GONE" nahi; crash/fire nahi.
- [x] Accuracy: video mein asal mein 7 dark nights + torch moment hai.
- [ ] **Rendered image QC: PENDING** — parent image generate karke file
  path de, tab Design Critic asal image inspect karega (spelling
  "7 DARK NIGHTS", margins, anatomy, clutter). Bina dekhe PASS nahi.
