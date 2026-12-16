# Visual Explanation Rules — "jo explain karo, wahi dikhao"

Born from user feedback 2026-12-15 on blinking v1 vs v2 demo:
*"Real jo bhi explain karo, us cheez ke visuals bhi hone chahiye."*

## Self-analysis: v1 vs v2 (scene-by-scene, against narration)

### v1 (blinking-final, 85s) — explanation sahi, polish kam
- 9s: narration "20,000 windshield wipes" → screen par bada EYE + counter
  19,079 ticking. Claim dikha, sirf suna nahi. ✔
- 20s: "oil slows evaporation, water nourishes" → labelled layer bars
  ek-ek karke build hue, narration ke sync mein. ✔ (diagram tha, bas flat)
- 35s: "flood tears, but no wipers" → neeche paani bhar gaya. Metaphor
  visual tha. ✔
- 53s/74s: "brain says blink" / "eyelids rescue work" → sirf text +
  Toki khada. Yahan v1 bhi fail tha — koi brain, koi eyelid mechanism nahi. ✘
- Weakness: plain background, flat character, diagram = coloured bars,
  real eye sirf ek icon jaisa. "Artist-made" feel nahi.

### v2 demo (42s) — polish sahi, explanation gayab
- Eye-world background sundar hai, lekin aankh background mein ek bada
  gola hai — narration jab tear film bolti hai, screen par film kahin
  dikhti hi nahi. Character hero ban gaya, explained cheez wallpaper. ✘
- Layers scene: OIL/WATER slabs = v1 ke bars hi bade font mein. Layer
  eye ke UPAR stack hoti hui nahi dikhti; "slows evaporation" ka koi
  evaporation visual nahi. Label padhna pada, samajh visual se nahi aaya. ✘
- "Cornea breathes through tears" → night sky + BLINK button. Cornea
  kahan hai? Oxygen kahan ja raha hai? Kuch nahi dikha. ✘
- Timing bhi drift thi: slabs narration se pehle/peeche aaye.
- Sahi tha: Toki v2 design, poses, layered world, light/grain. Ye sab
  rakho — lekin ye stage hai, show nahi.

### Diagnosis
v1 = sahi grammar, kamzor art. v2 = behtar art, grammar kho gayi.
Reference channels (Kurzgesagt/TED-Ed/Vox/Zack D.) dono ek saath karte
hain: character host hai, lekin screen ka hero hamesha explained cheez
hoti hai — cross-section, zoom-in mechanism, labelled build-up,
before/after, scale comparison, cause→effect chain. Har claim ka
visual receipt milta hai usi second jab wo bola jata hai.

## The rules (har episode, har sentence)

1. **Sentence → visual type mapping (script stage par hi).** Har narration
   sentence ko ek tag do:
   - `SHOW` — object/cheez khud screen par (real eye close-up)
   - `MECHANISM` — process animation (lid film spread karta hai)
   - `DIAGRAM` — labelled build-up, ek part narration ke saath ek-ek karke
   - `COMPARE` — before/after, scale (film vs hair), number counter
   - `CAUSE` — cause→effect chain arrows ke saath
   - `REACT` — character reaction. **Akela REACT kabhi nahi** — sirf
     upar wale ke saath, ya 2s se kam ka bridge.
   Agar sentence ko koi tag nahi mil raha, sentence rewrite karo ya
   visual invent karo — khali character-shot default nahi hai.

2. **Hero rule:** explained cheez screen ka ≥50% area / sabse bada,
   sabse bright element. Toki presenter hai — side mein, chhota,
   point/present pose mein. Background duniya mood deti hai, lekin
   diagram ke peeche dim/blur rehti hai.

3. **Sync rule:** visual usi word par badle jis word par claim bola gaya
   (words.json timing). Label pehle nahi, baad mein nahi — "oil" bolte
   hi oil layer dikhe. Number bola → counter usi pal chale.

4. **Zoom-to-mechanism:** pehle poori cheez (eye), phir camera andar
   (cross-section cornea), phir micro (tear-film layers, cells).
   Scale change hi "samjhaya" wala feel deta hai. Wapas zoom-out payoff par.

5. **Labels diagram par chipke hon** — leader line ke saath usi part par,
   alag card/slab mein nahi. Function bhi dikhao: "oil slows evaporation"
   = vapour arrows oil par rukte hue, sirf text nahi.

6. **State change dikhao:** dry→crack→red, smooth→broken, blur — ek hi
   object par progression animation, cut karke dusri picture nahi.
   Before/after ek hi frame mein compare ho sake to best.

7. **Numbers = visual objects:** counter + tick marks + comparison
   (15–20/min ring timer; 20,000/day counter + wiper sweeps).
   Sirf bada number likhna kaafi nahi.

8. **Cause-effect chain:** A hota hai → isliye B → isliye C, arrows/
   signal travel ke saath (pain signal brain→lid→blink). Narration
   "because/but/so" bole to screen par chain bane.

9. **Ek scene = ek claim.** Naya claim = naya visual state, 3–5s mein.
   Background/pose change claim change ka substitute nahi hai.

10. **Mute test (QA):** render ko bina awaaz dekho — kya sirf visuals se
    kahani samajh aati hai? Jahan nahi, wahan visual missing hai.
    Ye checklist ka final gate hai.

Companion: `CRAFT-RULES.md` (camera vocabulary, ending-first script,
30% cut, hook check, curiosity map, anti-default look, cold-viewer +
layout-QA gates) — plan stage uses both docs together.

## Per-episode cost (honest)
Diagram/mechanism scenes banana background scenes se mehenga hai:
pehli baar ek mechanism diagram ~30–45 min, reuse/recolor ~10 min.
Full 4–6 min episode: 3–4.5h → **~3.5–5h**. Quality jump isiliye
worth hai — yehi v1→v2 mein khoya hua hissa hai jo retention lata hai.
