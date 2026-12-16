# PLAN — Moon disappeared for a week (planning loop)
Process: plan → recheck → improve → recheck → gate. Render abhi NAHI
(machine busy); ye production-ready plan hai.
Locked: script.md 347 words ≈2.3 min @150 wpm, 21 lines, har line tagged.
Hero rule: Moon/Earth/tides ≥50% frame; Toki presenter ≤25% screen time,
side mein chhota, point/present pose. Background dim/blur diagram ke peeche.

## Iteration 0 — Scene table (pehla draft)
| Scene | Lines | Hero visual | Toki | Duration est. |
|-------|-------|-------------|------|---------------|
| S1 Hook | 1–3 | Full Moon blink-out, empty sky, 7-night strip, 1.3s light beam | Neeche chhota, torch upar (REACT+SHOW) | ~14 s |
| S2 Dark night | 4–6 | Split gali moonlit/moonless, lux meter, star field + Milky Way | Corner, torch on/off | ~22 s |
| S3 Tides mechanism | 7–12 | Earth + 2 bulges spin, Sun arrow, 100 vs 46 bars, tide gauge 146→46, intertidal shore | Side presenter, point | ~48 s |
| S4 Animals+calendar | 13–16 | Reef spawning, beetle/turtle panels, phase wheel blank week | Gayab ya tiny corner | ~34 s |
| S5 Honest twist | 17–18 | Tilted Earth 23.4°, season wheel, timescale bar 7d vs Myr | Presenter, "nahi" gesture | ~14 s |
| S6 Return+payoff | 19–21 | Moon wapas, tide gauge chadhta, 3-jobs icons, hook frame return | Torch band, smile | ~19 s |
Total ≈151 s narration + pauses ≈2.5 min. Visual change har 3–5 s
(21 lines / ~150 s ≈ har 7 s ek line — line ke andar sub-beat chahiye).

## Recheck 1 — Critique (script + visual grammar)
1. **S3 sabse lamba aur sabse mushkil hai.** Bulge mechanism agar galat bana
   (sirf Moon-side bulge) to science galat. Do bulges + spin sync mandatory.
   Risk: diagram bheed-bhaad — bars, gauge, clock ek saath nahi, sequence mein.
2. **46% vs 1/3 confusion risk.** Viewer sochega contradiction. Visual order
   lock: pehle 100 vs 46 (Moon ke muqable), phir 146→46 gauge (sabse badi
   tide ke muqable). Dono bars par label chipka: "of the Moon's tide" /
   "of the biggest tide". Bina label ke number mat dikhao.
3. **Lux line (L5) abstract hai.** 0.1 lux viewer ko kuch nahi kehta jab tak
   comparison na ho: sunlight bar ke saamne chhoti tick hi joke hai. Meter
   par "FULL MOON 0.1" aur "SUNLIGHT ~100,000" — par script mein sunlight
   number nahi bola gaya; screen-only number chalega agar RESEARCH mein ho.
   (RESEARCH mein sunlight lux sourced nahi — ya to source add karo ya sirf
   relative bar bina number ke.) **Decision: relative bar, koi unsourced number nahi.**
4. **S4 do panels (beetle+turtle) ek line mein** — 17 words ≈7 s, do mechanism
   aadhe-aadhe. Beetle line-animation 3 s, turtle 3 s, sequential cut, split-screen nahi.
5. **Toki budget check:** S1+S2+S3+S5+S6 mein present ≈60% scenes lekin
   chhota corner size — screen-time ≤25% tabhi jab S4 mein gayab aur S3 mein
   sirf point-pose flashes. Frame-area se naapo, scene count se nahi.
6. **Dashed-outline Moon** competitor (Life Noggin) already use kar chuka —
   S1 mein dashed sirf ≤1 s transition, hero empty sky + torch beam hai.
