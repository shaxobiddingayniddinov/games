// ================= CARD ART: 36 real playing cards and the backs, drawn once into one big sheet =================
// a card = suit*9 + rank. suits: spades, hearts, clubs, diamonds; ranks: 6 7 8 9 J Q K 10 A
// colours of a suit: [deep, main, light, glow]
const SU=[['#0e1217','#1c232c','#8fa3b8','#b8d0ea'],['#7d1218','#c4242b','#ff8a80','#ff6a5e'],['#0c1a14','#17302a','#86c2a0','#9ae6b8'],['#8a2a10','#cf4a1c','#ffb27a','#ffa25a']],GOLD='#e9bd5b',CREAM='#fbf4e4',INK='#14100c',PAPER='#fdf9ee';
const RK=['6','7','8','9','J','Q','K','10','A'],SG_=['♠','♥','♣','♦'],PTS=[0,0,0,0,2,3,4,10,11],suOf=c=>c/9|0,rkOf=c=>c%9,ptOf=c=>c<0?0:PTS[c%9],cName=c=>RK[c%9]+SG_[c/9|0],redS=s=>s%2===1;
const mixc=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const PA=s=>new Path2D(s),rrP=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p},circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,TAU);return p};
const c3=(x,y,r)=>`M${x-r},${y}a${r},${r} 0 1 0 ${r*2},0a${r},${r} 0 1 0 ${-r*2},0Z`;
const ISVG=['M0,-50C7,-29 46,-9 46,17C46,32 35,40 23,40C14,40 7,36 4,30C5,40 9,46 18,50H-18C-9,46 -5,40 -4,30C-7,36 -14,40 -23,40C-35,40 -46,32 -46,17C-46,-9 -7,-29 0,-50Z','M0,46C-10,30 -47,8 -47,-19C-47,-36 -34,-46 -21,-46C-10,-46 -3,-39 0,-30C3,-39 10,-46 21,-46C34,-46 47,-36 47,-19C47,8 10,30 0,46Z',c3(0,-26,22)+c3(-25,10,22)+c3(25,10,22)+'M-9,-10H9V14H-9Z M-4,4H4C4,28 8,43 19,50H-19C-8,43 -4,28 -4,4Z','M0,-50C8,-32 22,-14 38,0C22,14 8,32 0,50C-8,32 -22,14 -38,0C-22,-14 -8,-32 0,-50Z'],ICP=ISVG.map(s=>PA(s));
// one stroke of the pen goes to the picture and to the shine mask (m = how much it shines)
function pen(a,b){const q={g(x,y,s,r,f){for(const c of[a,b]){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,s)}f(q);a.restore();b.restore()},f(p,col,m,al,rule){a.globalAlpha=al==null?1:al;a.fillStyle=col;a.fill(p,rule||'nonzero');a.globalAlpha=1;b.globalAlpha=al==null?1:al;b.fillStyle=`rgb(${(m||0)*255|0},0,0)`;b.fill(p,rule||'nonzero');b.globalAlpha=1},s(p,col,lw,m,al){for(const[c,k]of[[a,col],[b,`rgb(${(m||0)*255|0},0,0)`]]){c.globalAlpha=al==null?1:al;c.strokeStyle=k;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke(p);c.globalAlpha=1}},
 // letters always in the middle of (x, y). sx = how wide
 t(s,x,y,sz,col,sx,m){for(const[c,k]of[[a,col],[b,`rgb(${(m||0)*255|0},0,0)`]]){c.save();c.translate(x,y);c.scale(sx||1,1);c.font=`900 ${sz}px BC,Georgia,serif`;c.textAlign='left';c.textBaseline='alphabetic';const z=c.measureText(s);c.fillStyle=k;c.fillText(s,-(z.actualBoundingBoxRight-z.actualBoundingBoxLeft)/2,(z.actualBoundingBoxAscent-z.actualBoundingBoxDescent)/2);c.restore()}},
 lg(x0,y0,x1,y1,...st){const g=a.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g},rg(x,y,r0,r1,...st){const g=a.createRadialGradient(x,y,r0,x,y,r1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g},a,b};return q}
