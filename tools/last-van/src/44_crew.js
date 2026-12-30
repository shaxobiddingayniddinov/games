// ================= THE CREW AND THEIR JOBS =================
const RUN=5.0,WLK=2.9,JMP=5.0,GRV=14,MR=.27,MH=1.72,SEAT=[.46,1.12,1.18],SEAT2=[-.46,1.12,1.18],STV=[0,1.50,-.18];
const XAX=new T3.Vector3(1,0,0),M1=new T3.Vector3(),M2=new T3.Vector3(),M3=new T3.Vector3(),M4a=new T3.Vector3(),MQ=new T3.Quaternion();
let MNN=0;
class Man{constructor(G,o){this.G=G;this.n=MNN++;this.id=o.id;this.nm=o.nm;this.me=o.me||0;this.ai=o.ai||0;this.p=new T3.Vector3();this.v=new T3.Vector3();this.yw=0;this.on=1;this.fl=1;this.hold=null;this.seat=0;this.act=null;this.clm=null;this.stum=0;this.air=0;this.sp=0;this.in={x:0,y:0,a:0,ap:0,j:0,g:1,b:0,h:0};this.w=new T3.Vector3();this.w0=new T3.Vector3();this.wy=0;this.wy0=0;this.lk=0;this.thr=0;this.push=0;this.wet=0;this.br={t:0,job:null,w:0};this.st={}}
 world(){const V=this.G.van;if(this.on){V.out(this.p.x,this.p.y,this.p.z,this.w);this.wy=this.yw+V.yaw}else{this.w.copy(this.p);this.wy=this.yw}return this.w}
 toVan(){const V=this.G.van;if(this.on)return;V.into(this.p,M1);const v=V.at(this.p,M2);this.v.sub(v).applyQuaternion(MQ.copy(V.q).invert());this.p.copy(M1);this.yw=wrap(this.yw-V.yaw);this.on=1}
 toLand(){const V=this.G.van;if(!this.on)return;V.out(this.p.x,this.p.y,this.p.z,M1);V.at(M1,M2);this.v.applyQuaternion(V.q).add(M2);this.p.copy(M1);this.yw=wrap(this.yw+V.yaw);this.on=0}
 // place in the space of the van, whatever I stand on
 loc(o){return this.on?o.copy(this.p):this.G.van.into(this.p,o)}
 put(x,y,z,yw){this.on=1;this.p.set(x,y,z);this.v.set(0,0,0);this.yw=yw||0;this.fl=1;this.clm=null;this.act=null;this.world();this.w0.copy(this.w);this.wy0=this.wy}}
