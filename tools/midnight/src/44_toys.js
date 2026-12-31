// ================= TOYS: wind-up figures at the cannon, the clock at the end, the mouse behind the chain, guardians =================
// b body, l belly, e ears, h hat
const TOYS=[{id:'tock',n:'Tock',p:0,b:'#d8452c',l:'#f6dfb8',e:'fox',h:''},{id:'moss',n:'Moss',p:900,b:'#4c9a3f',l:'#e6f0b8',e:'horn',h:'leaf'},{id:'nib',n:'Nib',p:1400,b:'#8892a4',l:'#f3f3f3',e:'mouse',h:'cap'},{id:'brine',n:'Brine',p:1900,b:'#2a86c4',l:'#ffd9a8',e:'fin',h:'sail'},{id:'puck',n:'Puck',p:2400,b:'#1f2436',l:'#ffffff',e:'none',h:'scarf'},{id:'ember',n:'Ember',p:3000,b:'#e8842a',l:'#fff0c4',e:'cat',h:'gogg'},{id:'hoot',n:'Hoot',p:3600,b:'#7a5236',l:'#f0d9b0',e:'owl',h:'top'},{id:'regal',n:'Regal',p:5000,b:'#6a3ab8',l:'#ffe6a0',e:'bear',h:'crown'}],TBY=Object.fromEntries(TOYS.map(t=>[t.id,t]));
// looks along +x, z is up
function toyMesh(id){const t=TBY[id]||TOYS[0],G=new T3.Group(),H=new Heap();
 // turning plate and the rails that hold the marble
 H.add(disc(.98,.16,.05,48),TM(0,0,.08),'#d9a04a','br').add(tor(.86,.04,8,44),TM(0,0,.17),'#f6cf84','br');for(let i=0;i<8;i++){const a=i/8*TAU+.39;H.add(sph(.05,8,6),TM(Math.cos(a)*.74,Math.sin(a)*.74,.17),'#8a5a24','br')}
 for(const s of[-1,1]){H.add(box(.62,.09,.16),TM(.78,s*.40,.26),'#f0bd66','br').add(sph(.085,10,8),TM(1.10,s*.40,.28),'#f6cf84','br')}H.add(cyl(.30,.34,.10,24),TM(.62,0,.18),'#8a5a24','br').add(tor(.30,.045,8,26),TM(-.66,0,.24),'#f0bd66','br');
 // body: one round drop, big eyes, a small round mouth
 const b=t.b,l=t.l,z=.60;const B=new Heap();B.add(sph(.55,28,20),TM(-.08,0,z,0,0,0,.94,1,.96),b,'en').add(sph(.40,22,16),TM(.10,0,z-.05,0,0,0,.98,.96,.98),l,'en');
 for(const s of[-1,1]){B.add(sph(.20,20,16),TM(.20,s*.205,z+.31),'#ffffff',[.08,0,.05]).add(sph(.125,16,12),TM(.285,s*.195,z+.375),'#14100e',[.05,0,0]).add(sph(.042,8,6),TM(.345,s*.195-.045,z+.47),'#ffffff',[.1,0,.8]);
  // hands on the levers
  B.add(sph(.115,12,9),TM(.42,s*.47,z-.16),b,'en')}
 B.add(tor(.062,.028,8,16),TM(.445,0,z+.10,0,PI/2-.55,0),'#3a1410','wo').add(sph(.055,10,8),TM(.43,0,z+.09),'#5a1a14','ma');
 // key in the back
 B.add(cyl(.045,.045,.30,10).rotateY(PI/2),TM(-.72,0,z),'#e8b45a','br');for(const s of[-1,1])B.add(tor(.11,.035,8,18),TM(-.88,s*.12,z,0,PI/2,0),'#f3c878','br');
 const ear=(f)=>{for(const s of[-1,1])f(s)};
 switch(t.e){case'fox':case'cat':ear(s=>{B.add(new T3.ConeGeometry(.17,.36,4).rotateX(PI/2),TM(-.16,s*.34,z+.50,-s*.35,-.12,PI/4),b,'en').add(new T3.ConeGeometry(.09,.22,4).rotateX(PI/2),TM(-.11,s*.335,z+.50,-s*.35,-.12,PI/4),l,'en')});break;
  case'mouse':ear(s=>B.add(disc(.24,.09,.04,24),TM(-.20,s*.40,z+.44,-s*.5,.5,0),b,'en').add(disc(.15,.10,.03,20),TM(-.18,s*.40,z+.46,-s*.5,.5,0),'#f0a8a0','en'));break;
  case'bear':ear(s=>B.add(sph(.16,14,10),TM(-.18,s*.38,z+.42),b,'en').add(sph(.09,10,8),TM(-.11,s*.38,z+.48),l,'en'));break;
  case'horn':ear(s=>B.add(new T3.ConeGeometry(.08,.30,8).rotateX(PI/2),TM(-.12,s*.26,z+.56,-s*.4,-.3,0),'#f2e2b0','en'));break;
  case'fin':B.add(ext([[-.34,0],[.10,0],[-.30,.40]],.05,.02),TM(-.08,.03,z+.42,PI/2,0,0),'#f28a3c','en');ear(s=>B.add(sph(.18,12,8),TM(-.12,s*.56,z,0,0,s*.5,1,.32,.6),'#f28a3c','en'));break;
  case'owl':ear(s=>B.add(new T3.ConeGeometry(.10,.30,4).rotateX(PI/2),TM(-.02,s*.36,z+.50,-s*.7,.1,0),'#5a3a24','en').add(tor(.22,.035,8,22),TM(.24,s*.205,z+.33,0,.75,0),'#f0b04a','br'));B.add(new T3.ConeGeometry(.07,.20,8).rotateZ(-PI/2),TM(.50,0,z+.17,0,.4,0),'#f0a030','en');break}
 switch(t.h){case'leaf':B.add(sph(.20,12,8),TM(-.10,.05,z+.60,0,.2,.6,1.3,.55,.18),'#8ed04a','wo');break;
  case'cap':B.add(sph(.34,20,10),TM(-.18,0,z+.36,0,-.35,0,1,1,.62),'#c23a34','wo').add(sph(.06,8,6),TM(-.27,0,z+.60),'#f3d36a','br');break;
  case'sail':B.add(cyl(.32,.29,.14,24),TM(-.20,0,z+.50,0,-.4,0),'#fbfbf6','wo').add(cyl(.33,.33,.05,24),TM(-.17,0,z+.43,0,-.4,0),'#1f4f9a','wo');break;
  case'scarf':B.add(tor(.47,.09,8,28),TM(-.02,0,z-.22),'#e23c30','ma').add(box(.46,.15,.05),TM(-.62,.24,z-.28,0,.2,-.5),'#e23c30','ma').add(sph(.07,8,6),TM(.50,0,z+.13,0,0,0,1.6,1,.8),'#f5a030','en');break;
  case'gogg':B.add(tor(.50,.035,6,30),TM(-.12,0,z+.30,0,-.35,0),'#5a3420','wo');ear(s=>B.add(tor(.14,.04,8,20),TM(-.16,s*.18,z+.55,0,-.2,0),'#e8b45a','br').add(sph(.12,12,8),TM(-.16,s*.18,z+.54,0,0,0,1,1,.35),'#8fe0ff',[.04,0,.25]));break;
  case'top':B.add(disc(.34,.05,.02,26),TM(-.20,0,z+.46,0,-.35,0),'#22222a','wo').add(cyl(.22,.20,.30,22),TM(-.26,0,z+.62,0,-.35,0),'#22222a','wo').add(cyl(.215,.21,.07,22),TM(-.225,0,z+.52,0,-.35,0),'#c23a34','wo');break;
  case'crown':{const q=new Heap();q.add(cyl(.24,.22,.12,20),TM(0,0,0),'#ffcf62','go');for(let i=0;i<7;i++){const a=i/7*TAU;q.add(new T3.ConeGeometry(.055,.16,5).rotateX(PI/2),TM(Math.cos(a)*.22,Math.sin(a)*.22,.12),'#ffcf62','go').add(sph(.035,7,5),TM(Math.cos(a)*.22,Math.sin(a)*.22,.21),'#ff5a6a',[.1,0,.4])}B.put(q,TM(-.20,0,z+.50,0,-.35,0));break}}
 const base=H.mesh(),body=B.mesh();G.add(base,body);G.body=body;return G}
