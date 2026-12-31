#!/bin/bash
# puts the table of the sounds and the tunes into the game. run after mix.py / mus.py : put.sh <folder with raw/ and m/>
D=$(cd "$(dirname "$0")" && pwd); cp $1/m/m_*.mp3 $D/../../../tumble-karts/
python3 - $D $1 <<'P'
import json,re,sys
D,R=sys.argv[1:];p=D+'/../src/60_sound.js';s=open(p).read();q=open(D+'/spr.json').read()
s=re.sub(r'const SPR=\{.*?\};','const SPR='+q+';',s,1);s=re.sub(r'const MUL=\{.*?\},MUV','const MUL={men:[.2213,27.6923],run:[.2213,24],nit:[.2213,27.8261],bos:[.2213,22.3256]},MUV',s,1);open(p,'w').write(s)
use=set(map(int,re.findall(r'fs\((\d{4,6})',open(D+'/mix.py').read())));import glob;g={r[0]:r for f in glob.glob(D+'/../../*/snd/got.json')+[R+'/got.json'] for r in json.load(open(f)) if r[1]!='NONE'};json.dump([g[i] for i in sorted(use) if i in g],open(D+'/got.json','w'))
o='TUMBLE KARTS sounds and music\n\nMusic (m_*.mp3): our own tunes, written and played by code (tools/kart/snd/mus.py).\n\nSounds (sfx.mp3): our own bells, whistles and thuds mixed with recordings under Creative Commons 0 (https://creativecommons.org/publicdomain/zero/1.0/) from freesound.org:\n\n'
m=[]
for i in sorted(use):
    if i in g:assert 'zero' in g[i][3];o+=f'{g[i][1]}  -  {g[i][2]}  (https://freesound.org/s/{i}/)\n'
    else:m.append(i)
open(D+'/../../../tumble-karts/SFX-LICENSE.txt','w').write(o);print('missing',m)
P
