# Thumbnail Prompt-Writer Agent System — Research-Driven v2
User instruction 2026-12-15: thumbnail ke liye prompt writer agents jo topic
aur analysis ke hisaab se full detailed prompt banayein.
**Critical upgrade 2026-12-15: prompt sirf title se nahi banta — deep topic
research + script analysis + audience psychology + visual research +
competitor analysis ke baad banta hai.**

Ye system `skills/thumbnail/SKILL.md` + `THUMBNAIL-GUIDE.md` +
`thumbnail-references/` ke rules ko ek multi-agent pipeline mein badalta hai.
Har agent ek reusable brief hai — future mein subagent ko us file ka content
brief ke roop mein do, woh sirf apna kaam karke defined output dega.

## Agents (sequence)
1. `01-topic-analyst.md` — DEEP RESEARCH: topic, script analysis, audience
   psychology, visual inventory, promise/stake/hook angles
2. `02-competitor-scout.md` — same-topic top videos + visual/reference
   research (MANDATORY)
3. `03-concept-designer.md` — 3 alag concepts, 7-criteria scoring, strongest
   select + A/B variants
4. `04-prompt-writer.md` — research-traced full detailed generation prompt
5. `05-qa-reviewer.md` — 7-question QC gate (prompt + image stage)
Orchestrator: `00-orchestrator.md`. Prompt template: `PROMPT-TEMPLATE.md`.

## Decision rules (sab agents par, kabhi break nahi)
- Script/research available ho to sirf title se prompt KABHI nahi.
- Video mein kya hai, assume kabhi nahi — script/research se verify karo.
- Generic template har topic par nahi; random objects sajawat ke liye nahi.
- Topic accuracy visual drama ke liye sacrifice nahi. Facts invent nahi.
- **Research decide karta hai KYA dikhega; creativity decide karti hai
  KAISE dikhega.**
- Thumbnail actual video content represent kare — misleading/fake
  clickbait nahi (legitbait: enticing + accurate).

## Hard rules (preserve)
- Thumbnail AI image generation se, code se kabhi nahi (code sirf QA).
- Bina competitor study thumbnail nahi banta.
- ≤3 elements, stake text title se alag, bottom-right khaali.
- Toki identity lock har prompt mein verbatim.
- Kisi channel ka thumbnail/layout/character copy nahi — pattern seekho.

## Second iteration 2026-12-15 — Design Critic + quality refinement
- Naya agent `06-design-critic.md`: prompt final approval se pehle 5
  perspectives (Creative Director, Graphic Designer, Typography
  Specialist, Audience Psychology, Image Generation Quality) se evaluate
  hota hai. Har perspective weakness + exact fix deta hai.
- Design principles lock: strong concept > details, storytelling >
  complexity, composition > effects, emotion > generic face, readability
  > decorative typography, topic relevance > random creativity. Zyada
  cracks/particles/objects automatically better nahi.
- 10 quality checks (typography coverage, hierarchy, clutter, expression,
  anatomy, recognisability, safe margins, background, mobile contrast,
  element purpose) har thumbnail par mandatory.
- A/B evaluation: minimalist vs cinematic vs storytelling — clarity,
  curiosity, emotion, relevance par select; most detailed auto-select nahi.

## Audit improvements implemented 2026-12-15 (AUDIT.md ke 5 targeted fixes)
1. **Source quality tiers** (`01`): Tier 1 official/primary/peer-reviewed,
   Tier 2 reputable secondary, Tier 3 low-authority (blog/tabloid/unknown).
   Har fact = claim + tier + exact URL. Stake sirf Tier 1/2 par.
2. **Actual competitor thumbnail inspection** (`02`): thumbnail image
   `i.ytimg.com/vi/<id>/maxresdefault.jpg` se retrieve karke visually
   inspect mandatory; na ho to INFERRED/UNAVAILABLE label. Bina dekhe
   visual analysis claim mana. Views ≠ CTR.
3. **Consistent scoring** (`03`): 7 criteria × 1–5 = /35, criterion-wise
   breakdown + wajah mandatory, accuracy <3 disqualify, scores subjective
   judgment label — CTR prediction nahi.
4. **Rendered image QC** (`06`+`05`): critic asal generated image inspect
   karega; generate→inspect→correct→regenerate loop. Bina dekhe PASS nahi,
   inspection unavailable ho to PENDING + image input request.
5. **Asset/licence verification** (`02`): GENERATED vs EXTERNAL label;
   licence page khol kar verify kiye bina licensed/free claim mana;
   unverified = UNKNOWN, use mana.

## v3 upgrade 2026-12-16 (user-approved unfreeze)
Audit finding: purana identity lock asal Toki se match nahi karta tha
(2 antennae/black eyes vs asal 1 star antenna/amber eyes) — consistency
fail ki jad. Fix: `TOKI-REFERENCE.md` + `toki-reference/` pack +
reference-image handoff protocol (parent images param mein sheet pehle).
Creativity: `CREATIVE-INTELLIGENCE.md` — metaphor-first, 8 composition
archetypes, anti-repeat rule, camera menu, topic-driven palette, locked
designer-clean style ke andar. Baaki sab preserve: competitor study,
/35 scoring, source tiers, licence rules, QC gate, Design Critic.
