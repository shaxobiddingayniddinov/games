// ================= WHAT STANDS BY THE ROAD =================
function dress(T,seed,leg){const r=rng(seed*91+7);T.piles=[];T.props=[];T.solids=[];T.evs=[];const ri=leg?leg.ri:0;const pc=T.pcs.filter(q=>!q.lead);
 const at=(z,d)=>{const s=T.l(T.S,z),x=T.rx(z)+d*Math.sqrt(1+s*s);return[x,T.gh(x,z,1),z]};
 const pile=(k,z,d,n,c)=>T.piles.push({k,z,d,n,c}),rock=(z,d,s)=>{const[x,y]=at(z,d);T.solids.push({x,y:y+s*.25,z,r:s,k:'rock',s,a:r()*6});};
 pc.forEach((q,j)=>{const L=q.L,z=t=>q.z0+L*t;
  if(q.k==='pass')for(let i=0;i<9;i++)rock(z((i+.3+r()*.5)/9),(r()<.5?-1:1)*(5.0+r()*2.2),.5+r()*.7);
  if(q.k==='foot'){for(let i=0;i<6;i++)rock(z((i+.3+r()*.5)/6),(r()<.5?-1:1)*(5.6+r()*3),.45+r()*.8);pile('log',z(.62),4.4,5)}
  if(q.k==='steppe'){pile('log',z(.34),j%2?-4.6:4.6,6);pile('melon',z(.68),j%2?5.0:-5.0,6,1);if(j>4)pile('hay',z(.85),-4.6,3)}
  if(q.k==='wash'){for(let i=0;i<5;i++)rock(z((i+.4)/5),(r()<.5?-1:1)*(6+r()*3),.4+r()*.5)}
  if(q.k==='ford'){pile('log',z(.93),5.2,4);for(let i=0;i<6;i++)rock(z(.3+i*.09),(i%2?-1:1)*(6.4+r()*3),.4+r()*.5)}
  if(q.k==='gap'){pile('chili',q.z0+16,-4.3,1,1);pile('log',q.z0+14,4.4,3)}
  if(q.k==='climb'){pile('log',z(.12),-4.6,5);pile('log',z(.66),4.5,4);for(let i=0;i<7;i++)rock(z((i+.3+r()*.5)/7),(r()<.5?-1:1)*(5.3+r()*2.4),.5+r()*.8)}
   if(q.k==='dunes'){pile('log',z(.4),j%2?4.8:-4.8,5);if(r()<.6)pile('hay',z(.7),-4.8,3)}
  if(q.k==='serp'){for(let i=0;i<8;i++)rock(z((i+.3+r()*.5)/8),(r()<.5?-1:1)*(5.4+r()*2.4),.5+r()*.7);pile('log',z(.5),4.9,4)}
  if(q.k==='gorge'){for(let i=0;i<8;i++)rock(z((i+.3+r()*.5)/8),(r()<.5?-1:1)*(4.9+r()*2),.5+r()*.9);if(j>1)pile('log',z(.4),-4.5,4)}
  if(q.k==='mesa'){for(let i=0;i<6;i++)rock(z((i+.3+r()*.5)/6),(r()<.5?-1:1)*(5.4+r()*3),.5+r()*.8);pile('log',z(.7),4.7,5)}
  if(q.k==='oasis'){pile('log',z(.3),4.9,6);pile(pick2(leg.R.or,r)==='ice'?'melon':'melon',z(.6),-5.0,6,1)}
  if(q.k==='wood'){pile('log',z(.25),4.8,6);if(r()<.6)pile('log',z(.75),-4.8,5);for(let i=0;i<4;i++)rock(z((i+.3+r()*.5)/4),(r()<.5?-1:1)*(6+r()*3),.4+r()*.5)}
  if(q.k==='mud'){pile('log',z(.88),5.0,4)}
  if(q.k==='drift'){pile('log',z(.45),4.9,5);for(let i=0;i<4;i++)rock(z((i+.3+r()*.5)/4),(r()<.5?-1:1)*(6+r()*3),.4+r()*.6)}
  if(q.k==='ice'){if(r()<.7)pile('log',z(.10),5.4,4)}
  if(q.k==='ridge'){pile('log',z(.5),4.5,4)}
  if(q.k==='flat'){pile('log',z(.3),j%2?7.2:-7.2,6);if(r()<.6)pile('salt',z(.65),7.2,4,1)}
  if(q.k==='brine'){pile('log',z(.92),6.1,4)}
  if(q.k==='coast'){pile('log',z(.35),4.7,5);for(let i=0;i<5;i++)rock(z((i+.3+r()*.5)/5),5.6+r()*3,.5+r()*.8)}
  if(q.k==='beach'){pile('log',z(.5),5.5,6);if(r()<.5)pile('crate',z(.8),-5.6,2,1)}});
 if(!leg)return T;
 // a lost load lies by the road now and then: worth a stop
 if(leg.n>1&&r()<.55){const q=pc[2+(r()*(pc.length-4)|0)];if(q.k!=='gap'&&q.k!=='ford')pile(pick2(leg.R.mk.filter(k=>k!=='hay'&&k!=='ice'),r),q.z0+q.L*.55,-(q.w+.5),2,1)}
 // where something happens: spread over the road, away from water, holes and piles
 const L=T.len-140,n=leg.ev.length;leg.ev.forEach((k,i)=>{let z=0;for(let c=0;c<14;c++){z=110+(L-150)*((i+.2+r()*.6)/n);const q=T.pcs.find(q=>z<q.z1);if(k==='gust'||k==='crow'||k==='bolt'||!/gap|ford|town/.test(q.k)&&!T.piles.some(p=>abs(p.z-z)<13)&&!T.solids.some(o=>k==='tree'&&abs(o.z-z)<2.5&&abs(T.side(o.x,o.z))<5.4))break}T.evs.push({k,z,sd:r()<.5?-1:1})});T.evs.sort((a,b)=>a.z-b.z);return T}
