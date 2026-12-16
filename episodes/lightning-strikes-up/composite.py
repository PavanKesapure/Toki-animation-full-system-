#!/usr/bin/env python3
"""Composite: 2D render + full-frame Three.js inserts (Toki inside inserts,
no corner crop) + karaoke ASS captions + mix.wav -> final mp4."""
import json, pathlib, subprocess, sys
EP=pathlib.Path(__file__).resolve().parent
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)],text=True))
def main():
    data=json.loads((EP/"inserts.json").read_text()); wins=data["inserts"]
    assert not data.get("dummy") and len(wins)>=1
    for p in ["mix.wav","captions.ass"]+[w["video"] for w in wins]:
        if not (EP/p).exists(): sys.exit(f"missing {p}")
    for w in wins:
        d=dur(EP/w["video"])
        if abs(d-w["duration"])>0.3: sys.exit(f"{w['video']} {d:.2f}s vs window {w['duration']:.2f}s")
    inputs=[]
    for w in wins: inputs+=["-i",str(EP/w["video"])]
    inputs+=["-i",str(EP/"mix.wav")]
    fc=[]; cur=None
    # 100% 3D: inserts are contiguous, concat them
    for i,w in enumerate(wins):
        fc.append(f"[{i}:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p[ins{i}]")
    fc.append("".join(f"[ins{i}]" for i in range(len(wins)))+f"concat=n={len(wins)}:v=1:a=0[cat]")
    cur="cat"
    fc.append(f"[{cur}]subtitles=captions.ass[vout]")
    cmd=["ffmpeg","-y","-v","error"]+inputs+["-filter_complex",";".join(fc),
      "-map","[vout]","-map",f"{len(wins)}:a","-c:v","libx264","-pix_fmt","yuv420p","-crf","17",
      "-preset","medium","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",
      str(EP/"lightning-strikes-up-final.mp4")]
    print(" ".join(cmd)); subprocess.run(cmd,check=True,cwd=EP)
    subprocess.run(["ffprobe","-v","error","-show_entries","format=duration,size",
      "-show_entries","stream=width,height,r_frame_rate,codec_name",
      "-of","default=noprint_wrappers=1",str(EP/"lightning-strikes-up-final.mp4")],check=True)
if __name__=="__main__": main()
