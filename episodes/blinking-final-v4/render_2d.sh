#!/bin/bash
cd ~/workspace/animation-studio
export HYPERFRAMES_BROWSER_PATH=$HOME/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell
export HYPERFRAMES_CACHE_DIR=$HOME/.hf-private/cache
export TMPDIR=$PWD/.tmp
EP=episodes/blinking-final-v4
echo "=== 2D render $(date) ==="
./node_modules/.bin/hyperframes render $EP --output $EP/render-2d-silent.mp4 --workers 2
echo "exit=$? $(date)"
ls -lh $EP/render-2d-silent.mp4 || exit 1
cd $EP
echo "=== composite $(date) ==="
ffmpeg -y -v error -i render-2d-silent.mp4 -i insert1.mp4 -i insert2.mp4 -i ../blinking/mix.wav \
 -filter_complex "[1:v]setpts=PTS+14.0/TB[i1];[2:v]setpts=PTS+73.26/TB[i2];[0:v][i1]overlay=0:0:enable='between(t,14.0,26.2)'[v1];[v1][i2]overlay=0:0:enable='between(t,73.26,79.74)'[v2];[v2]subtitles=captions.ass[vout]" \
 -map "[vout]" -map 3:a -c:v libx264 -pix_fmt yuv420p -crf 17 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart blinking-final-v4.mp4
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,r_frame_rate,codec_name -of default=noprint_wrappers=1 blinking-final-v4.mp4
echo "=== DONE $(date) ==="
