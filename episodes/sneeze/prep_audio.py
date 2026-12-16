#!/usr/bin/env python3
"""Sneeze episode audio prep — run AFTER the blinking render finishes.

Pipeline (same pattern as episodes/blinking/prep_audio.py, extended):
  1. voice.mp3 -> voice16k.wav (16 kHz mono) + voice.wav (44.1 kHz mono)
  2. faster-whisper word timestamps -> words.json   (build_episode.py sync)
  3. Rhubarb lip-sync (dialog = narration.txt)     -> cues.json
  4. Synthesized music bed (tools/make_bed.py)     -> bed.wav
  5. Sidechain-ducked mix, loudnorm -14 LUFS       -> mix.wav (voice + 1s tail)
  6. ASS captions (tools/make_captions.py)         -> captions.ass
     NOTE: captions are already burned into the HTML by build_episode.py;
     captions.ass is for YouTube upload only — do NOT burn it again.

Run with the venv python (faster-whisper + soundfile live there):
  ~/workspace/ricksclips-style/.venv/bin/python prep_audio.py
Options: --only words|cues|bed|mix|captions   (repeatable; default: all)
Then:    python3 build_episode.py --check     (re-syncs scenes to real words)
"""
import argparse, json, pathlib, subprocess, sys

EP = pathlib.Path(__file__).resolve().parent
ROOT = EP.parents[1]                      # animation-studio/
TAIL = 1.0                                # must match build_episode.py

def run(cmd, **kw):
    print("+", " ".join(str(c) for c in cmd))
    subprocess.run([str(c) for c in cmd], check=True, cwd=EP, **kw)

def voice_duration():
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(EP / "voice.mp3")],
        capture_output=True, text=True, check=True)
    return float(out.stdout.strip())

def step_wavs():
    run(["ffmpeg", "-y", "-v", "error", "-i", "voice.mp3",
         "-ar", "16000", "-ac", "1", "voice16k.wav"])
    run(["ffmpeg", "-y", "-v", "error", "-i", "voice.mp3",
         "-ar", "44100", "-ac", "1", "voice.wav"])

def step_words():
    # numpy feed: PyAV is broken in the venv (see blinking prep_audio.py)
    try:
        import numpy as np, soundfile as sf
        from faster_whisper import WhisperModel
    except ImportError as e:
        sys.exit(f"missing dependency ({e}). Run with:\n"
                 "  ~/workspace/ricksclips-style/.venv/bin/python prep_audio.py")
    data, _sr = sf.read(EP / "voice16k.wav", dtype="float32")
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    segs, _info = model.transcribe(data, word_timestamps=True, language="en")
    words = [{"word": w.word.strip(), "start": round(w.start, 3),
              "end": round(w.end, 3)}
             for s in segs for w in (s.words or [])]
    (EP / "words.json").write_text(json.dumps(words, indent=1))
    print(f"words.json: {len(words)} words, first={words[:3]}, last={words[-3:]}")
    if not (240 <= len(words) <= 300):
        print("WARNING: narration is 265 words; check transcription quality")

def step_cues():
    # Rhubarb needs WAV; dialog transcript hint improves accuracy
    run([ROOT / "tools/rhubarb", "--extendedShapes", "GHX", "-f", "json",
         "-d", "narration.txt", "-o", "cues.json", "voice.wav"])
    cues = json.loads((EP / "cues.json").read_text())["mouthCues"]
    print(f"cues.json: {len(cues)} mouth cues")

def step_bed(dur):
    run([sys.executable, ROOT / "tools/make_bed.py", "--duration", f"{dur:.2f}",
         "--mood", "curious", "--seed", "15", "--out", "bed.wav"])

def step_mix(dur):
    # recipe from tools/make_bed.py header + apad so mix == composition length
    filt = ("[0:a]loudnorm=I=-14:TP=-1.5,asplit=2[vmix][vside];"
            "[1:a]volume=0.5[bed];"
            "[bed][vside]sidechaincompress=threshold=0.03:ratio=8:attack=50:release=400[duck];"
            f"[vmix][duck]amix=inputs=2:duration=first,apad=whole_dur={dur:.3f}[aout]")
    run(["ffmpeg", "-y", "-v", "error", "-i", "voice.mp3", "-i", "bed.wav",
         "-filter_complex", filt, "-map", "[aout]",
         "-ar", "48000", "-ac", "2", "mix.wav"])
    print(f"mix.wav: {dur:.2f}s (voice + {TAIL}s tail)")

def step_captions():
    run([sys.executable, ROOT / "tools/make_captions.py", "words.json",
         "--style", "longform", "--out", "captions.ass"])

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--only", action="append",
                    choices=["words", "cues", "bed", "mix", "captions"],
                    help="run only this step (repeatable)")
    a = ap.parse_args()
    steps = a.only or ["words", "cues", "bed", "mix", "captions"]
    dur = voice_duration() + TAIL
    print(f"voice {dur - TAIL:.2f}s -> composition/mix {dur:.2f}s; steps={steps}")
    if "words" in steps or "cues" in steps:
        step_wavs()
    if "words" in steps:
        step_words()
    if "cues" in steps:
        step_cues()
    if "bed" in steps:
        step_bed(dur)
    if "mix" in steps:
        step_mix(dur)
    if "captions" in steps:
        step_captions()
    print("done. Next: python3 build_episode.py --check  (real word sync)")

if __name__ == "__main__":
    main()
