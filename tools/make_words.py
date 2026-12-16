#!/usr/bin/env python3
"""Narration audio -> words.json (word-level timings for karaoke captions).

Usage:
  pip install faster-whisper   # ek baar, venv mein
  python3 tools/make_words.py episodes/<ep>/narration.mp3 \
      --out episodes/<ep>/words.json [--model tiny.en]

Note: kuch faster-whisper/PyAV combos mein mp3 decode fail hota hai
(metadata_errors TypeError). Ye tool pehle ffmpeg se 16kHz mono wav
banata hai aur numpy array seedha model ko deta hai — woh raasta
2026-12-16 test mein verify hua.
"""
import argparse, json, pathlib, subprocess, tempfile, wave

import numpy as np


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("audio")
    ap.add_argument("--out", required=True)
    ap.add_argument("--model", default="tiny.en")
    a = ap.parse_args()

    with tempfile.TemporaryDirectory() as td:
        wav = pathlib.Path(td) / "a16k.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a.audio,
                        "-ar", "16000", "-ac", "1", str(wav)], check=True)
        with wave.open(str(wav)) as w:
            audio = np.frombuffer(w.readframes(w.getnframes()),
                                  dtype=np.int16).astype(np.float32) / 32768

    from faster_whisper import WhisperModel
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    segs, _ = model.transcribe(audio, word_timestamps=True)
    words = [{"word": wd.word.strip(), "start": round(float(wd.start), 3),
              "end": round(float(wd.end), 3)}
             for s in segs for wd in s.words]
    pathlib.Path(a.out).write_text(json.dumps(words, indent=1))
    print(f"{a.out}: {len(words)} words, last end {words[-1]['end'] if words else 0}s")


if __name__ == "__main__":
    main()
