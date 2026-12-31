// ================= THE TRADE: cars, faults, prices, sellers, buyers. No pictures here =================
// cheap -> dear
const PRC={23:1800,26:2800,24:4800,25:5600,22:8600,27:26000,1:2200,9:2600,12:3000,8:3300,18:3800,10:4400,17:5200,11:6000,0:7800,13:9200,21:10500,14:12000,2:14500,3:19000,7:23000,15:28000,20:34000,19:45000,4:58000,16:72000,5:95000,6:160000,28:39000,29:29500,30:8200,31:16500,32:21500,33:62000,34:18500,35:9800,36:7000,37:240000,38:88000,39:125000,40:54000,41:4900,42:7400,43:2500,44:25000,45:11500,46:17500,47:33000,48:480000};
// rare cars never stand on the market: barns, the auction and special people have them
const RARE=[40,33,37,48],ORDB=Object.keys(PRC).map(Number).filter(m=>!RARE.includes(m)).sort((a,b)=>PRC[a]-PRC[b]);
const TAG={23:['family'],26:['family','work'],24:['work'],25:['work','off'],22:['sport','lux'],27:['sport','lux'],1:['family'],9:['city'],12:['work'],8:['work','family'],18:['city'],10:['family'],17:['city','family'],11:['family'],0:['sport','city'],13:['family','lux'],21:['city','eco'],14:['family'],2:['sport'],3:['sport'],7:['off','work'],15:['lux','family'],20:['eco','lux'],19:['eco','lux'],4:['sport','lux'],16:['off','lux'],5:['sport','lux'],6:['sport','lux'],28:['sport','lux'],29:['sport'],30:['work','city'],31:['work','lux'],32:['off','family'],33:['sport','lux'],34:['sport','city'],35:['city'],36:['sport','city'],37:['sport','lux'],38:['sport','lux'],39:['sport','lux'],40:['lux','sport'],41:['family','lux'],42:['family','lux'],43:['city'],44:['sport'],45:['off','work'],46:['sport'],47:['sport','lux'],48:['lux','sport']};
// parts of the motor: how much of the price they are, what they cost, how one hears them
const MP={bat:{w:.05,c:.022},plg:{w:.06,c:.018},flt:{w:.045,c:.012},blt:{w:.055,c:.02},rad:{w:.075,c:.032},brk:{w:.06,c:.028}},MPK=Object.keys(MP);
const COLS=['#e9ebec','#1a1c20','#8f969c','#b3231c','#1d4f8f','#e2a21a','#2f6a46','#6a7f94','#7a2430','#d9d2bd','#355f86','#a8572a'];
const PAINTS=['#f1f2f0','#15171b','#9aa1a8','#c31f1a','#f07a12','#f4c417','#1f8a4c','#0f8f9a','#1b5fd0','#22306e','#7a3fb8','#c9a96a'];
const FREEC=[0,1,2,3];
const r5=v=>{const k=v<5000?10:v<20000?50:v<60000?100:500;return Math.max(k,Math.round(v/k)*k)};
let CID=1;
// a used car. q = how bad it is, 0..1
function mkCar(m,seed,q,o){const r=rng(seed*7919+13),b=q==null?.3+r()*.5:q,c={id:0,m,s:seed,yr:+(/ (\d\d)$/.exec(CARS[m].nm)||[])[1]>25?1900+ +/(\d\d)$/.exec(CARS[m].nm)[1]:2026-Math.round(3+b*16+r()*4),kmr:Math.round((20+b*230+r()*60))*1000,col:pick2(COLS,r),age:clamp(b*.75+(r()-.5)*.35,.05,.95),dirt:clamp(.10+b*.50+(r()-.5)*.4,.08,.92),ru:[],dn:[],wh:[0,0,0,0].map(()=>clamp(1-b*.7-r()*.35,0,1)),mo:{},pd:0,sh:0,fil:[],pl:'',kn:{},up:{}};
 c.km=c.kmr;if(r()<.10+b*.22){c.km=Math.round(c.kmr*(.35+r()*.25)/1000)*1000;c.rol=1}
 const nr=b<.18?0:Math.round(b*5*r()+b*2.2),nd=b<.12?0:Math.round(b*4*r()+b*1.6);for(let i=0;i<nr;i++)c.ru.push({q:r(),w:'l',r:.12+r()*.20*(.6+b),h:1});for(let i=0;i<nr*.6;i++)c.ru.push({q:r(),w:'s',k:1,r:.016+r()*.012,h:1});for(let i=0;i<nd;i++)c.dn.push({q:r(),w:'b',f:3+r()*5*(.5+b),h:1});
 if(r()<.12+b*.35){const n=1+(r()<.35?1:0);for(let i=0;i<n;i++)c.fil.push({q:r(),w:'b'})}
 for(const k of MPK)c.mo[k]=r()<b*.52?0:1;c.pl=plateT(seed%99991+5);return Object.assign(c,o||{})}
