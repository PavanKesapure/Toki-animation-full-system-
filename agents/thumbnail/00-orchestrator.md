# Orchestrator — Research-Driven Thumbnail Pipeline v2
Input: topic + title draft (agar hai) + **poora script/outline (agar hai —
hai to padhna mandatory)** + research material/sources (agar diye gaye).
Output: research file + 3 scored concepts + selected concept ka final
prompt (+ A/B variant prompts) + QC report, episode `thumbnails-ai/` mein.

## Sequence
1. **Topic Analyst — Deep Research** (`01`): topic ki asal sachhai,
   sabse important discovery, surprising aspect, problem/controversy/
   benefit, recognisable visual elements. Reliable sources ke saath;
   fact invent mana hai.
2. **Topic Analyst — Script Analysis** (script hai to): main message,
   strongest hook, sabse bada surprise/revelation, emotional trigger,
   sabse important visual scene, viewer ko actual promise. Script nahi
   hai to ye explicitly likho — phir research hi content ka saboot hai,
   title se assumption nahi.
3. **Topic Analyst — Audience Psychology**: audience click kyun karegi,
   kaunsi problem/curiosity, kaunsa emotion trigger (curiosity/surprise/
   urgency/contrast/mystery/excitement), kaunsa visual turant pakdega.
4. **Competitor Scout** (`02`): same-topic top videos study — har
   competitor ka asal thumbnail image retrieve karke visually inspect
   (na ho to INFERRED label) + visual research with licence status.
   Skip nahi hota — user rule.
5. **Planning loop recheck #1**: research ke facts vs Scout ka gap —
   saturated angle hatao; jo visual research se support nahi hota woh
   hatao; title+thumbnail promise script se match hai ya nahi.
6. **Concept Designer** (`03`): 3 genuinely alag visual-storytelling
   concepts; 7 criteria par score (accuracy, curiosity, emotional
   impact, originality, mobile readability, audience relevance, design
   quality); strongest select, baaki A/B variants.
7. **Planning loop recheck #2**: selected concept ko hard rules se tolna
   (3 elements, text title se alag, bottom-right khaali, competitor se
   alag). Fail → revise → recheck, pass tak loop.
8. **Prompt Writer** (`04`): `PROMPT-TEMPLATE.md` se final prompt — har
   element ke peeche research/script ka kaaran traceable ho.
9. **Design Critic** (`06`): draft prompt 5 perspectives (Creative
   Director, Graphic Designer, Typography, Audience Psychology, Image
   Generation Quality) se evaluate; weaknesses + exact fixes + delete-list.
   REVISE → Prompt Writer fix kare → critic dobara. Pass tak loop.
10. **QA Reviewer** (`05`): 7-question QC gate. Koi NO → prompt improve
   karke dobara gate. Pass ke bina prompt deliver nahi hota.
11. Parent AI image generate karta hai (agents image nahi banate).
12. **Rendered image QC loop**: generated image Design Critic (06) + QA
    (05) ko wapas — asal image inspect karke gate (spelling, hierarchy,
    anatomy, cropping/margins, clutter, accuracy, artefacts). Fail →
    exact correction → regenerate → dobara inspect. Image dekhi nahi
    to gate PENDING, PASS kabhi nahi.
13. Upload par Test & Compare; winner + hypothesis log karo.

## Image handoff (stabilization note, 2026-12-15)
Automatic image handoff supported NAHI hai: image generation parent agent
karta hai, thumbnail agents/subagents image generate nahi kar sakte aur
generated image un tak apne aap nahi pahunchti. Manual step mandatory hai:
parent generated image ki file path Design Critic ko dega, critic us file
ko khol kar asal image inspect karega, phir PASS/REVISE verdict dega.
Fail par critic exact corrections + revised prompt dega, parent regenerate
karke dobara path dega. Image path mile bina QC gate PENDING rahega —
prompt dekh kar image QC PASS kabhi nahi. Ye limitation hai, feature nahi.

## Parallel chal sakta hai
Analyst (research) aur Scout ek saath. Script analysis Analyst ke andar
pehle, kyunki promise wahi se aata hai. Baaki sequence mein.

## v3 upgrade 2026-12-16 (user-approved, architecture wahi)
- Step 6 se pehle: `CREATIVE-INTELLIGENCE.md` ka metaphor brainstorm +
  archetype anti-repeat check (pichle 3 thumbnails ke archetype likho).
- Step 11 generation: parent `media.image_gen` ko `images` mein PEHLE
  `toki-reference/toki-reference-sheet.png` dega (TOKI-REFERENCE.md
  protocol). Pichla thumbnail reference nahi banega.
- QC mein Toki identity checklist v3 (1 star antenna, amber eyes...) —
  ek point galat = REVISE.
