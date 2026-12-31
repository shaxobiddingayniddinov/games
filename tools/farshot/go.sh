#!/bin/bash
# go.sh <name> <WxH> "<query>" "<code or file>" : build and run in the page
S=/tmp/claude-0/s/174674653635/scratchpad/fs; mkdir -p $S; D=$(cd "$(dirname "$0")" && pwd)
[ -n "$NB" ] || bash $D/build.sh || exit 1; timeout ${T:-85} node $D/t/run.js $S/$1 "$2" "$3" "$4"