// the clock at the end of the groove: hands go to twelve while the chain comes near
function clockMesh(w){const G=new T3.Group(),H=new Heap(),me=WO[w].me;H.add(disc(1.02,.16,.05,48),TM(0,0,.08),me,'br').add(cyl(.86,.86,.02,44),TM(0,0,.165),w===5?'#1b2350':'#f8f0dc','en').add(tor(.90,.055,10,48),TM(0,0,.17),me,'br');for(let i=0;i<12;i++){const a=i/12*TAU;H.add(box(i%3?.035:.06,i%3?.11:.17,.02),TM(Math.cos(a)*.72,Math.sin(a)*.72,.18,0,0,a-PI/2),i===3?'#d8261c':w===5?'#ffce6a':'#2a1c12','ma')}G.add(H.mesh());
 const hd=(l,wd,c)=>{const q=new Heap();q.add(ext([[-wd,-.12],[wd,-.12],[wd*.7,l*.8],[0,l],[-wd*.7,l*.8]],.02,.008),TM(0,0,0),c,'st');const m=q.mesh(0);m.position.z=.20;return m};G.h1=hd(.40,.055,'#20222c');G.h2=hd(.64,.036,'#20222c');G.h2.position.z=.23;const K=new Heap();K.add(sph(.07,12,8),TM(0,0,.25),me,'br');G.add(G.h1,G.h2,K.mesh(0));
 // the hole where the marbles fall in
 const O=new Heap();O.add(cyl(.46,.46,.02,32),TM(0,0,.0),'#070504',[.9,0,0]).add(tor(.47,.07,10,36),TM(0,0,.02),me,'br');G.hole=O.mesh();G.add(G.hole);return G}
