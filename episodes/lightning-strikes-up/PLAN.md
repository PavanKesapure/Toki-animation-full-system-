# PLAN — Lightning Actually Strikes UP! (script-first, planning loop)

Target: 1920×1080, ~2:16–2:37, 392 words, English narration, explained thing
= hero (≥50% frame), ≥70% Three.js 3D, Toki moving while explaining, three.quarks
VFX har mechanism beat par. Research: RESEARCH.md (Mark Rober lightning
25.03M by 14 Dec 2026; format gap = animated slow-motion mechanism).
Guardrails: flash/stroke upar (electron direction claim nahi), temp 30,000
degrees ≈5× Sun surface, voltage "can reach" 100M, charge-sorting caveat
line 6, koi stunt glorification nahi.

## Anti-default look (motion-kit rule)
Dark-navy + neon-blue screensaver BANNED (competitor Short wahi hai).
Palette: warm amber dusk sky, slate-teal cloud mass, cream-white bolt,
amber (+) / teal (−) charge dust, wet dark ground with amber reflections.
Grain + slight gate weave (cinecode cinematic pass), operator inertia on
handheld beats. Ek hi 3D set: cloud cutaway upar, ground/tower/tree neeche,
camera vertical travel karta hai — set change ki jagah scale change.

## Planning loop

### Iteration 1 (beat-sheet as-is) — problems
- Cloud charge section (L3–7) lecture ban raha tha, hero gayab.
  → Cloud cutaway hi hero: ice/graupel particle streams quarks se, Toki cloud
  ke andar particles ke beech tairta/point karta hai. 2D block zero — poori
  video ek 3D set, 3D share ~100% lines (HUD/text 2D overlay sirf).
- Leader branching haath se line-draw karne par spaghetti lagega.
  → Seeded random-walk leader (deterministic), har step par trail particles
  (quarks `leaderTrail`), branches fade hote hain — failed guesses dikhenge.
- Return stroke real speed par ek frame hai. → Slow-motion ramp: connection
  par freeze 0.5 s, phir stroke 1.2 s me upar race, Toki uske saath crane-up.

### Iteration 2 (camera/VFX grammar — cinecode vocabulary)
- Har shot ek line me: angle + named move + duration + easing. Move sirf jab
  narration naya view de; label-read par HOLD.
- Vocabulary used: PUSH-IN (slow dolly), PUNCH-IN (fast, number par),
  PULL-BACK REVEAL, ORBIT ARC (±0.4 rad), CRANE RISE / CRANE DROP (vertical
  set ke liye main move), TILT UP/DOWN, TRACKING (leader ke saath),
  WHIP PAN 0.3 s (section change), FREEZE FRAME (connection), SLOW-MO RAMP,
  LOW-ANGLE HERO (tower/streamer), TOP SHOT (positive shadow), INSERT
  CLOSE-UP (channel width), MATCH CUT (bolt fork → road map jaisa replay).
- Weight/material (motion-design): cloud heavy-slow settle, Toki light-bouncy,
  leader electric-jitter (straight/fast, urgency), return stroke no-overshoot.
- 1/3 rule: ek time par ≤1/3 elements move; ambient rain counter-motion me.
- Labels: elbow leader lines 3D anchors tak, max 3, caption zone clear.

### Iteration 3 (production recheck — final)
- 3 inserts, ek scene reuse (cloud, ground, tower, tree, leader system):
  I1 L1–10 hook+cloud+wall crack, I2 L11–20 leader+streamers+connection,
  I3 L21–37 return stroke+thunder+flicker+payoff. HUD: voltage meter (L1 se
  chadhta, cold-viewer fix), timer (30 ms), distance counter.
- Quarks presets (wrapper ke 4 + 2 naye): `chargeDust` (+amber/−teal drift),
  `leaderTrail` (faint sparks along steps), `streamerBurst` (ground sparks),
  `returnPlume` (bright trail + glow racing up), `thunderRing` (expanding
  particle shock ring), `rainStreaks` (ambient, counter-motion).
  Determinism: seeded RNG + fixed-step sim (repo-eval me verified byte-identical).
- QA stills har beat par full render se pehle; empty-frame gate (>50% khaali
  = fail, hook 2/5/8 s mandatory); layout probe OUT/CLIP/SPILL/OVERLAP.
