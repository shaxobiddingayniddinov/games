// ================= WHAT THE MONEY IS FOR: house, car hall, races, auction, barns, the story. No pictures here =================
// ST.G keeps all of it. old saves get it here
const newG=()=>({home:0,hall:0,shw:[],set:{},rc:0,rcd:0,rwin:0,aucd:0,abuy:0,barn:null,bfound:0,rare:{},ch:0,styl:0,perf:0,ord:0,tix:0,done:0});
const goalFix=S=>{if(!S.G)S.G=newG();else{const n=newG();for(const k in n)if(S.G[k]===undefined)S.G[k]=n[k]}return S.G};
// ---- my house. a better bed = the day begins earlier
const HOUSE=[{n:'Old trailer',p:0,lv:0,h:8.2},{n:'Small house',p:28000,lv:2,h:7.8,r:4},{n:'Family house',p:110000,lv:4,h:7.4,r:6},{n:'Villa with a pool',p:380000,lv:5,h:7.0,r:10}];
// ---- the car hall: 3, 6, 9 places
const HALLP=[{p:36000,lv:2,n:3},{p:80000,lv:3,n:6},{p:190000,lv:4,n:9}],hallN=S=>S.G.hall?HALLP[S.G.hall-1].n:0;
const AMER=[28,29,30,31,32,33,40,41,48],EURO=[13,22,34,35,37,38,39,43,44],WORK=[8,12,24,25,31,32,45,26],ELEC=[19,20,21],RARES=[40,33,37,48];
const colOf=c=>c.pd?c.nc:c.col;
// a set is ready when enough of the shown cars fit. n(L) = how many of L count
const cntIf=f=>L=>L.filter(f).length,mostOf=f=>L=>{const o={};let m=0;for(const c of L){const k=f(c);if(k==null)continue;o[k]=(o[k]||0)+1;m=Math.max(m,o[k])}return m};
const SETS=[{k:'work',n:'Working horses',d:'3 pickups or vans',c:3,f:cntIf(c=>WORK.includes(c.m)),r:9000,ic:'ham'},
 {k:'col',n:'One colour',d:'3 cars of the same new paint',c:3,f:mostOf(c=>c.pd?c.nc:null),r:14000,ic:'paint'},
 {k:'amer',n:'American classics',d:'3 old American cars',c:3,f:cntIf(c=>AMER.includes(c.m)),r:30000,ic:'star'},
 {k:'euro',n:'European classics',d:'3 old European cars',c:3,f:cntIf(c=>EURO.includes(c.m)),r:34000,ic:'flag'},
 {k:'elec',n:'Quiet power',d:'3 electric cars',c:3,f:cntIf(c=>ELEC.includes(c.m)),r:40000,ic:'bat'},
 {k:'sty',n:'All the styles',d:'one car of each tuning style',c:5,f:L=>new Set(L.map(c=>styOf(c)).filter(q=>q.k>=0).map(q=>q.k)).size,r:60000,ic:'tune'},
 {k:'fast',n:'Over 400 hp',d:'4 cars with more than 400 hp',c:4,f:cntIf(c=>hpOf(c)>400),r:90000,ic:'neon'},
 {k:'rare',n:'The four legends',d:'BAYSIDE 57, ROADHOUSE 33, VALENTI GT 67, ARROWHEAD 70',c:4,f:L=>new Set(L.map(c=>c.m).filter(m=>RARES.includes(m))).size,r:250000,ic:'gem'}];