7. **Mute test risk points:** L3 (light lag), L11 (timing shift), L18
   (timescale). Teeno ko bina awaaz samajh aana chahiye — beam travel,
   clock hand settle, lambi patti vs chhota tick. Ye teeno hi design ke
   sabse zyada mehnat wale shots hain, inhe pehle prototype karo.
8. **Hook muted:** L1 frame = bada Moon + Toki torch + blink-out. Title
   repeat nahi. Pass.

### Improvements applied (Iteration 1)
- S3 split: S3a bulges+spin (L7–8), S3b Sun flip + bars (L9–10),
  S3c gauge+clock+shore (L11–12). Ek scene = ek claim.
- Har number ke saath chipka label (rule 5). Bars sequence mein, ek saath nahi.
- S4 sequential panels; Toki S4 se bahar.
- Lux: relative bars only.
- Sub-beats: har line mein kam se kam ek mid-line visual change
  (label pop, counter tick, camera push) taaki 3–5 s rule bane.

## Recheck 2 — Production critique (feasibility, is machine/setup par)
1. **Asset inventory:** Moon (crater texture flat), Earth (continents simple),
   Sun arrow, tide gauge wall, phase wheel, reef, beetle, turtle, calendar
   strip, lux meter. Zyada-tar flat SVG shapes — HyperFrames route feasible.
   Reef/beetle/turtle sabse zyada drawing-time lenge; teeno ko simple
   silhouette+label style mein rakho, realistic nahi.
2. **Mechanism cost (rules doc estimate):** bulge diagram pehli baar
   30–45 min; bars/gauge/phase-wheel reuse-class ~10 min each.
   Episode total estimate: scripting done, build+sync+QA ≈3–4 h.
   (2.5 min episode hai, 4–6 min wale 3.5–5 h estimate se kam.)
3. **Sync risk:** words.json timing par label pops — "forty-six" par bar
   46 par ruke, "third" par gauge gire, "gone" par Moon blink. Teen sync
   points ko QA sheet par alag se mark karo.
4. **Color script:** deep navy night base; moonlight silver-blue; Sun warm
   amber (sirf S3b se entry — rang hi "Sun aa gaya" signal hai); tide teal;
   danger red kahin nahi (ye episode disaster nahi hai, honesty hi tone hai).
5. **Audio:** narration pehle, animation sync baad mein (template rule).
   Music: halki night ambience; S3 par halka pulse; return par warm resolve.
   SFX sirf teen: blink-out soft pop, gauge slide, torch click end par.
6. **Captions:** longform ASS template; numbers captions mein digits mein
   (46%, 1/3) chahe narration words mein ho.
7. **Shorts cutdowns pehle se marked:** hook, 46% flip, honest twist
   (script checklist). Vertical crop mein hero center-safe rakho —
   bulge diagram aur gauge center composition mein banao.
8. **Thumbnail promise match:** selected concept "7 DARK NIGHTS"
   (THUMBNAIL-BRIEF.md) = S1/S2 ka asal moment. Legitbait pass.

## Final gate checklist (render se pehle sab tick)
- [ ] Script 347 words locked; koi line bina tag ke nahi; REACT akela nahi.
- [ ] Har claim RESEARCH.md se traceable; do-not-say list violate nahi.
- [ ] 46% aur 1/3 dono par "of what" label chipka hai.
- [ ] Toki frame-area ≤25%, hero ≥50% har scene mein (S4 mein Toki absent).
- [ ] Teen sync points (gone / forty-six / third) words.json se verify.
- [ ] Mute test: L3, L11, L18 bina awaaz samajh aayein.
- [ ] Koi unsourced on-screen number nahi (lux sunlight number excluded).
- [ ] Dashed Moon ≤1 s; competitor composition copy nahi.
- [ ] Thumbnail generated image QC (parent) PASS — prompt THUMBNAIL-BRIEF.md mein.
- [ ] Captions + pinned comment + 3 Shorts beats ready.
Gate status: **PLAN PASS, production pending** (render queue ke baad).
