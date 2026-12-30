// ================= WHAT HAPPENS ON THE ROAD: goats, crows, fallen trees, rolling rocks, fire on the bed, wind =================
function railsTo(l){const d=l*.055;for(const b of[...BOX.filter(b=>/^rail/.test(b[6])),GATE]){b[1]=1.30+d;b[4]=.26+d}}
const GOATN=5;
Object.assign(Game.prototype,{
 fre(i,m){return!(i.skip>this.t)&&!this.men.some(o=>o!==m&&o.ai&&o.br.job&&o.br.job.i===i)},
 evStep(dt){const V=this.van,T=this.rd,z=V.p.z;this.hornT=Math.max(0,this.hornT-dt);if(this.phz!=='go')return;
  for(const e of T.evs)if(!e.on&&z>e.z-(e.k==='tree'?95:e.k==='goat'?130:0)){e.on=1;this.evGo(e)}
  this.beasts(dt);this.rocks(dt);this.gust(dt);this.flames(dt);
  // a tree over the road that is hit very fast breaks
  for(const t of this.trk)if(!t.done&&abs(t.z-z)<4.4&&V.sp>9.6+(V.turbo>0?-2:0)&&z<t.z&&t.z-z<3.6){const s=V.sp;this.treeOff(t,1);this.ph.vel(V.b,V.v.x*.55,V.v.y+1.4,V.v.z*.55);for(const w of V.W)w.nut=Math.max(.05,w.nut-.22);this.say('ram',{p:new T3.Vector3(t.x,t.y,t.z),s})}
  for(const i of this.it){if(i.k==='goat'&&i.b)this.goatStep(i,dt);if(i.k==='ice'&&i.cargo){/* it melts in the sun and next to the stove */const h=i.bed&&hyp(i.l.x-STV[0],i.l.z-.2)<1.1?2.4:1;i.ml=(i.ml||0)+dt*h*(1+V.fire)/300;i.val=Math.round((i.v0=i.v0||i.val)*Math.max(.35,1-i.ml*.8))}}},
 evGo(e){const V=this.van,T=this.rd;
  if(e.k==='goat'){for(let i=0;i<GOATN;i++){const d=(i-2)*1.7+(rnd()-.5),z=e.z+(rnd()-.5)*5,x=T.rx(z)+d*Math.sqrt(1+T.l(T.S,z)**2);this.cr.push({k:'goat',st:'stay',p:new T3.Vector3(x,T.gh(x,z),z),p0:new T3.Vector3(x,T.gh(x,z),z),v:new T3.Vector3(),yw:rnd()*TAU,ph:rnd()*9,t:rnd()*3,c:i%3,n:this.cn=(this.cn||0)+1})}this.gl=0;this.say('goats')}
  else if(e.k==='crow'){for(let i=0;i<3;i++){const p=V.out((i-1)*7+(rnd()-.5)*4,9+i,-26-i*4,new T3.Vector3());this.cr.push({k:'crow',st:'come',p,p0:p.clone(),v:new T3.Vector3(),yw:0,ph:rnd()*9,t:2.2+i*1.7,sd:i-1,n:this.cn=(this.cn||0)+1})}this.say('crows')}
  else if(e.k==='tree'){const z=e.z,x=T.rx(z),yw=T.yaw(z)+e.sd*.10,y=T.gh(x,z,1)+.40;this.ph.vec(4.4,.30,.30);const q=new T3.Quaternion().setFromAxisAngle(UP,yw),b=this.ph.body(new JO.BoxShape(this.ph.a,.04,null),x,y,z,{st:1,fr:.6,q:[q.x,q.y,q.z,q.w]});this.trk.push({x,y,z,yw,b,pr:0,done:0,sd:e.sd});this.say('treeon')}
  else if(e.k==='rock'){this.rk={n:3+(this.leg.d*2|0),t:1.1,sd:this.rd.sea?1:e.sd};this.say('rocks')}
  else if(e.k==='gust'){this.gus={t:-1.3,sd:e.sd};this.say('gust')}
  else if(e.k==='bolt')this.bolt()},
 bolt(){const V=this.van,q=this.it.filter(i=>i.bed&&!i.hold&&i.K.fu>0&&!i.bf);const i=q[rnd()*q.length|0];if(i){i.bf=.01;this.say('bolt',{p:i.p.clone(),i})}else this.say('bolt',{p:V.out(3,1,8,new T3.Vector3())})},
 // ---- goats and crows
 beasts(dt){const V=this.van,T=this.rd;let sc=0;for(const c of this.cr){c.p0.copy(c.p);c.t-=dt;
   if(c.k==='goat'){const dx=c.p.x-V.p.x,dz=c.p.z-V.p.z,d=hyp(dx,dz),ah=dx*V.f.x+dz*V.f.z;
    if(c.st==='stay'){c.ph+=dt;if(this.hornT>0&&ah>0&&d<30+(this.up.horn|0)*8){c.st='run';c.sd=sgn(T.side(c.p.x,c.p.z))||1;c.t=3.5}else if(ah>0&&d<5.2&&V.sp>1.5||d<3){if(this.gl<2&&abs(T.side(c.p.x,c.p.z))<4.4){this.gl++;c.st='leap';c.t=c.T=.85;c.a=c.p.clone();c.sl=[(rnd()-.5)*.9,1.55,-1.4-rnd()*.7];this.say('meh',{p:c.p.clone()})}else{c.st='run';c.sd=sgn(T.side(c.p.x,c.p.z)-T.side(V.p.x,V.p.z))||1;c.t=3;this.say('meh',{p:c.p.clone()})}}}
    else if(c.st==='run'){const yw=T.yaw(c.p.z)+c.sd*1.15;c.yw+=wrap(yw-c.yw)*Math.min(1,dt*9);const s=c.t>0?6.2:0;c.p.x+=Math.sin(c.yw)*s*dt;c.p.z+=Math.cos(c.yw)*s*dt;c.ph+=dt*s*1.6;const g=T.gh(c.p.x,c.p.z);c.p.y=g+abs(Math.sin(c.ph))*.22*(s>0?1:0);if(d>70||c.t<-14)c.dead=1}
    else if(c.st==='leap'){const u=clamp(1-c.t/c.T,0,1);V.out(...c.sl,M1);c.p.lerpVectors(c.a,M1,u);c.p.y=lerp(c.a.y,M1.y,u)+Math.sin(u*PI)*1.5;c.yw=Math.atan2(M1.x-c.a.x,M1.z-c.a.z);c.ph+=dt*9;if(u>=1){c.dead=1;const i=new Item(this,'goat',c.p.x,c.p.y,c.p.z,{cargo:1,ya:c.yw});i.c=c.c;V.at(c.p,M2);this.ph.vel(i.b,M2.x,M2.y-1,M2.z);i.eat=3+rnd()*2;i.hp=1;this.it.push(i);this.say('goaton',{i,p:c.p.clone()})}}}
   else{/* a crow */c.ph+=dt*(c.st==='away'?13:10);const tg=M1;let sp=11+Math.max(0,V.sp);
    if(c.st==='come'){V.out(c.sd*2.4,5.2+Math.sin(c.ph*.2)*.5,-2.5,tg);if(c.t<0&&c.p.distanceTo(tg)<4){const q=this.it.filter(i=>i.bed&&!i.hold&&i.b&&i.cargo&&i.K.m<=13&&!i.bf&&!this.cr.some(o=>o.i===i)).sort((a,b)=>b.p.y-a.p.y)[0];if(q){c.i=q;c.st='dive';c.t=4}else c.t=2;if((c.no=(c.no||0)+(q?0:1))>2)c.st='away'}}
    else if(c.st==='dive'){if(!c.i||c.i.hold||c.i.gone||!c.i.bed){c.i=null;c.st='come';c.t=1.5}else{tg.copy(c.i.p).y+=.35;sp=6+Math.max(0,V.sp);if(c.p.distanceTo(tg)<.55){const i=c.i;i.hold=c;i.free();i.rest=0;i.bed=0;c.st='lift';c.t=5;c.on=0;this.say('steal',{i,p:c.p.clone()})}}}
    else if(c.st==='lift'){V.out(c.sd*7+(c.sd?0:5),5+(5-c.t)*2.2,-3-(5-c.t)*4,tg);sp=2.0+Math.max(0,V.sp)*1.0+(5-c.t)*1.3;if(c.t<0){const i=c.i;if(i){i.gone=1;i.hold=null;if(i.cargo)this.lost++;this.say('stolen',{i})}c.i=null;c.st='away';c.t=4}}
    else if(c.st==='away'){tg.set(c.p.x+(c.sd||1)*20,c.p.y+9,c.p.z-6);sp=13;if(c.t<-3)c.dead=1}
    M2.copy(tg).sub(c.p);const l=M2.length()||1;M2.multiplyScalar(Math.min(sp,l*3.5)/l);if(c.st==='dive'&&l<5)M2.add(V.v).addScaledVector(V.v,-Math.min(1,l*.0));else if(c.st==='lift')M2.add(M4a.copy(V.v).multiplyScalar(clamp(c.t/5,0,1)*.0));c.v.lerp(M2,1-Math.exp(-dt*(c.st==='dive'?9:4)));c.p.addScaledVector(c.v,dt);const ry=Math.atan2(c.v.x,c.v.z);c.yw+=wrap(ry-c.yw)*Math.min(1,dt*6);const g=T.gh(c.p.x,c.p.z,1)+.6;if(c.p.y<g)c.p.y=g;
    if(c.i&&c.st==='lift'){c.i.p.copy(c.p).y-=.32+c.i.K.d[1||0]*.6;c.i.v.set(0,0,0)}
    // the horn, and a person who jumps next to it
    if(c.st!=='away'&&c.st!=='come'&&this.hornT>0&&(c.hf=(c.hf||0)+dt)>.18-(this.up.horn|0)*.03)this.shoo(null,c)}
  }this.cr=this.cr.filter(c=>!c.dead)},
 shoo(m,c){if(c.st==='away')return;const V=this.van,i=c.i;if(i&&i.hold===c){i.hold=null;i.wake(V.v);i.t=0;i.fly=1}c.i=null;c.st='away';c.t=3;c.v.y+=5;c.v.x+=(rnd()-.5)*6;this.say('shoo',{p:c.p.clone(),m:m?m.n:-1})},
 goatStep(i,dt){const V=this.van,T=this.rd,id=i.b.GetID();if(i.bed){/* stands on its feet, hops about, eats what it finds */const u=M1.set(0,1,0).applyQuaternion(i.q),ax=M2.crossVectors(u,UP);this.ph.spin(i.b,ax.x*9+V.w.x,V.w.y+(i.tw||0),ax.z*9+V.w.z);i.gr=0;i.hp-=dt;i.tw=damp(i.tw||0,0,2,dt);if(i.hp<0){i.hp=1.3+rnd()*2.2;const a=rnd()*TAU,s=1.1+rnd()*.8;this.ph.imp(i.b,Math.sin(a)*s*i.K.m,2.3*i.K.m,Math.cos(a)*s*i.K.m);i.tw=(rnd()-.5)*8;if(rnd()<.4)this.say('meh',{p:i.p.clone()})}
   i.eat-=dt;if(i.eat<0){let b=null,bd=1.25;for(const o of this.it)if(o!==i&&o.bed&&!o.hold&&/melon|hay|rug|silk|tea|chili/.test(o.k)){const d=o.p.distanceTo(i.p);if(d<bd){bd=d;b=o}}if(b){i.eat=9;if(b.cargo)this.lost++;b.free();b.gone=1;this.say('eaten',{i:b,p:b.p.clone()});if(b.k==='chili'){/* too hot! */i.hp=0;i.eat=14;this.say('hotgoat',{i});V.fire=Math.min(1.2,V.fire+.10);for(const m of this.men)if(m.on&&!m.seat&&m.p.distanceTo(i.l)<1.4)m.stum=.6}}else i.eat=2}}
  else if(i.t>.9&&i.v.length()<4&&i.p.y<T.gh(i.p.x,i.p.z)+.6){i.free();i.gone=1;this.cr.push({k:'goat',st:'run',p:i.p.clone(),p0:i.p.clone(),v:new T3.Vector3(),yw:V.yaw,ph:0,t:3,sd:sgn(T.side(i.p.x,i.p.z))||1,c:i.c|0,n:this.cn=(this.cn||0)+1});this.say('meh',{p:i.p.clone()})}},
 // ---- rocks from the slope
 rocks(dt){const V=this.van,T=this.rd,R=this.rk;if(R){R.t-=dt;if(R.t<0){R.t=1.0+rnd()*.7;const z=V.p.z+clamp(V.sp*1.75+3,8,30),d=R.sd*(13+rnd()*3),x=T.rx(z)+d,y=T.gh(x,z)+1.2,k=this.leg.ri===3?'snowb':'rock',i=new Item(this,k,x,y,z);const sp=8+rnd()*2.5;this.ph.vel(i.b,-R.sd*sp,-1,(rnd()-.5)*2+V.sp*.12);this.ph.spin(i.b,0,0,R.sd*8);this.it.push(i);this.say('rock1',{p:i.p.clone()});if(--R.n<=0)this.rk=null}}
  for(const i of this.it)if(i.K.ng&&i.b&&i.t>9){i.free();i.gone=1}},
 gust(dt){const g=this.gus,V=this.van;if(!g)return;g.t+=dt;if(g.t<0)return;if(g.t>2.6){this.gus=null;return}const k=Math.sin(clamp(g.t/2.6,0,1)*PI),rl=1-(this.up.rail|0)*.10;for(const i of this.it)if(i.b&&i.bed&&i.K.m<26&&!i.K.live){const f=i.K.m*k*(i.K.m<9?10.5:i.K.m<16?7.5:4.5)*rl;this.ph.bi.AddForce(i.b.GetID(),this.ph.vec(V.r.x*g.sd*f,f*.35,V.r.z*g.sd*f),JO.EActivation_Activate)}this.ph.bi.AddForce(V.b.GetID(),this.ph.vec(V.r.x*g.sd*VMASS*2.0*k,0,V.r.z*g.sd*VMASS*2.0*k),JO.EActivation_Activate);for(const m of this.men)if(m.on&&!m.seat&&!m.clm&&m.fl)m.v.x+=g.sd*k*dt*9},
 // ---- fire on the bed: from sparks and from lightning
 flames(dt){const V=this.van;if(this.leg.n>=4&&(V.fire>.93||V.turbo>0)&&rnd()<dt*(.05+.05*this.leg.d)*(this.wet?.4:1)*(this.leg.R.hot||1)&&!this.it.some(i=>i.bf)){const q=this.it.filter(i=>i.bed&&!i.hold&&i.K.fu>0&&i.cargo);if(q.length){q[rnd()*q.length|0].bf=.01;this.say('spark')}}
  for(const i of this.it){if(!i.bf)continue;i.bf+=dt*(this.wet?.75:1);if(this.rd.water(i.p.z)>i.p.y){i.bf=0;continue}if(!i.hold&&i.bed&&i.bf>3.4&&!i.bs){i.bs=1;let b=null,bd=.95;for(const o of this.it)if(!o.bf&&o.bed&&!o.hold&&o.K.fu>0){const d=o.p.distanceTo(i.p);if(d<bd){bd=d;b=o}}if(b)b.bf=.01}if(i.bf>7.5){if(i.hold&&i.hold.hold===i)i.hold.hold=null;if(i.cargo)this.lost++;i.free();i.gone=1;this.say('ash',{i,p:i.p.clone()})}}},
 douse(p){let n=0;for(const i of this.it)if(i.bf&&i.p.distanceTo(p)<2.7){i.bf=0;i.bs=0;n++}if(n)this.say('out',{p:p.clone()});return n},
 // ---- the tree over the road
 treeOff(t,ram){t.done=1;this.ph.del(t.b);const n=ram?4:5;for(let j=0;j<n;j++){const d=(j-(n-1)/2)*1.25,x=t.x+Math.cos(t.yw)*d,z=t.z-Math.sin(t.yw)*d,i=new Item(this,'log',x,t.y+.15,z,{ya:t.yw});this.ph.vel(i.b,(rnd()-.5)*(ram?6:1.4)+(ram?this.van.v.x*.7:0),ram?4+rnd()*3:1.2,(rnd()-.5)*2+(ram?this.van.v.z*.85:0));this.it.push(i)}this.say('treeoff',{p:new T3.Vector3(t.x,t.y,t.z),ram})},
 sawStep(m,a,dt){const t=a.tr;if(t.done||this.treeD(m,t)>1.9){m.act=null;return}t.pr+=dt*(m.id==='timur'?.52:.40);a.t=t.pr*a.T;if((m.sw=(m.sw||0)-dt)<0){m.sw=.34;this.say('sawn',{m:m.n,p:m.w.clone()})}if(t.pr>=1){m.act=null;this.treeOff(t)}},
 treeD(m,t){const c=Math.cos(t.yw),s=Math.sin(t.yw),x=m.w.x-t.x,z=m.w.z-t.z,u=clamp(x*c-z*s,-4.4,4.4);return hyp(x-u*c,z+u*s)},
 // ---- what the button and the helpers do about it
 evCtx(m,l,h,st){if(!h&&!m.on)for(const t of this.trk)if(!t.done&&this.treeD(m,t)<1.35){const c=Math.cos(t.yw),s=Math.sin(t.yw),x=m.w.x-t.x,z=m.w.z-t.z,u=clamp(x*c-z*s,-4.2,4.2);this.van.into(M1.set(t.x+u*c,t.y,t.z-u*s),M2);return{k:'saw',T:1,tr:t,x:M2.x,y:M2.y,z:M2.z}}
  for(const c of this.cr)if(c.k==='crow'&&(c.st==='dive'||c.st==='lift')&&hyp(c.p.x-m.w.x,c.p.z-m.w.z)<2.0&&c.p.y-m.w.y<3.4&&(!h||h.k!=='bucket'))return{k:'shoo',c};
  if(h&&h.k==='bucket'&&h.full&&m.on&&this.van.fire<1.02&&this.it.some(i=>i.bf&&i.p.distanceTo(m.w)<2.4))return{k:'splash'};return null},
 evJob(m,run,oth){const V=this.van,h=m.hold;for(const t of this.trk)if(!t.done&&t.z>V.p.z-3&&t.z<V.p.z+16&&V.sp<1.2){const c=Math.cos(t.yw),s=Math.sin(t.yw),u=((m.n%4)-1.5)*1.3;if(h)return{k:'drop',a:'put',x:0,z:-1.6};this.van.into(M1.set(t.x+u*c-s*.8,t.y,t.z-u*s-c*.8),M2);return m.on?{k:'saw',a:'saw',x:(m.n%2?1:-1)*1.9,z:-1}:{k:'saw',a:'saw',x:M2.x,z:M2.z}}
  const cr=this.cr.find(c=>c.k==='crow'&&(c.st==='dive'||c.st==='lift')&&c.p.distanceTo(m.w)<3.4);if(cr&&!h&&m.on&&!oth('shoo')){V.into(cr.p,M2);return{k:'shoo',a:'shoo',x:clamp(M2.x,-.9,.9),z:clamp(M2.z,-2.5,-.6)}}
  const bf=!h&&this.it.filter(i=>i.bf>.6&&i.bed&&!i.hold&&this.fre(i,m)).sort((a,b)=>b.bf-a.bf)[0];if(bf)return{k:'get',i:bf};
  if(h&&h.bf)return m.on?{k:'b',a:'burn',x:-.1,z:-.95}:{k:'d',a:'throw',x:0,z:-1.6};
  if(!h&&run){const g=this.it.find(i=>i.k==='goat'&&i.bed&&!i.hold&&this.fre(i,m)&&this.it.some(o=>o.bed&&/melon|hay|rug|silk|tea|chili/.test(o.k)));if(g&&m.on)return{k:'get',i:g}}
  if(h&&h.k==='goat')return{k:'over',a:'throw',x:.72,z:-1.5};return null},
 // how fast a careful driver goes now
 evCap(m,z,v,dt){const V=this.van,T=this.rd,k=T.kind(z+8);let cap=11.5;const mu=T.mu[k];if(mu<.4)cap=Math.min(cap,8.2);else if(mu<.6)cap=Math.min(cap,9.4);
  for(const t of this.trk)if(!t.done&&t.z>z){const q=t.z-z-5.2;if(q<60){if(V.turbo>1.0&&q<26||v>10.8&&q<12)return 99;cap=Math.min(cap,q>1?Math.sqrt(2*3.0*(q-.8))+.6:0)}}
  if(V.brk===0||1){const c=this.cr.some(c=>c.k==='crow'&&(c.st==='dive'||c.st==='lift'))||this.cr.some(c=>c.k==='goat'&&c.st==='stay'&&c.p.z>z&&c.p.z<z+20);m.hw=c?(m.hw||0)+dt:0;m.in.h=m.hw>1.1&&m.hw%2.6<.2?1:0;if(this.cr.some(c=>c.k==='goat'&&c.st==='stay'&&c.p.z>z&&c.p.z<z+14))cap=Math.min(cap,6)}return cap}});