- SFX ~1 per 2–3 s (crackle, step ticks, streamer fizz, connection snap,
  return whoosh-up, thunder roll delayed, flicker buzz), bed curious→tense→warm,
  −14 LUFS, karaoke captions ASS \k.

## Scene-by-scene (line → visual / 3D / camera / Toki / transition / SFX / VFX)
Camera: cinecode named moves. Toki kabhi corner statue nahi — set ke andar.

| L | Visual (hero) | 3D mechanism | Camera (angle + move) | Toki | Transition | SFX | VFX (quarks) |
|---|---|---|---|---|---|---|---|
|1|Giant bolt, flash UP arrow, UP NOT DOWN mega text, voltage meter chadhta|Bolt channel glow pulse upward|Low-angle hero, PUNCH-IN on "up"|Ground par bolt ki taraf point, hair static khade|Cold open, flash frame|Snap + riser|returnPlume (teaser)|
|2|Bolt fade, faint leader ghost dikhta|Leader channel faint reveal|PULL-BACK REVEAL wide set|Crane ke saath upar dekhta, "watch" gesture|Fade|Crackle low|leaderTrail faint|
|3|Cloud cutaway: ice up, graupel down|Particle streams collide|ORBIT ARC +0.4 cloud ke andar|Cloud me tairta, dono streams point|WHIP PAN up|Soft patter|chargeDust|
|4|Collisions par +/− alag hote|Charge transfer pops|PUSH-IN collision zone|Do particles pakad ke alag karta|Cut|Pop pops|chargeDust bursts|
|5|Top amber +, bottom teal − pools|Charge pools grow, labels|TILT UP then HOLD labels|Cloud top se bottom travel|Cut|Hum rising|chargeDust pools|
|6|Sorting continue, "still debated" chip|Streams loop, ? chip|Slow ORBIT, HOLD|Shrug + point (honest beat)|Cut|Soft tick|chargeDust|
|7|Ground par positive shadow cloud ke saath move|Shadow blob follows cloud|TOP SHOT, TRACKING shadow|Ground par shadow ke saath bhaagta|CRANE DROP|Whoosh|chargeDust ground|
|8|Invisible wall glass-like gap me|Wall shimmer plane|PUSH-IN wall, HOLD|Wall par haath, knock gesture|Cut|Glass hum|— (shimmer shader)|
|9|Voltage meter 100,000,000 punch|Meter HUD + field lines tighten|PUNCH-IN meter|Meter point, wow hop|Cut|Counter ticks + ding|chargeDust agitated|
|10|Wall crack lines, first spark|Crack propagation|INSERT CLOSE-UP crack|Peeche hatta, shield gesture|Cut|Crackle snap|streamerBurst small|
|11|Leader 50 m jumps neeche, step ruler|Stepped leader seeded walk|TRACKING leader down|Leader ke saath neeche utarta (rope/hover)|Cut|Step ticks|leaderTrail|
|12|Pauses + branches fork|Branch growth, dead branches fade|ORBIT ARC −0.4|Branch point, head tilt confused|Cut|Fizz ticks|leaderTrail branches|
|13|Tower/tree/Toki neeche, leader upar blind|Leader search cone empty|Low-angle, TILT DOWN to targets|Tower paas khada, upar wave|Cut|Wind|rainStreaks|
|14|Poora crooked leader freeze, failed branches grey|Branch map highlight|PULL-BACK REVEAL full bolt shape|Bolt ke saath travel, forks point|FREEZE FRAME 0.5s|Stamp soft|leaderTrail frozen|
|15|Timer 30 ms, descent replay fast|Leader replay speed ramp|WHIP PAN down replay|Timer point, dizzy spin|MATCH CUT replay|Fast ticks|leaderTrail fast|
|16|Tree/tower se streamers upar|Streamer growth from points|LOW-ANGLE HERO tower|Tower top paas, streamer point|Cut|Fizz rising|streamerBurst|
|17|Streamers die, ek connect|Connection point glow|PUSH-IN connection, HOLD|Connection ki taraf lean, gasp|Cut|Snap|streamerBurst + spark|
|18|Connection tens of metres upar, height ruler|Ruler HUD ground→touch point|TILT DOWN ruler HOLD|Ruler ke saath neeche point|Cut|Tick ding|—|
|19|Poora circuit light path cloud↔ground|Circuit loop pulse|PULL-BACK REVEAL whole set|Circuit loop ke saath circle gesture|FREEZE 0.5s phir release|Deep hum snap|chargeDust surge|
|20|Dark beat, channel faint, "actually see"|Channel dim, anticipation|Slow PUSH-IN channel|Camera ki taraf, finger up "wait"|Dip to dark|Silence + riser|emberFall faint|
|21|Return stroke UP race, 1/3 light speed label|Bright pulse ground→cloud slow-mo|CRANE RISE tracking stroke|Stroke ke saath upar ride, arms up|SLOW-MO RAMP|Whoosh-up + crack|returnPlume hero|
|22|Channel close-up centimetres, 30,000 A meter|Channel width compare thumb|INSERT CLOSE-UP, PUNCH meter|Channel paas, scale gesture|Cut|Buzz surge|returnPlume dense|
|23|Sun surface compare, 30,000° thermometer|Sun disc vs channel temp bars|ORBIT ARC compare HOLD labels|Sun point, sunglasses gag|Cut|Ding + sizzle|emberFall|
|24|Air explosion shock ring outward|Shockwave expansion|PULL-BACK REVEAL ring|Ring se peeche hatta, hair blow|Cut|Boom onset|thunderRing|
|25|Thunder ring Toki tak roll karta|Ring travel + ground shake|TRACKING ring, handheld inertia|Ears cover, shake react|Cut|Thunder roll|thunderRing + rain|
|26|Light instant vs sound slow race bars|Two speed bars compare|HOLD compare read|Dono bars point race gesture|Cut|Tick vs rumble|—|
|27|Dart leader same channel down|Dart leader fast descent|TRACKING down fast|Channel point, "again" gesture|WHIP PAN down|Fast fizz|leaderTrail bright|
|28|Second return stroke, flicker ×3|Flicker pulses up|CRANE RISE repeat faster|Flicker ke saath blink react|Cut|Buzz flicker|returnPlume ×3|
|29|Forks grey failed vs main channel bright|Branch autopsy highlight|ORBIT ARC bolt HOLD|Forks par X gesture, main par ✓|Cut|Soft pops|leaderTrail grey|
|30|Same tower hit again replay mini|Tower streamer reach first|LOW-ANGLE HERO tower repeat|Tower present, proud point|MATCH CUT L16 angle|Snap echo|streamerBurst|
|31|Leader road build replay, road metaphor labels|Channel = road, leader lays it|TOP-ISH ORBIT road view|Road par chalta point karta|Cut|Ticks soft|leaderTrail|
|32|Flash drives up road full hero replay|Return stroke full set slow-mo|CRANE RISE + PULL-BACK|Stroke ride celebrate|Cut|Whoosh-up full|returnPlume hero|
|33|Storm window, Toki counting fingers|Flash distant, counter 1-2-3|PUSH-IN Toki close (pattern interrupt)|Camera close, count gesture|WHIP to close|Flash snap, ticks|rainStreaks|
|34|Distance map 3 s = 1 km rings|Rings expand 1 km markers|TOP SHOT rings HOLD|Map par hop 1 km point|Cut|Ding per ring|thunderRing map|
|35|Crooked bolt hero still, dusk sky|Bolt glow settle|Slow ORBIT ARC hero|Bolt neeche khada upar dekhta|Fade|Distant rumble|emberFall|
|36|UP arrow callback, NOT FALLING stamp|Arrow pulse up channel|PUNCH-IN stamp|Determined point up|Cut|Stamp thud|returnPlume pulse|
|37|Ground answering sky: streamer + flash loop mini, end card|Mini loop replay, warm palette|PULL-BACK REVEAL wide, HOLD|Camera wave, hair static smile|Fade warm|Final ding + rumble tail|chargeDust warm|

## Render budget (estimate, stealth/fall-through measured rates se)
~140 s, 3D ~100% lekin ek hi set, particles quarks fixed-step.
3D frames ~4200 × ~1.1 s ≈ 77 min sequential + HUD/2D overlay composite.
QA stills pehle (har insert beats), frames clear karke render, sequential only.
Production integration (quarks wrapper + craft checklist) ke BAAD shuru hogi.