class Game{constructor(o){this.o=o;const lg=this.leg=o.leg||legOf(0),plan=o.plan||lg.plan;this.rate=lg.rate;this.up=o.up||{};this.rd=new Road(plan,o.seed||lg.seed,lg.R);this.cr=[];this.trk=[];this.gus=null;this.hornT=0;this.wet=lg.R.wet?1:0;const U=k=>this.up[k]|0;railsTo(U('rail'));this.rd.solids=[];this.ev=[];this.vev=[];this.t=0;this.it=[];this.men=[];this.phz='go';this.sc=o.sc||0;dress(this.rd,o.seed||lg.seed,lg);if(o.noev)this.rd.evs.length=0;this.ph=new Phys(this.rd);const T=this.rd,z0=o.z0==null?6:o.z0;for(let i=0;i<12;i++)this.ph.ground(z0,60);this.van=new Van(this.ph,T.rx(z0),z0,T.yaw(z0));this.van.kGr=1+U('wheel')*.03;this.van.kTop=U('boil');this.kNut=1-U('wheel')*.13;this.kFk=(lg.R.fk||1)*(1-U('stove')*.06);this.kBoil=(lg.R.hot||1)*(1-U('valve')*.13);this.kBr=1+U('straw')*.16;{const kd=Math.min(3,o.kind|0);this.kNut*=1-kd*.14;this.kFk*=1-kd*.07;this.kBr*=1+kd*.14;this.kSt=1-kd*.05}this.z0=z0;this.van.fire=o.fire==null?.62:o.fire;this.storm={z:-1e3,on:0,d:999};this.lost=0;this.burnt=0;this.cash=0;this.fell=0;this.piles=T.piles.map(q=>({...q}));this.kik=0;this.kikT=0;this.acc=0;this.load(o);this.stat={feed:0,cool:0,nut:0,wheel:0,gate:0,pick:0};this.top=0;this.done=0;this.aL=new T3.Vector3()}
 say(k,o){this.ev.push(Object.assign({k,t:this.t},o))}
 load(o){const V=this.van,put=(k,x,y,z,c,ya,val,own)=>{V.out(x,y,z,M1);const q=new T3.Quaternion().setFromAxisAngle(UP,V.yaw+(ya||0));const i=new Item(this,k,M1.x,M1.y,M1.z,{cargo:c,q,val});i.own=own||0;if(c&&!own)this.full=(this.full||0)+i.val;i.v.set(0,0,0);this.it.push(i);return i};
  if(o.goods){const V0=new Map();for(const g of o.goods){if(!V0.has(g.k))V0.set(g.k,[]);V0.get(g.k).push(g)}for(const[k,x,y,z,ya]of pack(o.goods.map(g=>g.k))){const g=V0.get(k).pop();put(k,x,y,z,1,ya,g.v,g.own)}}else for(const[k,x,y,z,ya]of o.load||[['crate',.70,1.36,-2.36,0],['crate',.08,1.36,-2.36,.05],['crate',.40,1.92,-2.36,.1],['crate',-.55,1.36,-2.38,0],['pot',.86,1.34,-1.78,0],['pot',.86,1.34,-1.38,0],['rug',-.86,1.24,-1.55,PI/2],['rug',-.86,1.52,-1.55,PI/2],['melon',.30,1.30,-1.80,0],['melon',-.12,1.30,-1.80,0],['melon',.10,1.62,-2.0,0],['chili',.84,1.30,-.92,0]])put(k,x,y,z,1,ya);
  for(const[k,x,y,z,ya]of o.logs||[['log',-.80,1.22,-.42,PI/2],['log',-.80,1.22,-.10,PI/2],['log',-.80,1.50,-.26,PI/2],['log',-.42,1.22,.10,PI/2]])put(k,x,y,z,0,ya)}
 // ---- one step of 1/60 s
 step(dt){const V=this.van,T=this.rd;this.t+=dt;V.p0.copy(V.p);V.q0.copy(V.q);for(const i of this.it){i.p0.copy(i.p);i.q0.copy(i.q)}for(const m of this.men){m.w0.copy(m.w);m.wy0=m.wy}
  for(const m of this.men)if(m.ai)this.brain(m,dt);
  this.drive(dt);V.step(dt);this.ph.jolt.Step(dt,1);V.read();
  // how hard the bed shakes
  const a=V.a;this.aL.lerp(M1.copy(a).applyQuaternion(MQ.copy(V.q).invert()),.18);let kk=0;for(const w of V.W)kk=Math.max(kk,w.kick||0);this.kik=damp(this.kik,0,5,dt);
  this.fireStep(dt);this.wheels(dt);this.evStep(dt);
  for(const i of this.it)if(i.b){i.read();this.item(i,dt)}else if(i.rest){/* waits by the road */}
  this.it=this.it.filter(i=>!i.gone);
  for(const m of this.men)this.move(m,dt);
  for(const m of this.men){m.world();if(m.hold)this.carry(m)}
  this.ph.ground(V.p.z,56);if(this.t%.5<dt)this.spawn();this.stormStep(dt);this.checks(dt)}
 spawn(){const z=this.van.p.z,T=this.rd;for(const q of this.piles)if(!q.on&&q.z<z+120&&q.z>z-40){q.on=1;const x0=T.rx(q.z)+q.d*Math.sqrt(1+T.l(T.S,q.z)**2);for(let j=0;j<q.n;j++){const lay=q.k==='log'?(j<3?0:j<5?1:2):0,K=KN[q.k],h=K.s==='o'?K.d[0]:K.s==='c'?K.d[1]:K.d[1];const ox=q.k==='log'?0:((j%3)-1)*.62,oz=q.k==='log'?(j<3?(j-1)*.29:j<5?(j-3.5)*.29:0):(j/3|0)*.62,x=x0+ox,zz=q.z+oz;const y=T.gh(x,zz)+h+lay*.25+.01;const i=new Item(this,q.k,x,y,zz,{rest:1,ya:q.k==='log'?0:rnd()*6,cargo:q.c||0});i.free();this.it.push(i)}}}
 // ---- who holds the wheel
 drive(dt){const V=this.van;let d=null;for(const m of this.men)if(m.seat===1)d=m;V.drv=d;if(d){if(d.ai)this.steerAI(d,dt);else if(d.net){const N=d.nt,I=d.in;if(N&&N.fl&4){I.x=N.x;I.b=N.fl&32?2:N.fl&8?1:0;I.h=N.fl&16?1:0}else I.x=I.b=I.h=0}V.steer=clamp(-d.in.x,-1,1);V.brk=d.in.b?(d.in.b>1?2:1):0;if(d.in.h&&!d.hh){this.say('horn',{m:d.n});this.hornT=.5}d.hh=d.in.h}else{V.steer=damp(V.steer,0,1,dt);V.brk=0}
  if(this.phz==='end'){V.brk=1;V.steer=0}}
 steerAI(m,dt){const V=this.van,T=this.rd,v=Math.max(0,V.sp),z=V.p.z,la=5+v*.75,tz=z+la,tx=T.rx(tz);const an=wrap(Math.atan2(tx-V.p.x,la)-V.yaw);m.in.x=-clamp(an*2.1,-1,1);let cap=this.evCap(m,z,v,dt);if(cap<0)cap=0;const s=abs(wrap(T.yaw(z+12+v)-T.yaw(z)));cap-=s*7;if(T.l(T.a.wb,z+10)>.3)cap=Math.min(cap,7.5);
  for(const g of T.gap){const q=g.a-z;if(q>-6&&q<75)cap=99;/* wait for a good fire in front of the hole */if(q>20&&q<46&&V.fire<.76&&V.turbo<=0&&this.phz==='go'&&!(this.storm.on&&this.storm.d<45&&V.fire>.5)&&(m.br.gw=(m.br.gw||0)+dt)<24){cap=0;this.needF=1;if(!this.gapSay){this.gapSay=1;this.say('needfire')}}else if(q>0)this.needF=0}
  for(const o of this.men)if(o!==m&&!o.on&&!o.clm&&!o.away){const q=o.w.distanceTo(V.p);cap=Math.min(cap,q>3.5?0:2)}
  // nearly no wood left and a pile by the road: stops there
  const logs=this.logs=this.it.filter(i=>i.k==='log'&&i.bed).length+this.men.filter(o=>o.hold&&o.hold.k==='log').length;let pl=null;for(const i of this.it)if(i.rest&&(i.k==='log'||i.k==='hay')&&i.p.z>z-4&&i.p.z<z+40){pl=i;break}
  if(pl&&(logs<3||V.sp<1&&logs<5)&&this.men.length>1&&(m.br.pw=(m.br.pw||0)+(V.sp<1?dt:0))<20){const q=pl.p.z-z-.5;cap=Math.min(cap,q>2?Math.sqrt(2*3.2*(q-1.5))+1:0);if(!this.pileS){this.pileS=1;this.say('pile')}}else{this.pileS=0;if(!pl)m.br.pw=0}
  if(V.off||V.W.some(w=>w.on&&w.i<2&&w.nut<.2))cap=0;V.cap=99;m.in.b=V.sp>cap+.8?1:cap<=0?1:0;if(cap>0&&V.sp>cap)V.cap=cap;else V.cap=cap<=0?0:cap}
 // ---- the fire: burns down, can boil over
 fireStep(dt){const V=this.van,T=this.rd,g=V.f.y;const st=this.storm.d<8?1.7:1;let k=.0165*this.kFk*(.55+.55*clamp(V.sp/11,0,1.4))*st*(1+Math.max(0,g)*3);if(this.phz!=='go')k*=.3;V.fire=Math.max(0,V.fire-k*dt);if(V.turbo>0){V.turbo-=dt;if(V.turbo<=0)this.say('turbo0')}
  const wt=T.water(V.p.z);const deep=wt-V.p.y;V.wade=deep>0?deep:0;if(deep>.62)V.fire=Math.max(.08,V.fire-dt*.05);
  if(V.fire>1.0){V.boil+=dt*this.kBoil*(.10+(V.fire-1)*1.5);if(V.boil>=1)this.boom()}else V.boil=Math.max(0,V.boil-dt*.30);
  if(V.fire<=.16&&!this.lowS){this.lowS=1;this.say('low')}else if(V.fire>.3)this.lowS=0}
 boom(){const V=this.van;V.boil=0;V.fire=.42;this.say('boom');this.ph.imp(V.b,0,VMASS*3.0,0);for(const i of this.it)if(i.b&&i.bed)this.ph.imp(i.b,(rnd()-.5)*i.K.m*2,i.K.m*(3+rnd()*2),(rnd()-.8)*i.K.m*2);for(const m of this.men)if(m.on&&!m.seat){m.v.y=4.5;m.fl=0;m.stum=1.1}}
 wheels(dt){const V=this.van,T=this.rd;if(this.phz!=='go')return;
  if(abs(V.sp)>.8||V.brk>.1)this.skT=0;else if(V.cap>2&&!(V.dead>0)&&!this.trk.some(t=>!t.done&&t.z>V.p.z&&t.z-V.p.z<8)&&(this.skT=(this.skT||0)+dt)>2){this.skT=.4;this.ph.vel(V.b,V.v.x+V.f.x*3.8,V.v.y+2.7,V.v.z+V.f.z*3.8);this.say('heave')}
  for(const w of V.W){if(!w.on)continue;const k=abs(V.sp)<1?0:w.kick||0,wb=T.l(T.a.wb,V.p.z);w.kt=(w.kt||0)-dt;if(k>1.0&&k<14&&w.kt<=0){w.nut-=Math.min(.12,(k-1.0)*.016)*this.kNut;w.kt=.10}w.nut-=abs(V.sp)*dt*(.0006+wb*.0013)*this.kNut*w.luck*(w.i<2?.45:1);if(w.nut<.3&&!w.wrn){w.wrn=1;this.say('loose',{w:w.i})}if(w.nut>.6)w.wrn=0;
   if(w.nut<=0){if(this.t<20||this.noOff||V.off||V.air>.05){w.nut=.03;continue}this.wheelOff(w)}}
  if(V.gate){let k=0;for(const w of V.W)if(w.i>1)k=Math.max(k,w.kick||0);if(k>2.6)V.latch-=(k-2.4)*.05;if(V.latch<=0&&this.t>15){V.setGate(0);this.say('gate0')}}}
 wheelOff(w){const V=this.van;w.on=0;w.nut=0;V.out(w.x+sgn(w.x)*.25,WR,w.z,M1);const q=V.q.clone(),i=new Item(this,'wheel',M1.x,M1.y+.1,M1.z,{q,wh:w.i});const s=Math.max(3.5,V.sp*1.18);this.ph.vel(i.b,V.v.x*1.1+V.r.x*sgn(w.x)*1.2,V.v.y+2.6,V.v.z*1.0+V.f.z*2.2);const r=V.r;this.ph.spin(i.b,r.x*s/WR,r.y*s/WR,r.z*s/WR);i.v.copy(V.v);this.it.push(i);this.say('wheel0',{w:w.i,p:i.p.clone()})}
 // ---- loose things
 item(i,dt){const V=this.van,K=i.K;V.into(i.p,i.l);const l=i.l,bed=abs(l.x)<1.08&&l.z<.55&&l.z>-2.82&&l.y>.95&&l.y<3.4;const dv=M1.copy(i.v).sub(i.pv||(i.pv=i.v.clone())).length();i.pv.copy(i.v);i.t+=dt;i.hitT=(i.hitT||0)-dt;if(dv>1.6&&i.hitT<=0&&i.t>.3){i.hitT=.12;this.say('hit',{i,p:i.p,s:dv})}
  if(i.k==='wheel'){if(i.t>2.2&&i.b)this.ph.bi.AddForce(i.b.GetID(),this.ph.vec(-i.v.x*K.m*1.1,0,-i.v.z*K.m*1.1),JO.EActivation_Activate);const z=i.p.z,x=i.p.x;if(i.p.y<this.rd.ry(z)-2.5&&this.rd.hole(z,x)>.2||abs(z-V.p.z)>42||abs(this.rd.side(x,z))>24){const sd=sgn(V.W[i.wh].x)||1;V.out(sd*2.6,1.2,.4,M1);this.ph.r.Set(M1.x,Math.max(M1.y,this.rd.gh(M1.x,M1.z)+.7),M1.z);this.ph.q.Set(0,0,0,1);this.ph.bi.SetPositionAndRotation(i.b.GetID(),this.ph.r,this.ph.q,JO.EActivation_Activate);this.ph.vel(i.b,0,1,0);this.ph.spin(i.b,0,0,0);i.read();i.p0.copy(i.p);i.pv.copy(i.v);i.t=0;this.say('spare',{p:i.p.clone()});return}}
  if(K.br&&dv>K.br*(i.K.ng?1:this.kBr)&&i.t>.5&&!i.aim){this.smash(i);return}
  if(bed&&!i.bed){i.bed=1;if(i.fly){this.say('onbed',{i})}i.fly=0}else if(!bed&&i.bed){i.bed=0;if(i.cargo&&!i.hold)this.say('fallen',{i})}
  if(i.aim){i.aim.t-=dt;const m=V.out(STV[0],STV[1],STV[2],M1);if(i.p.distanceTo(m)<.62){this.burn(i,i.aim.m);return}if(i.aim.t<=0)i.aim=null}
  if(i.p.y<this.rd.gh(i.p.x,i.p.z,1)-3||i.p.z<V.p.z-75){if(i.cargo&&!i.bed)this.lost++;i.free();i.gone=1;return}
  const wt=this.rd.water(i.p.z,i.p.x);if(wt>i.p.y-.1&&i.k!=='wheel'){this.ph.bi.AddForce(i.b.GetID(),this.ph.vec(-i.v.x*K.m*1.5,K.m*this.ph.g*1.25*clamp((wt-i.p.y+.1)/.25,0,1)-i.v.y*K.m*3,-i.v.z*K.m*1.5),JO.EActivation_Activate)}
  if(this.storm.d<6&&K.m<13&&i.bed&&rnd()<dt*.35)this.ph.imp(i.b,(rnd()-.5)*K.m*3,K.m*2.4,-K.m*2.4)}
 smash(i){this.say('smash',{i,kk:i.k,p:i.p.clone(),v:i.v.clone()});if(i.cargo)this.lost++;i.free();i.gone=1}
 burn(i,m){const V=this.van,K=i.K;i.free();i.gone=1;if(m){if(m.hold===i)m.hold=null}const f0=V.fire;V.fire=clamp(V.fire+K.fu,.10,1.30);if(K.fu<0){V.boil=0;this.say('cool',{m:m?m.n:-1})}if(K.tb){V.turbo=Math.max(V.turbo,0)+K.tb;this.say('turbo',{kk:i.k})}if(i.cargo)this.burnt+=i.val;this.stat.feed++;this.say('burn',{kk:i.k,m:m?m.n:-1,f0,f:V.fire})}
 near(m,k){let b=null,bd=1e9;for(const i of this.it)if((!k||i.k===k)&&!i.hold){const d=i.p.distanceTo(m.w);if(d<bd){bd=d;b=i}}return b}
 // ---- what the big button does now. {k, hold time, i thing, w wheel}
 ctx(m){const V=this.van;if(m.seat||m.clm||m.act&&m.act.k!=='fix')return null;const l=m.loc(M3).clone(),h=m.hold;const st=hyp(l.x-STV[0],l.z-STV[2]+.25);{const e=this.evCtx(m,l,h,st);if(e)return e}if(h){
   if(h.k==='wheel'){const w=V.W.filter(w=>!w.on).sort((a,b)=>hyp(a.x-l.x,a.z-l.z)-hyp(b.x-l.x,b.z-l.z))[0];if(w&&hyp(w.x-l.x,w.z-l.z)<1.7)return{k:'puton',T:1.1,w,x:w.x,y:.55,z:w.z};return{k:m.on&&m.sp<.7?'put':'throw'}}
   if(h.k==='bucket'){if(h.full&&m.on&&st<1.5)return{k:'cool',T:.35};if(!h.full&&m.on&&hyp(l.x-.6,l.z+.1)<1.1)return{k:'fill',T:.3};return{k:h.full?'splash':m.sp<.7&&m.on?'put':'throw'}}
   if(m.on&&st<1.75&&h.K.fu)return{k:'burn',T:.22};return{k:m.on&&m.sp<.7?'put':'throw'}}
  let bw=null,bd=1.35;for(const w of V.W)if(w.on&&w.nut<.72){const d=hyp(w.x-l.x,w.z-l.z);if(d<(m.on?1.15:1.35)&&d<bd+(1-w.nut)*0){bd=d;bw=w}}
  let bi=null,bs=1e9;const fx=Math.sin(m.wy),fz=Math.cos(m.wy);for(const i of this.it){if(i.hold||i.aim||i.K.ng)continue;const dx=i.p.x-m.w.x,dz=i.p.z-m.w.z,dy=i.p.y-m.w.y,d=hyp(dx,dz);if(d>1.45||dy<-.7||dy>1.9)continue;const c=(dx*fx+dz*fz)/(d||1);if(d>.6&&c<-.25)continue;const s=d-(c>.5?.35:0)+(i.k==='log'&&V.fire<.85?-.5:0)+(i.k==='wheel'&&V.off?-1:0)+(i.cargo&&i.bed?.35:0);if(s<bs){bs=s;bi=i}}
  if(bw&&(bw.nut<.35||!bi||bd<bs))return{k:'nut',T:1.15,w:bw,x:bw.x,y:.6,z:bw.z};
  if(!V.gate&&abs(l.x)<1.5&&abs(l.z+2.8)<1.15)return{k:'gate',T:.45,x:0,y:1.2,z:-2.8};
  const bk=m.on&&hyp(l.x-.6,l.z+.1)<1.05;if(bk&&(V.fire>.92||!bi))return{k:'bucket',T:.2};
  if(bi)return{k:'grab',i:bi};return null}
 // the big button goes down / is held
 press(m,c0){const c=c0||this.ctx(m);if(!c)return;const V=this.van;if(c.T&&m.id==='timur')c.T*=.72;if(c.k==='shoo')return this.shoo(m,c.c);if(c.k==='grab')return this.grab(m,c.i);if(c.k==='throw'||c.k==='splash')return this.toss(m,c.k);if(c.k==='put')return this.drop(m);m.act={k:c.k,t:0,T:c.T,w:c.w,x:c.x,y:c.y,z:c.z,held:c.k==='nut'||c.k==='puton'||c.k==='gate'||c.k==='saw',tr:c.tr};this.say('act',{m:m.n,a:c.k})}
 grab(m,i){if(m.hold||i.hold||i.gone)return;i.hold=m;i.free();i.rest=0;m.hold=i;i.fly=0;m.gt=this.t;if(!i.bed)this.stat.pick++;this.say('grab',{m:m.n,i})}
 drop(m){const i=m.hold;if(!i)return;m.hold=null;i.hold=null;i.wake(this.velOf(m,M1));i.t=0}
 velOf(m,o){if(m.on){this.van.at(m.w,o);o.add(M4a.copy(m.v).applyQuaternion(this.van.q))}else o.copy(m.v);return o}
 toss(m,kk){const i=m.hold,V=this.van;if(!i)return;const base=this.velOf(m,new T3.Vector3()),fx=Math.sin(m.wy),fz=Math.cos(m.wy);m.thr=.36;
  if(kk==='splash'){i.full=0;this.douse(M4a.set(m.w.x+fx*.8,m.w.y+.6,m.w.z+fz*.8));this.say('splash',{m:m.n,p:m.w.clone(),fx,fz});for(const o of this.men)if(o!==m&&o.w.distanceTo(m.w)<2.6){o.wet=3;o.stum=Math.max(o.stum,.35)}return}
  const s=[0,0,0];let aim=0;const go=(tx,ty,tz,tv,T)=>{s[0]=(tx-i.p.x)/T+tv.x;s[1]=(ty-i.p.y)/T+.5*this.ph.g*T;s[2]=(tz-i.p.z)/T+tv.z;aim=1};
  if(!m.on){/* up onto the bed, also when the van rolls */V.out(-.1,1.95,-1.0,M1);const dx=M1.x-m.w.x,dz=M1.z-m.w.z,d=hyp(dx,dz);if(d<7.5&&(dx*fx+dz*fz)/d>.45&&i.k!=='wheel'){const T=.60+d*.045;V.at(M1,M2);go(M1.x,M1.y,M1.z,M2,T);i.fly=1}}
  else{V.out(...STV,M1);const dx=M1.x-m.w.x,dz=M1.z-m.w.z,d=hyp(dx,dz);if(i.K.fu>0&&(dx*fx+dz*fz)/d>.72){const T=.30+d*.05;V.at(M1,M2);go(M1.x,M1.y,M1.z,M2,T);i.aim={t:T+.25,m}}}
  if(!aim){const w=clamp(24/i.K.m,.55,1.25);s[0]=base.x+fx*6.2*w;s[1]=Math.max(0,base.y)+3.6*w;s[2]=base.z+fz*6.2*w}
  m.hold=null;i.hold=null;i.wake();this.ph.vel(i.b,s[0],s[1],s[2]);this.ph.spin(i.b,(rnd()-.5)*5,(rnd()-.5)*3,(rnd()-.5)*5);i.v.set(...s);i.pv=i.v.clone();i.t=0;this.say('throw',{m:m.n,i})}
 // the thing in the hands
 carry(m){const i=m.hold,big=i.k==='wheel'?.50:i.K.d[0];const fx=Math.sin(m.wy),fz=Math.cos(m.wy),d=.32+Math.min(.30,(i.K.s==='c'?i.K.d[1]:i.K.s==='o'?i.K.d[0]:i.K.d[2]||.14)*.9),y=i.k==='wheel'?1.02:i.k==='bucket'?.86:1.08;const k=clamp((this.t-(m.gt||0))/.16,0,1);M1.set(m.w.x+fx*d,m.w.y+y,m.w.z+fz*d);i.p.lerp(M1,k<1?k*.6+.1:1);i.q.slerp(MQ.setFromAxisAngle(UP,m.wy),k<1?.35:1);i.v.set(0,0,0);if(k<1){i.p.y=Math.max(i.p.y,m.w.y+.3)}const a=m.act,V=this.van;if(a){const u=clamp(a.t/a.T,0,1);if(a.k==='burn'){V.out(0,1.52,-.16,M1);i.p.lerp(M1,u*u)}else if(a.k==='cool'){V.out(0,2.12,.02,M1);const e=sst(0,.45,u);i.p.lerp(M1,e*.75);i.q.multiply(MQ.setFromAxisAngle(XAX,sst(.35,.9,u)*2.0))}else if(a.k==='puton'&&a.w){const w=a.w;V.out(w.x+sgn(w.x)*.30*(1-u),WR+.02,w.z,M1);const e=sst(0,.6,u);i.p.lerp(M1,e);i.q.slerp(V.q,e)}}}
 work(m,dt){const a=m.act,V=this.van;if(!a)return;if(a.held&&!m.in.a){m.act=null;return}if(a.k==='saw'){this.sawStep(m,a,dt);return}if(a.w){const l=m.loc(M3);if(hyp(a.w.x-l.x,a.w.z-l.z)>1.95){m.act=null;return}}a.t+=dt;if(a.t<a.T)return;m.act=null;const h=m.hold;
  if(a.k==='burn'&&h)this.burn(h,m);else if(a.k==='nut'){a.w.nut=1;this.stat.nut++;this.say('nut1',{w:a.w.i,m:m.n})}else if(a.k==='puton'&&h&&!a.w.on){h.gone=1;m.hold=null;a.w.on=1;a.w.nut=1;this.stat.wheel++;this.say('wheel1',{w:a.w.i,m:m.n})}
  else if(a.k==='gate'){V.setGate(1);this.stat.gate++;this.say('gate1',{m:m.n})}else if(a.k==='bucket'&&!h){const i=new Item(this,'bucket',m.w.x,m.w.y+.8,m.w.z,{rest:1});i.full=1;i.hold=m;i.rest=0;m.hold=i;m.gt=this.t;this.it.push(i);this.say('fill',{m:m.n})}else if(a.k==='fill'&&h){h.full=1;this.say('fill',{m:m.n})}
  else if(a.k==='cool'&&h){h.gone=1;m.hold=null;V.fire=Math.max(.12,V.fire-.34);V.boil=0;this.stat.cool++;this.say('cool',{m:m.n})}}
 // ---- to the wheel and back
 takeWheel(m){if(m.seat){this.leave(m);return}if(!m.on&&m.w.distanceTo(this.van.p)>4.5)return;const o=this.men.find(q=>q.seat===1);if(o){if(!o.ai)return;this.leave(o)}if(m.hold)this.drop(m);m.toVan();m.act=null;m.clm={k:'in',t:0,T:.42,a:m.p.clone(),b:new T3.Vector3(...SEAT),y0:m.yw,y1:0};this.say('seat',{m:m.n})}
 leave(m){if(!m.seat)return;m.seat=0;const free=this.men.some(o=>o!==m&&o.on&&!o.seat&&hyp(o.p.x-.35,o.p.z+.75)<.5);m.clm={k:'out',t:0,T:.42,a:new T3.Vector3(...SEAT),b:new T3.Vector3(free?-.3:.3,BED,-.85),y0:0,y1:PI};this.say('unseat',{m:m.n})}
 // ---- walking, jumping, climbing, being thrown about
 move(m,dt){if(m.net&&!m.ai&&!m.seat&&!this.mate&&!(m.clm&&m.clm.a))return this.netMove(m,dt);const V=this.van,T=this.rd,I=m.in;m.stum=Math.max(0,m.stum-dt);m.thr=Math.max(0,m.thr-dt);m.wet=Math.max(0,m.wet-dt);
  if(m.seat){m.on=1;m.p.set(...SEAT);m.yw=0;m.v.set(0,0,0);m.fl=1;m.sp=0;return}
  if(m.clm){const c=m.clm;c.t+=dt;const u=clamp(c.t/c.T,0,1),e=u*u*(3-2*u);m.p.lerpVectors(c.a,c.b,e);m.p.y=lerp(c.a.y,c.b.y,Math.min(1,u*1.5))+(c.k==='up'?0:Math.sin(u*PI)*.7);m.yw=c.y0+wrap(c.y1-c.y0)*e;m.v.set(0,0,0);if(u>=1){m.clm=null;m.fl=1;if(c.k==='in')m.seat=1;if(c.k==='hop'){m.fl=0;m.toLand();this.say('off',{m:m.n})}}return}
  if(I.ap){I.ap=0;this.press(m)}this.work(m,dt);
  // where to
  let ix=I.x,iy=I.y,l=hyp(ix,iy);if(l>1){ix/=l;iy/=l;l=1}if(m.stum>.5)l*=.25;const cy=I.g,hv=(m.hold&&m.id!=='marcus'?m.hold.k==='wheel'?.66:clamp(1.05-m.hold.K.m*.013,.6,1):1)*(m.id==='zoe'?1.12:1);let dx=0,dz=0;if(l>.06){const an=Math.atan2(-ix,iy)+cy;dx=Math.sin(an);dz=Math.cos(an)}const wy=Math.atan2(dx,dz);
  const loc=m.on?wrap(wy-V.yaw):wy;let sp=(m.on?WLK:RUN)*l*hv;if(m.act&&m.act.held)sp*=.15;if(!m.on){const wt=T.water(m.p.z,m.p.x);if(wt>m.p.y+.3)sp*=.6}
  const vx=l>.06?Math.sin(loc)*sp:0,vz=l>.06?Math.cos(loc)*sp:0,k=m.fl?(m.stum>.5?2:13):3;m.v.x=damp(m.v.x,vx,k,dt);m.v.z=damp(m.v.z,vz,k,dt);
  if(m.act&&(m.act.w||m.act.x!=null)){const q=m.loc(M3),ty=Math.atan2(m.act.x-q.x,m.act.z-q.z)+(m.on?0:V.yaw);m.yw+=wrap(ty-m.yw)*Math.min(1,dt*10)}else if(m.act&&/burn|cool/.test(m.act.k)&&m.on){m.yw+=wrap(Math.atan2(STV[0]-m.p.x,STV[2]+.3-m.p.z)-m.yw)*Math.min(1,dt*14)}else if(l>.06)m.yw+=wrap(loc-m.yw)*Math.min(1,dt*11);
  m.sp=hyp(m.v.x,m.v.z);
  if(m.on){/* the van pulls the floor away */const a=this.aL,f=hyp(a.x,a.z);if(f>4.5&&m.fl){const q=(f-4.5)/f*.55;m.v.x-=a.x*q*dt;m.v.z-=a.z*q*dt;if(f>9&&m.stum<=0){m.stum=.55;this.say('stum',{m:m.n})}}if(m.fl&&a.y>10&&m.stum<=0){m.v.y=Math.min(3.2,a.y*.17);m.fl=0;m.stum=.45}}
  // jump
  m.jb=I.j?.12:Math.max(0,(m.jb||0)-dt);I.j=0;m.co=m.fl?.09:Math.max(0,(m.co||0)-dt);if(m.jb>0&&m.co>0&&m.stum<.8){m.v.y=JMP*(m.hold?.88:1);m.fl=0;m.jb=0;m.co=0;this.say('jump',{m:m.n})}
  m.v.y-=GRV*dt;const fy=m.p.y;m.p.addScaledVector(m.v,dt);
  // boxes of the van
  const L=m.loc(M1),near=abs(L.x)<2.4&&abs(L.z)<4.2&&L.y<4;let fl=-1e9;const was=m.fl;m.fl=0;m.push=0;
  if(near){const L0=L.clone();let hit=null;for(const b of V.gate?BOXG:BOX){const top=b[1]+b[4],bot=b[1]-b[4],ex=b[3]+MR,ez=b[5]+MR,qx=L.x-b[0],qz=L.z-b[2];if(abs(qx)>=ex||abs(qz)>=ez||L.y+MH<bot)continue;if(L.y>=top-.36||(fy-(m.on?0:V.p.y))>=top-.05){if(abs(qx)<b[3]+MR*.6&&abs(qz)<b[5]+MR*.6)fl=Math.max(fl,top);continue}
     const px=ex-abs(qx),pz=ez-abs(qz);if(px<pz){L.x+=sgn(qx)*px;hit=[b,-sgn(qx),0]}else{L.z+=sgn(qz)*pz;hit=[b,0,-sgn(qz)]}}
   // things in the way are pushed
   for(const i of this.it){if(i.hold||i.rest||!i.b||!i.bed&&m.on)continue;const il=m.on?i.l:V.into(i.p,M2),r=i.K.s==='c'?.20:i.K.s==='o'?i.K.d[0]:i.K.d[0]*1.05,ht=i.K.s==='c'?i.K.d[1]:i.K.d[1]||i.K.d[0],qx=L.x-il.x,qz=L.z-il.z,d=hyp(qx,qz),mn=r+MR*.85;if(d>=mn||il.y-ht>L.y+1.5||il.y+ht<L.y+.12)continue;if(L.y>=il.y+ht-.30){fl=Math.max(fl,il.y+ht-.02);continue}const pn=mn-d,nx=qx/(d||1),nz=qz/(d||1);L.x+=nx*pn*.55;L.z+=nz*pn*.55;const f=Math.min(2.2,pn*9);this.ph.imp(i.b,...M2.set(-nx*f*i.K.m*.35,i.K.m*.05,-nz*f*i.K.m*.35).applyQuaternion(V.q).toArray());m.push=1}
   if(m.on)m.p.copy(L);else if(L.distanceToSquared(L0)>1e-8)V.out(L.x,L.y,L.z,m.p);
   // up onto the van
   if(hit&&l>.25){const lw=m.on?loc:wrap(loc-V.yaw),dt2=Math.sin(lw)*hit[1]+Math.cos(lw)*hit[2],n=hit[0][6];if(!m.on&&dt2>.35&&/floor|rail|gate|low|barrel/.test(n)){m.cw=(m.cw||0)+dt;if(m.cw>.10||!was){m.cw=0;m.toVan();m.clm={k:'up',t:0,T:m.hold?.62:.5,a:m.p.clone(),b:new T3.Vector3(clamp(m.p.x,-.72,.72),BED,clamp(m.p.z,-2.35,-.55)),y0:m.yw,y1:Math.atan2(hit[1],hit[2])};this.say('climb',{m:m.n});return}}}else m.cw=0}
  // which floor carries me
  const inV=near&&abs(L.x)<1.25&&abs(L.z)<3.1&&L.y>.70;if(m.on&&!inV){m.toLand();this.say('off',{m:m.n})}else if(!m.on&&inV&&fl>-1e8&&m.v.y<=V.v.y+1.5){m.toVan()}
  if(m.on){if(m.p.y<=fl+.02&&m.v.y<=.01){if(m.v.y<-4)this.say('land',{m:m.n,s:-m.v.y});m.p.y=fl;m.v.y=0;m.fl=1}else if(was&&m.v.y<=0&&m.p.y<fl+.25&&m.p.y>fl){m.p.y=fl;m.v.y=0;m.fl=1}}
  else{const g=T.gh(m.p.x,m.p.z);for(const s of T.solids){const qx=m.p.x-s.x,qz=m.p.z-s.z,r=(s.b?Math.max(s.b[0],s.b[2]):s.r*.9)+MR,d=hyp(qx,qz);if(d<r&&m.p.y<s.y+(s.b?s.b[1]:s.r*.75)&&d>.01){m.p.x+=qx/d*(r-d);m.p.z+=qz/d*(r-d)}}if(m.p.y<=g+.01||was&&m.v.y<=0&&m.p.y<g+.32){if(m.v.y<-4.5)this.say('land',{m:m.n,s:-m.v.y});m.p.y=g;m.v.y=0;m.fl=1}}
  m.air=m.fl?0:m.air+dt}
 stormStep(dt){const s=this.storm,V=this.van;if(this.phz!=='go'){return}if(!s.on){if(this.o.storm!=null&&!s.gone&&V.p.z>this.o.storm){s.on=1;s.z=V.p.z-190;this.say('storm')}return}const d=V.p.z-s.z;s.z+=dt*this.leg.sk*this.kSt*(d>210?9.5:d>120?6.6:d>40?5.4:4.4);s.d=V.p.z-s.z;if(s.d<-150){/* it has blown over */s.on=0;s.gone=1;s.d=999;this.say('storm0');return}if(s.d<8&&!s.in){s.in=1;this.say('stormin')}else if(s.d>30)s.in=0;
  // inside the storm the wind takes one thing after another
  if(s.d<3){s.tk=(s.tk==null?3.2:s.tk)-dt;if(s.tk<=0){s.tk=5.5+(s.n=(s.n||0)+1)*.4;const q=this.it.filter(i=>i.bed&&i.b&&!i.hold&&i.k!=='log'&&i.k!=='wheel'&&i.k!=='bucket').sort((a,b)=>b.p.y-a.p.y)[0];if(q){const sd=rnd()<.5?-1:1;M1.set(V.r.x*sd*4.2+V.v.x*.8,7.2,V.r.z*sd*4.2+V.v.z*.8);this.ph.vel(q.b,M1.x,M1.y,M1.z);this.ph.spin(q.b,6*sd,4,5);this.say('blown',{i:q,p:q.p.clone()})}}}else s.tk=3.2}
 checks(dt){const V=this.van,T=this.rd;this.top=Math.max(this.top,V.p.z);if(this.phz!=='go')return;const L=T.len;
  for(const m of this.men)if(!m.on&&!m.clm){const far=m.p.distanceTo(V.p);if(far>48||m.p.y<T.ry(m.p.z)-7&&T.hole(m.p.z,m.p.x)>.5){if(m.hold)this.drop(m);m.put(0,BED+.02,-1.5,0);m.ep=(m.ep|0)+1;this.say('back',{m:m.n})}}
  if(V.p.y<T.ry(V.p.z)-7.5&&!T.gap.some(g=>V.p.z>g.A-14&&V.p.z<g.B+14)){this.fell++;this.phz='fall';this.fT=0;this.fz=V.p.z;this.say('fall');return}
  if(V.p.y<T.ry(V.p.z)-3.2&&V.p.y<T.gh(V.p.x,V.p.z-0,1)+6&&T.gap.some(g=>V.p.z>g.A-3&&V.p.z<g.B+3)){this.fell++;this.phz='fall';this.fT=0;this.say('fall');return}
  if(V.u.y<.25)this.flip=(this.flip||0)+dt;else this.flip=0;if(this.flip>3.2||V.p.y<T.gh(V.p.x,V.p.z,1)-2.5){this.flip=0;this.reset(V.p.z,0);this.say('reset')}
  if(abs(V.sp)<.5&&!V.off&&V.fire>.15&&V.drv&&V.brk===0){this.stk=(this.stk||0)+dt;if(this.stk>5){this.stk=0;this.reset(V.p.z-2,0);this.say('reset')}}else this.stk=0;
  if(V.p.z>L-44){this.phz='end';this.eT=0;this.count();this.say('end')}}
 // the van stands on the road again, with the things that were on the bed
 reset(z,lose){const V=this.van,T=this.rd,bed=this.it.filter(i=>i.b&&i.bed||i.keepB);const loc=bed.map(i=>i.bed?i.l.clone():i.keepB);const x=T.rx(z),y=T.gh(x,z,1)+.12,n=T.nor(x,z,{});const E=new T3.Quaternion().setFromUnitVectors(UP,V1.set(n.x,n.y,n.z)).multiply(new T3.Quaternion().setFromAxisAngle(UP,T.yaw(z)));const J=JO,ph=this.ph;ph.r.Set(x,y,z);ph.q.Set(E.x,E.y,E.z,E.w);ph.bi.SetPositionAndRotation(V.b.GetID(),ph.r,ph.q,J.EActivation_Activate);ph.vel(V.b,0,0,0);ph.spin(V.b,0,0,0);V.read();V.p0.copy(V.p);V.q0.copy(V.q);V.st=0;V.lv.copy(V.v);
  bed.forEach((i,j)=>{i.keepB=null;const l=loc[j];V.out(clamp(l.x,-.85,.85),clamp(l.y,1.3,2.4)+.05,clamp(l.z,-2.5,-.3),M1);ph.r.Set(M1.x,M1.y,M1.z);ph.q.Set(E.x,E.y,E.z,E.w);if(i.b){ph.bi.SetPositionAndRotation(i.b.GetID(),ph.r,ph.q,J.EActivation_Activate);ph.vel(i.b,0,0,0);ph.spin(i.b,0,0,0);i.read();i.pv.copy(i.v);i.t=0;i.p0.copy(i.p)}});for(const m of this.men)if(!m.seat){m.put(m.n%2?-.4:.4,BED+.02,-1.2,0);m.ep=(m.ep|0)+1}}
 // out of the canyon: friends with ropes, some cargo is gone
 fallStep(dt){this.fT+=dt;if(this.fT>1.5&&!this.fT2){this.fT2=1;const g=this.fz!=null?{A:this.fz-40,B:this.fz-9}:this.rd.gap.find(g=>abs(this.van.p.z-g.z)<30)||this.rd.gap[0];this.fz=null;const bed=this.it.filter(i=>i.b);let k=0;for(const i of bed){if(i.p.distanceTo(this.van.p)<12&&(i.k==='log'||k++%3)){i.keepB=new T3.Vector3((rnd()-.5)*1.4,1.5+rnd()*.6,-2.2+rnd()*1.6);i.bed=0}else if(i.cargo&&i.p.z>g.A-20){this.lost++;i.free();i.gone=1}}for(const w of this.van.W){w.on=1;w.nut=Math.max(w.nut,.6)}this.van.fire=Math.max(.5,this.van.fire);this.van.setGate(1);this.it=this.it.filter(i=>!i.gone);this.reset(g.B+14,1);for(const m of this.men)m.br.gw=0;this.ph.ground(g.B+14,56)}if(this.fT>2.0){this.phz='go';this.fT2=0;this.say('again')}}
 count(){const r={};let s=0;for(const i of this.it)if(i.cargo&&i.K.pr&&(i.bed||i.hold&&i.hold.on)){r[i.k]=(r[i.k]||0)+1;s+=i.val}this.res={r,s,own:0};this.res.v={};for(const i of this.it)if(i.cargo&&i.K.pr&&(i.bed||i.hold&&i.hold.on)){this.res.v[i.k]=(this.res.v[i.k]||0)+i.val;if(i.own)this.res.own+=i.val}}
 tick(dt){if(this.phz==='fall'){this.fallStep(dt);if(this.phz==='fall'&&!this.fT2&&this.fT<1.4){const V=this.van;V.p0.copy(V.p);V.q0.copy(V.q);V.drv=null;V.step(dt);this.ph.jolt.Step(dt,1);V.read();for(const i of this.it){i.p0.copy(i.p);i.q0.copy(i.q);if(i.b)i.read()}for(const m of this.men){m.w0.copy(m.w);m.wy0=m.wy;m.world()}}return}this.step(dt);if(this.phz==='end')this.eT+=dt}
 // ================= THE HELPER: does the most urgent job, a little slower than a person =================
 brain(m,dt){const V=this.van,B=m.br,I=m.in,me=this.men.find(o=>o.me);if(m.seat){/* a person wants the wheel: press the button */I.a=0;return}I.x=I.y=0;I.a=0;if(m.clm||m.stum>.4)return;
  B.w-=dt;if(!this.men.some(o=>o.seat===1||o.clm&&o.clm.k==='in')&&(m.on||m.w.distanceTo(V.p)<4.5)&&this.phz==='go'&&!m.hold){this.takeWheel(m);return}if(!this.men.some(o=>o.seat===1)&&m.hold&&m.on){this.drop(m);return}
  if(B.w>0)return;const J=this.jobFor(m),h2=m.hold;B.job=J;if(J&&J.k==='t'){const dx=V.p.x-V.f.x*1.3-m.w.x,dz=V.p.z-V.f.z*1.3-m.w.z,d=hyp(dx,dz);if((Math.sin(m.wy)*dx+Math.cos(m.wy)*dz)/d>.85&&d<6.2){I.ap=1;B.w=.25;/* it falls down again and again: leaves it */if(h2&&(h2.tn=(h2.tn||0)+1)>2)h2.skip=this.t+90}else if(d>5)this.goTo(m,0,-1.5,.3);else this.steerM(m,Math.atan2(dx,dz),.3);return}
  if(!J){/* stands and looks ahead */if(!m.on)this.goTo(m,0,-1.2,.3);else{this.goTo(m,-.45,-1.05,.25);if(m.sp<.3)m.yw+=wrap(0-m.yw)*dt*3}return}
  if(J.k==='drop'||J.a==='put'&&h2){const l=m.loc(M3);B.dt=(B.dt||0)+dt;if(!m.on||hyp(l.x-J.x,l.z-J.z)<.5||B.dt>1.4){B.dt=0;this.drop(m);B.w=.3;return}}else B.dt=0;
  let c=this.ctx(m);/* the helper knows which thing it wants, also when others lie nearer */if(J.k==='get'&&!m.hold&&!m.act){const q=J.i.p,dy=q.y-m.w.y;if(hyp(q.x-m.w.x,q.z-m.w.z)<1.3&&dy>-.7&&dy<1.8)c={k:'grab',i:J.i}}else if(J.a==='nut'&&!m.act){const l=m.loc(M3),w=J.w;if(hyp(w.x-l.x,w.z-l.z)<(m.on?1.15:1.35))c={k:'nut',T:1.15,w,x:w.x,y:.6,z:w.z}}
  if(J.k==='get'&&c&&c.k==='grab'&&c.i===J.i||J.a&&c&&c.k===J.a){if(!m.act){this.press(m,c);B.w=J.a==='burn'?.45:.25}I.a=1;if(c.T)B.w=0;return}if(m.act){I.a=1;return}
  if(J.i&&J.k==='get'){const q=J.i;if(m.on&&q.bed)this.goTo(m,q.l.x,q.l.z,.75);else this.goW(m,q.p,.9)}else if(J.x!=null)this.goTo(m,J.x,J.z,.35);
  // cannot reach it: throws it out of the way of the mind
  if(J.i!==B.ji){B.ji=J.i;B.jt=0}B.jt+=dt;if(J.i&&J.k==='get'&&B.jt>(J.i.k==='wheel'?20:6)){J.i.skip=this.t+15;B.jt=0}
  B.st=m.sp<.25?(B.st||0)+dt:0;if(B.st>1.6){B.st=0;if(J.i&&J.k==='get')J.i.skip=this.t+30;I.j=1}}
 jobFor(m){const V=this.van,h=m.hold,run=V.sp>1.5;
  if(V.off){const w=V.W.find(w=>!w.on);if(h&&h.k==='wheel'){return{k:'on',a:'puton',x:w.x*1.75,z:w.z}}if(h){return{k:'drop',a:'throw',x:0,z:-1.5}}const i=this.it.find(i=>i.k==='wheel'&&!i.hold);if(i&&V.sp<4&&!this.men.some(o=>o!==m&&o.ai&&o.br.job&&o.br.job.i===i))return{k:'get',i}}
  if(h){if(h.k==='bucket')return{k:'c',a:h.full?'cool':'put',x:.15,z:-.85};if(!m.on)return{k:'t',a:'throw',x:0,z:-1.6};if(h.K.fu>0&&V.fire<(this.needF?.82:.62)&&(!h.cargo||V.fire<.16))return{k:'b',a:'burn',x:-.1,z:-.95};return{k:'d',a:'put',x:h.cargo?.1:-.55,z:h.cargo?-2:-.9}}
  const oth=k=>this.men.some(o=>o!==m&&o.ai&&o.br.job&&o.br.job.k===k);{const J=this.evJob(m,run,oth);if(J)return J}
  if(V.fire>1.04&&!oth('bk')&&!oth('c'))return{k:'bk',a:'bucket',x:.35,z:-.72};
  const w=V.W.filter(w=>w.on&&w.nut<.36&&!this.men.some(o=>o!==m&&o.ai&&o.br.job&&o.br.job.w===w)&&(w.i>1||V.sp<1&&w.nut<.24)).sort((a,b)=>a.nut-b.nut)[0];if(w&&(V.fire>.25||w.nut<.1))return w.i>1&&m.on?{k:'n',a:'nut',w,x:w.x*.72,z:w.z}:{k:'n',a:'nut',w,x:sgn(w.x)*1.62,z:w.z};
  if(!V.gate&&!oth('g'))return{k:'g',a:'gate',x:0,z:-2.35};
  if(V.fire<(this.needF?.80:.52)&&!(V.fire>.3&&this.men.some(o=>o!==m&&o.ai&&o.hold&&o.hold.K.fu>0))){const q=this.it.filter(i=>i.k==='log'&&!i.hold&&(i.bed||!run&&i.p.distanceTo(V.p)<14)&&this.fre(i,m)).sort((a,b)=>a.p.distanceTo(m.w)-b.p.distanceTo(m.w))[0];if(q)return{k:'get',i:q};if(V.fire<.13){const q=this.it.filter(i=>i.bed&&!i.hold&&i.K.fu>.1&&this.fre(i,m)).sort((a,b)=>(a.K.pr||0)-(b.K.pr||0)||a.p.distanceTo(m.w)-b.p.distanceTo(m.w))[0];if(q){if(!this.sadT||this.t-this.sadT>12){this.sadT=this.t;this.say('sad',{m:m.n})}return{k:'get',i:q}}}}
  if(V.sp<1.2){const q=this.it.filter(i=>((i.k==='log'||i.k==='hay')&&this.logs<5||i.cargo)&&!i.hold&&!i.bed&&!i.aim&&i.p.distanceTo(V.p)<10&&i.v.length()<2.5&&this.fre(i,m)).sort((a,b)=>(a.k==='log'?0:4)+a.p.distanceTo(m.w)-(b.k==='log'?0:4)-b.p.distanceTo(m.w))[0];if(q)return{k:'get',i:q}}return null}
 // walk to a place in the space of the van
 goTo(m,x,z,r){const V=this.van;if(m.on&&abs(x)>1.2){this.goW(m,V.out(x,.3,z,M4a).clone(),.3);return 0}const l=m.loc(M3);let dx=x-l.x,dz=z-l.z;const d=hyp(dx,dz);if(d<r){m.in.x=m.in.y=0;return 1}if(!m.on){if(abs(x)<1.3&&abs(z)<3){/* up onto the bed: from the side or the back */const e=abs(l.z+1.5)<1.4||l.z>-2.9?[(l.x>0?1:-1)*1.5,clamp(l.z,-2.2,-.8)]:[x*.6,-3.3];if(hyp(e[0]-l.x,e[1]-l.z)>.35){x=e[0];z=e[1]}dx=x-l.x;dz=z-l.z}const q=abs(x)<1.3&&abs(z)<3?null:this.round(l.x,l.z,x,z);if(q){dx=q[0]-l.x;dz=q[1]-l.z}}this.steerM(m,Math.atan2(dx,dz)+V.yaw,Math.min(1,.35+d));return 0}
 // the van stands in between: over the best corner
 round(x,z,X,Z){const X0=1.45,Z0=3.25,cut=(a,b,c,d)=>{let t0=0,t1=1;for(const[p,q,h]of[[a,c-a,X0],[b,d-b,Z0]]){if(abs(q)<1e-6){if(abs(p)>=h)return 0;continue}let u=(-h-p)/q,w=(h-p)/q;if(u>w)[u,w]=[w,u];t0=Math.max(t0,u);t1=Math.min(t1,w)}return t1-t0>.02};if(!cut(x,z,X,Z))return null;let b=null,bd=1e9;for(const cx of[-1.85,1.85])for(const cz of[-3.75,3.75]){const d0=hyp(cx-x,cz-z);if(d0<.35)continue;const d=d0+hyp(X-cx,Z-cz)+(cut(x,z,cx,cz)?30:0)+(cut(cx,cz,X,Z)?5:0);if(d<bd){bd=d;b=[cx,cz]}}return b}
 goW(m,p,r){const V=this.van,w=m.w;if(m.on){const l=V.into(p,M3),lx=l.x,lz=l.z;const sx=lx>0?1:-1;/* over the rail or out at the back */if(lz<-3.2)this.goTo(m,m.p.x*.5,-2.45,.1);else this.goTo(m,sx*.80,clamp(lz,-2.3,-.7),.1);m.br.wt=(m.br.wt||0)+1/60;/* one leap over the rail, also when boxes stand in the way */if(V.sp<3&&(lz<-3.2?m.p.z<-2.25:abs(m.p.x)>.62||m.br.wt>.6)){m.br.wt=0;const bk=lz<-3.2;m.clm={k:'hop',t:0,T:.5,a:m.p.clone(),b:new T3.Vector3(bk?m.p.x:sx*1.62,.55,bk?-3.35:clamp(m.p.z,-2.2,-.7)),y0:m.yw,y1:bk?PI:sx*PI/2};this.say('jump',{m:m.n})}return 0}if(hyp(p.x-w.x,p.z-w.z)<r)return 1;const l=V.into(p,M3),lx=l.x,lz=l.z;m.loc(M3);if(this.round(M3.x,M3.z,lx,lz)){this.goTo(m,lx,lz,.1);return 0}this.steerM(m,Math.atan2(p.x-w.x,p.z-w.z),1);return 0}
 steerM(m,wy,s){m.in.g=0;m.in.x=-Math.sin(wy)*s;m.in.y=Math.cos(wy)*s}}
const BOXG=[...BOX,GATE];

