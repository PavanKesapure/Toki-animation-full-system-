#!/usr/bin/env python3
"""Word-timestamp JSON -> ASS captions, two house styles.

Input: faster-whisper style [{"word": "Hello", "start": 0.0, "end": 0.4}, ...]
       (whatif-pipeline timing.py output shape; also accepts {"words": [...]})
Usage:
  python3 tools/make_captions.py words.json --style longform --out captions.ass
  python3 tools/make_captions.py words.json --style shorts   --out captions.ass
Styles are defined in templates/captions-*.ass (same values, kept in sync by hand).
Burn in: ffmpeg -i in.mp4 -vf "ass=captions.ass" -c:a copy out.mp4
Long-form: prefer uploading an SRT to YouTube AND burning only key-term labels;
burned long-form style here is the clean fallback. Shorts: burned karaoke is the point.
"""
import argparse, json

STYLES = {
    # PlayRes 1920x1080, sentence-case chunks of ~7 words, lower third, clean
    "longform": dict(playres=(1920, 1080), chunk=7, upper=False,
                     style="Style: Cap,DejaVu Sans,54,&H0000D7FF,&H00FFFFFF,&H00140F24,&H64000000,"
                           "-1,0,0,0,100,100,0,0,1,4,1,2,120,120,64,1"),
    # PlayRes 1080x1920, 2-3 word UPPERCASE karaoke chunks, mid-lower safe zone
    "shorts": dict(playres=(1080, 1920), chunk=3, upper=True,
                   style="Style: Cap,DejaVu Sans,84,&H0000D7FF,&H00FFFFFF,&H00140F24,&H64000000,"
                         "-1,0,0,0,100,100,0,0,1,6,2,2,60,60,420,1"),
}

def ts(s):
    h, s = divmod(max(0.0, s), 3600); m, s = divmod(s, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("words"); ap.add_argument("--style", choices=sorted(STYLES), required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    data = json.load(open(a.words))
    words = data["words"] if isinstance(data, dict) else data
    cfg = STYLES[a.style]
    lines = ["[Script Info]", "ScriptType: v4.00+",
             f"PlayResX: {cfg['playres'][0]}", f"PlayResY: {cfg['playres'][1]}", "WrapStyle: 2", "",
             "[V4+ Styles]",
             "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, "
             "BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, "
             "BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
             cfg["style"], "", "[Events]",
             "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    for i in range(0, len(words), cfg["chunk"]):
        grp = words[i:i + cfg["chunk"]]
        # karaoke: per-word \k fill timing (centiseconds) from word timings
        parts = []
        for w in grp:
            dur_cs = max(1, round((w["end"] - w["start"]) * 100))
            word = w["word"].strip()
            if cfg["upper"]: word = word.upper()
            parts.append(f"{{\\k{dur_cs}}}{word}")
        text = " ".join(parts)
        fade = "{\\fad(40,40)}" if a.style == "shorts" else ""
        lines.append(f"Dialogue: 0,{ts(grp[0]['start'])},{ts(grp[-1]['end'])},Cap,,0,0,0,,{fade}{text}")
    open(a.out, "w").write("\n".join(lines) + "\n")
    print(f"{a.out}: style={a.style} events={sum(1 for l in lines if l.startswith(chr(68)+'ialogue'))}")

if __name__ == "__main__":
    main()
