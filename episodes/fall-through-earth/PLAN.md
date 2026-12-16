# PLAN — What If You Fell Through the Earth? (planning loop)

Target: 1920×1080, ~2:30, 372 words, Toki moving presenter + zyada Three.js.
Sources/guardrails: ../../TOPIC-RESEARCH-NEXT.md (Klotz 2015 38m11s, USGS layers,
Kola 12.2km/0.19%/180°C, India antipode = South Pacific, Coriolis pole-to-pole,
~36,000 km/h centre, mantle solid not lava-ocean). Fixes: ../../ENGAGEMENT-RESEARCH.md.

## Iteration 1 (research beat-sheet as-is) — problems found
- Hook research version ("India se hole khodo to kahan?") mein number late aata;
  ENGAGEMENT rule: promise+number ≤5s. → Line 1 hi "38 minutes… other side",
  screen par frame 1 se cutaway Earth (hero ≥60%) + "38 MINUTES" punch.
- Lecture front-load risk: Kola/Coriolis reality-checks ride se pehle hain.
  → Open loop line 3 ("strangest moment… centre") + har reality beat stakes
  escalation (heat meter, wall-slam pattern interrupt), ride ~45% runtime par.
- Toki corner-statue architecture (infinite-iq crop) is video mein banned.
  → Toki 2D scenes mein travel/pace/hop; 3D inserts ke andar DOM layer banke
  girta/tumble karta hai (composite crop hi nahi hai).

## Iteration 2 (structure recheck)
- Beat order: hook+loop (0–15s) → reality stakes (Kola→heat→perfect tunnel→
  Coriolis slam→pole) → step-off punch → dive escalation (crust→mantle→gravity
  badhti→liquid iron→20,000 km/h→inner core) → centre twist (gravity off,
  36,000 km/h, loop close) → brake/exit zero-speed → yo-yo payoff → air gag →
  callback + next-video tease (deep ocean) + "Would you jump?" loop ending.
- Pattern interrupts: ~0:35 wall-slam, ~1:15 liquid-iron stakes-red,
  centre freeze+silence, yo-yo. Visual change har sentence ke andar 2 beats
  (label/HUD/counter/Toki move) = 3–5s cadence.
- Sentence rhythm mix: 4-word punches ("So let us fall.", "Ready? Step off.",
  "Would you jump?") lambe explanation sentences ke beech.

## Iteration 3 (production recheck — final)
- 3 Three.js inserts, ek hi Earth model reuse (nested layer spheres +
  quarter cutaway + tunnel + gravity arrows + speed particles):
  I1 hook globe/cutaway (lines 1–4), I2 tunnel dive (12–19),
  I3 centre flip + brake + exit + yo-yo (20–26). ~65% runtime 3D.
- 2D scenes (5–11, 27–30): alag sets/palettes (drill site dusk, heat-red,
  rotating disc, pole ice, centre-float calm, ocean tease) — palette cleanser.
- SFX synthesized (numpy): pop/whoosh/ding/tick/thud/riser/splash/flip,
  har visual beat par cue (sfx_cues.json build se), bed 3 mood segments
  (curious→dark dive→upbeat payoff) crossfade, sidechain duck.
- Karaoke captions: words.json → ASS \k word-highlight, chunk sentence
  boundary cross nahi karta.
- Sequential render: Ricks frames_final complete hone tak sirf script/voice/
  code/QA stills; heavy render uske baad.
- QA gates: hook 2s/5s/8s stills khaali nahi; hero ≥50%; mute test;
  Toki position har scene mein alag (evidence table README mein).
