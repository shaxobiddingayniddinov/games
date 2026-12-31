// ================= THE DAY: my yard, the bazaar, buyers =================
let mode='load',paused=false,ACT=null,ST=null;const DAYL=430;
function newState(){return{v:1,day:1,h:8.2,cash:2600,x:0,rep:50,lv:0,up:{},cars:[],gone:[],book:{},ord:[],sid:Math.floor(rnd()*99991)+3,n:1,sold:0,prof:0,best:0,gd:0,d:{in:0,out:0,sold:0,bought:0,rep:0},gar:null,mark:null,G:newG()}}
const nowSave=()=>{const c=ME.car;if(c)c.c.xy=[c.x,c.z,c.a];sv()};
const WD={lot:[],my:new Map(),buy:[],bt:6,tr:[],inYard:1,skT:0,
 // cars of mine
 car(c){let v=this.my.get(c.id);if(!v){v=new CarV(c);this.my.set(c.id,v)}return v},
 slotFree(){const n=places(ST);for(let i=0;i<n;i++)if(!ST.cars.some(c=>c.slot===i))return i;return -1},
 park(c){const v=this.car(c),q=PARK[c.slot]||PARK[0];v.U.uHd.value=0;v.U.uBr.value=0;v.st=0;v.lean=0;v.springs(.2,0,0,0);v.put(...q);v.spin(0);c.xy=null},
 syncYard(){for(const[id,v]of[...this.my])if(!ST.cars.some(c=>c.id===id)){v.free();this.my.delete(id)}for(const c of ST.cars){const v=this.car(c);if(ME.car&&ME.car.v===v)continue;if(c.xy)v.put(...c.xy);else this.park(c)}},
 async models(L){L=[...new Set(L)];await rmReady(L);this.sharp(L)},
 async sharp(L){if(QUAL>2)return;for(const i of L){const s=CARS[i];if(!s||!s.rm||s.hiQ)continue;s.hiQ=1;await rmLoad(s.rm,1);await new Promise(r=>setTimeout(r,60));const M=model(i);if(rmq1('c_'+s.rm))mdLod(M,0)}},
 // the bazaar of today
 async makeLot(){for(const q of this.lot){q.v&&q.v.free();q.n&&q.n.kill()}this.lot=[];const L=mkLot(ST.day,ST.lotL!=null?ST.lotL:ST.lv,ST.sid,save.me,ST.mc);if(ST.day===1)first(L);await this.models(L.map(q=>q.c.m).concat(ST.cars.map(c=>c.m)));const use=[1,2,6,7,11,12,16,3,8,13];L.forEach((q,i)=>{if(ST.gone.includes(i))return;q.i=i;q.p=use[i%use.length];q.v=new CarV(q.c);q.v.put(...LOTP[q.p]);q.pat=q.s.pat;this.lot.push(q)})},
 lotPeople(on){for(const q of this.lot){if(on&&!q.n&&!q.sold){const[x,z,a]=LOTP[q.p],n=q.n=new Npc(q.s.id),s=q.v.sp.W+.75;n.at(x+Math.cos(a)*s,z-Math.sin(a)*s+Math.cos(a)*.9,a+(q.i%3-1)*.4);n.hx=n.x;n.hz=n.z;n.hy=n.y}else if(!on&&q.n){q.n.kill();q.n=null}}},
 // a buyer comes in through the gate
 forSale(){return ST.cars.filter(c=>!(ME.car&&ME.car.c===c)&&!c.xy&&!(ACT&&ACT.c===c))},
 come(b0,fast){const L=this.forSale();if(!L.length)return null;const no=[save.me,...this.buy.map(b=>b.b.id)],b=b0||mkBuyer(Object.assign({},ST,{cars:L}),(rnd()*1e6)|0,no);const c=L.slice().sort((p,q)=>likes(b,q)-likes(b,p))[0];const v=this.car(c),n=new Npc(b.id),q=PARK[c.slot],s=Math.cos(q[2]);const tx=q[0]-.2,tz=q[1]+s*(v.zf+1.15);n.at(-5,-14+rnd()*2,-PI/2);if(fast)n.at(tx+3,tz+s*2,0);const o={b,n,c,t:95,k:0};n.go([[-10.5,-14],[tx+(rnd()-.5),tz]],()=>{o.k=1;n.face(q[0],q[1]);SFX.pop()});this.buy.push(o);if(!fast)HD.note('taxi',LF('A buyer is coming: %1',b.nm));return o},
 bye(o,k){const i=this.buy.indexOf(o);if(i>=0)this.buy.splice(i,1);o.n.mood=k?{joy:1,smile:1}:{sad:.5};o.n.shk=0;o.n.go([[-10.5,-14],[-3,-14],[-2,-60]]);o.n.leave=14;this.lv=this.lv||[];this.lv.push(o.n)},
 clearPeople(){for(const o of this.buy)o.n.kill();this.buy=[];for(const n of this.lv||[])n.kill();this.lv=[]},
 // cars that only drive by
 async traffic(){const L=[[9,'#e6e2d6',0],[10,'#5d7288',0],[8,'#d8d4c8',0],[14,'#8a2f24',1]];await this.models(L.map(q=>q[0]));L.forEach(([m,col,R],i)=>{const c=mkCar(m,900+i,.15,{dirt:.15,col,ru:[],dn:[],up:{tint:1}}),v=new CarV(c);this.tr.push({v,R,cx:RDS[R].p,z:-100+i*125,d:i%2?1:-1,s:9+i,v0:9+i})})},
 trafficStep(dt){for(const t of this.tr){const x=t.cx+(t.d>0?-2.2:2.2);let go=t.v0;for(const o of[ME,...this.tr]){if(o===t)continue;const ox=o===ME?ME.x:o.cx+(o.d>0?-2.2:2.2),oz=o.z,dz=(oz-t.z)*t.d;if(abs(ox-x)<1.9&&dz>0&&dz<13)go=Math.min(go,Math.max(0,(dz-6)*1.6))}t.s=damp(t.s,go,go<t.s?4:.8,dt);if(go<1&&t.s<.6&&(t.hn=(t.hn||0)+dt)>1.6){t.hn=-3;if(hyp(t.z-ME.z,x-ME.x)<30)SFX.horn()}t.z+=t.d*t.s*dt;if(t.z>392)t.z=-184;if(t.z<-184)t.z=392;t.v.put(x,t.z,t.d>0?0:PI);t.v.spin(t.s*dt);t.v.springs(dt,0,0,t.s);t.v.U.uBr.value=go<t.s-1?1:0}},
 // who is far is not drawn
 see(){const cx=CAM.position.x,cz=CAM.position.z;for(const v of CVS){const p=v.root.position,d=hyp(p.x-cx,p.z-cz);v.root.visible=!v.hide&&d<95;if(v.root.visible&&v!==CAB.v){v.setLod(d<8.5&&QUAL<3?0:d<30?1:2);v.lin.visible=d<34;const sh=d<40;v.body.castShadow=v.trim.castShadow=v.wh.castShadow=sh}}},
 step(dt){this.trafficStep(dt);const far=atLot(),near=atYard();if(far!==this.far){this.far=far;this.lotPeople(far);if(far)this.clearPeople();else this.bt=Math.min(this.bt,5)}
  if(near&&mode==='play'&&!ACT){const mx=1+(ST.cars.length>2?1:0)+(ST.up.sign|0>1?1:0);if(ST.gd>4&&this.buy.length<mx&&this.forSale().length&&ST.h<19){this.bt-=dt*(1+.10*this.forSale().length+.25*(ST.up.sign|0)+(ST.rep-50)*.006);if(this.bt<=0){this.bt=24+rnd()*14;this.come()}}}
  for(const o of[...this.buy]){if(o.k===1&&!(ACT&&ACT.o===o)){o.t-=dt;if(!ST.cars.includes(o.c)||o.t<=0)this.bye(o,0)}}for(const n of[...(this.lv||[])]){n.leave-=dt;if(n.leave<=0){n.kill();this.lv.splice(this.lv.indexOf(n),1)}}
  for(const q of this.lot)if(q.n&&!(ACT&&ACT.q===q)){const d=hyp(q.n.x-ME.x,q.n.z-ME.z);if(d<5)q.n.face(ME.x,ME.z);else q.n.fy=q.n.hy;if(d<4.2&&!q.hi&&!ME.car){q.hi=1;q.n.play('wave',1.8);HD.speak(q.n,pick(HELLO[q.s.k]),2.2)}}}};
