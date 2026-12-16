# README-PRODUCTION — fall-through-earth
1920×1080, voice 154.63s (casper, atempo 1.07), composition 155.63s, 372 words.
Alignment 372/372 (100%), cues 873, karaoke captions 79 events / 371 \k tags.
Inserts: hook 0–17.51s, dive 53.97–99.85s, centre 99.85–138.35s (3D = 101.9s, 65%).
SFX 69 cues, 10 synthesized kinds; bed curious→dark (54s)→upbeat (117.2s);
mix -14.08 LUFS measured.

## Pipeline
prep_audio.py (whisper base.en + rhubarb + karaoke ASS) → build_episode.py
(2D HTML + inserts.json/configs/sfx_cues.json) → build_insert_page.py
(web/index.html, Toki inside inserts) → make_audio.py (bed+SFX+mix) →
render_all.sh (hyperframes 2D → 3 inserts → composite.py). Sequential only.

## Infinite-IQ fixes evidence
- Hook: frame ~1s cutaway Earth hero + "38 MINUTES" (qa/stills1/t2_00.jpg);
  open loop line 3 + chip; no lecture before ride stakes.
- Toki moves: 2D travel (S05/S10/S28), paceExplain (S06 gauge, S08 cards),
  hopTo (S07/S11), wall-slam slide (S09), close-up scale 1.65 (S11),
  centre float+spin (S27), centre wave (S30); in 3D falls/tumbles/flips/
  yo-yo inside tunnel (qa/inserts-sheet.jpg). No corner crop anywhere.
- Visual change ≤5s: sentence beats + HUD counters + labels; pattern
  interrupts S07 heat, S09 slam, centre gravity-off ring, S29 can crush;
  zoomPunch on 12km/0.19%/pole/step/36,000/gravity/jump; whipCut S06/S08/S10/S28/S30.
- Sets/palettes per scene: drill dusk, gauge navy, heat red strata, tunnel
  teal cards, spin disc, pole ice, cliff, air centre, rocket, ocean, end Earth.
- SFX density 69 cues/155s (~1 per 2.3s incl. dive ticks); music mood shifts.
- Karaoke word-highlight captions (captions.ass \k), sentence-boundary chunks.
- Loop ending: 38:11 callback + "WOULD YOU JUMP?" + next-video ocean tease.
