import json, subprocess, sys
# word timings via faster-whisper (numpy feed, PyAV broken in venv per prior work)
import numpy as np, soundfile as sf
subprocess.run(["ffmpeg","-y","-v","error","-i","voice.mp3","-ar","16000","-ac","1","voice16k.wav"],check=True)
data, sr = sf.read("voice16k.wav", dtype="float32")
from faster_whisper import WhisperModel
model = WhisperModel("base.en", device="cpu", compute_type="int8")
segs, info = model.transcribe(data, word_timestamps=True, language="en")
words=[]
for s in segs:
    for w in (s.words or []):
        words.append({"word": w.word.strip(), "start": round(w.start,3), "end": round(w.end,3)})
json.dump(words, open("words.json","w"), indent=1)
print("words", len(words), "first", words[:3], "last", words[-3:])
