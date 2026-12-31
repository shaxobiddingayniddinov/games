# play.sh name WxH query : pull, flight, hit, end of a level as a strip of pictures
bash $(dirname $0)/../q.sh "$1" "$2" "$3" "$(cat <<'J'
const G=DBG.GM,W=()=>DBG.W,c=document.getElementById('c'),ev=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:5,clientX:x,clientY:y,bubbles:true,pointerType:'touch'}));
await shot('0');DBG.run(3.2);await shot('1');const p=W().P[0],f=W().foes(p)[0]||W().G[0]||W().fr;const g=W().foes(p).length?W().plan(p):null;const a=g?g.a:W().solve(p,f.x,f.y+(W().fr?1.4:0),.9,1)||.8,pw=g?g.pw:.9;const R=DBG.CTL.R,X=innerWidth*.55,Y=innerHeight*.5,l=8+pw*Math.min(250,Math.max(105,Math.min(innerWidth,innerHeight)*.4));ev('pointerdown',X,Y);for(let i=1;i<=10;i++){ev('pointermove',X-Math.cos(a)*l*i/10,Y+Math.sin(a)*l*i/10);DBG.run(.04)}DBG.run(.5);await shot('2');ev('pointerup',X,Y);DBG.run(.12);await shot('3');DBG.run(.8);await shot('4');for(let i=0;i<60&&p.sh;i++)DBG.run(.05);DBG.run(.1);await shot('5');DBG.run(.5);await shot('6');
J
)"