const HELLO={honest:['Good car. I tell you everything.','Look as long as you like.'],sly:['Best car of the market! Trust me!','Like new! Only an old teacher drove it!'],hurry:['Take it quickly, I need the money!','I leave today. Make me an offer!'],proud:['This is not a toy. Cash only.','You will not find a better one.'],old:['Hello, child. It served me 20 years.','Come, have a look, dear.']};
// the very first car: a little of everything, cheap, with a kind seller
function first(L){const c=mkCar(9,4242,.5);c.col='#e2a21a';c.age=.5;c.dirt=.78;c.km=c.kmr=142000;c.rol=0;c.ru=[{q:.13,w:'l',r:.20,h:1},{q:.61,w:'l',r:.16,h:1}];c.dn=[{q:.37,w:'b',f:6,h:1},{q:.82,w:'b',f:5,h:1}];c.fil=[{q:.52,w:'b'}];c.wh=[.7,.7,.8,.8];for(const k of MPK)c.mo[k]=1;c.mo.bat=0;const s={id:save.me==='viktor'?'marcus':'viktor',k:'old',nm:save.me==='viktor'?'Marcus':'Walter',pat:7};s.ask=1650;s.lim=1080;L[0]={c,s};for(let i=1;i<L.length;i++)if(L[i].s.id===s.id)L[i].s.id=WHO.find(k=>k!==save.me&&!L.some(q=>q.s.id===k))||L[i].s.id}
// ---- money
function money(v,why){ST.cash+=v;if(v>0)ST.d.in+=v;else ST.d.out-=v;HD.cash(v)}
function rep(k){ST.rep=clamp(ST.rep+k,0,100);ST.d.rep+=k}
function xp(n){const l=ST.lv;ST.x+=n;ST.lv=lvOf(ST.x);if(ST.lv>l){ST.lvUp=1;HD.word(L('New level!')+' '+L(LVLS[ST.lv].n),'g');SFX.win();if(l<TNL&&tunOn())setTimeout(()=>HD.hint('The <b>tuning shop</b> is open: across the street',6),2600)}}
// what a car has cost: one line per kind of work. old saves know only the sum
const CKN={buy:'Bought for',tow:'Transport',rust:'Rust',paint:'Paint',polish:'Polish',motor:'Motor parts',tyre:'Tyres',rim:'Rims',tune:'Tuning',body:'Body master',old:'Repairs'};
function spend(c,k,p){if(!p)return;c.sp=(c.sp||0)+p;if(!c.cl)c.cl=c.sp-p>0?[['old',c.sp-p]]:[];const q=c.cl.find(q=>q[0]===k);if(q)q[1]+=p;else c.cl.push([k,p])}
const costOf=c=>(c.bt||0)+(c.sp||0),linesOf=c=>[['buy',c.bt||0],...(c.cl||(c.sp?[['old',c.sp]]:[]))];
const sgnM=v=>(v<0?'−':'+')+$m(abs(v)),pct=(p,k)=>k>0?` <small>${p<0?'−':'+'}${Math.round(abs(p)/k*100)}%</small>`:'';
// the money sheet: every line, the sum, and what stays
const moneyH=(c,pr,nm)=>{const s=costOf(c),p=pr-s,R=(a,b,k)=>`<div class="${k||''}"><span>${a}</span><b>${b}</b></div>`;return`<div class="mny">${linesOf(c).map(([k,v])=>R(L(CKN[k]||k),$m(v))).join('')}${R(L('Spent in all'),$m(s),'sm')}${R(L(nm),$m(pr))}${R(L(p<0?'Loss':'Profit'),sgnM(p)+pct(p,s),'tt '+(p<0?'neg':'pos'))}</div>`};
function soldCar(c,pr,o){money(pr);const p=pr-(c.bt||0)-(c.sp||0);(ST.hist=ST.hist||[]).unshift({m:c.m,col:c.nc||c.col,pd:c.pd|0,rim:c.rim,rc:c.rc,up:c.up,bt:c.bt||0,sp:c.sp||0,cl:c.cl,pr,day:ST.day,to:o||''});if(ST.hist.length>60)ST.hist.length=60;ST.sold++;ST.prof+=p;ST.d.sold++;ST.d.prof=(ST.d.prof||0)+p;ST.best=Math.max(ST.best,p);const q=condOf(c)>.93;if(q)ST.G.perf++;if(styOf(c).k>=0)ST.G.styl++;ST.book[c.m]=Math.max(ST.book[c.m]||0,q?2:1);ST.cars.splice(ST.cars.indexOf(c),1);xp(q?2:1);P.track&&P.track('bazaar-motors','sell',1);if(p>0)P.track&&P.track('bazaar-motors','profit',p);if(q)P.track&&P.track('bazaar-motors','perfect',1);return p}
const CN=c=>CARS[c.m].nm;
// ---- orders by phone
function newOrders(){ST.ord=ST.ord.filter(o=>o.till>=ST.day);if(ST.lv<1)return;const r=rng(ST.sid+ST.day*331);if(ST.ord.length<3&&r()<.8){const mx=LVLS[ST.lv].m,j=clamp(Math.floor(r()*mx),Math.max(0,mx-9),mx-1),m=ORDB[j],one=r()<.5,id=pick2(WHO.filter(k=>k!==save.me),r);const o={id,nm:nameOf(id,r),till:ST.day+3,k:.65+r()*.25};if(one)o.m=m;else o.w=pick2(TAG[m],r);if(r()<.35)o.col=pick2(['#f1f2f0','#15171b','#c31f1a','#1b5fd0'],r);o.pay=1.18+r()*.17+(o.col?.05:0);if(ST.lv>=3&&r()<.5){o.st=r()*5|0;delete o.col;o.sl=ST.lv>4?2:1;o.pay=1.45+r()*.35+(o.sl>1?.2:0);o.till=ST.day+4}ST.ord.push(o)}}
const ordOk=(o,c)=>(o.m!=null?c.m===o.m:TAG[c.m].includes(o.w))&&condOf(c)>=o.k&&(o.st==null||(q=>q.k===o.st&&q.l>=o.sl)(styOf(c)))&&(!o.col||(c.pd&&c.nc===o.col));
const ordTxt=o=>(o.m!=null?CARS[o.m].nm:L(WANT[o.w]))+' · '+LF('condition %1% or better',Math.round(o.k*100))+(o.st!=null?` · <b style="color:${STC[o.st]}">${L(STY[o.st])}</b> (${L(STL[o.sl])})`:'')+(o.col?` · <i style="display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;background:${o.col};box-shadow:0 0 0 1px #fff8"></i>`:'');
// ---- a closed garage: buy it blind
function newGarage(){ST.gar=null;if(ST.day<2||ST.day%2)return;const r=rng(ST.sid*3+ST.day*17),mx=LVLS[ST.lv].m,j=clamp(mx-2+Math.floor(r()*r()*8)-(r()*4|0),0,ORDB.length-1),m=ORDB[j];ST.gar={i:1+(r()*5|0),m,s:(ST.sid+ST.day*71)%99991,q:.55+r()*.42,pr:r5(PRC[ORDB[Math.max(0,mx-3)]]*(.16+r()*.10))}}
