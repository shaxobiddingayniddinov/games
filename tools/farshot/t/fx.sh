# fx.sh name WxH level "cases": every effect close to the camera, 4 pictures each. cases: head body brk boom quake fire ice blk gnd drill rag
NB=1 bash $(dirname $0)/../q.sh "$1" "$2" "&menu${5}" "$(cat <<J
const G=DBG.GM;DBG.save.st=Array(50).fill(2);await G.start({k:'lv',n:$3});DBG.run(3.4);const W=DBG.W,V=DBG.VW_;
for(const k of '$4'.split(' ')){for(const p of W.P)p.bot=0;const f=W.P.find(p=>p.tm===1&&!p.dead&&p.k!==1)||W.P[1],b=W.B.filter(b=>!b.gone&&b.tm===1).sort((a,b)=>Math.abs(a.y-f.y)-Math.abs(b.y-f.y))[0];V.lk=[f.x-1,f.y];V.go('look');V.hold=1;DBG.run(1.2);
 const A=(o)=>W.arrow(Object.assign({ow:0,tm:0,wp:'bow',pw:1,sp:-1,dm:1,vx:24,vy:-6},o)),at=(x,y,o)=>{const a=A(o);a.x=x-a.vx*.12;a.y=y-a.vy*.12+.1;a.t=.5;return a};
 if(k==='head')at(f.x,f.y+.68*f.s,{dm:.2});if(k==='kill')at(f.x,f.y+.68*f.s,{dm:9});if(k==='body')at(f.x,f.y+.2,{dm:.3});if(k==='boom')at(f.x+1.4,f.y,{sp:2});if(k==='fire')at(b.x,b.y,{sp:1});if(k==='ice')at(f.x,f.y,{sp:4,dm:.2});if(k==='quake'){const a=at(f.x+1.2,f.y,{sp:7,vx:.1,vy:-18});a.used=a.anv=1}if(k==='brk')W.harm(b,9999);if(k==='blk')at(b.x-b.w/2,b.y,{wp:'axe',dm:.2});if(k==='gnd')at(f.x-7,W.hAt(f.x-7),{wp:'spear'});if(k==='drill')at(b.x-1,b.y,{sp:5});
 if(k==='drill'||k==='gnd'){V.lk=[f.x-5,f.y];}
 DBG.run(.15);await shot(k+'0');DBG.run(.12);await shot(k+'1');DBG.run(.25);await shot(k+'2');DBG.run(.8);await shot(k+'3')}return DBG.info()
J
)"
