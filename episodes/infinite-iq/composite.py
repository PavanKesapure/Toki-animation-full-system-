#!/usr/bin/env python3
"""Composite infinite-iq: 2D render + 5 Three.js inserts + Toki corner
+ ASS captions + mix.wav -> infinite-iq-final.mp4.

Order (blinking-final-v4 pattern, extended for presenter overlay):
  1. overlay each insertN.mp4 full-frame at its inserts.json window
     (windows/segments locked from words.json by build_episode.py);
  2. re-overlay Toki's corner crop (x0 y500 w480 h580) from the 2D
     render during the same windows — placeholder stage background and
     web/index.html background are the identical CSS gradient+vignette,
     and inserts keep that corner clear, so the crop seam is invisible;
  3. burn captions.ass (continuity across 2D and 3D);
  4. mux mix.wav.

  python3 composite.py            # real composite
  python3 composite.py --dry-run --inserts inserts.dummy.json
                                  # print ffmpeg command, run nothing
"""
import argparse, json, pathlib, subprocess, sys

EP = pathlib.Path(__file__).resolve().parent
TOKI_CROP = "crop=480:580:0:500"   # mascot-wrap left36 bottom118 w330


def ffprobe_duration(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)], text=True)
    return float(out.strip())


def build_cmd(windows, base, audio, captions, out):
    inputs = ["-i", str(base)]
    for w in windows:
        inputs += ["-i", str(EP / w["video"])]
    inputs += ["-i", str(audio)]
    audio_idx = len(windows) + 1

    fc = [f"[0:v]split=2[base][tokisrc]",
          f"[tokisrc]{TOKI_CROP},split={len(windows)}"
          + "".join(f"[toki{i}]" for i in range(len(windows)))]
    cur = "base"
    for i, w in enumerate(windows):
        fc.append(f"[{i+1}:v]setpts=PTS+{w['start']:.3f}/TB[ins{i}]")
        fc.append(f"[{cur}][ins{i}]overlay=0:0:"
                  f"enable='between(t,{w['start']:.3f},{w['end']:.3f})'[v{i}]")
        cur = f"v{i}"
    for i, w in enumerate(windows):
        fc.append(f"[{cur}][toki{i}]overlay=0:500:"
                  f"enable='between(t,{w['start']:.3f},{w['end']:.3f})'[vt{i}]")
        cur = f"vt{i}"
    fc.append(f"[{cur}]subtitles={captions.name}[vout]")
    return (["ffmpeg", "-y", "-v", "error"] + inputs
            + ["-filter_complex", ";".join(fc),
               "-map", "[vout]", "-map", f"{audio_idx}:a",
               "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17",
               "-preset", "medium", "-c:a", "aac", "-b:a", "192k",
               "-shortest", "-movflags", "+faststart", str(out)])


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--inserts", default=str(EP / "inserts.json"))
    ap.add_argument("--base", default=str(EP / "render-2d-silent.mp4"))
    ap.add_argument("--audio", default=str(EP / "mix.wav"))
    ap.add_argument("--captions", default=str(EP / "captions.ass"))
    ap.add_argument("--out", default=str(EP / "infinite-iq-final.mp4"))
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    data = json.loads(pathlib.Path(a.inserts).read_text())
    if data.get("dummy") and not a.dry_run:
        sys.exit("inserts file is DUMMY timing — run prep_audio.py + "
                 "build_episode.py (real) first")
    windows = data["inserts"]
    assert len(windows) == 5, windows
    for w in windows:
        assert w["end"] > w["start"], w
        seg_total = sum(w["segments"].values())
        assert abs(seg_total - w["duration"]) < 0.05, (w, seg_total)

    cmd = build_cmd(windows, pathlib.Path(a.base), pathlib.Path(a.audio),
                    pathlib.Path(a.captions), pathlib.Path(a.out))
    if a.dry_run:
        print(" ".join(cmd))
        print(f"# windows: " + ", ".join(
            f"{w['name']} {w['start']:.2f}-{w['end']:.2f}" for w in windows))
        return

    for p in [a.base, a.audio, a.captions] + [str(EP / w["video"])
                                              for w in windows]:
        if not pathlib.Path(p).exists():
            sys.exit(f"missing {p} — see README-PRODUCTION.md sequence")
    for w in windows:
        d = ffprobe_duration(EP / w["video"])
        if abs(d - w["duration"]) > 0.25:
            sys.exit(f"{w['video']} is {d:.2f}s but window is "
                     f"{w['duration']:.2f}s — re-render insert {w['id']} "
                     f"with configs/insert{w['id']}.json")
    # subtitles filter resolves relative to cwd
    subprocess.run(cmd, check=True, cwd=EP)
    subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                    "format=duration,size", "-show_entries",
                    "stream=width,height,r_frame_rate,codec_name",
                    "-of", "default=noprint_wrappers=1", a.out], check=True)


if __name__ == "__main__":
    main()
