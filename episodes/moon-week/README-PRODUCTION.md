# README-PRODUCTION — moon-week ("What if the Moon disappeared for a week?")

Code written 2026-12-15 (code-only session: **nothing rendered yet** —
blinking render was running). 1920×1080, voice 133.519 s →
composition **134.519 s** (voice + 1 s), 21 scenes = 21 script lines.

## Files

| File | What |
|---|---|
| `script.md` / `PLAN.md` / `narration.txt` / `voice.mp3` | locked inputs |
| `prep_audio.py` | words.json (faster-whisper) + cues.json (rhubarb) + bed.wav + mix.wav + captions.ass |
| `build_episode.py` | single-file HTML builder (inline gsap/motion/world/mascot-v3) |
| `render_all.sh` | prep (if needed) → build → snapshot QA → render → composite |
| `moon-week-dummy.html` | structure-test build with FAKE timing — do not render |

## Exact production sequence

```bash
cd ~/workspace/animation-studio
EP=episodes/moon-week
PY=$HOME/workspace/ricksclips-style/.venv/bin/python

# 1) Audio prep (whisper base.en CPU int8 + rhubarb + bed + mix)
$PY $EP/prep_audio.py
#    timing only:  $PY $EP/prep_audio.py --skip-bed --skip-captions

# 2) Build HTML — prints line starts + 18 sync points, CHECK THESE
python3 $EP/build_episode.py
#    structure test without timing:  python3 $EP/build_episode.py --dummy
#    no HTML captions (burn ASS instead):  ... --captions ass

# 3) Snapshot QA at sync moments (update --at from step-2 printout)
export HYPERFRAMES_BROWSER_PATH=$HOME/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache
export TMPDIR=$PWD/.tmp
./node_modules/.bin/hyperframes snapshot $EP/moon-week.html \
  --at 1.0,5.0,9.0,15.0,22.0,30.0,38.0,42.0,49.0,56.5,62.0,67.0,75.0,82.0,89.0,97.0,105.0,111.0,118.0,126.0,131.0 \
  --output $EP/snapshots --no-end

# 4) Render silent + composite with mix.wav  (or just: bash $EP/render_all.sh)
./node_modules/.bin/hyperframes render $EP/moon-week.html \
  --output $EP/render-silent.mp4 --workers 2
cd $EP
ffmpeg -y -v error -i render-silent.mp4 -i mix.wav \
  -map 0:v -map 1:a -c:v libx264 -pix_fmt yuv420p -crf 17 -preset medium \
  -c:a aac -b:a 192k -shortest -movflags +faststart moon-week-final.mp4
ffprobe -v error -show_entries format=duration,size \
  -show_entries stream=width,height,r_frame_rate,codec_name \
  -of default=noprint_wrappers=1 moon-week-final.mp4
```

ASS-caption variant (instead of HTML captions): rebuild with
`--captions ass`, then add `-vf "subtitles=captions.ass"` to the ffmpeg
composite (re-encode video, same flags as blinking-final-v4/render_all.sh).

## How sync works

- `build_episode.py` holds the 21 locked lines; it aligns whisper tokens
  to script tokens (difflib) and resolves 83 named anchors
  (`gone, seven, second, darkest, tenth, stars, ocean, bulges, wrong,
  fortySix, third, corals, beetles, calendar16, flip, millions18,
  returns, three`, …) to word start times → injected as `TM.a.*`.
- Robust to whisper writing `46` / `forty six` / `Forty-six` and to ~5 %
  dropped words (tested with synthetic variants). Build prints alignment
  % and warns < 80 %. Anchor missing from its script line = hard fail.
- Captions: ~6-word chunks, bottom, digits for spoken numbers (46).
  Lip-sync: rhubarb cues → `Mascot.lipSync`. Seek-safe: seeded stars
  (python `random.Random(seed)` at build), no `Math.random`, no rAF,
  no `repeat:-1` (verified in dummy build; JS `node --check` clean,
  21 scenes, no duplicate ids, all JS `#id` refs resolve).

## Scene map (hero ≥50 %, Toki ≤330 px ≈17 % width, absent L13–16)

S01 Moon blink-out on "gone" (+dashed ≤1 s, torch) · S02 7-night calendar
cells darken · S03 light beam Moon→Earth, 1.3 s counter, 384,400 km ·
S04 split street moonlit/moonless · S05 lux bars (sunlight relative,
FULL MOON ≈0.1 lux tick → black) · S06 Milky Way + faint stars ·
S07 ocean→Earth, bulges form · S08 two bulges + spin + coast marker +
HIGH TIDE ×2 · S09 WRONG stamp, Sun arrows, bulges shrink · S10 bars
100 vs 46 % "of the Moon's tide" + distance labels · S11 gauge 146→46
"≈1/3 of the biggest tide" + Sun clock noon/midnight · S12 intertidal
quiet breathing, crab/starfish · S13 coral spawn, 130+ species, egg
bundles rise · S14 beetle straight-vs-wobbly path → turtle panel
(sequential) · S15 CUE MISSING ×3 + stopped clock · S16 phase wheel
29.5 d, 7 blank nights · S17 tilt 23.4°, season wheel, flip ghost ✕ ·
S18 timescale bar MILLIONS OF YEARS vs 7 DAYS callout · S19 night 8,
Moon returns, gauge cycles up · S20 three jobs icons (lamp / tide clock
/ calendar) · S21 loop-back hook frame, torch off.

## QA checklist before full render

- [ ] Step-2 printout: alignment ≥ ~90 %, sync points sane vs voice.
- [ ] Snapshots: torch position vs Toki hand (approx, untested visually);
      caption not covering Toki/labels; S08 marker on bulge at HIGH TIDE;
      S10 sun bar stops at 46 % line; S11 water at 46 mark; S16 blank
      arc readable; text not overflowing chips (DejaVu metrics assumed).
- [ ] Mute test L3 / L11 / L18 (PLAN gate).
- [ ] 46 % vs 1/3 labels both carry "of what" (built in — verify visible).
- [ ] mix.wav loudness + bed ducking by ear; bed mood `calm` seed 7
      (change in prep_audio.py flags if too sleepy).

## Known risks

1. **No visual QA yet** — all coordinates are blind; expect 1 fix round
   after snapshots (torch alignment + label overlaps most likely).
2. Whisper `initial_prompt` = narration.txt helps vocab but can bias
   timestamps slightly; sync printout is the check.
3. Rhubarb `-d narration.txt` dialog hint: if rhubarb errors on the
   transcript, rerun prep with cues step manually without `-d`.
4. Egg stagger (46 tweens) + star layers (~950 circles) are the heaviest
   DOM; if capture fps sags, cut `stars-extra` count in `bg_html()`.
5. `Mascot.bob` segments overlap pose tweens (same as blinking v4 — fine
   there, watch S19 celebrate).
