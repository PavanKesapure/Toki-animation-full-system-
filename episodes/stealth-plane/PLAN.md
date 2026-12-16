# PLAN — How a Stealth Plane Hides From Radar (script-first, planning loop)

Target: 1920×1080, ~2:30, 420 words, English narration (casper storyteller),
explained thing = hero, ≥60% Three.js 3D, Toki moving while explaining.
Research: ../../TOPIC-RESEARCH-TRENDING-2026-12-16.md (Veritasium stealth
7 Dec 2026, 9.36M views by 16 Dec; format gap = short animated mechanism).
Guardrails: NOT invisible (detection distance shrinks), real RCS classified —
"smaller than a bird" is an analogy, no exact m² number; one F-117 shot down
1999; flat facets = 1970s computer limit, modern stealth is curved.

## Script (37 lines, 420 words, hook+paradox line 1, open loop line 2, loop ending 37)
1 A twenty-four-tonne jet can look smaller than a bird on radar.
2 It is twenty metres long, so where does the radar wave go?
3 Twenty metres of metal, engines, fuel and pilot, all pretending to be a sparrow.
4 Radar works like shouting into the dark, then listening for an echo.
5 A normal, rounded plane throws plenty of that echo straight back.
6 The screen lights up: something big is coming.
7 Big echo, big blip. Small echo, and you practically vanish.
8 But the stealth jet is built from flat, tilted mirrors.
9 Face one mirror head-on, and the bounce returns right to you.
10 Tilt that same mirror, and the bounce flies off somewhere else.
11 Now lock those tilted mirrors together into one aircraft.
12 Every panel throws the wave away at a different angle.
13 Almost nothing travels back to the radar that sent it.
14 So the screen stays nearly empty, even with a jet overhead.
15 Even the edges line up, so the few strong spikes point in only a handful of directions.
16 That strange shape was not chosen for beauty. Maths forced it.
17 In nineteen sixty-two, a Soviet physicist published the key equations openly.
18 Years later, a Lockheed computer could only calculate flat surfaces.
19 So engineers assembled flat pieces, like a badly cut diamond.
20 People even nicknamed the shape the Hopeless Diamond.
21 It looked less like a jet and more like a flying wedge of black glass.
22 The F-one-seventeen, the first operational stealth aircraft, first flew in secret in nineteen eighty-one.
23 The public did not learn it existed until nineteen eighty-eight.
24 Only fifty-nine were ever built.
25 And it was so unstable, computers corrected it constantly just to keep it flying.
26 A radar-absorbing coating soaked up some energy that still remained.
27 But coating alone was nowhere near enough. Shape did the heavy lifting.
28 Think of a torch in a hall of tilted mirrors: light goes everywhere except back to your eyes.
29 Here is the part people get wrong: stealth is not invisibility.
30 It only shrinks the distance at which radar can notice you.
31 Shrink that range from fifty miles to fifteen, and the echo must collapse over a hundredfold.
32 Come close enough, and the tiny blip finally grows.
33 In nineteen ninety-nine, one of these jets was actually shot down.
34 Modern stealth jets are smoother, but they use the same geometry trick.
35 Every angle is still chosen so the echo goes somewhere else.
36 The secret was never magic paint. It was mirrors, mathematics, and misdirection.
37 So is it invisible... or just arriving too late to be noticed?

## Planning loop

### Iteration 1 (research beat-sheet as-is) — problems found
- Hook research version opens on radar scope UI; number/paradox lands late.
  → Line 1 hi paradox+number ("twenty-four-tonne… smaller than a bird"),
  frame 1 se faceted jet hero + bird + scope, mega text punch on "bird".
- History (Soviet paper/ECHO-1) 3D me zabardasti ghusane se mechanism slow
  hota. → History = ek hi 2D block (lines 16–21, palette cleanser, Toki
  travel/pace/hop), baaki sab 3D. 3D share ~75%+ banta hai.
- "Invisible" shabd hook me hai lekin correction end tak pending — open
  loop line 2 ("where does the wave go?") + line 29 explicit correction +
  line 37 loop question. Guardrail script me hi locked.
