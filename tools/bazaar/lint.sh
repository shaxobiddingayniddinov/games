#!/bin/bash
# names that are used but not defined
S=/tmp/claude-0/s/174674653635/scratchpad; cp $S/bz_page.js $S/lint/p.js; cd $S/lint; npx eslint p.js -f unix 2>&1 | sed 's/.*p.js://' | grep -v "skateGeo\|pose[A-Z]\|kitOf\|helmetGeo\|goggleGeo\|capGeo\|boardGeo\|LENS\|fogKey" | cut -c1-120 | head -${1:-30}
