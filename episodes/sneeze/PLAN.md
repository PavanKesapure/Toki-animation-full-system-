# PLAN — What happens if you hold in a sneeze? (16:9, Toki)
Process: user rule — plan → recheck → improve → recheck, tab banao.
Hero har scene mein nose/airway/pressure mechanism (≥50% frame);
Toki chhota presenter side mein (VISUAL-EXPLANATION-RULES hero rule).

## Planning loop

### Iteration 1 — "danger list" draft (REJECTED)
Pehla instinct: hook "ye tumhe maar sakta hai" + injuries ki horror list
(eardrum → aneurysm → rib) + 100 mph number.
Recheck mein fail:
- 100 mph factually galat hai (RESEARCH myth-check, Tier 1).
- Death ka koi reported case nahi — hook jhooth hota.
- List format mein mechanism gayab, sirf darr — mute test fail,
  aur Zack D. style gore-danger ki copy lagta (saturated angle).
- Fearmongering user ke honest-framing rule ke khilaf.

### Iteration 2 — mechanism-first (IMPROVED, phir bhi gap)
Structure: sneeze mechanism → exits seal → pressure reroute → cases →
advice. Hero = airway cross-section + pressure gauge har scene mein.
Recheck gap:
- Cases (2018/2023) bina rarity context ke aaye to viewer ko lagega
  "ye aam hai" — ulta fearmongering.
- 24x number bina "computer model" qualifier ke overclaim tha.
- Hook mein curiosity loop nahi tha, seedha lecture shuru ho raha tha.

### Iteration 3 — myth-bust + honest rarity (SELECTED)
- Hook: pressure-cooker metaphor (comedy-danger, thumbnail se match).
- Loop 1 (S2): dangerous ya scary story? — jawab S13–S14 mein.
- Loop 2 (S4–S5): 100 mph myth bust, lekin pressure sach — number
  credibility ke saath aata hai.
- Loop 3 (S9): "twice, doctors found..." — cases ka suspense.
- 24x hamesha "in a computer model" ke saath (Tier 1 simulation).
- Cases ke turant baad 52-in-70-years scale shot (S13) — darr ko
  proportion mein rakhta hai, yahi video ka differentiator hai
  (competitors sirf darr bechte hain, hum sach + scale).
- Payoff S1 ke cooker par callback: "let it whistle" — loop band,
  practical advice (tissue/elbow) ek line mein yaad rehta hai.

### Recheck #2 (final gate se pehle)
- Har sentence ka visual tag hai? Haan, S1–S15 sab tagged, REACT kabhi
  akela nahi (S1/S11/S15 mein SHOW/MECHANISM ke saath).
- Hero ≥50%? Airway/head/gauge har scene ka sabse bada element;
  Toki side presenter, sirf S15 demo mein aage (payoff action).
- Numbers visual objects hain? 10 mph speedometer, 24x gauge counter,
  2 mm pencil-tip scale, 52 counter vs bheed — chaaron haan.
- Sync: label/counter usi word par ("pressure cooker", "twenty-four",
  "fifty-two") — words.json timing par lock karna render stage mein.
- Mute test (planned): bina awaaz — cooker seal → blast bahar vs andar
  reroute → neck bubbles → 52 counter → elbow sneeze. Kahani padhi
  jaati hai. ✔ (render ke baad asal mute QA mandatory)
- Tone: bubbles/bubble-wrap/cooker = comedy; tear points chhote glow
  dots, khoon/gore zero. ✔

## Scene plan (15 beats, ~106s @150wpm)
| Beat | Claim | Hero visual | Toki |
|------|-------|-------------|------|
| S1 | Hook: head = pressure cooker | Sealed head cross-section + gauge | Side, naak pakde |
| S2 | Dangerous ya story? | Split DANGER/STORY stamps | Dono taraf point |
| S3 | Reflex: dust→nerve→brain→bellows | Nose zoom-in, nerve line, chest bellows | Chhota, present |
| S4 | Blast + 100 mph claim | Air blast, 100 mph par cross | — |
| S5 | Asal ~10 mph; pressure sach | Slow-mo plume, gauge hero | Hairan |
| S6 | Valve vs sealed exits | Ek hi airway, do states | — |
| S7 | 24x (computer model) | Gauge counter 1→24x, walls phoolti | Gauge pakde |
| S8 | Reroute: kaan/sinus/gala | Teen arrows, eardrum pop | Dizzy spiral |
| S9 | Do real cases | 2018/2023 calendar | — |
| S10 | 2018 throat tear | Airway profile, bubble leak | — |
| S11 | Bubble-wrap neck, 1 week, recovered | Neck texture, 7-day tick | Dabata hai |
| S12 | 2023 windpipe 2 mm, first ever | Trachea rings zoom, pencil scale | — |
| S13 | 52 injuries / 70 years | Counter vs achoo bheed | Point |
| S14 | Rare; koi death nahi | Body map 3 icons + green tick | Shaant |
| S15 | Let it whistle: tissue/elbow | Cooker valve khulta, gauge green | Elbow demo, thumbs-up |

## Production notes (render stage ke liye, abhi nahi)
- Reusable assets: airway cross-section (S3/S6/S7/S8/S10 ek hi base,
  states badalte hain), pressure gauge (S1/S5/S7/S15), calendar tick
  (S9/S11/S12), counter (S7/S13). Ek mechanism diagram pehli baar
  ~30–45 min, reuse ~10 min (VISUAL-EXPLANATION-RULES cost note).
- SFX beats: whistle (S1/S15), pop (S8/S10), crackle (S11), gauge tick.
- Captions: numbers bade on-screen (10 mph, 24x, 52) — narration sync.
- Description mein sources: BMJ 2018, BMJ 2023, Rahiminejad 2016,
  Setzen 2019, Tang 2013 (RESEARCH.md URLs) + "not medical advice" line.

## Final gate
- [x] Facts tier-labeled, stake Tier 1/2 par (RESEARCH.md)
- [x] Script 265 words, har sentence tagged (script.md)
- [x] Hero = mechanism, Toki presenter
- [x] Honest risk framing, koi death/100 mph claim nahi
- [x] Thumbnail brief competitor study ke saath (THUMBNAIL-BRIEF.md)
- [ ] Render + asal mute test + thumbnail image QC (baad ka stage,
      machine free hone par; image generate parent karega)
Verdict: **PLAN PASS — production ke liye taiyaar, render pending.**
