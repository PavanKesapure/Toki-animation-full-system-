# ENGAGEMENT RESEARCH — infinite-iq self-critique + retention techniques

Date: 2026-12-16. Method: script.md, PLAN.md, README-PRODUCTION.md, captions.ass
(real timestamps), inserts.json, words.json, qa-*.jpg + qa-contact.jpg dekhe;
build_episode.py / prep_audio.py grep; web/GitHub research (sources end mein).
Video: 165.3 s, 1920×1080, 396 words, ~145 wpm, 30 scenes (1 sentence = 1 scene),
5 Three.js inserts = 61.7 s (37%).

---

## PART 1 — SELF-CRITIQUE (honest, timestamp ke saath)

### Ek-line verdict
Content/visual-receipts strong hain (mute test design pass), lekin **video ek
slideshow ki rhythm par chalta hai**: har ~5.5 s mein ek scene, Toki ek hi corner
mein statue, frame ka 60–90% hissa khaali dark-purple, zero SFX, aur sabse
exciting hissa (fantasy) pehle 11 s ke baad 27 s ke lecture ke peeche chhupa hai.
Retention curve ka sabse bada drop predictably 0:12–0:40 par hoga.

### 1. Hook (0:00–0:12) — kamzor, aur frame khaali hai 🔴
- Pehli line "Imagine waking up and every problem in the world suddenly looks
  easy" — generic, koi stakes nahi, koi number nahi, koi contradiction nahi.
  Title/thumbnail ka promise ("infinite IQ") screen par **11.6 s** par aata hai
  ("That is the fantasy of infinite IQ"). Research kehta hai promise pehle
  5 s mein visibly deliver hona chahiye; pehle 30 s mein 20–50% drop hota hai.
- qa-5.jpg (t=5 s, hook ke beech): frame ~90% khaali starfield, sirf text
  "not just homework" + corner mein Toki. Problem cards ya to aa chuke/gaye,
  ya abhi aaye nahi — matlab hook ke sabse critical second mein screen par
  kuch ho hi nahi raha. Ye sabse bada single defect hai.
- Koi open loop nahi: viewer ko nahi pata video ke end mein kya milega, isliye
  rukne ki wajah sirf curiosity hai jo 12 s par lecture mein badal jaati hai.

### 2. Structure / pacing — lecture front-loaded, fantasy late 🔴
Real timestamps (captions.ass se):
| Beat | Time | Problem |
|---|---|---|
| Fantasy hook | 0:00–0:12 | theek, par khaali frame |
| IQ definition + bell curve (sent. 3–7) | 0:12–0:38 | **26 s lecture** — viewer fantasy ke liye aaya tha, definition mil rahi hai. Sabse bada drop zone |
| Brain energy 3D (8–11) | 0:38–1:02 | 24 s ek hi insert, 4 sub-beats ~6 s each — slow |
| Memory cubes (12–13) | 1:02–1:12 | theek |
| "Pretend" pivot + school (14–16) | 1:12–1:26 | **asli fun yahan shuru hota hai — 72 s late** |
| Chess/invention/city 3D (17–21) | 1:26–1:54 | best stretch, visual density sabse zyada |
| Control/hide/boredom (22–28) | 1:54–2:28 | 7 sentences "would…" list, energy girti hai, koi escalation nahi — stakes flat |
| Payoff (29–30) | 2:28–2:45 | moral lecture, koi callback/loop nahi, end card sparse (qa-contact bottom-right) |

- Sentence length uniform: 30 sentences, sab 10–16 words, pauses 0.4–0.9 s har
  sentence ke baad (words.json). Rhythm metronome jaisa — koi fast burst, koi
  deliberate silence, koi short punch line ("Impossible." type). Monotone pacing
  retention ko content se zyada maarta hai.
- 145 wpm theek hai (Kurzgesagt ~150–160), par pauses mila kar effective pace
  slow lagta hai kyunki visual bhi utna hi slow badalta hai.

