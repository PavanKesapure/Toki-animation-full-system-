# SETUP — Start to End (Beginner Friendly)

Ye document poora system nayi machine par chalane ke liye hai: kya chahiye,
kaise install karein, aur ek video topic se upload tak kaise banta hai
(lightning episode ko example rakha hai — uske saare scripts
`episodes/lightning-strikes-up/` mein hain).

> **Quality bar pehle samjho:** is repo se har video **Lightning
> standard** ki banni chahiye (user ka order, 2026-12-16) — 100%
> explanation Three.js 3D mein, three.quarks VFX har mechanism beat par,
> Toki 3D set ke andar move karta hua, karaoke captions, SFX, layout QA
> FAILS 0, thumbnail saath mein. 2D-only sirf jab user khud bole. Poora
> standard + delivery self-check: [LIGHTNING-STANDARD.md](LIGHTNING-STANDARD.md).
> Neeche ka sample (Step 2) sirf setup test hai, quality ka example nahi.

**Beginner ho to bas ye order follow karo:**
Step 0 (prerequisites) → Step 1 (clone + install) → Step 2 (sample video
render karke test) → Step 3 (apni pehli video) → phir neeche ki poori
pipeline reference ke liye hai.

## Step 0: Prerequisites install karo (ek baar)

Teen cheezein chahiye: **Node.js 24, Python 3.12, FFmpeg**. Check karo:

```bash
node --version      # v24.x aana chahiye
python3 --version   # 3.12.x
ffmpeg -version     # 7.x ya 8.x
git --version
```

Nahi hain to:
- **Ubuntu/Debian:** `sudo apt install nodejs npm python3 python3-pip ffmpeg git`
  (Node purana mile to nodejs.org se 24 LTS lo)
- **macOS:** `brew install node@24 python@3.12 ffmpeg git`
- **Windows:** nodejs.org se Node 24 LTS, python.org se Python 3.12,
  ffmpeg.org se FFmpeg — teeno ke installer "Add to PATH" tick karke chalao.
  Phir naya terminal kholo aur upar wale version commands dobara check karo.

GPU zaroori nahi. RAM 8 GB theek hai; render ke time doosre bhaari kaam
band rakho.

## Step 1: Clone + install (5 minute)

```bash
git clone https://github.com/PavanKesapure/Toki-animation-full-system-.git
cd Toki-animation-full-system-
npm install
npx playwright install chromium   # 3D insert render + layout QA ke liye (playwright devDep hai; pehle ye hardcoded path tha, doosri machine par fail hota tha)
python3 -m venv .venv && .venv/bin/pip install pillow numpy  # Ubuntu/Debian par seedha pip PEP 668 se fail hota hai; venv use karo (ya packages pehle se installed hon to skip)
./node_modules/.bin/hyperframes doctor
```

`doctor` sab green dikhaye to setup sahi hai. NOTE (2026-12-16 fresh-agent test): Memory (kam RAM) aur Chrome cache wale doctor fail aayein to bhi render chal sakta hai — asal test sample render hai, doctor nahi. Phir Rhubarb (lip-sync) aur
Toki reference sheet — ye binary assets repo ke `assets-pack/` mein hain, pehle restore karo:

```bash
# Saare binary assets restore karo (Toki reference, mascot shots,
# thumbnails, narration MP3, Rhubarb binary+resources — 120 files):
python3 tools/unpack_assets.py
tools/rhubarb --version   # Linux build pack mein hai
# macOS/Windows par Rhubarb ka apna OS build chahiye to:
# bash tools/setup_rhubarb.sh

# Toki reference sheet mascot se regenerate karo (2 steps):
cd mascot-v3 && node qa/make_contact_sheet.mjs && cd ..   # QA shots
python3 tools/make_toki_reference_sheet.py               # reference pack
# output agents/thumbnail/toki-reference/ mein banta hai
# (details ASSETS-MANIFEST.md mein; identity lock agents/thumbnail/TOKI-REFERENCE.md)
```

## Step 2: Sample video render karke test karo (pehli video, 6 second)

Repo mein ek ready sample hai: `compositions/hello-mascot.html` — Toki
wave karta hai, expressions badalta hai, lip-sync demo hai. Ise render
karke confirm karo ki poora system chal raha hai:

```bash
./node_modules/.bin/hyperframes lint compositions/hello-mascot.html
# NOTE (2026-12-16 OpenCode test mein verify): render file nahi, project
# folder leta hai — composition -c se do. Cache dir private hona chahiye
# (group-writable parent ho to HyperFrames refuse karta hai), isliye
# $PWD/.cache ki jagah ~/.hf-private/cache use karo:
mkdir -p ~/.hf-private/cache .tmp
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache

> **Cache private-parent rule (2026-12-16 fresh-agent test mein verify):**
> HyperFrames cache ke **saare parent folders** private maangta hai. Agar
> home folder group-writable hai to `~/.hf-private/cache` bhi refuse hoga
> aur tool chup-chaap default `~/.cache` par gir jayega. Us halat mein home
> ke bahar koi private path use karo, jaise
> `mkdir -p /root/hf-private/cache && chmod 700 /root/hf-private /root/hf-private/cache`
> phir `HYPERFRAMES_CACHE_DIR=/root/hf-private/cache`. Normal laptop par
> home group-writable nahi hota, wahan `~/.hf-private/cache` chalega.
export HYPERFRAMES_EXTRACT_CACHE_DIR=$PWD/.tmp/extract TMPDIR=$PWD/.tmp
./node_modules/.bin/hyperframes browser ensure
./node_modules/.bin/hyperframes render . -c compositions/hello-mascot.html
```

Render khatm hone par output MP4 `renders/` folder mein milega, naam
`renders/<project>_<date>_<time>.mp4` pattern ka hota hai (2026-12-16
fresh-agent test mein verify). Verify karo:

```bash
ls -lh renders/
ffprobe -v error -show_entries format=duration -show_entries stream=width,height -of csv renders/*.mp4
# duration 6.0, 1920x1080 aana chahiye
```

Use khol kar dekho. Toki dikha aur move kiya, matlab setup 100% sahi hai. 🎉

NOTE: Upar wale Rhubarb aur Toki reference sheet wale steps sample render
ke liye zaroori NAHI hain — wo asli episode (lip-sync + thumbnail) ke liye
chahiye. Sample test ke liye seedha Step 2 par jao.

Snapshot (single frame test) chahiye to:
```bash
./node_modules/.bin/hyperframes snapshot compositions/hello-mascot.html --at 0.8,2.6,5.4 --no-end --output examples/snapshots
```

## Step 3: Apni pehli asli video banao

Sabse aasan tareeka: ek existing episode ko template banao.
`episodes/lightning-strikes-up/` reference episode hai — har nayi video
usi standard ki banni chahiye (LIGHTNING-STANDARD.md padho). Beginner ho
to setup samajhne ke liye pehle sample render karo (Step 2), lekin asli
video hamesha Lightning standard par banao: 100% 3D explanation, 2D sirf
HUD/labels ke liye. 2D-only video sirf user ke saaf order par.

1. **Topic + script:** `templates/script-template.md` copy karo, 390–420
   words ka script likho (ending pehle, hook pehle 5 second mein).
2. **Plan:** episode folder banao `episodes/meri-video/`, usmein `PLAN.md`
   likho — har line ke liye visual, camera, Toki gesture
   (`episodes/lightning-strikes-up/PLAN.md` format dekho).
3. **Narration:** koi bhi TTS use karo (hamari channel voice Muse ki
   `avocado_v2:casper`, speed 122 hai). Audio ko episode folder mein rakho,
   word timing ke liye `python3 tools/make_words.py narration.mp3 --out words.json` chalao (faster-whisper chahiye: venv mein `pip install faster-whisper`).
4. **Composition:** `compositions/hello-mascot.html` copy karke apni
   `compositions/meri-video.html` banao — Toki `assets/mascot.js` se aata
   hai, animation GSAP timeline mein likho, `motion/motion.js` ke ready
   presets use karo. Mascot versions ka confusion door kar lo: sample aur
   2D compositions mein `assets/mascot.js` wala simple Toki use hota hai;
   `mascot-v3/` poora rig (10 expressions, 18 poses, acting/locomotion) hai
   jo bade episodes aur thumbnail reference ke liye hai. Nayi chhoti video
   ke liye `assets/mascot.js` se shuru karo. Dhyaan do: `mascot.js` sirf animation helpers hai (wave/bob/expression/point); Toki ka SVG `compositions/hello-mascot.html` se copy karke apni composition mein inline karna padta hai.