// what is known: all = the truth, else only what the eye or the tools have found
const rustOf=c=>c.ru.reduce((a,q)=>a+(q.f?0:q.p?.5:1)*(q.k?.35:1)*q.h*(q.k?.5:Math.min(1,q.r/.2)),0),dentOf=c=>c.dn.reduce((a,q)=>a+q.h*q.f/8,0);
function pens(c,all){const o={};o.dirt=c.dirt*.05;o.rust=Math.min(.20,rustOf(c)*.034);o.dent=Math.min(.18,dentOf(c)*.050);o.paint=c.pd?0:c.age*.11;o.tyre=c.wh.reduce((a,w)=>a+(1-w),0)/4*.07;for(const k of MPK)o[k]=c.mo[k]>.5||!(all||c.kn[k])?0:MP[k].w;o.fil=all||c.kn.fil?c.fil.length*.055:0;return o}
const baseOf=(c,all)=>PRC[c.m]*(1-.30*clamp((all||c.kn.km?c.kmr:c.km)/320000,0,1));
const plus=c=>(c.sh?.035:0)+(c.pd?.05*(c.pq==null?1:c.pq):0)+(c.rim!=null?.03:0)+tunPlus(c);
function valOf(c,all){const p=pens(c,all);let s=0;for(const k in p)s+=p[k];return Math.max(PRC[c.m]*.18,baseOf(c,all)*(1-Math.min(.72,s)+plus(c)))}
const condOf=c=>{const p=pens(c,1);let s=0;for(const k in p)s+=p[k];return clamp(1-s/.62,0,1)};
const partCost=(c,k)=>r5(PRC[c.m]*MP[k].c+20),tyreCost=c=>r5(PRC[c.m]*.0075+18),paintCost=c=>r5(PRC[c.m]*.016+40);
// ---- levels of the business
const LVLS=[{n:'Street trader',x:0,m:8,t:.75},{n:'Yard owner',x:3,m:13,t:.7},{n:'Car dealer',x:8,m:20,t:.62},{n:'Known dealer',x:16,m:27,t:.55},{n:'Big dealer',x:28,m:34,t:.5},{n:'Car baron',x:44,m:40,t:.45},{n:'Legend of the market',x:64,m:45,t:.4}];
const lvOf=x=>{let l=0;while(l<LVLS.length-1&&x>=LVLS[l+1].x)l++;return l};
// things to buy for the yard
const SHOP={diag:{lv:1,c:900,n:'Scanner'},
 jet:{lv:1,c:700,n:'Strong water jet',mx:2,k:3.4},gun:{lv:1,c:900,n:'Wide spray gun',mx:2,k:3.6},ham:{lv:1,c:600,n:'Better hammer',mx:2,k:3.2},yard:{lv:0,c:900,n:'One more place',mx:6,k:2.05},sign:{lv:1,c:1200,n:'Sign at the road',mx:3,k:3},wash:{lv:2,c:3500,n:'Washer boy'},sale:{lv:3,c:9000,n:'Salesman'},tow:{lv:2,c:2800,n:'Tow truck'},body:{lv:4,c:16000,n:'Body master'}};
const upC=(S,k)=>{const q=SHOP[k],n=S.up[k]|0;return r5(q.c*Math.pow(q.k||1,n))},upMax=(S,k)=>(S.up[k]|0)>=(SHOP[k].mx||1);
const places=S=>2+(S.up.yard|0);
// ---- people

