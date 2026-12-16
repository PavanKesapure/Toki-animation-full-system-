#!/usr/bin/env python3
"""Synthesized music bed generator — 100% code-generated, copyright-safe.

Adapted from ~/workspace/whatif-pipeline/assemble.py (numpy drone/pad/pulse bed),
generalised into moods for explainer episodes. No samples, no loops, no claims.

Usage:
  python3 tools/make_bed.py --duration 60 --mood curious --out bed.wav
  python3 tools/make_bed.py --duration 360 --mood calm --seed 7 --out bed.wav
Mixing note (from whatif pipeline): sidechain-duck under narration, loudnorm -14 LUFS:
  ffmpeg -i voice.mp3 -i bed.wav -filter_complex \
   "[0:a]loudnorm=I=-14:TP=-1.5,asplit=2[vmix][vside];[1:a]volume=0.5[bed];\
    [bed][vside]sidechaincompress=threshold=0.03:ratio=8:attack=50:release=400[duck];\
    [vmix][duck]amix=inputs=2:duration=first[aout]" -map "[aout]" mix.wav
"""
import argparse, wave
import numpy as np

SR = 48000
# mood -> (root Hz, chord progression as semitone offsets, pulse rate Hz, brightness)
MOODS = {
    "calm":    (110.0, [0, -4, 5, -2], 0.5, 0.5),   # warm major-ish drift
    "curious": (130.81, [0, 3, -2, 5], 1.0, 0.8),    # plucky wonder
    "dark":    (55.0, [0, 1, -2, 0], 0.9, 0.35),     # whatif-pipeline style drone
    "upbeat":  (146.83, [0, 5, 7, 5], 2.0, 1.0),     # payoff / outro energy
}
MAJOR = (0, 4, 7, 12); MINOR = (0, 3, 7, 12)

def make_bed(duration, mood, seed=0):
    rng = np.random.default_rng(seed)
    root, prog, pulse_hz, bright = MOODS[mood]
    n = int(duration * SR); t = np.arange(n) / SR
    bed = 0.14 * np.sin(2 * np.pi * root / 2 * t) + 0.06 * np.sin(2 * np.pi * root * t)
    chord_len = 4.0  # seconds per chord
    for i, semi in enumerate(prog * int(np.ceil(duration / chord_len / len(prog)))):
        seg = slice(int(i * chord_len * SR), min(n, int((i + 1) * chord_len * SR)))
        if seg.start >= n: break
        env = np.hanning(seg.stop - seg.start) ** 0.5
        chord = MINOR if mood == "dark" else MAJOR
        for iv in chord:
            f = root * 2 ** ((semi + iv) / 12)
            bed[seg] += 0.045 * bright * env * np.sin(2 * np.pi * f * t[seg] + rng.uniform(0, 6.28))
            bed[seg] += 0.015 * bright * env * np.sin(2 * np.pi * f * 2 * t[seg])  # soft octave
    # gentle pulse (heartbeat-ish thump, kept low under narration)
    bed += 0.07 * np.sin(2 * np.pi * 60 * t) * np.exp(-((t * pulse_hz) % 1) * 6)
    # sparse sparkle arpeggio for curious/upbeat
    if mood in ("curious", "upbeat"):
        step = 0.5
        for k in range(int(duration / step)):
            if rng.random() < 0.45: continue
            f = root * 4 * 2 ** (MAJOR[k % len(MAJOR)] / 12)
            s0 = int(k * step * SR); s1 = min(n, s0 + int(0.35 * SR))
            tt = np.arange(s1 - s0) / SR
            bed[s0:s1] += 0.05 * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9)
    bed *= np.minimum(1, np.minimum(t / 1.5, np.maximum(0, (duration - t) / 2.0)))
    bed = np.clip(bed, -0.9, 0.9)
    stereo = np.stack([bed, bed * 0.96], axis=1)  # near-mono, slight width
    return (stereo * 32767).astype(np.int16)

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--duration", type=float, required=True)
    ap.add_argument("--mood", choices=sorted(MOODS), default="curious")
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    pcm = make_bed(a.duration, a.mood, a.seed)
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"{a.out}: {a.duration}s mood={a.mood} seed={a.seed} {SR}Hz stereo")

if __name__ == "__main__":
    main()
