# PRODUCTION — What happens if you hold in a sneeze? (16:9, Toki)

Code-only stage done 2026-12-15 (blinking render chal raha tha, isliye
render/snapshot/Chrome nahi chalaya). Structure dummy timing par validate
hai; asal sync prep_audio ke baad aayega.

## Files
| File | Kya hai |
|------|---------|
| `script.md` / `PLAN.md` / `RESEARCH.md` | 15 beats S1–S15, visual map, facts |
| `narration.txt` / `voice.mp3` | 265 words, voice 107.69s |
| `build_episode.py` | Single-HTML build (blinking-final-v4 pattern): mascot-v3 presenter, world.js "lab", motion.js, GSAP inline, word-anchored scenes, lip-sync, burned captions |
| `prep_audio.py` | words.json (faster-whisper) + cues.json (Rhubarb) + bed.wav + mix.wav + captions.ass |
| `render.sh` | HyperFrames render + mix mux (exact commands neeche bhi) |
| `sneeze.html` | Generated composition (dummy timing wala abhi; rebuild zaroori) |

Composition: 1920×1080, duration = voice + 1.0s tail = **108.69s**.
Hero mechanism har scene mein stage ka bada hissa (≥50% frame); Toki
chhota presenter left mein. Ek paused GSAP timeline
(`window.__timelines["main"]`), deterministic, seek-safe — koi clock/rAF/
callback/infinite repeat nahi. Captions HTML mein burned hain (seek-safe
text swaps); `captions.ass` sirf YouTube upload ke liye hai, dobara burn
mat karna (double captions ho jayenge).

## Exact production commands (machine free hone par, isi order mein)

```bash
cd ~/workspace/animation-studio/episodes/sneeze

# 1) Audio prep: words.json + cues.json + bed.wav + mix.wav + captions.ass
#    (venv python zaroori hai — faster-whisper/soundfile wahi hain)
~/workspace/ricksclips-style/.venv/bin/python prep_audio.py

# 2) Rebuild with REAL word timing (beat table + anchor report print hoga;
#    "proportional fallback" list dekho — zyada anchors miss hue to words.json check karo)
python3 build_episode.py --check

# 3) Snapshot QA (times dummy beat-mids hain; step 2 ke beat table se adjust karo)
cd ~/workspace/animation-studio
export HYPERFRAMES_BROWSER_PATH=$HOME/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache
export TMPDIR=$PWD/.tmp
./node_modules/.bin/hyperframes snapshot episodes/sneeze/sneeze.html \
    --at 5,17,31,46,52,64,78,85,104 --no-end --output episodes/sneeze/snapshots

# 4) Full render + audio mux (render.sh yahi karta hai)
bash episodes/sneeze/render.sh
#    = hyperframes render episodes/sneeze/sneeze.html \
#        --output episodes/sneeze/render-silent.mp4 --workers 2
#      ffmpeg -i render-silent.mp4 -i mix.wav -map 0:v -map 1:a \
#        -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart sneeze-final.mp4
```

## Scene list (S1–S15, script.md ke hisaab se)
| Beat | Hero visual | Sync anchor (word par) | Toki |
|------|-------------|------------------------|------|
| S1 | Pressure-cooker head cross-section, pinch+clamp, puffed cheek, gauge | "pressure cooker" → needle red + steam + SEALED burst | worried |
| S2 | Split DANGER? (gauge) vs JUST A STORY? (book), bada "?" | "dangerous" / "scary story" stamps | shrug |
| S3 | Nose zoom dust → nerve line → brain ALARM → chest bellows, leader labels | dust/nerve/brain/chest ek-ek | present + explain beats |
| S4 | Air blast + dust out, speedometer, "100 mph" chip | "hundred" needle up, "doesn't" red cross + needle girti | surprised → think |
| S5 | Slow-mo camera frame plume, 4.5 m/s ≈10 mph counter, gauge glow | "ten" counter, "myth", "pressure is not" gauge hero | present → surprised |
| S6 | Ek airway, do states: green release arrows → SEALED caps, red loop arrows | "release" / "seal both exits" / "nowhere" | present → worried |
| S7 | Airway cross-section walls bulge, gauge + counter 1×→24×, stress lines | "computer model" label, "twenty-four" counter | determined |
| S8 | Head profile, 3 reroute paths ears/sinuses/throat, POP burst, dizzy rings | ears/sinuses/throat labels, "pop" | dizzy |
| S9 | 2018 + 2023 calendar case files, hospital cross, "2 REAL CASES" stamp | "twice" calendars, "expected" stamp | think |
| S10 | Sealed profile, tear point glow, cute air bubbles neck tissue mein | "pop" burst, "tore" bubbles, throat label | worried |
| S11 | Bubble-wrap neck + finger press, crackle text, hospital/tube card, 7-day ticks | "crackled", "week", "recovered" | present → relieved |
| S12 | Trachea rings hero, 2 mm zoom + ruler, pencil-tip scale, FIRST EVER stamp, 5-week ticks, tear band hota | "two-millimetre", "first case" | present |
| S13 | Bada 52 counter vs achoo-bubble crowd, 52 red dots, "70 YEARS" | "seventy" crowd, "fifty-two" counter, "Total." | pointUp |
| S14 | Body map: ear/eye-vessel/rib icons + RARE tags, green ticks | eardrums/vessels/ribs, "died" → NO KNOWN DEATHS | present → relieved |
| S15 | Cooker callback: valve whistle khulta, steam+notes, gauge green, tissue/elbow | "whistle" needle green, tissue/elbow labels, "aiming" banner + sparkles | thumbsUp |

## Risks / QA checklist (render ke baad)
1. **Whisper number words**: "2018/2023/twenty-four/fifty-two" agar whisper
   shabdon mein likhe ("two thousand eighteen") to woh anchors proportional
   fallback par jayenge — build output ki fallback list dekho; scene phir bhi
   sahi beat mein rahega, sirf exact word-sync thoda idhar-udhar hoga.
2. **Snapshot QA baki hai**: head profile/lid/gauge overlap, label widths
   (lambe labels stage se bahar to nahi), caption vs Toki overlap, S13 crowd
   density — pehle snapshots dekho, phir full render.
3. **Stamp popIn rotation**: stamps par authored `rotate()` hai; GSAP scale
   ke saath rotation preserve hona chahiye, snapshot mein verify karo.
4. **SFX nahi hain** (whistle/pop/crackle sirf visual hain): chahiye to mix
   stage mein alag se add karna hoga; bed+voice mix ready milega.
5. **Mute test** (PLAN final gate): bina awaaz kahani padhi jani chahiye —
   cooker seal → blast vs reroute → neck bubbles → 52 counter → elbow.
6. **Description sources**: BMJ 2018, BMJ 2023, Rahiminejad 2016, Setzen
   2019, Tang 2013 (RESEARCH.md) + "not medical advice" line.
7. Render RAM-heavy hai — blinking render ke saath parallel mat chalana;
   `--workers 2` rakha hai (render_2d.sh pattern).
