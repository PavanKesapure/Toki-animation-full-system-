# Blinking v3 demo — planning loop (plan → recheck → improve → recheck)

Process per user instruction 2026-12-15: planning pehle, phir recheck,
improvement, phir recheck — jab tak plan ekdum badhiya na lage, tab start.
Principle: *real jo explain karo, us cheez ka visual screen par ho.*
Narration reused (words.json timings), 0–56s cut (hook → brain twist).
Rules: ../../VISUAL-EXPLANATION-RULES.md

## Iteration 0 — first plan (scene-by-scene)

| Time | Narration claim | Visual (type) | Camera | Toki | BG/FX |
|---|---|---|---|---|---|
| 0–3 | Stop blinking. Feel that burn? | Real eye huge, lid frozen open, veins+heat creep (SHOW) | push-in | surprised, side | eye-world dim |
| 3–7 | blink 15–20/min | Eye blinks in rhythm, tick marks, counter→20 (COMPARE) | static | present | — |
| 7–11 | ≈20,000 wipes/day | Lid = windshield wiper sweeps, counter→20,000 | static | explain | sparkle |
| 11–15 | Screens slash to 5–7 | Screen glow frame, blinks slow, veins return | static | worried | blue glow |
| 15–18 | tear film thinner than hair | Zoom INTO cross-section, lid wiper spreads film, hair beside for scale (MECHANISM+COMPARE) | zoom-in | present | — |
| 18–23 | oil/water/mucin functions | 3 layers build ON cornea, leader-line labels, evaporation arrows blocked by oil (DIAGRAM) | static | explain beats | sparkle |
| 23–27 | film breaks apart in seconds | Same diagram cracks, layers fade to dry islands (CAUSE) | static | surprised | — |
| 27–31 | dry patches scatter light, blur, dust | Back to eye: light rays scatter, image blurs, dust sticks (MECHANISM) | zoom-out | worried | blur |
| 31–37 | flood tears spill, no wipers | Tears flood eye, spill over, lid locked open | static | surprised | — |
| 37–42 | cornea: no vessels, O₂ through tears | Cross-section: vessels crossed out, O₂ bubbles travel through film into cornea (DIAGRAM+CAUSE) | static | present | — |
| 42–47 | cells dry, crack, infection | Cell row on cornea dries, cracks, germs land | static | worried | — |
| 47–52 | full day: sores, scarring, sight | Eye progression: veins→sores→white scar→darkening (COMPARE state change) | slow push | worried | vignette |
| 52–56 | brain won't let you: pain→blink | Brain chip, pain signal travels to lid, forced blink, eye clears, sparkles (CAUSE chain) | static | celebrate | rays |

## Recheck 1 — critique vs reference standards (Kurzgesagt/TED-Ed/Vox/Zack D.)

Galat / kamzor:
1. Hook: title + eye dono compete karte hain — pehle 2s mein ek hi hero
   hona chahiye. Title chhota/side, eye bada.
2. 3–11s do counter scenes back-to-back — pacing flat. Ticks + wiper
   motion se visual change har ~0.7s rakho (rule: naya visual 3–5s,
   micro-change har beat).
3. Layers: label card alag rakha to v2 wali galti repeat hogi — label
   leader-line se layer par chipka ho, function visual (evaporation
   block) lazmi.
4. "Thinner than hair" — sirf hair dikhana kaafi nahi, film ki patli
   line vs hair ki motai ek frame mein compare ho.
5. Brain scene: sirf chip = text. Signal travel + lid response chain
   dikhna chahiye (cause→effect), warna REACT-only fail.
6. Toki har scene mein hai lekin presenter size/pose claim ke hisaab se
   badle; hero kabhi Toki nahi (≤25% width).
7. Mute test: bina awaaz kahani samajh aani chahiye — har scene ka
   visual akela claim bolta hai ya nahi, snapshot par check hoga.

Sudhaar (plan v1): title side-chhota; ticks har blink par; wiper sweep
counter ke saath sync; leader-line labels + evaporation X; hair scale
frame; signal dash travel; Toki 380px side presenter, pose per claim.

## Recheck 2 — snapshot QA critique (frames 1.8–55.4s dekh kar)

Plan sahi tha, execution mein ye galtiyan mili:
1. **Eyelids bade peach blocks** ban gaye (rectangular band) — eye hero
   hai lekin upar-neeche ke blocks "artist-made" feel todte hain.
   Fix: lid = curved band jo almond curve follow kare, lashes usi
   curve par.
2. Hair scale visual dikha hi nahi (dark bg par brown, patla) —
   mota + halka rang + label arrow.
3. O₂ bubbles label ke peeche crop hue — label upar, bubbles neeche
   travel karein.
4. Cross-section mein layers patli sliver hain — theek hai (film sach
   mein patli hai) lekin label leader lines aur rang contrast badhao
   taaki 3 layers alag padhe jayein.
5. Flood tears sirf neeche ki patti lage — paani ka level iris tak
   uthna chahiye phir spill.
6. Background eye-world ke dark gole diagram se compete karte hain —
   aur dim/blur karo (stage hai, show nahi).

Sudhaar (plan v2 = final): curved lids, visible hair, O₂/label spacing,
flood higher, bg dimmer. Baaki plan unchanged — grammar sahi hai.

## Recheck 3 — final gate (render se pehle)

- [x] Har sentence ka visual type hai, REACT akela kahin nahi
- [x] Hero = explained cheez har scene mein (eye/cross-section ≥50%)
- [x] Visual word-sync par badalta hai (words.json timings)
- [x] Numbers counter + ticks/wipes ke saath, sirf text nahi
- [x] Zoom grammar: eye → cross-section → cells → wapas eye
- [x] Cause chains: film break→blur/dust; pain signal→blink
- [x] Hook 0–2s: bada eye + STOP BLINKING, koi intro nahi
- [x] Mute test snapshot par pass (bina caption bhi kahani padhi jati hai)
- [ ] Render ke baad final frames dobara check (lid fix verify)

Plan strong hai → ab implement fixes + render.
