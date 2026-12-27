// ================= WHAT STANDS BY THE ROAD =================
function dress(T,seed){const r=rng(seed*91+7);T.piles=[];T.props=[];T.solids=[];const pc=T.pcs.filter(q=>!q.lead);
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
  if(q.k==='dunes'){pile('log',z(.4),4.8,5);pile('hay',z(.7),-4.8,3)}});return T}

