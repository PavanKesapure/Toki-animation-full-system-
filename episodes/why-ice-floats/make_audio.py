#!/usr/bin/env python3
"""Synthesized SFX (16 cues, ~1 per 2.4s) + narration + bed -> mix.wav (-14 LUFS)."""
import json, pathlib, subprocess
import numpy as np

EP = pathlib.Path(__file__).resolve().parent
SR = 48000
DUR = 38.0
CUES = [  # (time, kind)
    (0.55, "splash"), (1.1, "boing"), (3.6, "ding"), (5.3, "squeak"),
    (6.7, "creak"), (8.1, "whoosh"), (10.8, "clicks"), (12.3, "lock"),
    (14.5, "stretch"), (17.0, "rise"), (18.4, "ding"), (20.9, "ticks"),
    (23.2, "thunk"), (28.6, "splash"), (30.6, "bubbles"), (34.7, "fanfare"),
]
json.dump([{"t": t, "kind": k} for t, k in CUES], open(EP / "sfx_cues.json", "w"), indent=1)

rng = np.random.default_rng(7)
sfx = np.zeros(int(DUR * SR))

def add(t0, sig, gain=0.5):
    i = int(t0 * SR); n = min(len(sig), len(sfx) - i)
    if n > 0: sfx[i:i + n] += sig[:n] * gain

def tone(f0, f1, dur, kind="sin"):
    t = np.arange(int(dur * SR)) / SR
    f = np.linspace(f0, f1, len(t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * 6) * np.minimum(1, t * 60)
    return np.sin(ph) * env

def noise(dur, lp=0.08):
    x = rng.standard_normal(int(dur * SR))
    y = np.zeros_like(x); a = lp
    for i in range(1, len(x)): y[i] = y[i - 1] + a * (x[i] - y[i - 1])
    t = np.arange(len(x)) / SR
    return y * np.exp(-t * 5) * 3

for t0, kind in CUES:
    if kind == "splash": add(t0, noise(0.7, 0.12), 0.8); add(t0, tone(300, 90, 0.4), 0.5)
    elif kind == "boing": add(t0, tone(180, 420, 0.45), 0.45)
    elif kind == "ding": add(t0, tone(1320, 1310, 0.6), 0.3)
    elif kind == "squeak": add(t0, tone(900, 500, 0.5), 0.3)
    elif kind == "creak": add(t0, tone(140, 260, 0.8), 0.4); add(t0, noise(0.8, 0.03), 0.3)
    elif kind == "whoosh": add(t0, noise(0.9, 0.05), 0.7)
    elif kind == "clicks":
        for j in range(5): add(t0 + j * 0.28, tone(1800, 900, 0.07), 0.35)
    elif kind == "lock": add(t0, tone(220, 110, 0.35), 0.6); add(t0, noise(0.15, 0.3), 0.4)
    elif kind == "stretch": add(t0, tone(200, 520, 1.1), 0.32)
    elif kind == "rise": add(t0, tone(440, 880, 1.0), 0.3)
    elif kind == "ticks":
        for j in range(6): add(t0 + j * 0.32, tone(1500, 1400, 0.05), 0.25)
    elif kind == "thunk": add(t0, tone(120, 60, 0.5), 0.7)
    elif kind == "bubbles":
        for j in range(6): add(t0 + j * 0.22, tone(500 + j * 90, 900 + j * 90, 0.16), 0.3)
    elif kind == "fanfare":
        for j, f in enumerate([523, 659, 784, 1047]): add(t0 + j * 0.16, tone(f, f, 0.7), 0.32)

import wave
with wave.open(str(EP / "sfx.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(sfx, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"sfx.wav {len(CUES)} cues")

# mix: narration (padded to 38s) + ducked bed + sfx, loudnorm -14 LUFS
fc = ("[0:a]apad=whole_dur=38,aresample=48000,asplit=2[vmix][vside];"
      "[1:a]volume=0.42[bed];[bed][vside]sidechaincompress=threshold=0.03:ratio=8:attack=50:release=400[duck];"
      "[2:a]volume=0.85[sfx];"
      "[vmix][duck][sfx]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(EP / "narration.mp3"),
                "-i", str(EP / "bed.wav"), "-i", str(EP / "sfx.wav"),
                "-filter_complex", fc, "-map", "[aout]", str(EP / "mix.wav")], check=True)
out = subprocess.run(["ffmpeg", "-i", str(EP / "mix.wav"), "-af", "loudnorm=print_format=json",
                      "-f", "null", "-"], capture_output=True, text=True).stderr
print(out[out.rfind("{"):out.rfind("}") + 1])
