# pictures of the materials for the menu: a piece of the big stones, without words
S=/tmp/claude-0/s/174674653635/scratchpad/ds; D=$(cd "$(dirname "$0")" && pwd); i=0
for m in ${1:-wood crystal stone marble ice lava gold neon}; do (bash $D/q.sh th_$m 390x750x3 "" "DBG.save.own['$m']=1;await DBG.ACT.mat('$m');document.querySelectorAll('.mbn .t').forEach(e=>e.style.visibility='hidden');DBG.run(1.5);window.R=JSON.stringify(DBG.VW.mo);console.log('MO'+R)" | grep -o 'MO{.*}' | cut -c3- > $S/th_$m.json) & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
python3 - ${1:-wood crystal stone marble ice lava gold neon} <<'P'
import sys,json
from PIL import Image
S='/tmp/claude-0/s/174674653635/scratchpad/ds/th_'
for m in sys.argv[1:]:
    o=json.loads(open(S+m+'.json').read().split('\n')[0]);I=Image.open(S+m+'.jpg').convert('RGB');c=o['c']*3;x=(o['x']*3+2.15*c);y=o['y']*3+1.3*c;I.crop((int(x),int(y),int(x+2.2*c),int(y+2.2*c))).resize((176,176),Image.LANCZOS).save('/home/user/games/dropstone/i/%s.webp'%m,quality=82)
P