5. **3D inserts (default, poori explanation):** `three-kit/` dekho — `kit.js` camera + labels,
   `vfx.js` particles. Episode ke `web/` folder mein insert page banta hai,
   frames generic tool se render hote hain: `node tools/render_insert.mjs episodes/<ep>/web/index.html --config episodes/<ep>/configs/insert1.json --out episodes/<ep>/frames` (page ko `window.ready/setConfig/renderTime/renderFrame` dena hota hai; `--times 1,5,10` QA stills ke liye).
6. **QA + render:** `node tools/layout-qa.mjs` se check (FAILS 0), phir
   Step 2 wale render command se video banao.
7. **Audio jodo:** music `python3 tools/make_bed.py`, captions
   `python3 tools/make_captions.py`, final jodna episode ke `composite.py`
   pattern se (FFmpeg, loudness ≈ −14 LUFS).
8. **Thumbnail:** `agents/thumbnail/` system follow karo — competitor
   dekho, 3 concepts, Toki reference sheet ke saath generate karo,
   `THUMBNAIL-GUIDE.md` padho.
9. **Upload pack:** title + chapters wali description + tags
   (`templates/titles-and-description.md`).

Har stage ki detail neeche "Pipeline" section mein hai.

## 1. Kya chahiye

| Cheez | Version | Kyun |
|---|---|---|
| Node.js | 24.x | HyperFrames, render scripts, layout QA |
| Python | 3.12 | audio prep, composite, captions, music bed |
| FFmpeg | 8.x (7+ chalega) | composite, loudness, format convert |
| HyperFrames | 0.10.46 (pinned, npm) | 2D composition render |
| GSAP | 3.15.1 (pinned, npm + vendored copy `assets/`) | animation |
| Three.js | r160 (vendored `three-kit/vendor/` + episode `web/lib/`) | 3D inserts |
| three.quarks | 0.12.0 (vendored) | VFX particles. **Note:** latest three.quarks ko three ≥0.182 chahiye; hamara stack r160 hai, isliye 0.12.0 pin hai |
| Rhubarb Lip Sync | 1.14.0 | lip-sync cues (binary alag se, neeche dekho) |
| Python packages | Pillow, numpy | thumbnail QA, music bed, captions |
| TTS voice | Muse built-in `avocado_v2:casper`, speed 122 | narration (channel voice). ElevenLabs use nahi hota |
| Image generation | reference-image support wala model | thumbnails (Toki reference sheet ke saath) |

GPU zaroori nahi — ye system bina GPU wali machine par chala hai.
Three.js inserts software-render hote hain (~1.25 s/frame 1920×1080 par),
isliye render sequential rakho, parallel nahi (RAM tight ho jaati hai).

## 2. Install

```bash
git clone https://github.com/PavanKesapure/Toki-animation-full-system-.git
cd Toki-animation-full-system-
npm install                                   # hyperframes + gsap + lucide
python3 -m venv .venv && .venv/bin/pip install pillow numpy  # Ubuntu/Debian par seedha pip PEP 668 se fail hota hai; venv use karo (ya packages pehle se installed hon to skip)
./node_modules/.bin/hyperframes doctor        # environment check
# NOTE (2026-12-16 OpenCode test mein verify): render file nahi, project
# folder leta hai — composition -c se do. Cache dir private hona chahiye
# (group-writable parent ho to HyperFrames refuse karta hai), isliye
# $PWD/.cache ki jagah ~/.hf-private/cache use karo:
mkdir -p ~/.hf-private/cache .tmp
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache
export HYPERFRAMES_EXTRACT_CACHE_DIR=$PWD/.tmp/extract TMPDIR=$PWD/.tmp
./node_modules/.bin/hyperframes browser ensure
```

**Rhubarb Lip Sync** (binary repo mein nahi hai — ASSETS-MANIFEST dekho):
setup script official GitHub release 1.14.0 se tumhare OS ka build
(Linux/macOS/Windows) download karke size-verify karta hai, `tools/` mein
extract karke `tools/rhubarb` symlink banata hai:

```bash
bash tools/setup_rhubarb.sh            # download + extract + verify
bash tools/setup_rhubarb.sh --check    # sirf URL check, download nahi
tools/rhubarb --version
```

**Binary assets** (Toki reference images, mascot QA shots, fonts agar koi):
ASSETS-MANIFEST.md mein list hai ki kya chahiye aur kaise regenerate hoga.
Mascot ka source `mascot-v3/` mein hai (SVG rig + JS), reference images usi
se banti hain (`mascot-v3/qa/make_contact_sheet.mjs` +
`tools/make_toki_reference_sheet.py`).

## 3. Pipeline — ek video start to end

### Stage 1: Topic research
- Trending/tagda topic chuno. 6 candidates score karo (curiosity, visual
  potential, saturation, fact strength). Example:
  `TOPIC-RESEARCH-TRENDING-2026-12-16.md`, episode ka `RESEARCH.md`.
- Facts Tier 1/2 sources se verify karo (Britannica/NOAA/peer-reviewed).
  Har claim ke saath source likho.

### Stage 2: Script (ending-first)
- Pehle ending/loop line likho, phir script. ~390–420 words, 2:20–2:30.
- 30% cut pass: pehla draft ~560 words → kaat kar ~392.
- Hook pehle 5 second mein promise de. Curiosity loops har 30–90 s.
- Rules: `CRAFT-RULES.md` (banned cliches, hook check, cold viewer).

### Stage 3: Planning loop (render se pehle, mandatory)
- Script ki har line ke liye table: visual kya dikhega, 3D hai ya 2D,
  camera angle + camera move (CRAFT-RULES ki 12 named moves), Toki ki
  position/gesture, transition, SFX.
- Plan → recheck → improve → recheck, jab tak excellent na lage.
- Output: episode ka `PLAN.md` (lightning/stealth/fall-through-earth ke
  PLAN.md examples hain).

### Stage 4: Narration + audio prep
- TTS se narration banao (voice upar di hai), word-level timing nikalo
  (`words.json`, `cues.json` episode folder mein examples hain).
- Music bed synthesized hai, zero copyright: `tools/make_bed.py`.
- SFX synthesized, cue list episode ke `sfx_cues.json` mein.

### Stage 5: 3D inserts (Three.js) — poori explanation yahi hai
- Lightning standard: explanation ka 100% hissa 3D mechanism mein dikhe
  (2D sirf HUD/labels/text overlay). Ek rich 3D set banao, camera usme
  travel kare; VFX (`three-kit/vfx.js`) har mechanism beat par; Toki set
  ke andar mechanism ke saath interact kare, corner statue kabhi nahi.
- Har mechanism insert ek web page hai (`episodes/<name>/web/`), jo
  `three-kit/kit.js` (CameraRig hold→move→hold, LabelProjector leader-line
  labels) aur `three-kit/vfx.js` (three.quarks presets: plume, sparks,
  smoke, trail) use karta hai.
- Determinism rule: frame = time ka pure function. Seeded RNG + fixed-step
  VFX, taaki koi bhi frame dobara render ho to byte-identical aaye.
- Toki 3D page ke andar `three-kit/toki.js` se aata hai — haath se wiring
  mat likho. `web/lib/toki.js` copy karo, build script mascot SVG + gsap +
  mascot-v3.js + `window.CUES` inline kare (Lightning build pattern), phir
  `createToki({THREE, scene, camera, svgText, cues, cueOffset, duration,
  anchorAt})` + `toki.segments(poses, segTimes)` + async `renderTime` mein
  `await toki.update(t)`. Default plane mode = Toki asli scene ke andar
  (occlusion/billboard); overlay mode = Lightning wala DOM raasta. Poora
  guide `three-kit/TOKI-3D.md`, test `node three-kit/toki-demo/run.mjs`.
  Sirf `#mascot-wrap` ghumana/hop karana Toki animation nahi hai — pose,
  expression, lip-sync rig timeline se aane chahiye.

