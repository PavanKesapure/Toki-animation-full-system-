---
name: thumbnail-packaging
description: Design YouTube thumbnails for the animation-studio 16:9 explainer channel (Toki mascot) via AI image generation — title+thumbnail packaging as one unit, curiosity gap, 3 A/B variants, identity-locked mascot prompts, small-size QA gate. Use for any thumbnail/title/packaging work in ~/workspace/animation-studio. Thumbnails are AI-generated, never code-drawn (user rule); code only for QA resize/check sheets.
license: MIT (own work; principles paraphrased from public research — see ../../thumbnail-references/README.md)
metadata:
  author: animation-studio
  based-on: social-media-skills CLICK framework, rami-maalouf promise workflow, Paddy Galloway packaging checklist, Kurzgesagt BTS process, MrBeast/Veritasium packaging principles — rules adopted, no external skill installed (licenses/API keys unverified or paid; see ../../thumbnail-research-github.md)
---

# Thumbnail Packaging — animation-studio skill

Prompt-writer agent system: `../../agents/thumbnail/` (5 agents —
Analyst, Competitor Scout, Concept Designer, Prompt Writer, QA Reviewer
+ orchestrator + prompt template; user instruction 2026-12-15).
**Research-driven upgrade 2026-12-15:** prompt sirf title se kabhi nahi
jab script/research available ho. Pehle deep topic research + script
analysis + audience psychology + visual research + competitor analysis,
phir 3 scored concepts, phir final prompt, phir 7-question QC gate
(accuracy / research-support / seconds-mein-samajh / competitor-se-alag /
mobile-readable / balanced / har element ka purpose — koi NO to prompt
improve). Research decide karta hai KYA dikhega, creativity KAISE.
Reference library: `../../thumbnail-references/` (principles + channel DNA).
Guide: `../../THUMBNAIL-GUIDE.md`. Is skill ka kaam: har episode ke liye
**3 AI-generated thumbnail variants** jo Test & Compare mein ja sakein.

## Rule zero: packaging ek unit hai
Idea + title + thumbnail saath design hote hain, video ke baad nahi.
- Thumbnail-first filter: topic ka ek-image pal nahi ban raha → topic
  repackage ya kill.
- Title = sawaal/promise. Thumbnail = stake/emotion/proof. Same shabd ya
  number dono jagah nahi. Promise ek hi — honest gap (legitbait), bait-
  and-switch kabhi nahi. Test & Compare watch-time se judge karta hai.
- Thumbnail wala pal video ke pehle 5 seconds mein aana chahiye.

## Rule one: pehle same-topic competitor study (MANDATORY, user rule 2026-12-15)
Thumbnail banane se PEHLE usi topic par dusron ki videos dekho. Bina study
ke thumbnail banana mana hai — generic template har topic par lagana hi
pichli test ki galti thi.
1. Same topic ki top videos dhundho views ke hisaab se (bade channels +
   recent viral). Har ek ka: title, views, thumbnail pattern describe karo
   (hero kya hai, emotion, text kitne shabd, colors, composition) — copy
   kabhi nahi, pattern samjho.
2. Likho: kya kaam kar raha hai (sabse zyada views/CTR wala angle kya hai —
   danger? number? misconception? impossible action?), aur sab kahan ek
   jaise hain (saturation).
3. **Gap/angle nikalo**: jahan hum alag ya better kar sakte hain — naya
   stake, zyada saaf visual, mascot action, woh pal jo kisi ne nahi
   dikhaya. Brief mein saaf likho competitor se kya alag hai aur kyun
   click milega.
4. Study ko episode folder mein save karo (`thumbnails-ai/STUDY.md` ya
   brief ke andar) taaki baad mein audit ho sake.

## Workflow
0. **Deep research + script analysis + audience psychology** — topic ki
   sachhai sources ke saath, script hai to poora padho (main message,
   hook, surprise, emotional trigger, promise), audience click kyun
   karegi. Facts invent nahi, content assume nahi.
0b. **Competitor + visual study** Rule one ke hisaab se — skip nahi hota.
1. **Promise likho** ek line mein, research/script se: viewer click
   karke kya jaanne wala hai?
2. **3–5 title+thumbnail jodiyan** draft karo, har ek alag hook type:
   misconception / superlative-number / impossible action / cautionary
   tale / before-after / duck-out-of-water. Title <50 chars, concrete noun.
3. **3 concepts banao aur 7 criteria par score karo** (accuracy,
   curiosity, emotional impact, originality, mobile readability,
   audience relevance, design quality) — strongest selected, baaki
   Test & Compare variants. Genuinely alag, ek hypothesis per variant:
   - A (slot 1, best guess): hero + Toki emotion + 2-word text
   - B: sirf hero close-up, mascot nahi (Mark Rober/Kurzgesagt test)
   - C: before/after ya comparison split
4. **AI generation** neeche wale prompt template se. Har variant ka prompt
   brief file mein save karo (episode folder `thumbnails-ai/BRIEF*.md`).
5. **7-question QC + QA gate** (neeche) — koi NO to prompt improve;
   image fail ho to regenerate, code se "fix" mat karo.
6. Upload par Test & Compare (3 variants, sab ≥1280×720). Result +
   hypothesis log karo; jeetne wala pattern agle episodes ka template.

## Design rules (hard)
- ≤3 elements: 1 hero (explained cheez, frame ka 40–60%) + 1 emotion
  (Toki bust, face ≥35% frame height) + 1 text block (0–3 words).