// the sign of the game: the head of the goat
function goatSign(q,c,c2,m){for(const k of[1,-1]){q.a.save();q.b.save();q.a.scale(k,1);q.b.scale(k,1);q.s(PA('M8,-17C13,-42 37,-42 40,-22C41,-11 33,-5 26,-10'),c,7.5,m);q.f(PA('M12,-11C22,-13 31,-8 35,-1C26,3 18,1 12,-3Z'),c,m);q.a.restore();q.b.restore()}q.f(PA('M-14,-13C-16,4 -10,20 -6,27C-3,32 3,32 6,27C10,20 16,4 14,-13C9,-21 -9,-21 -14,-13Z'),c,m);q.f(PA('M-5,32C-3,38 -2,44 1,50C3,44 5,38 5,32Z'),c,m);for(const k of[-1,1])q.f(rrP(k*6.2-2.6,-5,5.2,4,1.6),c2,0);q.s(PA('M-4,20C-2,23 2,23 4,20'),c2,2.2,0)}
const IMG={};// portraits of the heroes, needed for J Q K
const COURT=[['coon','owl','wolf'],['cock','cat','stag'],['goat','sheep','bear'],['hare','fox','boar']];
const loadImgs=()=>Promise.all(COURT.flat().map(id=>new Promise(r=>{const i=new Image();i.onload=()=>{IMG[id]=i;r()};i.onerror=()=>r();i.src='h/'+id+'c.webp?v=1'})));
const PIP={6:[[0,0],[1,0],[0,.5],[1,.5],[0,1],[1,1]],7:[[0,0],[1,0],[0,.5],[1,.5],[0,1],[1,1],[.5,.25]],8:[[0,0],[1,0],[0,.5],[1,.5],[0,1],[1,1],[.5,.25],[.5,.75]],9:[[0,0],[1,0],[0,.333],[1,.333],[0,.667],[1,.667],[0,1],[1,1],[.5,.5]],10:[[0,0],[1,0],[0,.333],[1,.333],[0,.667],[1,.667],[0,1],[1,1],[.5,.167],[.5,.833]]};
function drawFace(a,b,c){const q=pen(a,b),s=suOf(c),r=rkOf(c),k=RK[r],C=SU[s][1],suit=(x,y,z,up,col)=>q.g(x,y,z,up?0:PI,()=>q.f(ICP[s],col||C,.04));
 q.f(rrP(0,0,256,384,0),q.lg(0,0,0,384,'#fffdf5','#f6efdf'),.03);q.s(rrP(5,5,246,374,17),'#d8cbb0',1.6,.1,.8);
 if(PIP[k]){for(const[x,y]of PIP[k])suit(94+x*68,86+y*212,.50,y<=.5)}
 else if(k==='A'){q.g(128,192,1,0,()=>{q.s(circ(0,0,92),GOLD,2,.5,.65);q.s(circ(0,0,86),GOLD,1,.5,.5);for(let i=0;i<28;i++){const t=i/28*TAU;q.f(circ(cos(t)*89,sin(t)*89,1.8),GOLD,.5)}});suit(128,190,1.42,1);q.g(128,s===0?200:s===2?186:s===1?178:190,s===2?.62:.60,0,()=>{if(s===2)q.g(0,8,.62,0,()=>goatSign(q,'#e9d8a8',C,.5));else q.g(0,0,.86,0,()=>goatSign(q,'#e9d8a8',C,.5))})}
 else{const id=COURT[s][r-4],im=IMG[id],red=redS(s),T=red?['#f8dfd0','#efc3b0']:['#dfe9e3','#b9cdc4'],x0=58,y0=30,W0=140,H0=324,hf=H0/2;
  q.f(rrP(x0,y0,W0,H0,10),T[0],.02);for(const u of[0,1])q.g(128,192,1,u*PI,()=>{for(const g of[a,b]){g.save();g.beginPath();g.roundRect(-W0/2,-hf,W0,hf,[10,10,0,0]);g.clip()}
   // rays behind the head
   for(let i=0;i<15;i++){const t=PI+(i+.5)/15*PI,d=.055;q.f(PA(`M0,-34L${cos(t-d)*260},${sin(t-d)*260-34}L${cos(t+d)*260},${sin(t+d)*260-34}Z`),T[1],0,.75)}
   if(im)a.drawImage(im,-76,-hf+1,152,152);else q.t(k,0,-hf/2,90,C);
   for(const g of[a,b])g.restore();suit(W0/2-20,-hf+22,.24,1)});
  // the belt in the middle
  q.f(rrP(x0,183,W0,18,0),C,.05);for(const y of[183,201])q.s(PA(`M${x0},${y}H${x0+W0}`),GOLD,2.4,.6);for(let i=0;i<7;i++)q.g(68+i*20,192,.13,0,()=>q.f(ICP[3],GOLD,.6));
  q.s(rrP(x0,y0,W0,H0,10),C,3,.05);q.s(rrP(x0-3.5,y0-3.5,W0+7,H0+7,13),GOLD,2,.6)}
 for(const u of[0,PI])q.g(u?256:0,u?384:0,1,u,()=>{q.t(k,k==='10'?34:32,42,k==='10'?52:56,C,k==='10'?.80:1);q.g(32,93,.40,0,()=>q.f(ICP[s],C,.04))})}
