# Toki Reference Pack + Identity Lock v2 (2026-12-16 upgrade)

## Asal Toki (reference image se verify kiya gaya)
Canonical source: `mascot-v3/mascot-v3.svg` + `mascot-v3/qa/shots/`.
Reference pack (generation mein yehi pass hoga):
- `toki-reference/toki-reference-sheet.png` — 3 poses ek sheet par (PRIMARY reference)
- `toki-reference/toki-canonical-present.png` — full body, chest panel/sneakers saaf
- `toki-reference/toki-canonical-surprised.png` — expression reference

Features (image mein asal mein hai, user brief se match):
mint-green rounded-square head shell + body, bada cream face screen,
**amber-brown eyes** (dark pupil, lashes), chhoti naak/munh, dono taraf
**coral ear pods**, upar **EK antenna** jiske sir par coral orb ke andar
**cream star**, mustard-yellow scarf, cream chest panel par **coral
heartbeat line + 3 dots**, jointed mint arms, cream mitten hands,
**coral sneakers** white toe-cap ke saath. Blush marks cheeks par.

## Purani galti (audit finding #1 — consistency fail ki jad)
Purana identity lock kehta tha: "two coral-pink antennae with round
tips, big glossy black eyes" — ye Toki hai hi nahi. Prompt model ko
galat character bana raha tha, aur QA checklist bhi "2 coral antennae"
check karti thi, matlab galat output PASS ho jata tha. 2026-12-16 ko
teeno jagah (PROMPT-TEMPLATE, SKILL, 05-qa) fix kiya gaya.

## Identity lock v2 (har prompt mein verbatim)
`Toki, the exact mint-green chibi robot from the first reference image:
rounded-square mint-green head shell, large cream face screen, big
amber-brown eyes with dark pupils and lashes, coral ear pods on both
sides, ONE thin antenna on top ending in a coral orb with a cream star
inside, mustard-yellow scarf, mint-green body with a cream chest panel
showing a coral heartbeat line and three small dots, jointed mint arms
with cream mitten hands, coral sneakers with white toe caps. Keep his
identity, proportions and colours identical to the reference; only his
pose, expression, camera angle and interaction may change.`

## Reference-image handoff protocol (parent ke liye, mandatory)
Image generation parent karta hai (`media.image_gen`), jo `images`
param mein reference images support karta hai. Har thumbnail generation:
1. `images` mein PEHLE `toki-reference/toki-reference-sheet.png` do.
   Bust/close-up concept ho to `toki-canonical-surprised.png` dusri
   reference add karo. Hero object ki asal photo reference ho (licence
   verified) to woh teesri.
2. Prompt ki pehli line: "Use the character in the first reference
   image exactly as the mascot..." + identity lock v2 verbatim.
3. Pichla approved THUMBNAIL reference ke roop mein mat do — woh purani
   composition bhi copy karwata hai (generic repeat ki ek wajah yahi thi).
   Style reference chahiye to sirf shabdon mein locked style likho.
4. Reference pass nahi hua (tool fail/API limit) to brief mein saaf
   likho "reference conditioning NOT used" — pretend kabhi nahi.
5. Generated image QC mein character checklist (05-qa v3) point-by-point:
   1 star antenna, amber eyes, coral ear pods, scarf, chest heartbeat,
   coral sneakers (full body ho to). Ek bhi identity point galat =
   REVISE, regenerate.