- Camera: fall-through-earth ne hand-rolled cam() use kiya, constant drift,
  labels bina leader lines ke. → Is baar three-kit CameraRig + LabelProjector
  mandatory (neeche grammar).

### Iteration 2 (camera/3D grammar recheck)
- Har segment: hold → move → hold. Move sirf jab narration naya view
  introduce kare; label padhne ke time camera still.
- Orbit ±0.35–0.6 rad part introduce karte hue; dolly/push mechanism
  close-up par; push-punch number words par (24-tonne, 1962, 59, 100x);
  whip 0.3s section change par, labels faded.
- Ek move = ek idea. Orbit+dolly+explode ek saath kabhi nahi.
- Labels: elbow leader lines asli 3D anchors tak (localToWorld), colour-
  matched, max 3 on screen, stagger 0.2s, caption zone (bottom 140px) clear.
- Toki insert ke andar 3D anchor se projected (wing/plate/dish/cockpit),
  scale camera distance se — corner statue banned.
- Mechanism move karega: rays real reflection math se bounce, dish sweep
  rotate, plate tilt, blip shrink/grow, facets assemble, wobble+correction
  arrows, RAM soak glow. Static diagram = fail.

### Iteration 3 (production recheck — final)
- 3 inserts, ek hi scene/model reuse (faceted jet, normal jet, dish, plate,
  bird, scope HUD): I1 lines 1–15 hook+radar+mirror+facets+edges, I2 lines 22–28
  secret flight/59/unstable/RAM/torch-mirrors, I3 lines 29–37 payoff/range/1999/modern/loop.
  2D sirf lines 16–21. 3D = 31/37 lines ≈ 80% runtime (timing se verify).
- Materials: canvas panel texture (subtle noise+panel lines), flatShading,
  varied panel tints (roughness look bina envmap ke), cyan rim light
  silhouette ke liye, warm key, hemisphere; fake glow sprites; NO shadow
  maps/bloom/DOF. Draw calls <100, lights ≤4.
- Determinism: renderTime(t) pure function; seeded RNG; no Math.random/
  Date/Clock/rAF. Segment order config JSON me load-bearing.
- QA stills har insert ke beats par full render se PEHLE; frames clear karke
  render (--resume stale trap). Sequential renders only.
- SFX ~1 per 2–3s (radar ping, echo blip, tilt scrape, assemble clicks,
  wobble alarm-lite, lock tone), bed curious→dark→upbeat, mix −14 LUFS.
- Karaoke captions (ASS \k), sentence-boundary chunks.

## Scene-by-scene (line → visual / 3D / camera / Toki / transition / SFX)
Camera shorthand: ORB=orbit, PUSH=dolly-in, PUNCH=fast push on number,
WHIP=0.3s whip, HOLD=still label-read. All via CameraRig keys.

