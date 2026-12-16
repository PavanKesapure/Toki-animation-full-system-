# ASSETS-MANIFEST — Binary assets ab repo mein hi hain (assets-pack)

2026-12-16 se saare setup assets repo ke andar hain. GitHub snapshot route
UTF-8 text-only hai aur Release/LFS upload ka raasta is machine se nahi
hai, isliye binary assets `assets-pack/` mein ek zip ke base64 text
chunks (150 chunks, ~1 MB each) ke roop mein rakhe hain.

**Clone ke baad ek baar chalao:**

```bash
python3 tools/unpack_assets.py
```

Ye 120 files ko unki asal jagah par restore karke sha256 verify karta hai.

## Pack mein kya hai (137 MB raw, 112 MB zip)

| Asset | Kaam |
|---|---|
| `agents/thumbnail/toki-reference/*.png` (sheet + 2 canonical) | Thumbnail generation mein Toki identity reference |
| `mascot-v3/qa/shots/*.png` (28: 10 expressions + 18 poses) + contact sheets | Toki pose/expression reference |
| `agents/thumbnail/**` test images, `thumbnail-tests/*` | Thumbnail system ke test/reference outputs |
| `episodes/**/*thumbnail*` (saare episode thumbnails, har version) | Delivered thumbnails |
| `episodes/*/voice*.mp3` | Episode narration audio |
| `examples/bed-curious-8s.wav` | Music bed example |
| `tools/rhubarb` + `tools/Rhubarb-Lip-Sync-1.14.0-Linux/res/**` + LICENSE/README | Rhubarb Lip Sync 1.14.0 (MIT) binary + resources, Linux build. macOS/Windows: `bash tools/setup_rhubarb.sh` |

Har file ka size + sha256 `assets-pack/manifest.json` mein hai.

## Jo ab bhi repo mein nahi hai (aur kyun)

- **Rendered videos** (`episodes/*/*.mp4`, ~1.4 GB) — user ne kaha ye
  na daalo to chalega. Episode scripts repo mein hain, video dobara
  render ho sakta hai.
- **Render frames / QA stills** (`*-frames/*.jpg`, snapshots, ~3.2 GB) —
  render ke beech ki files, dobara banti hain.
- **Episode WAV audio** (voice/bed/sfx/mix .wav, ~650 MB) — narration
  MP3 pack mein hai; bed/SFX `tools/make_bed.py` + cue lists se
  regenerate hote hain, mix composite se banta hai.
- **node_modules/** (~224 MB) — `npm install` se banta hai.
- **Competitor thumbnails** (`agents/thumbnail/**/competitors/`) —
  doosre creators ki images, jaan-boojh kar nahi daali.
- **Third-party evaluation clones** (`repo-eval-*/` ke andar ke repos,
  `tools/motionmaxxing/` — approval pending) — system ka hissa nahi.
- **Rhubarb tests/extras** (test WAVs, Spine jar) — chalane ke liye
  zaroori nahi; poora bundle `tools/setup_rhubarb.sh` se milta hai.
- **Channel voice** — Muse built-in TTS hai, repo mein ja hi nahi
  sakti; doosra agent substitute TTS use karega (AGENTS.md mein likha hai).
- **Thumbnail image model** — agent ke paas reference-image wala model
  hona chahiye; reference sheet pack mein hai.

## Summary

Clone → `npm install` → `python3 tools/unpack_assets.py` → system
same-to-same taiyaar. Kuch aur download nahi karna (Linux par).
