# pose.sh name "query" "setup js" times : close look at one person
NB=1 bash $(dirname $0)/../q.sh "$1" "${S:-420x420x2}" "&menu$2" "$(cat <<J
const G=DBG.GM,V=DBG.VW_;await G.start({k:'lv',n:${L:-8}});document.getElementById('hud').style.display='none';const W=DBG.W;let p=W.P[0];W.step=((s)=>function(){if(!window.FZ)s.call(W)})(W.step);for(const q of W.P)q.bot=0;V.want=function(){this.g.x=p.x+(window.OX||0);this.g.y=p.y+(window.OY||.1);this.g.h=window.HH||3.4;return 40};V.mode='x';
const run=t=>DBG.run(t);run(1);$3
J
)"