const hallCond=.9,hallTix=S=>{const L=S.G.shw.filter(Boolean);if(!L.length)return 0;const v=L.reduce((a,c)=>a+Math.pow(valOf(c,1),.72),0);return r5(v*.16*(1+.12*Object.keys(S.G.set).length)*(1+(new Set(L.map(c=>c.m)).size-1)*.03))};
// ---- the races: 200 metres straight, one rival after another, each only once a day
const RIV=[{nm:'Billy',id:'leo',m:23,hp:80,k:.86,b:400,c:'#d9b13b'},{nm:'Rosa',id:'zoe',m:9,hp:98,k:.88,b:800,c:'#e8609a'},{nm:'Duke',id:'marcus',m:41,hp:140,k:.89,b:1500,c:'#6e2f22'},{nm:'Nina',id:'freya',m:2,hp:178,k:.90,b:2800,c:'#1fa39a'},{nm:'Hank',id:'viktor',m:27,hp:232,k:.91,b:5000,c:'#1a1c20',car:1},{nm:'Kenji',id:'yuki',m:46,hp:285,k:.93,b:8500,c:'#e9ebec'},{nm:'Cole',id:'diego',m:28,hp:390,k:.94,b:15000,c:'#f07a12'},{nm:'Amber',id:'amara',m:44,hp:470,k:.95,b:24000,c:'#7a3fb8'},{nm:'Max',id:'timur',m:6,hp:610,k:.965,b:40000,c:'#1b5fd0'},{nm:'Valentina',id:'aziza',m:37,hp:730,k:.98,b:70000,c:'#b3231c',car:1}];
const BOSS={nm:'Rex King',id:'marcus',m:48,hp:800,k:.985,b:0,c:'#111317',car:1,boss:1};
// a car of so many horses: pull and top speed on the straight
const dragK=hp=>({a:3.3*Math.pow(hp/78,.60),v:21*Math.pow(hp/78,.40)});
const GR=[.20,.36,.55,.77,1.04],DR={g0:.80,g1:.93};
class DragCar{constructor(hp){Object.assign(this,dragK(hp));this.x=0;this.s=0;this.g=0;this.gap=0;this.on=0;this.q=1;this.t=0}
 get r(){return this.on?clamp(Math.max(this.s/(this.v*GR[this.g]),.18+(this.g?.0:.0)),0,1.03):0}
 // how well the gear was changed: 1 perfect .. 0 bad
 shift(){if(this.g>=4||this.gap>0)return-1;const r=this.r;const q=r>=DR.g0&&r<=DR.g1?1:r>DR.g1?.62:clamp((r-.35)/(DR.g0-.35),0,1)*.75;this.g++;this.gap=.12+.30*(1-q);this.q=q>.9?1.05:.88+.12*q;return q}
 step(dt){if(!this.on)return;this.t+=dt;if(this.gap>0){this.gap-=dt;this.x+=this.s*dt;return}const r=this.r,cut=r>=1&&this.g<4?0:1,low=this.g?clamp(.45+.75*r,0,1.05):1;const a=this.a*this.q*(this.st||1)*cut*low*(1-Math.pow(clamp(this.s/(this.v*1.06),0,1),2.2));this.s+=Math.max(0,a)*dt;if(!cut)this.s-=.6*dt;this.x+=this.s*dt}}
// a rival at the wheel
class DragBot extends DragCar{constructor(R,rn){super(R.hp);this.R=R;this.rt=.20+(1-R.k)*1.6+rn()*.12;this.rn=rn;this.nx=this.aim()}
 aim(){return this.rn()<this.R.k?.82+this.rn()*.09:.68+this.rn()*.1}
 think(){if(this.on&&this.gap<=0&&this.g<4&&this.r>=this.nx){this.shift();this.nx=this.aim()}}}
// how long a car needs with good shifting (for the page before the race)
function dragT(hp,k){const c=new DragCar(hp);c.on=1;let t=k==null?.25:k;while(c.x<200&&t<40){c.step(1/60);t+=1/60;if(c.g<4&&c.r>.86&&c.gap<=0)c.shift()}return t}
const nextRiv=S=>S.G.rc<RIV.length?RIV[S.G.rc]:null;
// ---- the auction: every third day, three cars, people who also want them
const aucDay=d=>d>2&&d%3===0,aucNext=d=>{let k=0;while(!aucDay(d+k))k++;return k};
function mkAuc(S){const r=rng(S.sid*7+S.day*131),mx=LVLS[S.lv].m,L=[];for(let i=0;i<3;i++){let j=clamp(mx-6+Math.floor(r()*10),0,ORDB.length-1);const c=mkCar(ORDB[j],(S.sid*13+S.day*97+i*41)%99991,.12+r()*.62);L.push(c)}
 if(S.lv>=3&&!S.G.rare[40])L[2]=mkCar(40,(S.sid*13+S.day)%99991,.30+r()*.2,{rare:1});
 const ids=WHO.filter(k=>k!==S.me&&k!==rexId(S)),pr=pick2(ids,r);
 return L.map((c,i)=>{const v=valOf(c),q=rng(c.s*17+i),B=[];const no=[];for(let k=0;k<3;k++){let id=pick2(ids,q);while(no.includes(id))id=ids[(ids.indexOf(id)+1)%ids.length];no.push(id);B.push({id,nm:nameOf(id,q),lim:v*(.50+q()*.40),k:.5+q()*.5})}if(S.lv>1)B[2]={id:rexId(S),nm:'Rex King',lim:v*(c.rare?.86+q()*.14:.72+q()*.30),k:1,rex:1};return{c,B,p0:r5(v*.30),st:r5(Math.max(20,v*.035)),v}})}
