#!/bin/bash
# Sequential ONLY (RAM tight, no GPU). VFX inserts: no resume-skip.
set -e
cd ~/workspace/animation-studio
EP=episodes/lightning-strikes-up
for i in 1 2 3; do
  echo "=== 3D insert $i $(date) ==="
  rm -rf $EP/insert$i-frames
  node $EP/render.mjs --config $EP/configs/insert$i.json --out $EP/insert$i-frames --fps 30 --quality 92
  ffmpeg -y -v error -framerate 30 -i $EP/insert$i-frames/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 17 $EP/insert$i.mp4
done
echo "=== composite $(date) ==="
python3 $EP/composite.py
echo "=== DONE $(date) ==="
