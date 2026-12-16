#!/usr/bin/env python3
"""Audio prep: words.json (whisper) + cues.json (rhubarb) + karaoke captions.ass.
Karaoke = ASS \\k word-highlight from words.json (ENGAGEMENT fix; infinite-iq
had plain captions). Chunks never cross sentence boundary.
Mix (bed+SFX) is make_audio.py, run after build_episode.py emits sfx_cues.json.
Usage: ~/workspace/ricksclips-style/.venv/bin/python prep_audio.py [--skip-words]"""
import argparse, json, pathlib, re, subprocess, sys
EP = pathlib.Path(__file__).resolve().parent
ROOT = EP.parents[1]

def run(cmd): print("+", " ".join(map(str, cmd)), flush=True); subprocess.run([str(c) for c in cmd], check=True)
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)], text=True))

def make_words(model_name="base.en"):
    import soundfile as sf
    from faster_whisper import WhisperModel
    data, sr = sf.read(str(EP/"voice16k.wav"), dtype="float32"); assert sr == 16000
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    prompt = (EP/"narration.txt").read_text().strip()
    segs, _ = model.transcribe(data, word_timestamps=True, language="en", initial_prompt=prompt)
    words = [{"word": w.word.strip(), "start": round(w.start,3), "end": round(w.end,3)}
             for s in segs for w in (s.words or [])]
    json.dump(words, open(EP/"words.json","w"), indent=1)
    print("words", len(words), words[:3], words[-3:])

def make_cues():
    rhubarb = ROOT/"tools/rhubarb"
    if not rhubarb.exists(): rhubarb = ROOT/"tools/Rhubarb-Lip-Sync-1.14.0-Linux/rhubarb"
    run([rhubarb, "--extendedShapes","GHX","-f","json","-o",EP/"cues.json","-d",EP/"narration.txt",EP/"voice.wav"])
    print("cues", len(json.loads((EP/"cues.json").read_text())["mouthCues"]))

def ts(s):
    h, s = divmod(max(0.0,s),3600); m, s = divmod(s,60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"

def make_karaoke():
    words = json.loads((EP/"words.json").read_text())
    # chunk <=6 words, break at sentence punctuation (never cross boundary)
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= 6 or re.search(r"[.?!]$", w["word"].strip()):
            chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    head = ["[Script Info]","ScriptType: v4.00+","PlayResX: 1920","PlayResY: 1080","WrapStyle: 2","",
      "[V4+ Styles]",
      "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
      # Primary=gold (sung), Secondary=white (unsung) -> \k sweeps white->gold
      "Style: Cap,DejaVu Sans,56,&H0000D7FF,&H00FFFFFF,&H00140F24,&H64000000,-1,0,0,0,100,100,0,0,1,5,2,2,140,140,46,1","",
      "[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    lines = list(head)
    for g in chunks:
        parts = []
        for i, w in enumerate(g):
            nxt = g[i+1]["start"] if i+1 < len(g) else w["end"]
            k = max(1, round((nxt - w["start"]) * 100))
            parts.append("{\\k%d}%s" % (k, w["word"].strip()))
        lines.append(f"Dialogue: 0,{ts(g[0]['start'])},{ts(g[-1]['end']+0.15)},Cap,,0,0,0,,{' '.join(parts)}")
    (EP/"captions.ass").write_text("\n".join(lines)+"\n")
    print("karaoke captions.ass events", len(chunks), "k-tags", sum(len(g) for g in chunks))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--skip-words", action="store_true")
    ap.add_argument("--skip-cues", action="store_true"); ap.add_argument("--model", default="base.en"); a = ap.parse_args()
    print(f"voice {dur(EP/'voice.mp3'):.2f}s -> composition {dur(EP/'voice.mp3')+1:.2f}s")
    run(["ffmpeg","-y","-v","error","-i",EP/"voice.mp3","-ar","16000","-ac","1",EP/"voice16k.wav"])
    run(["ffmpeg","-y","-v","error","-i",EP/"voice.mp3","-ar","44100","-ac","1",EP/"voice.wav"])
    if not a.skip_words: make_words(a.model)
    if not a.skip_cues: make_cues()
    make_karaoke()
if __name__ == "__main__": main()