| L | Visual (hero) | 3D mechanism | Camera | Toki | SFX |
|---|---|---|---|---|---|
|1|Faceted jet huge, bird paas, scope khaali + bird blip bada|Jet+bird+scope, rays deflect|PUNCH 'twenty-four', HOLD|Wing wave|ping+ding|
|2|20m ruler jet ke saath, rays gayab|Rays bounce away, '?' chip|ORB +0.45|Wing chal kar nose point|whoosh|
|3|Metal/engine/fuel/pilot icons jet par, sparrow compare|Panel labels stagger max3|PUSH panels, HOLD|Wing pace point|pops|
|4|Radar dish sweep, rings bahar echo wapas|Dish rotate, pulse rings|WHIP dish, PUSH|Dish paas echo pakadta|ping+echo|
|5|Normal rounded plane, rays seedha wapas|Reflection to source|ORB −0.4 HOLD label|Dish se point|blip tez|
|6|Scope bada blip, SOMETHING BIG|Blip grow HUD|PUSH scope HOLD|Scope gesture hop|ding|
|7|Big blip vs small blip split compare|Scope blips scale|HOLD compare|Dono taraf point|pop, vanish whoosh|
|8|Stealth panels highlight tilted mirrors|Panel emissive stagger|WHIP back ORB +0.5|Wing panels point|clicks|
|9|Mirror plate head-on, ray wapas, meter full|Real reflection ray|PUSH plate HOLD|Plate peeche khada|ping loud|
|10|Toki plate tilt, ray side, meter girta|Plate rotate, ray swings|HOLD mechanism, slight ORB|Plate dhakka lean|scrape, drop|
|11|Facets assemble → poora jet|Explode→assemble|ORB −0.55 assembling|Panels beech hop|assemble clicks|
|12|Har panel ray alag angle|Multi-ray fan|PUSH HOLD labels|Wing chal ray point|whoosh fan|
|13|Rays dish se door, return empty ghost dashed|Empty return path|ORB dish angle HOLD|Dish paas shrug|tick, silence beat|
|14|Jet overhead scope empty bird blip bada|Flyby+scope|Pull-back wide HOLD|Wing wave|ping pop|
|15|Edge lines align, spikes few directions arrows|Edge highlight + spike arrows|ORB top-ish HOLD label|Wing edge point|dings stagger|
|16|2D maths board diamond outline|—|2D punch|Pace explain|whip chalk|
|17|2D 1962 paper OPENLY PUBLISHED stamp|—|2D punch 1962|Paper shocked hop|stamp|
|18|2D ECHO-1 computer triangles CURVES✗ FLAT✓|—|2D cards stagger|Pace point|beeps|
|19|2D flat pieces assemble diamond-jet|—|2D assemble|Travel point|clicks|
|20|2D HOPELESS DIAMOND stamp|—|2D punch|Shrug→celebrate|stamp ding|
|21|2D black glass wedge jet silhouette shine|—|2D shine sweep|Present close|whoosh|
|22|3D night secret flight 1981 mega|Flyby rim light|WHIP ORB +0.5 PUNCH 1981|Wing determined|whoosh riser|
|23|Year counter 1981→1988 reveal light|HUD counter|HOLD ticks|Calendar point|ticks ding|
|24|59 silhouettes grid counter|Instanced mini jets|Pull-back PUNCH 59|Grid present|pops ding|
|25|Wobble + correction arrows + counter|Fly-by-wire arrows|ORB follow HOLD label|Cockpit hilta dizzy|alarm-lite|
|26|RAM coating glow rays soak|Shell + absorbed particles|PUSH panel close|Panel haath point|soak hum|
|27|Coating vs shape bars shape huge|HUD compare|HOLD read|Bars beech travel|ding stamp|
|28|Torch beam hall of tilted mirrors bounce everywhere|Beam reflection chain|ORB +0.4 HOLD|Mirror hall point|beam zaps|
|29|NOT INVISIBLE stamp, chhota blip|Jet+scope|WHIP PUNCH stamp|Wing determined|stamp thud|
|30|Range rings shrink, jet bahar|Ring radius animate|Pull-back ORB|Dish ring point|ring whoosh|
|31|50→15mi counter echo 100x collapse meter|HUD numbers|PUNCH hundredfold HOLD|Meter wow point|ticks ding|
|32|Jet approach blip grow|Approach+blip scale|PUSH follow|Wing worried|blip tez|
|33|1999 lock ring fade no explosion|Reticle, jet dim|HOLD slow ORB|Sad still|lock tone soft thud|
|34|Smooth modern jet rays deflect|Smooth jet ray fan|ORB +0.5|Wing present|whoosh|
|35|Angles highlight echo elsewhere arrows|Panel angle arcs|PUSH HOLD label|Wing pace point|whoosh|
|36|Hero orbit mirrors/maths/misdirection labels|Ray fan labels max3|Slow ORB HOLD|Wing celebrate|riser sparkle|
|37|Bird callback scope khaali INVISIBLE?|Bird+jet+scope|Pull-back HOLD loop|Camera wave+shrug|ping final ding|

## Render budget (measured fall-through: 1.05–1.23 s/frame 3D)
147s total (voice 146.3s measured), 3D ~118s = ~3540 frames ≈ 62–72 min sequential + 2D hyperframes
~17 min + composite. QA stills pehle, phir full render, frames clear karke.
