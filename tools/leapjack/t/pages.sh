#!/bin/bash
# pages.sh <WxH> [lang] : every page in one picture (scratchpad lj/pg_<size>.jpg)
D=$(cd "$(dirname "$0")" && pwd); S=/tmp/claude-0/s/174674653635/scratchpad/lj
LG=${2:-0} timeout 100 node $D/run.js $S/p$1_ $1x1 "&np&menu" "DBG_MAN=1;const D=DBG,w=ms=>new Promise(r=>setTimeout(r,ms));D.save.st=[7,3,1,7,1,1,1,0];D.save.fl[7]=2;PR.add&&0;await D.GM.menu();const P=[['main'],['map'],['lev',7],['race'],['day'],['net'],['shop'],['set']];let i=0;for(const p of P){D.UI.show(...p);D.run(.6);await w(60);await shot(i++)}D.UI.tab='up';D.UI.show('shop');D.run(.3);await shot(i++);D.UI.tab='pw';D.UI.re();D.run(.1);await shot(i++);D.GM.o={k:'lv',n:6};D.UI.show('over',{k:'lv',st:7,now:7,nu:5,cn:140,t:43.2,rec:1,b:0});await w(900);await shot(i++);D.UI.show('over',{k:'race',pl:2,cn:90,l:[{n:'Pip',id:'mila',f:1,tt:33},{n:'You',id:'jack',me:1,f:1,tt:35},{n:'Otto',id:'sir',f:0},{n:'Rex',id:'deep',f:0}]});await shot(i++);const bad=[];for(const p of P){D.UI.show(...p);for(const e of document.querySelectorAll('#ui button,#ui h2,#ui h1,#ui p')){const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1||(!e.closest('.sc')&&(r.bottom>innerHeight+1||r.top<-1))||e.scrollWidth>e.clientWidth+2))bad.push(p[0]+': '+e.textContent.slice(0,24)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))}}return JSON.stringify(bad)+Object.keys(D.MISS)" | grep -v Scripts
python3 - $S $1 <<'P'
import sys;from PIL import Image
S,s=sys.argv[1:];w,h=map(int,s.split('x'));n=12;c=6 if h>w else 3;k=min(1,(2000/c)/w);W,H=int(w*k),int(h*k)
o=Image.new('RGB',(W*c,H*((n+c-1)//c)))
for i in range(n):o.paste(Image.open(f'{S}/p{s}_{i}.jpg').resize((W,H)),((i%c)*W,(i//c)*H))
o.save(f'{S}/pg_{s}.jpg',quality=85)
P
