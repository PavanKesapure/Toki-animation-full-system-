#!/bin/bash
# Sneeze episode render — run only when the machine is free (RAM!).
# Prereqs: prep_audio.py done (words.json/cues.json/mix.wav), build_episode.py re-run.
set -e
cd ~/workspace/animation-studio
export HYPERFRAMES_BROWSER_PATH=$HOME/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache
export TMPDIR=$PWD/.tmp
EP=episodes/sneeze
echo "=== 2D render $(date) ==="
./node_modules/.bin/hyperframes render $EP/sneeze.html --output $EP/render-silent.mp4 --workers 2
ls -lh $EP/render-silent.mp4
echo "=== mux mix.wav $(date) ==="
# Captions are burned into the HTML already — do NOT add subtitles=captions.ass
ffmpeg -y -v error -i $EP/render-silent.mp4 -i $EP/mix.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest \
  -movflags +faststart $EP/sneeze-final.mp4
ffprobe -v error -show_entries format=duration,size \
  -show_entries stream=width,height,r_frame_rate,codec_name \
  -of default=noprint_wrappers=1 $EP/sneeze-final.mp4
echo "=== DONE $(date) ==="
