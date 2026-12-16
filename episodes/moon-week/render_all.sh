#!/bin/bash
# Moon-week full render: prep -> build -> silent render -> composite.
# Pattern: episodes/blinking-final-v4/render_all.sh (env vars identical).
# DO NOT run while another render is going (RAM). Workers=2 explicit.
set -e
cd ~/workspace/animation-studio
export HYPERFRAMES_BROWSER_PATH=$HOME/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache
export TMPDIR=$PWD/.tmp
EP=episodes/moon-week
PY=$HOME/workspace/ricksclips-style/.venv/bin/python

if [ ! -f $EP/words.json ] || [ ! -f $EP/cues.json ] || [ ! -f $EP/mix.wav ]; then
  echo "=== audio prep $(date) ==="
  $PY $EP/prep_audio.py
fi

echo "=== build HTML $(date) ==="
python3 $EP/build_episode.py

echo "=== snapshot QA (sync frames) $(date) ==="
# Timestamps are approximate until real words.json exists; build_episode.py
# prints exact sync points — update --at from that output before trusting QA.
./node_modules/.bin/hyperframes snapshot $EP/moon-week.html \
  --at 1.0,5.0,9.0,15.0,22.0,30.0,38.0,42.0,49.0,56.5,62.0,67.0,75.0,82.0,89.0,97.0,105.0,111.0,118.0,126.0,131.0 \
  --output $EP/snapshots --no-end 2>&1 | tail -5

echo "=== 2D render $(date) ==="
./node_modules/.bin/hyperframes render $EP/moon-week.html \
  --output $EP/render-silent.mp4 --workers 2 2>&1 | tail -5

echo "=== composite $(date) ==="
# HTML captions are burned into the composition already; mix.wav is
# loudnorm -14 LUFS + ducked bed, padded to voice+1s = composition length.
cd $EP
ffmpeg -y -v error -i render-silent.mp4 -i mix.wav \
  -map 0:v -map 1:a -c:v libx264 -pix_fmt yuv420p -crf 17 -preset medium \
  -c:a aac -b:a 192k -shortest -movflags +faststart moon-week-final.mp4
ffprobe -v error -show_entries format=duration,size \
  -show_entries stream=width,height,r_frame_rate,codec_name \
  -of default=noprint_wrappers=1 moon-week-final.mp4
echo "=== DONE $(date) ==="