// a wind-up mouse that pushes the chain
function mouseMesh(){const H=new Heap();H.add(sph(.34,18,14),TM(0,0,.10,0,0,0,1.15,.92,.95),'#9aa2b2','en').add(sph(.21,16,12),TM(.27,0,.14),'#aab2c2','en');for(const s of[-1,1])H.add(disc(.13,.05,.02,18),TM(.20,s*.19,.30,-s*.4,.4,0),'#f2a8a0','en').add(sph(.045,8,6),TM(.40,s*.09,.25),'#15110f','en');H.add(sph(.045,8,6),TM(.48,0,.14),'#e2564a','en').add(cyl(.025,.025,.2,8).rotateY(PI/2),TM(-.42,0,.16),'#e8b45a','br').add(tor(.09,.03,7,14),TM(-.52,.09,.16,0,PI/2,0),'#f3c878','br').add(tor(.09,.03,7,14),TM(-.52,-.09,.16,0,PI/2,0),'#f3c878','br');return H.mesh()}
// mouth of a tunnel
function mouthGeo(H,x,y,a,w){const me=WO[w].me,q=new Heap();q.add(tor(.50,.10,8,22,PI).rotateX(PI/2),TM(0,0,-.04,0,0,PI/2),me,'br').add(sph(.50,18,12),TM(-.02,0,-.06,0,0,0,.9,.98,.96),['#6a3a1c','#7c7f6a','#5c7382','#a9cbe4','#5a3a30','#27316e'][w],w===3?'en':'wo').add(cyl(.42,.42,.02,22).rotateY(PI/2),TM(.05-.0,0,-.03),'#050404','ma');H.put(q,TM(x,y,0,0,0,a))}
// ---- guardians: a round head of a big machine. look 0..5
function bossMesh(w){const G=new T3.Group(),B=new Heap(),me=WO[w].me;const C=['#b5472a','#6f8f3a','#d8402e','#e9f2fb','#4a4a50','#2a2f6a'][w],D=['#f0c070','#c9c39a','#ffd9a8','#8fc4ea','#d9743a','#ffce6a'][w];
 B.add(disc(1.35,.2,.06,52),TM(0,0,.10),me,'br').add(tor(1.2,.06,8,50),TM(0,0,.2),D,'br');for(let i=0;i<12;i++){const a=i/12*TAU;B.add(sph(.07,8,6),TM(Math.cos(a)*1.28,Math.sin(a)*1.28,.2),me,'br')}
 G.add(B.mesh());const F=new T3.Group();G.add(F);G.face=F;const H=new Heap();H.add(sph(.98,34,24),TM(0,0,.62,0,0,0,1,1,.92),C,w===1?'ma':w===4?'ir':'en');
 if(w===0){H.add(new T3.ConeGeometry(.20,.55,4).rotateX(PI),TM(0,-.30,1.42,.95,0,0),'#f3a62c','en');for(let i=0;i<5;i++)H.add(sph(.16,8,6),TM((i-2)*.17,.86+(i%2)*.10,1.0-abs(i-2)*.05,-.5,0,(i-2)*-.3,.5,1.9,.35),'#e8743a','wo')}
 if(w===1){for(let i=0;i<26;i++){const a=i/26*TAU,r=.80+(i%3)*.08;H.add(sph(.17+(i%4)*.03,8,6),TM(Math.cos(a)*r,Math.sin(a)*r,.65+(i%2)*.22),['#5e8a2a','#7faa3a','#48701f'][i%3],'ma')}H.add(sph(.30,14,10),TM(.35,.62,1.25,0,0,0,1.2,1,.6),'#c23a34','en').add(sph(.06,7,5),TM(.42,.6,1.44),'#fff','en').add(sph(.05,7,5),TM(.22,.68,1.42),'#fff','en')}
 if(w===2){for(const s of[-1,1]){H.add(sph(.36,18,12),TM(s*1.12,-.45,.62,0,0,s*.4,1,1.25,.7),C,'en').add(new T3.ConeGeometry(.16,.5,8),TM(s*1.02,-1.0,.62,0,0,PI+s*.25),'#f5b08a','en').add(new T3.ConeGeometry(.13,.42,8),TM(s*1.32,-.95,.62,0,0,PI-s*.2),'#f5b08a','en')}H.add(disc(.85,.10,.04,36),TM(0,.42,1.24,-.35,0,0),'#1d2433','wo').add(cyl(.52,.60,.32,30),TM(0,.50,1.42,-.35,0,0),'#1d2433','wo').add(tor(.58,.045,7,34),TM(0,.46,1.30,-.35,0,0),'#ffce6a','go')}
 if(w===3){for(let i=0;i<12;i++){const a=i/12*TAU;H.add(gemst(.10,.30+(i%3)*.16,i+2),TM(Math.cos(a)*.92,Math.sin(a)*.92,.55,-Math.sin(a)*1.15,Math.cos(a)*1.15,0),i&1?'#9fd8ff':'#d9f1ff',[.08,0,.15])}}
 if(w===4){for(let i=0;i<10;i++){const a=i/10*TAU;H.add(sph(.075,8,6),TM(Math.cos(a)*.88,Math.sin(a)*.88,1.02),'#d9743a','br')}for(const s of[-1,1])H.add(cyl(.15,.18,.55,14),TM(s*.62,.72,.95,-.5,s*.4,0),'#7c7069','ir').add(sph(.12,8,6),TM(s*.72,.86,1.18),'#ff6a1c','hot')}
 if(w===5){const q=new Heap();q.add(cyl(.62,.56,.22,30),TM(0,0,0),'#ffcf62','go');for(let i=0;i<9;i++){const a=i/9*TAU;q.add(new T3.ConeGeometry(.12,.36,6).rotateX(PI/2),TM(Math.cos(a)*.56,Math.sin(a)*.56,.24),'#ffcf62','go').add(sph(.07,8,6),TM(Math.cos(a)*.56,Math.sin(a)*.56,.45),i&1?'#ff4a5a':'#6fc0ff',[.08,0,.6])}H.put(q,TM(0,.40,1.32,-.45,0,0));for(let i=0;i<12;i++){const a=i/12*TAU;H.add(box(.04,.16,.03),TM(Math.cos(a)*.84,Math.sin(a)*.84,.98,-Math.sin(a)*.6,Math.cos(a)*.6,a-PI/2),'#ffce6a','go')}}
 F.add(H.mesh());
 // eyes: white, pupil and a lid that comes down when he is angry
 G.eyes=[];const one=w===3;for(const s of one?[0]:[-1,1]){const E=new T3.Group(),r=one?.46:.27;E.position.set(s*.36,one?-.02:.02,one?1.28:1.32);const W=new Heap();W.add(sph(r,22,16),TM(0,0,0),'#ffffff',[.08,0,.10]);E.add(W.mesh(0));const Q=new Heap();Q.add(sph(r*.60,18,12),TM(0,0,r*.52,0,0,0,1,1,.8),one?'#1f6cc8':w===4?'#ff7a1c':'#1a1412',w===4?[.3,0,1.2]:[.05,0,0]).add(sph(r*.30,12,8),TM(0,0,r*.90,0,0,0,1,1,.6),'#0a0808',[.05,0,0]).add(sph(r*.13,8,6),TM(-r*.2,r*.24,r*1.04),'#fff',[.1,0,1]);const pu=Q.mesh(0);E.add(pu);E.pu=pu;const K=new Heap();K.add(sph(r*1.10,18,10,0),TM(0,0,0,0,0,0,1,1,1),C,w===1?'ma':'en');const L=new Heap();{const g=new T3.SphereGeometry(r*1.10,18,8,0,TAU,0,PI*.38);L.add(g,TM(0,0,0,-.35,0,0),C,w===1?'ma':w===4?'ir':'en')}const lid=L.mesh(0);E.add(lid);E.lid=lid;lid.rotation.z=s*-.35;F.add(E);G.eyes.push(E)}
 // the heart: a door in the forehead, behind it red light
 const Z=new Heap();Z.add(cyl(.30,.30,.05,28),TM(0,0,0),'#ff2a12',[.4,0,3]).add(tor(.31,.06,8,28),TM(0,0,.02),me,'br');G.core=Z.mesh(0);G.core.position.set(0,-.62,1.06);G.core.rotation.x=.75;F.add(G.core);const Y=new Heap();Y.add(cyl(.29,.29,.06,28),TM(0,0,.05),D,'br').add(box(.40,.06,.05),TM(0,0,.10),me,'br');G.door=Y.mesh(0);G.core.add(G.door);return G}
