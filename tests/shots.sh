#!/bin/bash
# tests/shots.sh name "query" "js@@js" cols  -> contact sheet
S=${OUT:-/tmp/claude-0/s/951220570054/scratchpad}; rm -f $S/$1-*.png $S/$1.png; node tests/lab.mjs $S/$1.png "$2" "$3" ${5:-1280x720} 2>&1 | grep -v -e Driver -e vite -e "^frame"
n=$(ls $S/$1-*.png | wc -l); ffmpeg -v error -y -start_number 0 -i $S/$1-%d.png -vf "tile=${4:-2}x$(( (n+${4:-2}-1)/${4:-2} )),scale='min(2000,iw)':-1" -frames:v 1 $S/$1.png
