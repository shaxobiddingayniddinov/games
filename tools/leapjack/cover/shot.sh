# cover picture from the game: Jack jumps at the big crab of the coral coast. shot.sh -> scratchpad/lj/cv_a.jpg
cd $(dirname $0)/..
bash q.sh cv_a 1280x720x1.5 "&menu&q=0" "const G=DBG.GM,V=DBG.VW_;await G.start({k:'lv',n:17});document.getElementById('hud').style.display='none';document.querySelectorAll('#top,#tgs').forEach(e=>e.style.display='none');const W=G.W,p=W.p;DBG.auto(.9);DBG.run(${T0:-7});const B=W.boss;W.S=[];W.C=[];W.E=[];B.f=-1;V.z=V.zt=${Z:-.45};V.free=[B.x+${CX:--1.95},B.y+${CY:-1.2}];p.x=B.x+${JX:--2.75};p.y=B.y+${JY:-1.62};p.vx=7.6;p.vy=8;p.gr=0;p.f=1;p.iv=0;p.px=p.x;p.py=p.y;p.sq=.25;
 for(let i=0;i<4;i++)W.C.push({x:p.x-2.6+i*.72,y:p.y-1.2+Math.sin((i+.4)/4*1.5)*1.5,got:0});V.cam(.01,1);DBG.FX.spark(p.x+.8,p.y+.5,16,[1,.8,.3],6);for(let i=0;i<14;i++){V.draw(1,.03);DBG.rf()}"
true
