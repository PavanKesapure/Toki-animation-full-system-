#!/usr/bin/env python3
"""Audio prep for infinite-iq episode — RUN THIS BEFORE build_episode.py.

Produces, next to voice.mp3:
  words.json    faster-whisper word timestamps [{word,start,end}, ...]
  cues.json     Rhubarb lip-sync mouth cues {mouthCues:[{start,end,value}]}
  bed.wav       synthesized music bed (tools/make_bed.py, mood=curious)
  mix.wav       narration loudnorm -14 LUFS + bed sidechain-ducked under it
  captions.ass  longform ASS captions (tools/make_captions.py) — optional
                burn-in alternative to the HTML captions in build_episode.py

Pattern copied from episodes/blinking/prep_audio.py (numpy feed into
faster-whisper; PyAV is broken in the venv) + README.md rhubarb recipe.

Usage (from anywhere; paths resolve relative to this file):
  ~/workspace/ricksclips-style/.venv/bin/python prep_audio.py
  ... prep_audio.py --skip-bed --skip-mix     # timing only
  ... prep_audio.py --mood curious --seed 3

NOT run yet by design (2026-12-16: sneeze render running — code-only session).
Whisper model base.en downloads/loads ~150 MB; rhubarb is CPU-light.
After prep: build_episode.py locks the 5 Three.js insert windows +
segment configs (configs/insertN.json) from words.json — see
README-PRODUCTION.md for the full sequence.
"""
import argparse, json, pathlib, subprocess, sys

EP = pathlib.Path(__file__).resolve().parent
ROOT = EP.parents[1]                      # animation-studio/
VOICE = EP / "voice.mp3"
NARRATION = EP / "narration.txt"


def run(cmd, **kw):
    print("+", " ".join(str(c) for c in cmd), flush=True)
    subprocess.run([str(c) for c in cmd], check=True, **kw)


def ffprobe_duration(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)], text=True)
    return float(out.strip())


def make_wavs():
    # 16 kHz mono for whisper, 44.1 kHz mono WAV for rhubarb (WAV only)
    run(["ffmpeg", "-y", "-v", "error", "-i", VOICE,
         "-ar", "16000", "-ac", "1", EP / "voice16k.wav"])
    run(["ffmpeg", "-y", "-v", "error", "-i", VOICE,
         "-ar", "44100", "-ac", "1", EP / "voice.wav"])


def make_words(model_name="base.en"):
    import numpy as np  # noqa: F401  (venv dep, kept for parity w/ blinking)
    import soundfile as sf
    from faster_whisper import WhisperModel
    data, sr = sf.read(str(EP / "voice16k.wav"), dtype="float32")
    assert sr == 16000, sr
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    # initial_prompt = script text: helps vocab like "eighty-six",
    # "all-knowing"; timestamps still come from the audio.
    prompt = NARRATION.read_text().strip() if NARRATION.exists() else None
    segs, info = model.transcribe(data, word_timestamps=True, language="en",
                                  initial_prompt=prompt)
    words = []
    for s in segs:
        for w in (s.words or []):
            words.append({"word": w.word.strip(),
                          "start": round(w.start, 3), "end": round(w.end, 3)})
    json.dump(words, open(EP / "words.json", "w"), indent=1)
    print("words", len(words), "first", words[:3], "last", words[-3:])
    # sanity: sync-critical words must be present (build_episode also checks)
    flat = " ".join(w["word"].lower().strip(".,?") for w in words)
    for key in ["infinite", "ranking", "hundred", "watts", "neurons",
                "overheat", "memory", "chunks", "chess", "atoms",
                "inventing", "grid", "boring", "curiosity"]:
        if key not in flat:
            print(f"WARNING: sync word '{key}' not in transcript — "
                  "check words.json before building", file=sys.stderr)
    if "eighty" not in flat and "86" not in flat:
        print("WARNING: 'eighty-six'/'86' not in transcript", file=sys.stderr)
    return words


def make_cues():
    rhubarb = ROOT / "tools/rhubarb"
    if not rhubarb.exists():
        rhubarb = ROOT / "tools/Rhubarb-Lip-Sync-1.14.0-Linux/rhubarb"
    cmd = [rhubarb, "--extendedShapes", "GHX", "-f", "json",
           "-o", EP / "cues.json"]
    if NARRATION.exists():
        cmd += ["-d", NARRATION]          # transcript hint = accuracy
    cmd.append(EP / "voice.wav")
    run(cmd)
    cues = json.loads((EP / "cues.json").read_text())["mouthCues"]
    print("cues", len(cues), "last", cues[-1] if cues else None)


def make_bed_and_mix(duration, mood, seed):
    # bed slightly longer than voice; mix trims to voice length (duration=first)
    run([sys.executable, ROOT / "tools/make_bed.py",
         "--duration", f"{duration + 2:.2f}", "--mood", mood,
         "--seed", seed, "--out", EP / "bed.wav"])
    # Recipe from tools/make_bed.py header: loudnorm -14 LUFS narration,
    # bed at 0.5 sidechain-ducked under voice. apad+atrim gives the +1 s
    # tail the composition duration (voice+1) expects, bed fading under it.
    fc = ("[0:a]loudnorm=I=-14:TP=-1.5,asplit=2[vmix][vside];"
          "[1:a]volume=0.5[bed];"
          "[bed][vside]sidechaincompress=threshold=0.03:ratio=8:"
          "attack=50:release=400[duck];"
          "[vmix][duck]amix=inputs=2:duration=first:dropout_transition=0,"
          f"apad,atrim=0:{duration + 1:.3f},"
          f"afade=t=out:st={duration - 0.5:.3f}:d=1.5[aout]")
    run(["ffmpeg", "-y", "-v", "error", "-i", VOICE, "-i", EP / "bed.wav",
         "-filter_complex", fc, "-map", "[aout]",
         "-ar", "48000", EP / "mix.wav"])
    print("mix.wav duration", ffprobe_duration(EP / "mix.wav"))


def make_captions():
    run([sys.executable, ROOT / "tools/make_captions.py", EP / "words.json",
         "--style", "longform", "--out", EP / "captions.ass"])


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--model", default="base.en")
    ap.add_argument("--mood", default="curious",
                    choices=["calm", "curious", "dark", "upbeat"])
    ap.add_argument("--seed", type=int, default=11)
    ap.add_argument("--skip-words", action="store_true")
    ap.add_argument("--skip-cues", action="store_true")
    ap.add_argument("--skip-bed", action="store_true", help="skip bed+mix")
    ap.add_argument("--skip-captions", action="store_true")
    a = ap.parse_args()

    if not VOICE.exists():
        sys.exit(f"missing {VOICE}")
    dur = ffprobe_duration(VOICE)
    print(f"voice.mp3 duration {dur:.3f}s -> composition {dur + 1:.3f}s")

    make_wavs()
    if not a.skip_words:
        make_words(a.model)
    if not a.skip_cues:
        make_cues()
    if not a.skip_bed:
        make_bed_and_mix(dur, a.mood, a.seed)
    if not a.skip_captions and (EP / "words.json").exists():
        make_captions()
    print("prep done. Next: python3 build_episode.py")


if __name__ == "__main__":
    main()
