// ================= WHAT HAPPENS WHEN SOMETHING HITS =================
const FX={
 dust(x,y,n,c,v,o){o=o||{};for(let i=0;i<n;i++){const a=(o.a==null?PI/2:o.a)+(rnd()-.5)*(o.sp||2.4),q=v*(.35+rnd()*.9);PT.add({x:x+(rnd()-.5)*.3,y:y+rnd()*.15,z:.4+rnd()*1.2,vx:Math.cos(a)*q,vy:Math.sin(a)*q,k:1,s:(o.s||.26)*(.6+rnd()*.8),gr:1.3,c,a:o.al||.75,l:.45+rnd()*.5,dr:3.2,r:rnd()*6,vr:(rnd()-.5)*2,wf:.6})}},
 chips(x,y,n,cs,v,o){o=o||{};for(let i=0;i<n;i++){const a=(o.a==null?PI/2:o.a)+(rnd()-.5)*(o.sp||3.4),q=v*(.3+rnd());PT.add({x:x+(rnd()-.5)*(o.w||.2),y:y+(rnd()-.5)*(o.h||.2),z:.3+rnd()*1.1,vx:Math.cos(a)*q,vy:Math.sin(a)*q,k:o.k||4,s:(o.s||.10)*(.5+rnd()),st:o.st||1.6,c:pick(cs),l:.7+rnd()*.7,g:15,r:rnd()*6,vr:(rnd()-.5)*22,hd:1,fl:o.fl})}},
 spark(x,y,n,c,v,o){o=o||{};for(let i=0;i<n;i++){const a=(o.a==null?0:o.a)+(rnd()-.5)*(o.sp||TAU),q=v*(.4+rnd());PT.add({x,y,z:1,vx:Math.cos(a)*q,vy:Math.sin(a)*q,k:3,al:1,s:.035+rnd()*.03,st:5+rnd()*5,c,l:.18+rnd()*.25,g:6,dr:2,ad:1})}},
 ring(x,y,s,c,l,a){PT.add({x,y,z:1.2,k:2,s:s*.25,gr:3,c,l:l||.35,a:a||.9,ad:0})},flash(x,y,s,c,l){PT.add({x,y,z:1.3,k:5,s,c,l:l||.16,ad:1,r:rnd()})},glow(x,y,s,c,l,a){PT.add({x,y,z:.9,k:0,s,c,l:l||.3,ad:1,a:a||.8})},
 ink(x,y,a,n,c){for(let i=0;i<n;i++){const b=a+(rnd()-.5)*1.5,q=2.5+rnd()*5;PT.add({x,y,z:.3+rnd()*.5,vx:Math.cos(b)*q,vy:Math.sin(b)*q+1.5,k:1,s:.05+rnd()*.09,c:rnd()<.45?c:INK,l:.5+rnd()*.4,g:14,hd:1})}},
 flame(x,y,s,dt,rate){if(rnd()<dt*(rate||22))PT.add({x:x+(rnd()-.5)*s,y:y+(rnd()-.4)*s*.6,z:.6+rnd()*.4,vy:1.2+rnd()*1.6,vx:U.wind.value*.25,k:7,s:.16+rnd()*.2,gr:.3,c:pick(FLC),l:.3+rnd()*.3,ad:rnd()<.6?1:0,r:(rnd()-.5)*.5});if(rnd()<dt*4)PT.add({x,y:y+s*.5,z:.3,vy:1.8,vx:U.wind.value*.4,k:1,s:.2,gr:2,c:SMK,a:.35,l:1.2,r:rnd()*6})},
 boom(x,y,r){this.flash(x,y,r*1.1,WHT,.14);this.glow(x,y,r*1.5,CLV,.32,1);this.ring(x,y,r*1.5,WHT,.32);for(let i=0;i<16;i++){const a=rnd()*TAU,q=2+rnd()*r*2.4;PT.add({x,y,z:.6+rnd(),vx:Math.cos(a)*q,vy:Math.sin(a)*q+1,k:1,s:.35+rnd()*.5,gr:1,c:pick([CLV,GOLD,lin_or]),l:.22+rnd()*.25,dr:5,r:rnd()*6})}for(let i=0;i<14;i++){const a=rnd()*TAU,q=1+rnd()*r*1.7;PT.add({x,y,z:.4+rnd(),vx:Math.cos(a)*q,vy:Math.sin(a)*q+1.6,k:1,s:.4+rnd()*.5,gr:1.5,c:pick([SMK,lin_sm]),a:.7,l:.7+rnd()*.7,dr:3.5,r:rnd()*6,vr:rnd()-.5})}this.spark(x,y,22,GOLD,13)},
 splash(x,y,v){const k=clamp(v/16,.4,1.4),c=lin('#e8fbff');for(let i=0;i<14*k;i++){const a=PI/2+(rnd()-.5)*1.1,q=(3+rnd()*7)*k;PT.add({x:x+(rnd()-.5)*.4,y,z:.8,vx:Math.cos(a)*q,vy:Math.sin(a)*q,k:1,s:.07+rnd()*.13,c,l:.5+rnd()*.5,g:15,hd:1})}this.dust(x,y,5,c,2.5*k,{s:.4});PT.add({x,y:y+.05,z:.8,k:2,s:.3,st:3,gr:4,c,l:.7,a:.7})}
};
const FLC=['#ff7a1f','#ffb02e','#ff4a1a','#ffe07a'].map(lin),SMK=lin('#6a6470'),lin_sm=lin('#3c3a44'),lin_or=lin('#ff5a1f'),MATC=[['#a8703c','#7a4a28','#d29a5c'],['#8d929c','#6a6f7a','#b4b9c2'],['#e8b84a','#c98f2a','#f7dc8a'],['#d0392b','#2a2a30','#ffb347'],['#a5dcf5','#e8f8ff','#7fc4ea']].map(a=>a.map(lin));
const CLV=lin('#ff8a2a');
// ---- weather around the camera
const WTH=dt=>{const c=VW_.c,W=VW_.Wv||20,H=VW_.Hv*VW_.z,id=LAND.id,wd=U.wind.value,R=n=>{const k=n*dt;return(k|0)+(rnd()<k%1?1:0)},px=()=>c.x+(rnd()-.5)*W*1.25,py=k=>c.y+(k==null?rnd()-.5:k)*H;if(QUAL>2)return;
 if(id===0)for(let i=R(3);i--;)PT.add({x:px(),y:py(.1+rnd()*.5),z:-2-rnd()*7,vx:wd*.6+.4,vy:-.5,k:6,s:.09,c:pick(PETC),l:5,fi:1,hd:1,r:rnd()*6,vr:(rnd()-.5)*3,wf:.1,a:.9});
 if(id===1)for(let i=R(5);i--;)PT.add({x:px(),y:py(rnd()*.5-.25),z:-2-rnd()*8,vx:wd*1.6+2,vy:.1,k:3,st:9,s:.02,c:lin_ds,l:2.2,fi:1,hd:1,a:.5});
 if(id===2)for(let i=R(4);i--;)PT.add({x:px(),y:py(rnd()-.5),z:-1-rnd()*6,vx:.5,vy:.25,k:0,s:.05+rnd()*.05,c:WHT,l:3,fi:1,ad:1,a:.7});
 if(id===3)for(let i=R(26);i--;)PT.add({x:px()-wd*2,y:py(.35+rnd()*.35),z:2-rnd()*10,vx:wd*.8+(rnd()-.5)*.5,vy:-1.3-rnd()*1.1,k:1,s:.03+rnd()*.045,c:WHT,l:H/2,fi:1,hd:1,a:.9});
 if(id===4)for(let i=R(1.6);i--;)PT.add({x:px(),y:py(-.4+rnd()*.5),z:-3-rnd()*5,vx:wd*.3,vy:.9,k:1,s:.3,gr:2.6,c:lin('#e8dccb'),a:.32,l:3,fi:1,r:rnd()*6});
 if(id===5){for(let i=R(11);i--;)PT.add({x:px(),y:py(rnd()-.6),z:1-rnd()*9,vx:wd*.5,vy:.7+rnd()*1.3,k:0,s:.05+rnd()*.05,c:pick(FLC),l:3,fi:1,ad:1,a:.95})}};
const PETC=['#fff4d6','#ffd9e2','#dff0a8'].map(lin),lin_ds=lin('#ffe2b0');
