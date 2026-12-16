# Thumbnail Guide — Design System v2
Research: `thumbnail-research-youtubers.md` (14 principles, 30 sources) + `thumbnail-research-github.md`.
Deep research v2 (2026-12-15): `thumbnail-references/README.md` (packaging psychology, CTR data sachhai) + `thumbnail-references/channel-patterns.md` (MrBeast/Kurzgesagt/Veritasium/Mark Rober/Zack D/TED-Ed DNA). Skill: `skills/thumbnail/SKILL.md`.
**User rule (2026-12-15): thumbnail AI image generation se banta hai, code se nahi.** `tools/make_thumbnail_v2.py` (PIL) ab sirf QA resize/check-sheet ke liye hai, thumbnail banane ke liye nahi.

## Rule zero — pehle same-topic competitor study (user rule 2026-12-15)
Thumbnail se pehle usi topic ki top videos (views ke hisaab se) study karo: unke title/thumbnail patterns, sabse zyada views wala angle kya hai, sab kahan ek jaise hain, aur hamara gap/angle kya hai jahan hum alag/better hain. Study episode folder mein save karo. Bina study thumbnail nahi banta — generic template har topic par lagana mana hai. Poora process: `skills/thumbnail/SKILL.md` Rule one.

## Research-driven upgrade (2026-12-15)
Prompt sirf title se nahi banta jab script/research available ho. Pehle deep topic research (sources ke saath, facts invent nahi) + script analysis + audience psychology + visual research + competitor analysis; phir 3 concepts 7 criteria par score (accuracy/curiosity/emotion/originality/mobile/audience/design); strongest select; final prompt research-traced; 7-question QC gate pass ke bina prompt deliver nahi. Research = KYA dikhega, creativity = KAISE dikhega. Poora system: `agents/thumbnail/`.

## Rules (har thumbnail par check)
1. **Max 3 elements**: 1 hero subject + 1 emotion + 1 text block. Chautha element = hatao ya merge karo.
2. **Contrast sabse bada lever**: dark saturated bg (deep navy/plum family = brand), bright subject, white/yellow text motte dark stroke ke saath. Pure white bg kabhi nahi. Grayscale test pass hona chahiye.
3. **Text 2–4 words**, ALL CAPS, ultra-bold condensed (Noto Sans Condensed Black; Anton jab vendor ho), ek font, ek text block. 6+ words mana hai.
4. **Title repeat nahi**: title = question, thumbnail = stake/emotion. Number sirf ek jagah (title ya thumbnail).
5. **Mascot = hamara face**: bust/head crop, face ≥35–40% frame height, ek saaf emotion. Full-body chhota mascot mana hai.
6. **Mobile judge**: final faisla 320px (feed) aur 168px (sidebar) preview par, 1 second mein subject+emotion+text padhna chahiye. Bareek detail par bharosa nahi — motte cues (laal veins, crack, bada aansu).
7. **Bottom-right hamesha khaali** (duration badge). Text top ya left.
8. **Background simple solid/gradient**, max 3 dominant colors. Rich world video ke andar, thumbnail par nahi.
9. **Ek visual tension/paradox** — dusra mat jodo. Laal sirf danger cue par.
10. **Brand consistency**: wahi font, text position family, bg family, mascot side — har video mein pehchan.
11. **3 genuinely alag variants** banao (Test & Compare ke liye): A hero+mascot, B sirf hero close-up, C before/after ya comparison. Winner watch-time se banta hai, clickbait haarega — promise video se match kare.

## Checklist (render ke baad)
- [ ] 3 elements ya kam? [ ] Bottom-right khaali? [ ] Text ≤4 words, ek block?
- [ ] 168px par emotion + text padha? [ ] Grayscale mein alag dikha?
- [ ] Title se word repeat nahi? [ ] Light + dark mode dono mein pop?

## Second iteration 2026-12-15 — Design Critic
Prompt final hone se pehle `agents/thumbnail/06-design-critic.md` ka
5-perspective evaluation mandatory hai. Principles: strong concept >
details, storytelling > complexity, readability > decorative typography.
Zyada detail automatically better nahi. A/B: minimalist vs cinematic vs
storytelling, clarity/curiosity/emotion/relevance par select.

## v3 upgrade 2026-12-16
Locked style: designer-clean realistic, restrained colours, topic-
creative background, big bold text, thumbnail har video ke saath.
Variety: composition archetype + camera + palette topic se badle,
left-Toki/right-object repeat mana. Toki identity lock v2 + reference
sheet generation mein mandatory. Detail: agents/thumbnail/
CREATIVE-INTELLIGENCE.md + TOKI-REFERENCE.md.
