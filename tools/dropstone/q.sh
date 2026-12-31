# q.sh name WxHxD "query" "code" : quiet run without the loading card, clock by hand
NB=1 bash $(dirname "$0")/go.sh "$1" "$2" "&np$3" "DBG_MAN=1;await new Promise(r=>setTimeout(r,250));$4;await shot('');return JSON.stringify(Object.keys(DBG.MISS))" 2>&1 | grep -v "Scripts\|^ready\|^undefined\|404\|^\[\]"