// ---- backs: [colour, second, line, pattern]
const BACKS={red:['#8e1f27','#a4303a','#f3dfb4',0],green:['#174a37','#215f48','#ecdcae',0],navy:['#1b2f52','#284170','#e9d9ae',1],black:['#1a1a1c','#2b2b30','#e2b85c',2],wine:['#571a2c','#6d2539','#ecd2a2',3],teal:['#0f5560','#176b78','#f0e2bc',4],rust:['#a2481c','#bb5a2a','#ffe9c0',1],cream:['#e6d8b8','#d6c49c','#7c1f26',3],plaid:['#1f4a3a','#8e2a2a','#ead9a8',5],stripe:['#24365c','#f0e4c6','#a4303a',6],steel:['#4a5663','#5d6b7a','#f2ead6',4],gold:['#9a6d1e','#b98a32','#fff0c4',2]};
function drawBack(a,b,n){const q=pen(a,b),[c0,c1,c2,k]=BACKS[n]||BACKS.red;q.f(rrP(0,0,256,384,0),PAPER,.04);const P=rrP(14,14,228,356,12);q.f(P,c0,.05);for(const c of[a,b]){c.save();c.clip(P)}
 if(k===0)for(let y=-1;y<19;y++)for(let x=-1;x<13;x++)q.f(PA(`M${x*22+(y%2?11:0)+7},${y*22-4}l10,15l-10,15l-10,-15Z`),c1,.1);
 if(k===1)for(let y=0;y<16;y++)for(let x=0;x<11;x++)q.g(x*26+(y%2?13:0),y*25+8,.17,0,()=>q.f(ICP[(x+y)%4],c1,.12));
 if(k===2){for(let y=0;y<13;y++)for(let x=0;x<9;x++)for(const r of[17,11,5])q.s(circ(x*34+(y%2?17:0),y*32,r),c1,2.2,.2)}
 if(k===3){const p=new Path2D();for(let y=-2;y<26;y++){p.moveTo(-8,y*17);for(let x=0;x<17;x++)p.lineTo(x*17,y*17+(x%2?17:0))}q.s(p,c1,5,.1)}
 if(k===4){for(let y=0;y<24;y++)for(let x=0;x<10;x++)q.f(PA(`M${x*30+(y%2?15:0)-15},${y*18}a15,15 0 0 1 30,0l-4,0a11,11 0 0 0 -22,0Z`),c1,.12)}
 if(k===5){for(let i=0;i<8;i++){q.f(rrP(i*44-6,0,16,384,0),c1,.05,.5);q.f(rrP(0,i*56-10,256,16,0),c1,.05,.5);q.f(rrP(i*44+17,0,2.4,384,0),c2,.2,.55);q.f(rrP(0,i*56+14,256,2.4,0),c2,.2,.55)}}
 if(k===6)for(let i=0;i<9;i++)q.f(rrP(i*28+7,0,12,384,0),c1,.05);
 a.restore();b.restore();
 q.s(rrP(22,22,212,340,8),c2,2.6,.5);q.s(rrP(28,28,200,328,5),c2,1,.5,.8);for(const[x,y]of[[40,40],[216,40],[40,344],[216,344]])q.g(x,y,.16,0,()=>q.f(ICP[3],c2,.5));
 q.g(128,192,1,0,()=>{const e=new Path2D();e.ellipse(0,0,64,78,0,0,TAU);q.f(e,c0,.05);q.s(e,c2,3.4,.6);const e2=new Path2D();e2.ellipse(0,0,57,71,0,0,TAU);q.s(e2,c2,1.2,.5,.8);q.g(0,-2,1.06,0,()=>goatSign(q,k===6?'#a4303a':c2,c0,.5))})}
const BKN=Object.keys(BACKS),CELLN=36,bkCell=n=>CELLN+Math.max(0,BKN.indexOf(n));
