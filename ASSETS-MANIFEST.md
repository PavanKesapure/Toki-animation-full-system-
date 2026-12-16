# ASSETS-MANIFEST — Jo binary assets repo mein nahi gaye

Ye repo text/code snapshot hai. Videos, images aur audio binary hote hain,
isliye woh yahan nahi hain. Neeche har cheez ki list hai: kya hai, kitni
badi hai, kis kaam ki hai, aur **nayi machine par kaise milegi/regenerate
hogi** taaki system asal mein chal sake.

## Zaroori binary assets (system chalane ke liye)

| Asset | Size | Kaam | Kaise laayein / regenerate karein |
|---|---|---|---|
| `agents/thumbnail/toki-reference/toki-reference-sheet.png` | ~0.4 MB | Thumbnail generation mein Toki identity reference (sabse zaroori image) | `mascot-v3/` ke rig se banti hai: pehle `cd mascot-v3 && node qa/make_contact_sheet.mjs` (QA shots), phir repo root se `python3 tools/make_toki_reference_sheet.py` — sheet + dono canonical PNGs isi folder mein ban jayenge. Identity lock `agents/thumbnail/TOKI-REFERENCE.md` mein hai |
| `agents/thumbnail/toki-reference/toki-canonical-present.png` | ~145 KB | Toki canonical pose | `mascot-v3/qa/shots/pose-present.png` ki copy hai — neeche wale shots regenerate karke copy kar lo |
| `agents/thumbnail/toki-reference/toki-canonical-surprised.png` | ~130 KB | Toki surprised pose | `mascot-v3/qa/shots/expr-surprised.png` ki copy |
| `mascot-v3/qa/shots/*.png` (28 files: 10 expressions + 18 poses) | ~130 KB each, kul ~3.7 MB | Toki pose/expression reference | `mascot-v3/mascot-v3.svg` + mascot JS se render hote hain: `cd mascot-v3 && node qa/make_contact_sheet.mjs` (puppeteer-core + Chromium chahiye; Chromium na mile to `CHROME_PATH=/path/to/chrome` set karo) |
| `mascot-v3/qa/contact-expressions.png`, `contact-poses.png` | 336 KB + 1.6 MB | QA contact sheets | Upar wale shots se banti hain, zaroori nahi |
| Rhubarb Lip Sync 1.14.0 binary (`tools/rhubarb`) | ~200 MB folder | Lip-sync cues | github.com/DanielSWolf/rhubarb-lip-sync releases se 1.14.0 build download karke `tools/` mein extract karo (SETUP.md step 2) |
| `node_modules/` | ~224 MB | HyperFrames + GSAP runtime | `npm install` se ban jata hai (package.json pinned hai) |

## Episode outputs (regenerate hote hain, rakhna zaroori nahi)

Har episode ke final videos aur render frames repo mein nahi hain.
Episode ke scripts (PLAN, script, build/render/composite) repo mein hain,
toh video dobara render ho sakta hai — bas time lagega (bina GPU ke
~40 frames/min).

| Video | Size | Regenerate |
|---|---|---|
| `episodes/lightning-strikes-up/lightning-strikes-up-final.mp4` (2:20, 1080p) | 125 MB | `episodes/lightning-strikes-up/render_all.sh` + `composite.py` |
| `episodes/lightning-strikes-up/lightning-strikes-up-720p.mp4` | 27 MB | final se: `ffmpeg -i final.mp4 -vf scale=1280:720 -crf 24` |
| `episodes/stealth-plane/stealth-plane-final.mp4` | 117 MB | episode ke render/composite scripts |
| `episodes/infinite-iq/infinite-iq-final.mp4` | 79 MB | episode ke scripts |
| `episodes/fall-through-earth/fall-through-earth-final.mp4` | 68 MB | episode ke scripts |
| `episodes/moon-week/moon-week-final.mp4` | 63 MB | HyperFrames render |
| `episodes/sneeze/sneeze-final.mp4` | 43 MB | HyperFrames render |
| `episodes/blinking-final-v4/blinking-final-v4.mp4` | 44 MB | HyperFrames + 3D inserts |
| Insert renders (`insert1/2/3.mp4` har episode mein) | 3–58 MB each | `render.mjs` se |
| Render frames (`insert*-frames/*.jpg`) | hazaron files | render ke beech ki files, delete kar sakte ho |
| Thumbnails (`*-thumbnail*.jpg/webp`) | 100–600 KB each | `agents/thumbnail/` system se dobara generate; briefs episode folders mein hain |
| Narration/music/SFX audio (`.wav/.mp3`) | MBs mein | TTS se narration, `tools/make_bed.py` se music, SFX synthesized (cue lists episode mein hain) |

## Third-party cheezein jo jaan-boojh kar nahi daali

- `repo-eval-2026-12-16/` ke andar evaluate kiye gaye doosre repos ke
  clones (anatomy examples waghera) — woh unke apne repos mein hain,
  hamari evaluation reports (`REPORT.md`) repo mein hain.
- `tools/motionmaxxing/` — evaluate kiya gaya tha, integrate nahi hua
  (approval pending), isliye shamil nahi.
- Render logs (`render.log` waghera), generated `*-dummy.html` compiled
  pages aur Chrome profile junk (`.tmp/`) — ye system nahi, byproducts hain.
- Rhubarb bundle ke text hisse (docs/dictionary) bhi nahi daale — poora
  bundle upar wale download se aata hai.

## Recheck 2026-12-16 — jo bacha tha, ab push ho gaya

Local studio vs repo ka poora recheck karke ye missing text files add ki
gayin: Three.js r160 `three.module.js` (canonical copy
`three-kit/vendor/` mein + har episode/demo ke `web/lib/` mein jahan
importmap use karta hai), mascot SVG sources (`mascot*/​*.svg`),
captions `.ass` files (templates/examples/episodes), `package-lock.json`,
`three-kit/vendor/LICENSE-three.quarks`, aur quarks-test files.

## Summary

Clone karke system chalane ke liye sirf 3 cheezein bahar se chahiye:
1. `npm install` (node_modules)
2. Rhubarb binary download
3. Toki reference sheet regenerate (mascot-v3 se)

Baaki sab — code, docs, scripts, plans, briefs — is repo mein hai.
