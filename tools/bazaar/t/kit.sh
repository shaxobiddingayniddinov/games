#!/bin/bash
# kit.sh <out name> "<ids>" "<views>" <style 0-4> : cars with all parts of a style
O=/tmp/claude-0/s/174674653635/scratchpad/bz/$1; mkdir -p $O; rm -f $O/*.jpg
S=('"rim":1,"up":{"f":1,"s":1,"b":1,"w":1,"h":1,"a":1,"y":1,"p":2,"g":4,"gc":"#ff3fb0","n":1,"t":1,"l":2}' '"rim":4,"up":{"f":2,"s":2,"b":2,"w":2,"h":2,"a":2,"y":1,"p":0,"g":6,"gc":"#f1f2f0","l":1,"t":1}' '"rim":8,"up":{"f":3,"s":3,"b":3,"w":3,"h":3,"a":3,"y":3,"p":4,"g":2,"gc":"#efe9da","l":1}' '"rim":9,"up":{"f":4,"s":4,"b":4,"w":4,"h":4,"a":4,"y":3,"p":5,"g":0,"l":2,"t":1}' '"rim":10,"up":{"f":5,"s":5,"b":5,"w":5,"h":5,"a":5,"y":2,"p":1,"g":7,"gc":"#3c4a2c","l":1}')
cd $(dirname $0)/..; timeout ${T:-110} node t/cars.js $O ${W:-640x400} "$2" "$3" "{${S[$4]},\"pd\":1,\"nc\":\"${C:-#c31f1a}\",\"col\":\"${C:-#c31f1a}\"}"
L=""; for v in $(echo $3 | grep -o .); do for i in ${2//,/ }; do L="$L,$v$i"; done; done; python3 t/sheet.py $O $O.jpg $(echo ${2//,/ } | wc -w) ${L#,}
