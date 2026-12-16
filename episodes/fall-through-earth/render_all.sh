#!/bin/bash
# Sequential ONLY — Ricks render complete hone ke baad chalao.
set -e
cd ~/workspace/animation-studio
export HYPERFRAMES_BROWSER_PATH=$HOME/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache
export TMPDIR=$PWD/.tmp
EP=episodes/fall-through-earth
PY=$HOME/workspace/ricksclips-style/.venv/bin/python
echo "=== 2D render $(date) ==="
./node_modules/.bin/hyperframes render $EP --output $EP/render-2d-silent.mp4 --workers 2 2>&1 | tail -5
for i in 1 2 3; do
  echo "=== 3D insert $i $(date) ==="
  node $EP/render.mjs --config $EP/configs/insert$i.json --out $EP/insert$i-frames --fps 30 --quality 92 --resume 2>&1 | tail -3
  ffmpeg -y -v error -framerate 30 -i $EP/insert$i-frames/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 17 $EP/insert$i.mp4
done
echo "=== composite $(date) ==="
python3 $EP/composite.py
echo "=== DONE $(date) ==="