### Stage 6: Layout QA gate (render se pehle)
```bash
node tools/layout-qa.mjs <insert-page>   # OUT/CLIP/SPILL/OVERLAP check
```
FAILS 0 hona chahiye, warna pehle fix karo. Details: `tools/layout-qa.md`.

### Stage 7: Render
- Inserts frame-by-frame render hote hain (episode ka `render.mjs` /
  `render_all.sh`). 1920×1080, 30 fps. Lightning: 4215 frames, ~1h47m
  bina GPU ke. Sequential rakho.
- 2D composition HyperFrames se:
  ```bash
  ./node_modules/.bin/hyperframes lint compositions/<episode>.html
  ./node_modules/.bin/hyperframes render . -c compositions/<episode>.html
  ```

### Stage 8: Composite
- Episode ka `composite.py` inserts + 2D + narration + music + SFX +
  karaoke captions jodta hai. Loudness target ≈ −14 LUFS.
- Captions: `tools/make_captions.py`, templates `templates/` mein.
- Final check: kuch frames asal mein dekho (hook, hero shot, ending),
  duration/resolution/loudness verify karo. Bina dekhe "ready" mat bolo.
- **Delivery se pehle LIGHTNING-STANDARD.md ki self-check checklist
  bharo aur report mein do** — har point haan/na + saboot. Jo "na" hai
  use fix karo ya delivery par wajah ke saath batao.

### Stage 9: Thumbnail (video ke saath hi, bina maange)
- System: `agents/thumbnail/` (7 agents) + `THUMBNAIL-GUIDE.md`.
- Pehle same-topic competitor thumbnails asal mein dekho (image download
  karke inspect), phir 3 genuinely alag concepts, /35 scoring.
- Generate hamesha Toki reference sheet ko reference image bana kar
  (`agents/thumbnail/toki-reference/toki-reference-sheet.png` —
  identity lock `agents/thumbnail/TOKI-REFERENCE.md` mein hai; purana
  galat lock mat use karna). Pichla thumbnail reference nahi banta.
- Locked style: designer-clean, restrained colours, no glossy AI look,
  detailed realistic Toki, topic-creative background, big bold text
  (2–4 words), bottom-right khaali. Composition har baar pichle 3 se alag.
- QC: spelling, hierarchy, Toki identity point-by-point, 168px par
  readability. JPG, 1920×1080 ya 1280×720, 2 MB se kam.

### Stage 10: Upload pack
- Title (recommended + backup), chapters wali description, tags, pinned
  comment — episode ke script timing se chapters banao.
- Upload user khud karta hai; publish se pehle approval mandatory.

## 4. Naya episode shuru karne ka shortcut

1. `LIGHTNING-STANDARD.md` padho, phir `episodes/lightning-strikes-up/`
   ko template samjho — PLAN, script, RESEARCH, THUMBNAIL-BRIEF,
   build/render/composite scripts sab wahi hain. Har video usi standard ki.
2. `templates/` se script + title/description template lo.
3. Upar ki pipeline stage-by-stage follow karo, planning loop skip mat karo.

## 5. Common problems

- **Render slow hai:** GPU nahi hai to normal hai (~40 frames/min).
  Frames gin kar time estimate do, andaza mat lagao.
- **three.quarks error:** version check karo — r160 ke saath sirf 0.12.0.
- **HyperFrames Chrome cache error:** cache dir aur uske parents private
  hone chahiye — group-writable `~/.cache` ya repo ke andar ka `.cache`
  (agar home group-writable hai) refuse hota hai. `mkdir -p ~/.hf-private/cache`
  karke `HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache` use karo. /tmp chhota
  ho to `HYPERFRAMES_EXTRACT_CACHE_DIR=$PWD/.tmp/extract TMPDIR=$PWD/.tmp` bhi
  set karo, warna `Low disk space` par render rukega.
- **Render `Not a directory` error:** render project folder leta hai, HTML
  file nahi — `hyperframes render . -c compositions/<file>.html` chalao.
- **Toki thumbnail mein galat dikha:** reference sheet attach nahi hui hogi,
  ya purana identity lock use hua hoga — `agents/thumbnail/TOKI-REFERENCE.md`
  ka v2 lock hi sahi hai (ek antenna, coral orb + cream star, amber eyes).