const WHO=['timur','marcus','leo','diego','viktor','aziza','zoe','amara','freya','yuki'],WOM=new Set(['aziza','zoe','amara','freya','yuki']);
const nameOf=(id,r)=>pick2(WOM.has(id)?['Emma','Grace','Olivia','Lucy','Sophie','Anna','Mila','Clara','Ruby','Nora','Hannah','Julia']:['Jack','Oliver','Henry','Marco','Felix','Sam','Luca','Oscar','Frank','Ivan','Tom','Kenji','Leon','Hugo','Walter','Diego'],r);
// how a seller is: honest tells the faults, sly hides them, hurry goes lower, proud hardly moves
const SELK={honest:{a:1.12,l:.88,p:5},sly:{a:1.34,l:.90,p:5},hurry:{a:1.10,l:.74,p:4},proud:{a:1.26,l:.97,p:4},old:{a:1.18,l:.82,p:6}};
function mkSeller(c,seed,lv){const r=rng(seed*131+5),id=pick2(WHO,r),k=pick2(['honest','sly','sly','hurry','proud','old'],r),K=SELK[k],v=valOf(c),t=valOf(c,1);const s={id,k,nm:nameOf(id,r),pat:K.p,ask:r5(v*K.a*(.97+r()*.08)),lim:r5(lerp(v,t,.30)*K.l*(.96+r()*.07))};if(k==='honest')for(const f of MPK)if(!c.mo[f]&&r()<.7)c.kn[f]=1;if(s.lim>s.ask*.93)s.lim=r5(s.ask*.93);return s}
// mc = money in the morning: half of the cars are never dearer than that
function mkLot(day,lv,seed,me,mc){let jm=0;while(jm<ORDB.length-1&&PRC[ORDB[jm+1]]*.62<(mc||1e9))jm++;const ids=WHO.filter(k=>k!==me);const r=rng(seed*53+day*977+lv*7),n=8,L=[],mx=LVLS[lv].m,use=new Set();for(let i=0;i<n;i++){let j=Math.floor(Math.pow(r(),lv?.72:1)*mx);j=clamp(j,Math.max(0,mx-11),mx-1);for(let t=0;t<9&&use.size>=9&&!use.has(ORDB[j]);t++)j=clamp(r()*mx|0,0,mx-1);if(i%2===0&&j>jm)j=Math.max(0,Math.min(jm,mx-1)-(r()*4|0));use.add(ORDB[j]);const c=mkCar(ORDB[j],(seed*31+day*1009+i*97)%999983,clamp(LVLS[lv].t+(r()-.5)*.62,.08,.98));const s=mkSeller(c,c.s,lv);s.id=ids[(i+day)%ids.length];s.nm=nameOf(s.id,rng(c.s));L.push({c,s})}return L}
// a buyer: what they look for, how much money, how sharp the eyes are
const WANT={city:'Small car for the city',family:'Car for the family',work:'Car for work',sport:'Something fast',lux:'Something to show off',eco:'Electric car',off:'Strong car for bad roads',any:'Any car that drives',clean:'Clean car without faults',s0:'I love street racers: low, loud, bright!',s1:'A real race car: wing, splitter, power!',s2:'A classic with chrome, please.',s3:'Elegant and expensive, nothing loud.',s4:'A beast for the mountains!'};
function mkBuyer(S,seed,no){const r=rng(seed*271+9),id=pick2(WHO.filter(k=>!no.includes(k)),r),have=S.cars.filter(c=>!c.away);let w='any';const c0=have.length&&r()<.86?pick2(have,r):null,t=c0?TAG[c0.m]:null;w=c0?(r()<.2?'clean':r()<.18?'any':pick2(t,r)):pick2(Object.keys(WANT).slice(0,9),r);const sq=c0?styOf(c0):null;let fan=1;if(sq&&sq.k>=0&&r()<.35+.4*sq.S){w='s'+sq.k;fan=fanK(c0,sq.k)}const v=c0?valOf(c0,1):PRC[ORDB[LVLS[S.lv].m-3]]*.6;return{id,nm:nameOf(id,r),w,money:r5(v*fan*(1.05+r()*.55)),eye:clamp(.25+r()*.5+S.lv*.03,0,.9),pat:4+(r()*2|0),gen:.95+r()*.13,s:seed}}
// a loud car is not for everybody
const loud=c=>{const q=styOf(c);return q.k<0?1:q.k===2||q.k===3?1.02:q.k===4&&TAG[c.m].some(t=>t==='off'||t==='work')?1.04:.86};
const likes=(b,c)=>b.w[0]==='s'&&b.w.length===2?fanK(c,+b.w[1]):loud(c)*(b.w==='any'?1:b.w==='clean'?(condOf(c)>.9?1.10:condOf(c)>.75?1:.84):TAG[c.m].includes(b.w)?1.08:.84);
// what a buyer finds by looking: visible faults always, hidden ones by the eye
function seen(b,c){const r=rng(b.s*17+c.s),o=[];const p=pens(c,1);for(const k in p)if(p[k]>.012){const hid=MPK.includes(k)||k==='fil';if(!hid||r()<b.eye)o.push(k)}if(c.rol&&r()<b.eye*.7)o.push('km');return o}
function offerOf(b,c,S){const t=lerp(valOf(c),valOf(c,1),.5),k=likes(b,c)*b.gen*(1+Math.min(.10,(S.rep-50)*.0018)),mx=Math.min(b.money,t*k);return{start:r5(mx*(.74+rng(b.s)()*.10)),max:r5(mx)}}
// what a fault is worth in the talk
const worth=(c,k)=>k==='km'?PRC[c.m]*.30*clamp((c.kmr-c.km)/320000,0,1):PRC[c.m]*(pens(c,1)[k]||0);
const HID=k=>k==='km'||k==='fil'||MPK.includes(k),argV=(c,k)=>worth(c,k)*(HID(k)?1:.35);
// ================= THE HANDSHAKE =================
// both hands are locked and pumped. a needle runs over the scale: stop it in the green and the price comes your way
class Deal{constructor(o){Object.assign(this,o);/* buy: true = I buy. p price now, lim = the last word of the other one, pat patience */this.p0=this.p;this.pat0=this.pat;this.t=0;this.n=0;this.zc=.1;this.zw=.30;this.sp=1.9;this.x=-1;this.over=0;this.last=0;this.r=rng(o.seed||7);this.used=[];this.zone()}
 zone(){const g=clamp(abs(this.p-this.lim)/Math.max(1,abs(this.p0-this.lim)),0,1);this.gap=g;this.zc=(this.r()-.5)*1.35;this.zw=(.17+.17*g+(this.soft?.10:0))*(this.wide||1);this.sp=1.75+this.n*.14+(1-g)*.7+(this.fast||0);this.soft=0}
 step(dt){this.t+=dt*this.sp;const u=(this.t/PI)%2;this.x=u<1?-1+2*ease(u):3-2*ease(u-1)-2}
 get past(){return this.buy?this.p<=this.lim:this.p>=this.lim}
 // one pump of the hands
 tap(){const d=abs(this.x-this.zc),W=this.zw;this.n++;const span=abs(this.p0-this.lim),D=this.buy?-1:1;let k;if(d<W*.30)k='gold';else if(d<W)k='good';else if(d<W*1.9)k='meh';else k='bad';const was=this.p;if(k==='gold'||k==='good'){let m=span*(k==='gold'?.30:.185);if(this.past)m=span*(k==='gold'?.07:.035);else if((this.buy?this.p-m<this.lim:this.p+m>this.lim))m=abs(this.p-this.lim)+span*.02;this.p=r5(this.p+D*m);if(this.past){this.pat-=k==='gold'?.5:1}}else if(k==='meh'){this.p=r5(this.p+D*span*.04);this.pat-=1}else{this.pat-=this.past?2:1.5;this.p=r5(this.p-D*span*.05);if(this.buy?this.p>this.p0:this.p<this.p0)this.p=this.p0}
  if(this.pat<=0){this.pat=0;this.over=this.past&&this.r()<.55?2:1}this.zone();return{k,d:this.p-was}}
 // a fault on the table: I found it (buy) or they found it (sell, how = 'yes' | 'hide')
 arg(k,v,how){this.used.push(k);const D=this.buy?-1:1;if(this.buy){const m=v*.85;this.lim=r5(Math.max(this.lim-m,this.p0*.25));this.p=r5(Math.max(this.p-m*.62,this.lim));this.p0=r5(this.p0-m*.62);this.soft=1;this.zone();return m*.62}
  if(how==='yes'){this.lim=r5(this.lim-v*.45);if(this.p>this.lim)this.p=this.lim;this.pat=Math.min(this.pat0,this.pat+.5);this.soft=1;this.zone();return 0}
  const cg=this.r()<.42;if(cg){this.pat-=2;this.lim=r5(this.lim-v*.9);if(this.p>this.lim)this.p=this.lim;if(this.pat<=0){this.pat=0;this.over=1}}this.zone();return cg?-1:1}}
