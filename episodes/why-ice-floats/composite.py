#!/usr/bin/env python3
"""Frames (1140 @30fps) + karaoke captions + mix.wav -> final mp4."""
import pathlib, subprocess
EP = pathlib.Path(__file__).resolve().parent
frames = sorted((EP / "frames").glob("f*.jpg"))
assert len(frames) == 1140, f"{len(frames)}/1140 frames"
cmd = ["ffmpeg", "-y", "-v", "error", "-framerate", "30",
       "-i", str(EP / "frames/f%04d.jpg"), "-i", str(EP / "mix.wav"),
       "-vf", "subtitles=captions.ass,format=yuv420p",
       "-c:v", "libx264", "-crf", "17", "-preset", "medium",
       "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
       str(EP / "why-ice-floats-final.mp4")]
subprocess.run(cmd, check=True, cwd=EP)
subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size",
                "-show_entries", "stream=width,height,r_frame_rate,codec_name",
                "-of", "default=noprint_wrappers=1",
                str(EP / "why-ice-floats-final.mp4")], check=True)