// ---- boxes on the bed: rows from the back, then one more floor
function pack(list){const o=[],S=list.map(k=>{const K=KN[k],d=K.d;return K.s==='o'?{k,x:d[0],z:d[0],y:d[0]}:K.s==='c'?(k==='rug'||k==='silk'?{k,x:d[1],z:d[0],y:d[1],ya:PI/2}:{k,x:d[0],z:d[1],y:d[1]}):{k,x:d[0],z:d[2],y:d[1]}}).sort((a,b)=>(b.k==='statue')-(a.k==='statue')||(b.k==='salt'||b.k==='oil')-(a.k==='salt'||a.k==='oil')||b.z*b.x*b.y-a.z*a.x*a.y);
 const G=.035,tops=[];const hAt=(x,z,a,b)=>{let h=0;for(const t of tops)if(abs(t.x-x)<t.a+a-.01&&abs(t.z-z)<t.b+b-.01)h=Math.max(h,t.h);return h};
 for(const q of S){let best=null;for(let z=-2.68+q.z;z<=-.62-q.z+.01;z+=.09)for(let x=.98-q.x;x>=-.98+q.x-.01;x-=.09){if(z+q.z>-1.38&&abs(x)-q.x<.42)continue;if(x-q.x<-.42&&z+q.z>-.70)continue;const h=hAt(x,z,q.x+G,q.z+G),sc=h*3.2+(z+2.6)*.35+abs(x)*.05+(h>.55?(h-.55)*5:0);if(!best||sc<best.s)best={s:sc,x,z,h}}
  if(!best)best={x:0,z:-1.9,h:.6};tops.push({x:best.x,z:best.z,a:q.x,b:q.z,h:best.h+q.y*2});o.push([q.k,best.x,BED+.02+best.h+q.y,best.z,q.ya||0])}return o}

