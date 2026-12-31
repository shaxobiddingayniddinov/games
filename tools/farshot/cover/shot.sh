# cover pictures from the game: both teams close together, arrows in the air. shot.sh -> scratchpad/fs/cv_*.jpg
cd $(dirname $0)/..
c(){ NB=1 bash q.sh cv_$1 1280x720x1.5 "&menu&q=0" "const G=DBG.GM,V=DBG.VW_;DBG.save.hero='$3';DBG.save.wp='bow';Object.assign(DBG.LV[$2],{g:'duel',d:13.4,h:[[0,-1.2,4]],a:'W1 _ c1* T* c1',b:'c1* W2 T* c2*',e:0,m:1,w:0,f:[['spear',1,80],['axe',1,80]],sea:null});await G.start({k:'lv',n:$2});document.getElementById('hud').style.display='none';const W=DBG.W,p=W.P[0];V.bar=()=>{};V.want=function(){this.g.x=${4:-0};this.g.y=${5:-2.6};this.g.h=${6:-9.4};return 40};V.mode='x';for(const q of W.P)q.bot=0;
 DBG.run(1.2);const M=W.P[1],E=W.P.filter(q=>q.tm);const pull=()=>{W.aim(p,.42,1);W.aim(M,.75,.8);E.forEach((q,i)=>W.aim(q,Math.PI-.5-i*.25,.9))};pull();DBG.run(.7);
 const A=(o,x,y,vx,vy,wp)=>W.arrow({ow:o.id,tm:o.tm,wp,x,y,vx,vy,pw:1});A(p,-3.6,4.4,17,6,'bow');A(p,-2.2,2.5,19,2.2,'bow');A(E[0],4,4.6,-14,4,'spear');A(E[1],1.9,5.1,-11,3,'axe');for(let i=0;i<9;i++){pull();DBG.run(1/60)}"; }
c a 11 band 0 1.75 8.7