- Ek hi exaggeration: scale, contrast, expression ya shine.
- Background: deep navy void (#0B1030 family), halka glow hero ke peeche,
  max 3 dominant colors. Warm hero / cool bg. Pure white bg kabhi nahi.
- Text: ALL CAPS, ultra-bold condensed, canary yellow (#FFD400), mota
  kaala stroke, top ya left. Key text ≥11% frame height.
- **Bottom-right hamesha khaali** (duration badge). Edges se 5–8% margin.
- Laal sirf danger cue par. Logo kabhi nahi.
- Gaze: Toki hero ki taraf ya viewer ki taraf — beech wala gaze nahi.
- Paused-in-action prefer karo: Toki kuch **kar** raha ho (palak pakde,
  dhakka de, bhaag raha ho) sirf khada shocked na ho.

## Toki identity lock v2 (har prompt mein verbatim, 2026-12-16)
> Toki, the exact mint-green chibi robot from the first reference image:
> rounded-square mint-green head shell, large cream face screen, big
> amber-brown eyes with dark pupils and lashes, coral ear pods on both
> sides, ONE thin antenna on top ending in a coral orb with a cream star
> inside, mustard-yellow scarf, mint-green body with a cream chest panel
> showing a coral heartbeat line and three small dots, jointed mint arms
> with cream mitten hands, coral sneakers with white toe caps. Keep his
> identity, proportions and colours identical to the reference; only his
> pose, expression, camera angle and interaction may change.

Consistency ke liye generation mein Toki reference sheet
(`agents/thumbnail/toki-reference/toki-reference-sheet.png`) `images`
param mein PEHLE do — pichla thumbnail reference mat do (composition
copy hoti hai). Protocol: `agents/thumbnail/TOKI-REFERENCE.md`.

## Prompt template (AI image generation)
```
YouTube thumbnail, 16:9, flat vector illustration, bold shapes, high
contrast, readable at very small size. [HERO: explained object, huge,
position, warm colors, one danger cue]. [TOKI identity lock + ONE emotion
+ action + gaze direction]. [TEXT: exact words in quotes, huge ultra-bold
condensed ALL-CAPS canary-yellow letters with thick black outline, top
left]. Deep navy background with soft glow behind the hero. Only three
elements: hero, mascot, text. Bottom right corner completely empty.
No other text, no logo, no watermark, no extra characters, no busy
background, no photorealism, no gore.
```
Negative/checks: galat spelling (text exact quote karo, generation ke baad
akshar-akshar check), extra fingers/antennae, dusra text block, bottom-
right mein kuch bhi, mascot full-body chhota.

## QA gate (ship se pehle sab pass)
- [ ] 320px aur 168px par 1 second mein hero+emotion+text padha?
- [ ] Grayscale mein bhi teeno alag dikhe? (contrast test)
- [ ] Bottom-right khaali? Text ≤3 words, spelling sahi, ek block?
- [ ] Title se shabd/number repeat nahi? Promise video se match?
- [ ] Toki pehchana gaya (mint/coral/mustard, 2 antennae)? Emotion ek hi?
- [ ] Competitor feed mein alag dikha? Light + dark mode pop?
- [ ] 1280×720+, <2MB, 16:9. (Resize/convert code se theek hai — ye
      banana nahi, QA hai. Check sheet bhi code se ban sakti hai.)

## Kya NA karein
Code se thumbnail draw karna (user rule) · title repeat · 6+ words ·
chhota badge text · full-body mascot · busy background · white bg ·
bottom-right text/face · neutral expression · har video alag font/rang ·
kisi channel ka layout/character/style copy · gore/horror overdo
(cautionary tale haan, disgust nahi — retention aur trust dono girte hain).

## Second iteration 2026-12-15 — Design Critic
Prompt final hone se pehle `agents/thumbnail/06-design-critic.md` ka
5-perspective evaluation mandatory hai. Principles: strong concept >
details, storytelling > complexity, readability > decorative typography.
Zyada detail automatically better nahi. A/B: minimalist vs cinematic vs
storytelling, clarity/curiosity/emotion/relevance par select.

## Audit improvements 2026-12-15 (5 targeted fixes, agents/thumbnail/AUDIT.md)
Source quality tiers (har fact + tier + URL, stake Tier 1/2 par) ·
competitor thumbnail image actually retrieve karke inspect (na ho to
INFERRED label, bina dekhe visual claim mana, views ≠ CTR) · scoring
7×1–5=/35 breakdown mandatory, accuracy <3 disqualify, subjective
judgment label · Design Critic asal rendered image inspect kare,
generate→inspect→correct→regenerate loop, bina dekhe PASS nahi ·
asset GENERATED/EXTERNAL + licence verify kiye bina claim mana,
unverified = UNKNOWN.

## v3 upgrade 2026-12-16
Identity lock v2 + reference pack: `../../agents/thumbnail/TOKI-REFERENCE.md`.
Generation mein parent Toki reference sheet `images` mein pehle dega;
pichla thumbnail reference nahi. Creativity layer:
`../../agents/thumbnail/CREATIVE-INTELLIGENCE.md` (metaphor-first,
archetypes, anti-repeat, topic palette). Locked style (2026-12-16):
designer-clean, restrained, no glossy AI, detailed realistic Toki,
topic-creative background, big bold text — flat-vector/navy/canary
purane defaults ab sirf ek option hain, fixed nahi.