### 3. Toki — statue presenter 🔴
- Poori video Toki bottom-left, 330 px, ek hi jagah (composite crop
  `480:580:0:500` architecture hi use wahi bandh deti hai). Poses badalte hain,
  lip-sync hai, lekin **locomotion zero** — jabki acting.js mein walk/hop
  already exist karte hain, episode unhe use hi nahi karta.
- Toki kabhi hero object ko touch nahi karta, uske paas nahi jaata, camera ki
  taraf nahi aata. Kurzgesagt ke birds scene ke andar rehte hain; Toki ek
  watermark jaisa lagta hai. Emotional beats (hide genius 2:05, loneliness
  2:20) par bhi wahi chhota corner figure — emotion read hi nahi hota.
- qa-125.jpg (2:05, "hide your genius"): frame mein Toki ke alawa **kuch bhi
  nahi** — thought bubble ya to gaya ya aaya nahi. Story beat par khaali screen.

### 4. Visual density — frame zyadatar khaali 🟠
- Ek hi dark-purple starfield background poori 165 s. Koi set change nahi
  (classroom, city street, room — kuch nahi), koi parallax layers nahi, koi
  foreground props nahi. User ki purani feedback ("rich world feel, backgrounds
  change") yahan phir miss hai.
- Hero object aksar frame ka 25–40% hi hai (bell curve qa mein chhoti, brain
  figure left-of-center chhota), jabki rule ≥50% tha. Right-top HUD + labels +
  captions + on-screen text = text hi text; Mayer ka modality principle kehta
  hai narration + picture > narration + picture + duplicate text.
- Brain insert (qa-contact middle-left): purple mannequin ke kandhe par pink
  brain — silhouette ajeeb padhta hai, PLAN ka risk #1 sach hua.
- Visual change frequency: naya element ~har 5.5 s (scene) + scene ke andar
  1–2 pops. Kurzgesagt benchmark: naya visual element har 3–5 s, palette
  cleanser har 45–60 s. Hum borderline hain, aur khaali frames (5 s, 125 s)
  matlab kuch stretches mein 8–10 s tak kuch nahi badalta.

### 5. Transitions / camera — almost none 🟠
- Scene change = hard cut/fade + pop (back.out). Koi zoom-punch, koi
  zoomThrough (MOTION-GUIDE mein preset hai, episode mein use nahi), koi
  camera push-in 2D scenes mein, koi whip-pan, koi match-cut (∞ → ? morph
  sirf end mein hai, wahi best transition hai).
- 3D inserts ke andar camera move karta hai — isliye 1:26–1:54 stretch sabse
  alive lagta hai. 2D scenes static camera = slideshow feel ki jad.

### 6. Sound — SFX bilkul zero 🔴
- prep_audio.py: sirf voice + synthesized bed (curious, seed 11), sidechain
  duck. **Ek bhi SFX nahi** — na pop, na whoosh, na ding, na stamp thud,
  na counter tick. MOTION-GUIDE khud kehta hai "SFX punctuation ≤1 per 10 s"
  aur "ambience under every scene" — episode dono violate karta hai (0 per 165 s).
- Bed poori video ek hi mood/tempo — control/boredom beats par music nahi
  badalta, payoff par lift nahi. Sound design retention ka sabse underused
  lever hai; yahan wo lever hai hi nahi.

### 7. Captions — plain, karaoke-ready data waste 🟠
- captions.ass: white DejaVu 54px, poori line ek saath, **zero `\k` karaoke
  tags** — jabki style mein SecondaryColour (gold) defined hai aur words.json
  mein per-word timestamps already hain. Word-highlight captions muted viewing
  mein eye ko guide karte hain; hum ek step door hain aur wo step free hai.
- Caption text on-screen labels ko duplicate karta hai ("not just homework"
  upar + wahi caption neeche) — do jagah padhna padta hai, hero se dhyaan hatta hai.
- Kuch caption chunks sentence boundary cross karte hain ("…looks easy. Not
  just") — padhne mein jhatka.

### 8. Retention drop points (predicted)
1. **0:05** — khaali frame, promise abhi tak screen par nahi.
2. **0:12–0:38** — definition lecture; fantasy ke liye aaya viewer yahan jaayega.
3. **0:50–1:02** — brain insert ka 3rd/4th sub-beat, ek hi visual 24 s.
4. **1:54–2:28** — "would…" downside list, stakes escalate nahi hote, Toki
   corner mein, backgrounds khaali (qa-125 proof).
5. **2:28–2:45** — moral ending, koi loop/callback nahi, end-screen bridge nahi;
   viewer ko next video ki wajah nahi milti.

### Kya achha hai (rakho)
- Har claim ka visual receipt (bell curve, 20 W, 4 cubes, 10^120, red→green) —
  mute test design-level pass. Numbers objects hain, text nahi.
- 3D inserts (chess tree, city grid) genuinely engaging hain; city/chess
  frames contact sheet mein sabse strong hain.
- Script accuracy guardrails, "pretend" labelling, ∞→? morph payoff idea.
- Word-locked timing pipeline (words.json) — saare fixes isi par build honge.

---

## PART 2 — ENGAGEMENT RESEARCH (web/GitHub)

### Retention ke core numbers
- Pehle 30 s sabse zyada churn: weak hook par 20–30% viewer 30 s se pehle
  jaata hai; kuch data kehta hai ~50% drop-off pehle 30 s mein hota hai.
  MrBeast handbook target: 30 s par 90% retention; thumbnail promise pehle
  5–60 s mein visibly deliver karo, stakes 0:15 tak, payoff tease 0:30 tak.
- Pattern interrupt: sources 20–40 s (long-form skill), 45–90 s (YouTube data
  summary), 60–90 s (script-writer skill) kehte hain — hamari 165 s video ke
  liye **har 25–40 s ek bada interrupt** sahi scale hai (scale/format change,
  stakes jump, sound shift, character close-up).
- Visual change: Kurzgesagt-style explainer mein naya visual element har
  **3–5 s**; palette cleanser (rang/mood reset) har 45–60 s; narration
  150–160 wpm; key insight ke baad 1–3 s deliberate silence (3Blue1Brown).
- Progressive rhythm (AIR Media-Tech, 100 channels): shuru mein visual change
  har 10–20 s, hook ke baad 25–40 s, beech mein calm + energy bursts. Contrast
  pattern: har 2–3 min mein 5–10 quick cuts ka burst.
- Open loops: har section agla loop khole bina band na ho ("but/so", "and then"
  nahi — Jenny Hoyos); sag point (40–60% runtime) par re-hook; stakes staircase
  (Fichten curve) — har beat pichle se bada, plateau = leak.
- Sound: reveals/zooms par designed sound, music arc ke saath badle (curious →
  wide/awe), sab voice ke neeche. Whoosh cut se 3–5 frames pehle.
- Captions: word-by-word karaoke highlight (ASS `\k` tag, libass) — TikTok/
  Shorts look, muted retention ke liye; Whisper word timestamps se free banta hai.

### GitHub / free tools jo hamare stack (HyperFrames+GSAP+SVG+Three.js) mein fit hain
| Tool | Kya dega | License | Fit |
|---|---|---|---|
| **GSAP saare plugins ab free** (Webflow acquisition ke baad Club khatm): MorphSVG, DrawSVG, MotionPath, Flip, SplitText, ScrambleText, Physics2D, CustomWiggle/Bounce | ∞→? morph proper, bell-curve draw-on, Toki MotionPath par walk-path, scene elements Flip se rearrange, kinetic headline text | Free commercial, npm `gsap` mein sab | ⭐⭐⭐ turant, zero naya dependency risk |
| **ZzFX** (~1 KB, MIT) / **jsfxr** (Unlicense, sfxr.me) | Procedural pop/whoosh/ding/powerup — parameter arrays, WAV bake karke ffmpeg mix mein | MIT / Unlicense | ⭐⭐⭐ SFX gap ka sabse sasta fix |
| **free-sfx-bgm-pack** (CC0, code-synthesized) | whoosh_transition, riser, impact, pop, room tone — ready WAV/MP3 | CC0 | ⭐⭐⭐ ready-made, Content ID risk zero |
| **Kenney Interface/UI Audio** | 150 CC0 UI sounds | CC0 | ⭐⭐ backup palette |
| **ASS karaoke `\k` + ffmpeg ass filter** | Word-highlight captions, words.json already hai | libass open | ⭐⭐⭐ 30-line generator |
| **Rigby2D / Bone-2D** (Apache/MIT, Spine/DragonBones alternative) | Proper skeletal rig: IK, walk cycle, mesh deform, lip-sync | Apache-2.0 / MIT | ⭐⭐ bada upgrade, par Toki SVG ko rig karna hoga — Phase 2 |
| **animeStudio** (MIT, deterministic SVG+IK+Remotion) | JSON scenes, IK characters, camera moves, squash-stretch | MIT | ⭐⭐ concept match perfect, maturity check zaroori |
| **Tone.js** (MIT) | Music bed ko arc-aware banana (riser, sting, tempo shift) code se | MIT | ⭐⭐ bed generator upgrade |
| Retention-scripting guides (GitHub): Youtube-Agent-Matrix retention guide, viral-hook-patterns (MrBeast manual + Hoyos + Galloway sourced) | Beat-sheet, loop mechanics, hook library — script stage par checklist | — | ⭐⭐⭐ process mein ghusao |

Note: GSAP plugins free hona sabse badi khabar hai — MorphSVG/DrawSVG pehle
paid Club-only the. Hamare paas gsap npm already hai; bas imports add karne hain.

---

## PART 3 — CONCRETE IMPROVEMENTS (priority order, implementable)

### P0 — Agli video se pehle, bina render-cost badhaye (sabse zyada ROI)
1. **Hook restructure (script rule):** Pehli line = contradiction/stakes/number,
   title promise screen par ≤5 s, ek open loop jo end mein band ho
   ("…but the strangest part comes at the end" type). Definition/lecture kabhi
   0:30 se pehle nahi — fantasy pehle, "but first" wala lecture ya to 20 s se
   chhota ya fantasy ke beech interleaved. Infinite-IQ version hota:
   "You wake up smarter than every human who ever lived. By lunch, governments
   are hunting you. Here's why infinite IQ would ruin your life." — promise,
   stakes, loop, teeno 8 s mein.
2. **SFX layer (prep_audio.py upgrade):** ZzFX/jsfxr se 8-sound palette bake
   karo (pop, whoosh, ding, thud/stamp, tick, riser, deflate, sparkle), cues
   build_episode ke anchors se auto-place, whoosh cut se 4 frames pehle,
   density ~1 per 6–10 s + har scene transition. Bed ko 3 mood segments mein
   baanto (curious → tense → warm payoff) crossfade ke saath.
3. **Karaoke captions:** words.json → ASS `\k` tags (gold highlight already
   style mein hai), chunk sentence boundary cross na kare, on-screen duplicate
   text hatao (label sirf number/keyword, poori line nahi).
4. **Empty-frame QA gate:** snapshot QA mein rule — koi bhi QA still 50% se
   zyada khaali nahi; hook ke 2 s/5 s/8 s frames mandatory check. (qa-5 aur
   qa-125 is gate par fail hote.)

### P1 — Motion/acting upgrade (ek episode ka kaam, har episode fayda)
5. **Toki locomotion:** acting.js walk/hop already hai — episode builder mein
   Toki ko scene ke andar ghumao: hero ke paas walk-in, point karke wapas,
   emotional beat par camera ki taraf bada close-up (scale 330→700 px),
   kabhi right side. Composite crop wali bandish ke liye inserts mein bhi
   Toki position keyframes composite.py mein pass karo, ya Toki ko insert
   render ke upar alag alpha layer ki tarah composite karo.
6. **Camera language 2D mein:** har scene mein slow push-in (scale 1.0→1.08),
   key number par zoom-punch (1.0→1.25, 0.3 s, +ding), section change par
   zoomThrough/match-cut. MOTION-GUIDE presets already likhe hain — use karo.
7. **Visual density rule:** naya element har 3–5 s (script stage par har
   sentence ko 2 visual beats mein todo), hero ≥50% frame, har section ka
   apna background set/palette (classroom warm, control dark-red, boredom
   grey) — palette cleanser har ~45 s automatic ho jayega. Parallax: 2–3
   depth layers har set mein.
8. **Pattern interrupts har 25–40 s:** scale jump (Toki close-up), format
   change (2D→3D already hai), direct question to viewer, sound sting +
   freeze-frame 0.5 s, stakes line ("But here's where it gets dangerous…").
   Sag point (~1:20 hamari length par) par sabse bada re-hook rakho.

### P2 — Script system upgrade
9. **Beat-sheet template:** Hook (0–10 s: promise+loop) → escalation staircase
   (har beat stakes bada) → sag re-hook (40–60%) → payoff jo promise se bada
   → loop ending: last line pehli line ko callback kare (∞→? morph ke saath
   "…every problem looks easy. Except one." type) + next-video bridge.
   Har section "but/so" se jude, "and then" banned.
10. **Rhythm variation:** sentence lengths mix (3-word punch lines), key reveal
    se pehle 0.8 s silence + riser, reveal par SFX + zoom-punch ek saath.
    Pauses trim: sentence gaps 0.4–0.9 s → 0.25–0.4 s (voice edit mein).
11. **GSAP plugins adopt:** MorphSVG (symbol morphs), DrawSVG (diagram
    draw-on), MotionPath (Toki/props paths), SplitText (headline kinetic),
    Physics2D (confetti/particles bina hand-roll). Sab free, npm gsap mein.
12. **Phase-2 character rig:** Rigby2D/Bone-2D evaluate karo Toki ke liye —
    IK walk, head turn, mesh squash. Tab tak acting.js + MotionPath se kaam.

### Infinite-IQ ko fix karna ho to (agar re-render kabhi ho)
- 0:12–0:38 lecture ko 15 s karo (bell curve ek beat), bacha time school/
  control beats ko do; qa-5/qa-125 khaali frames bharo; SFX + karaoke captions
  bina re-render ke sirf audio/caption pass se add ho sakte hain (composite.py
  dobara chalana hoga, 2D/3D render nahi) — ye sabse sasta bada win hai.

## Sources
- Retention scripting guide: https://github.com/pedromeloofficial/youtube-agent-matrix/blob/HEAD/references/retention-scripting-guide.md
- Hook patterns (MrBeast manual/Hoyos/Galloway): https://github.com/joseph19820124/gg-framework/blob/HEAD/packages/gg-editor/src/skills/viral-hook-patterns.md
- MrBeast retention architecture: https://github.com/ahostbr/kuroryuu-public/blob/HEAD/Docs/research/polymathic-mrbeast.md
- Explainer pacing rules (Kurzgesagt/Mayer): https://github.com/tanncsn00/ai-editer/blob/HEAD/skills/creative/storytelling.md
- AIR retention editing patterns: https://air.io/en/youtube-hacks/advanced-retention-editing-cutting-patterns-that-keep-viewers-past-minute-8
- Science explainer editing/sound: https://umbrellacreators.com/blog/how-to-edit-science-explainer-videos
- Audience retention basics: https://www.sabaoon.dev/courses/youtube-strategy/04-retention
- GSAP plugins free: https://www.agskills.dev/nexu-io/open-design/gsap-plugins
- jsfxr: https://github.com/chr15m/jsfxr · SFX research: https://github.com/pjc0210/studygotchi/blob/HEAD/docs/research/game-art/07-sound-design.md
- CC0 SFX pack: https://github.com/RezaParsian/free-sfx-bgm-pack
- Karaoke ASS captions: https://www.ffmpeg-micro.com/blog/drawtext-can-t-do-karaoke-captions-ffmpeg-s-ass-filter-can
- Rigby2D: https://github.com/jaisurya-dev-art/rigby2d · Bone-2D: https://github.com/iamgatz/Bone-2D · animeStudio: https://github.com/denerFernandes/animeStudio