const rexId=S=>S.me==='marcus'?'viktor':'marcus';
// ---- a call: somebody has a car in a barn since 30 years
function mkBarn(S,force){const G=S.G;if(G.barn&&G.barn.till<S.day)G.barn=null;if(G.barn||S.lv<1||S.day<4)return;const r=rng(S.sid*5+S.day*233);if(!force&&S.day-(G.bday||0)<3)return;G.bday=S.day;const mx=LVLS[S.lv].m;let m=ORDB[clamp(mx-3+Math.floor(r()*9),0,ORDB.length-1)],rare=0;if(S.lv>=3&&!G.rare[33]&&G.bfound>=1){m=33;rare=1}G.barn={i:Math.floor(r()*3),m,s:(S.sid+S.day*59)%99991,q:.72+r()*.24,till:S.day+3,pr:r5(PRC[m]*(rare?.22:.15+r()*.08)),nm:pick2(['Mrs. Baker','Old Pete','Farmer Joe','Aunt May','Mr. Olsen'],r),rare}}
// ---- the story: six chapters, three tasks each
const T_=(t,n,f)=>({t,n,f});
const STORY=[{n:'First money',w:'Uncle Walter left you his yard. Rex King, the big dealer across town, laughs at it. Show him.',r:1500,T:[T_('Sell 3 cars',3,S=>S.sold),T_('Have $8 000 in cash',8000,S=>S.G.mxc||0),T_('Buy one more place for the yard',1,S=>S.up.yard|0)]},
 {n:'A roof of my own',w:'You sleep in an old trailer. Time to change that.',r:5000,T:[T_('Sell 4 cars in perfect condition',4,S=>S.G.perf),T_('Give a car for an order',1,S=>S.G.ord),T_('Buy the small house',1,S=>S.G.home)]},
 {n:'The first race',w:'Fast people meet on Airfield Road. A good car earns there more than on the market.',r:9000,T:[T_('Win 2 races',2,S=>S.G.rwin),T_('Sell a car with a style',1,S=>S.G.styl),T_('Open the car hall',1,S=>S.G.hall)]},
 {n:'Old iron',w:'The best cars do not stand on the market. They sleep in barns or go under the hammer.',r:25000,T:[T_('Open an old barn',1,S=>S.G.bfound),T_('Win a car at the auction',1,S=>S.G.abuy),T_('Show 3 cars in the hall',3,S=>S.G.shw.filter(Boolean).length)]},
 {n:'King of the street',w:'People talk about you now. Rex King does not laugh any more.',r:60000,T:[T_('Win 6 races',6,S=>S.G.rwin),T_('Finish 2 sets in the hall',2,S=>Object.keys(S.G.set).length),T_('Buy the family house',2,S=>S.G.home)]},
 {n:'The legend',w:'Rex King puts his ARROWHEAD 70 at stake, the car nobody can buy. First beat everybody else.',r:0,T:[T_('Win 10 races',10,S=>S.G.rwin),T_('Buy the villa',3,S=>S.G.home),T_('Beat Rex King',1,S=>S.G.done)]}];
const chOf=S=>STORY[S.G.ch]||null,taskOf=(S,t)=>Math.min(t.n,t.f(S)),chReady=S=>{const c=chOf(S);return!!c&&c.T.every(t=>t.f(S)>=t.n)},taskNow=S=>{const c=chOf(S);return c&&c.T.find(t=>t.f(S)<t.n)||null};
const bossOn=S=>S.G.ch===5&&!S.G.done&&S.G.rc>=RIV.length&&S.G.home>=3;
// one lot under the hammer. who: -1 nobody, 'me', or the number of a bidder
class Hammer{constructor(l,rn){this.l=l;this.B=l.B.map(b=>Object.assign({on:1,fear:0},b));this.p=0;this.who=-1;this.t=0;this.w=.9;this.go=0;this.rn=rn||rnd;this.end=0;this.n=0;this.E=[]}
 next(j){return this.p?r5(this.p+this.l.st*(j||1)*(1+Math.floor(this.p/this.l.v/.45)*.5)):this.l.p0}
 room(b){return b.on?clamp((b.lim-this.next())/(b.lim-this.l.p0||1),0,1):-1}
 say(k,o){this.E.push([k,o])}
 bid(who,j){this.p=this.next(j);this.who=who;this.t=0;this.go=0;this.n++;this.w=.55+this.rn()*1.15;if(who==='me'&&j>1)for(const b of this.B)if(b.on){const r=this.room(b);if(r<.34&&this.rn()<.62){b.on=0;this.say('scare',b)}else b.lim*=.985}this.say('bid',who);for(const b of this.B)if(b.on&&b.lim<this.next()&&this.who!==b){b.on=0;this.say('out',b)}}
 step(dt){if(this.end)return;this.t+=dt;const L=this.B.filter(b=>b.on&&b!==this.who&&b.lim>=this.next());
  if(this.t>this.w&&L.length){const b=pick2(L,this.rn);this.w=this.t+.5+this.rn()*.8;const r=this.room(b),u=(.35+.65*Math.sqrt(r))*(this.go?.62:1)*(.6+.5*b.k);if(this.rn()<u)return this.bid(b,b.rex&&r>.6&&this.rn()<.25?2:1)}
  const T=1.9;if(this.t>T*(this.go+1)+.5){this.go++;if(this.go>2){this.end=1;this.say('sold',this.who)}else this.say('go',this.go)}}}
