# Why Does Ice Float? — test episode (2026-12-16, repo-only test)
38s, 1920x1080, 30fps, 100% Three.js 3D, three.quarks VFX, karaoke captions,
16 SFX cues, -14.01 LUFS measured, layout QA FAILS 0, thumbnail.jpg saath mein.
Reproduce: cp ../../three-kit/kit.js ../../three-kit/vfx.js web/lib/ &&
cp ../../three-kit/vendor/three.module.js ../../three-kit/vendor/three.quarks.esm.js web/lib/
node ../../tools/layout-qa.mjs web/index.html --config configs/insert1.json --step 2
node ../../tools/render_insert.mjs web/index.html --config configs/insert1.json --out frames
python3 make_audio.py && python3 composite.py
Narration: Muse TTS avocado_v2:casper speed 122 (channel voice). Word timings:
tools/make_words.py. Render measured ~1.65 s/frame sequential (1140 frames).
