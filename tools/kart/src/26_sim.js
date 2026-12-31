// ================= THE RACE (no pictures). 60 steps a second; obstacles are pure functions of the clock =================
const GRV=25,KR=1.05,hsh=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
const SPL={fire:{},bomb:{},ice:{},wind:{},bolt:{},shield:{},turbo:{},glove:{},swap:{},giant:{},comet:{}},SPK=Object.keys(SPL);
//            first ............................. last
const SPW={fire:[14,16,14,6],bomb:[10,14,12,6],ice:[22,14,6,2],wind:[0,8,14,12],bolt:[0,3,9,16],shield:[24,14,8,4],turbo:[16,18,18,18],glove:[14,14,12,6],swap:[0,4,8,8],giant:[0,3,10,16],comet:[0,0,4,16]};
// ---- obstacles: hazAt(C,h,t,f) calls f(x,y,z,radius,kind,index) for everything that hurts now
const onRoad=(C,h,d,ds,y)=>{const q=at(C.m,h.i+(ds||0),d);q[1]+=y||0;return q};
function hazAt(C,h,t,f){const T=t+(h.ph||0)*h.per+h.id*.37,u=T/h.per,n=Math.floor(u),p=u-n,hw=h.hw;let q;switch(h.k){
 case'pend':{const a=Math.sin(u*TAU)*1.02,L=9.4;q=onRoad(C,h,Math.sin(a)*L,0,10.9-Math.cos(a)*L);f(q[0],q[1],q[2],1.75,'tumble',0,a);break}
 case'roll':{const s=n&1?1:-1,d=s*lerp(-hw-9,hw+9,p);q=onRoad(C,h,d,(hsh(n+h.id)-.5)*7,2);f(q[0],q[1],q[2],2,'tumble',0,d/2,s);break}
 case'drum':{for(let i=0;i<3;i++){const s=(n&1)?1:-1,pp=p*1.35-i*.16;if(pp<0||pp>1)continue;const d=s*lerp(-hw-5,hw+5,pp);q=onRoad(C,h,d,(i-1)*4.4,1.15);f(q[0],q[1],q[2],1.15,'spin',i,d/1.15,s)}break}
 case'ball':{for(let i=0;i<2;i++){const pp=(p+i*.5)%1,s=i?1:-1;if(pp>.62)continue;const v=pp/.62,d=s*lerp(-hw-7,hw+7,v);q=onRoad(C,h,d,i?5:-5,.9+Math.sin(v*PI)*2.6);f(q[0],q[1],q[2],1,'spin',i,v,s)}break}
 case'fall':{for(let i=0;i<3;i++){const e=n*3+i+h.id*17,pp=p*1.5-i*.22;if(pp<0||pp>1)continue;q=onRoad(C,h,(hsh(e)*2-1)*(hw-1.6),(hsh(e+.5)-.5)*16,0);const y=pp<.62?0:0,H=pp<.62?34*(1-Math.pow(pp/.62,2)):0;f(q[0],q[1]+H+1.3,q[2],pp>.92?0:pp>.60?2.1:H<3?1.9:0,'tumble',i,pp,H)}break}
 case'dust':{const d=Math.sin(u*TAU)*(hw-1),s=Math.sin(u*TAU*.5+1)*9;q=onRoad(C,h,d,s,0);f(q[0],q[1]+1.5,q[2],2.3,'spin',0,T);break}
 case'train':{const V=30,x=p*h.per*V-70,L=h.len;f(0,0,0,0,x>-70&&x<L+70?'run':'',0,x,L);if(x>-hw-9&&x-L<hw+9){const a=Math.max(-hw-9,x-L),b=Math.min(hw+9,x);for(let d=a;d<=b+1.7;d+=1.7){q=onRoad(C,h,Math.min(d,b),0,1.6);f(q[0],q[1],q[2],1.95,'train',1,x,L)}}break}
 case'press':{for(let i=0;i<3;i++){const pp=(p+i*.31)%1,y=pressY(pp);q=onRoad(C,h,(i-1)*hw*.66,0,y+1.6);f(q[0],q[1],q[2],y<1.7?hw*.33:0,y<.15&&pp>.56?'wall':'squash',i,y,pp)}break}
 case'gate':{const e=gateD(u),d=e*hw*.5;f(...onRoad(C,h,d,0,1.5).slice(0,3),0,'gate',0,e,hw*.5);for(let i=-2;i<=2;i++){q=onRoad(C,h,d+i*hw*.215,0,1.2);f(q[0],q[1],q[2],1.05,'wall',i+3,e)}break}
 case'block':{for(let i=0;i<2;i++){const s=i?1:-1,d=Math.sin(u*TAU+(i?PI*.8:0))*(hw-1.7);q=onRoad(C,h,d,s*5.5,1.3);f(q[0],q[1],q[2],1.7,'wall',i,d)}break}
 case'geys':{for(let i=0;i<3;i++){const pp=(p+[0,.62,.33][i])%1,up=pp>.62?Math.min(1,(pp-.62)*12)*Math.min(1,(1-pp)*9):0;q=onRoad(C,h,(i-1)*hw*.62,(i&1?4:-3),0);f(q[0],q[1]+1.6,q[2],up>.5?1.9:0,'lift',i,up,pp)}break}
 case'snow':{for(let i=0;i<2;i++){const pp=(p+i*.5)%1,e=n*2+i+(p+i*.5>1?2:0)+h.id*7,d=(hsh(e)*2-1)*(hw-2),s=lerp(46,-30,pp);q=onRoad(C,h,d,s,1.7);f(q[0],q[1],q[2],pp<.05||pp>.95?0:1.75,'spin',i,s/1.7,pp)}break}
 case'fan':{const on=p<.62?Math.min(1,p*8)*Math.min(1,(.62-p)*8):0,s=h.id&1?1:-1;q=onRoad(C,h,0,0,1);f(q[0],q[1],q[2],on>.05?-10:0,'fan',s,on,u);break}}}
const pressY=p=>p<.40?5.2:p<.50?5.2+(p-.40)*4:p<.56?5.6*(1-Math.pow((p-.5)/.06,2)):p<.74?0:5.2*ease((p-.74)/.26),gateD=u=>{const n=Math.floor(u),p=u-n,a=n&1?1:-1;return p<.72?a:lerp(a,-a,ease((p-.72)/.28))};
// ---- a kart: vm top speed, ac pull, tn turning, ms weight
const VM=26.5;
class Kart{constructor(o){Object.assign(this,{id:0,n:'',bot:null,rem:0,vm:1,ac:1,tn:1,ms:1,ch:1,x:0,y:0,z:0,a:0,h:0,v:0,vy:0,ex:0,ez:0,gr:1,air:0,st:0,sts:0,dr:0,dd:0,dc:0,dl:0,bo:0,bp:0,p:0,i:0,f:0,d:0,pr:0,lp:1,fin:0,ft:0,out:0,sp:0,tu:0,fz:0,sq:0,iv:0,it:'',nit:0,itT:0,sh:0,gi:0,co_:0,cm:0,co:0,slip:0,tr:0,trk:0,pi:0,ro:0,ys:0,inp:{st:0,dr:0,br:0,use:0},hb:0,lt:[],be:1e9,ls:0,mh:0,wb:0,ko:0,hits:0,dea:0},o)}}
class Race{constructor(o){this.o=o={trk:0,laps:3,mode:'race',seed:1,lv:.5,cd:3.6,...o};this.C=courseOf(o.trk);this.t=-o.cd;this.ev=[];this.S=[];this.R=rng(o.seed*7+3);this.uid=1;const C=this.C;this.laps=o.mode==='ko'?99:o.laps;this.bx=C.box.map(()=>0);this.cn=C.coin.map(()=>0);this.bk=C.brk.map(()=>0);
  this.K=o.karts.map((k,j)=>{const q=new Kart({id:j,...k}),g=o.karts.length>1?j:1,row=Math.floor(g/2),d=(g%2?1:-1)*(2.3+(row%2)*1.1),i=-5-row*3.6-(g%2)*1.6;q.d=d;this.put(q,0,i,d);q.pr=i;q.gi_=j;return q});this.rank();this.koN=26;this.over=0}
 ev_(k,o){this.ev.push({k,...o})}
 put(k,p,i,d){const P=this.C.P[p],q=at(P,i,d);k.p=p;k.i=P.ix(Math.round(i));k.x=q[0];k.y=q[1];k.z=q[2];k.a=k.h=q[3];k.d=d;k.v=0;k.vy=0;k.ex=k.ez=0;k.gr=1;k.dd=0;k.dc=0;k.ys=q[1]}
 own(k){return!k.rem}
 mainI(k){if(!k.p)return k.i+k.f;const P=this.C.P[k.p];return P.ma+(k.i+k.f)/(P.n-1)*P.ml}
 rank(){const L=this.K.slice().sort((a,b)=>(a.ko-b.ko)||((b.fin?1e7-b.ft:b.pr)-(a.fin?1e7-a.ft:a.pr)));L.forEach((k,i)=>k.pl=i+1);this.L=L}
 step(dt){const C=this.C;this.t+=dt;const go=this.t>=0;if(go&&this.t-dt<0)this.ev_('go',{});
  for(const k of this.K){if(k.rem){this.remote(k,dt);continue}if(k.bot&&!k.fin||k.auto||k.fin)this.think(k,dt);this.kart(k,dt,go)}
  this.pairs(dt);if(go){this.things(dt);this.spells(dt)}this.rank();
  if(go&&this.o.mode==='ko'&&!this.over&&!this.o.guest&&this.t>this.koN){const L=this.L.filter(k=>!k.ko),k=L[L.length-1];if(L.length>1){k.ko=1;k.kt=this.t;k.pl_=L.length;this.ev_('ko',{id:k.id,x:k.x,y:k.y,z:k.z});this.koN=this.t+(L.length>5?13:15);if(L.length===2){L[0].fin=1;L[0].ft=this.t;this.over=1;this.ev_('fin',{id:L[0].id,pl:1})}}for(const q of this.K)if(q.ko&&!q.kv)q.kv=1}
  if(this.ev.length>90)this.ev.splice(0,30)}
 // ---- one kart
 kart(k,dt,go){const C=this.C,I=k.inp;k.iv=Math.max(0,k.iv-dt);if(k.ko){k.v=damp(k.v,0,3,dt);k.x+=Math.sin(k.h)*k.v*dt;k.z+=Math.cos(k.h)*k.v*dt;k.out=9;return}
  if(!go){k.v=0;if(I.dr&&!k.pd&&!k.hb){const q=this.t;k.hb=q>-.5?2:1;if(k.hb===2)this.ev_('gem',{id:k.id})}k.pd=I.dr;if(k.bot&&!k.hb&&this.t>-.4&&this.R()<k.bot.q*.02)k.hb=2;k.sts=damp(k.sts,I.st,8,dt);return}
  if(k.hb===2){k.hb=3;this.boost(k,1.1,1)}
  if(k.out>0){k.out-=dt;if(k.out<=0){k.out=0;k.iv=2;this.ev_('back',{id:k.id})}else return}
  const P=C.P[k.p],hurt=k.sp>0||k.tu>0||k.fz>0;for(const q of['sp','tu','fz','sq','sh','gi','co_','bo'])if(k[q]>0){k[q]-=dt;if(k[q]<=0){k[q]=0;if(q!=='bo'&&q!=='sh')k.iv=Math.max(k.iv,1.5);if(q==='tu')this.ev_('up',{id:k.id})}}
  if(k.nit&&(k.itT-=dt)<=0){k.it=k.nit;k.nit=0;k.itA=0;this.ev_('item',{id:k.id,it:k.it})}if(k.it)k.itA=(k.itA||0)+dt;
  if(I.use&&!k.pu&&k.it&&!hurt&&!k.fin)this.use(k);k.pu=I.use;
  // steering and drift
  const st=hurt?0:k.wb?-I.st:I.st;k.sts=damp(k.sts,st,11,dt);const v=k.v,ice=P.ice[k.i]&&k.gr&&!k.p;
  if(I.dr&&!k.pd&&!hurt){if(!k.gr&&k.air>.12&&!k.tr&&k.y>k.ys+.5){k.tr=1;k.trk=0;this.ev_('trick',{id:k.id})}else if(k.gr&&!k.dd&&abs(st)>.2&&v>11){k.dd=sgn(st);k.dc=0;k.dl=0;k.vy=3.6;k.gr=0;k.air=0;this.ev_('hop',{id:k.id})}}
  if(I.dr&&!k.dd&&k.gr&&!hurt&&abs(st)>.45&&v>11&&k.air<=0){k.dd=sgn(st);k.dc=0;k.dl=0}
  k.pd=I.dr;
  if(k.dd&&(hurt||!I.dr||v<8)){if(!hurt&&k.dl)this.boost(k,[0,.75,1.25,1.9][k.dl],0,k.dl);k.dd=0;k.dc=0;k.dl=0}
  let w;if(k.dd){const q=st*k.dd;w=k.dd*(1.18+q*.80)*k.tn;if(k.gr){k.dc+=dt*(.62+.55*Math.max(0,q))*(k.dcm||1);const l=k.dc>2.6?3:k.dc>1.45?2:k.dc>.6?1:0;if(l>k.dl){k.dl=l;this.ev_('charge',{id:k.id,l})}}}else w=st*lerp(2.5,1.30,clamp(v/30,0,1))*k.tn;
  if(v<4)w*=v/4;if(!k.gr)w*=.55;if(k.bo>0&&!k.dd)w*=.92;k.a=wrap(k.a+w*dt);k.slip=damp(k.slip,k.dd*.42,k.dd?5:7,dt);
  k.h=wrap(k.h+wrap(k.a-k.h)*(1-Math.exp(-(ice?1.5:k.gr?13:4)*dt)));
  // speed
  const off=abs(k.d)>P.H[k.i]+.35&&k.gr&&!(k.bo>0),mud=P.q&&P.q.mud&&!(k.bo>0)&&!k.co_&&k.i>16&&k.i<P.n-16;let vm=VM*k.vm*(1+Math.min(10,k.co)*.006)*(k.bf||1);if(off)vm*=.60;if(mud)vm*=.60;if(k.sq>0)vm*=.62;if(k.gi>0)vm*=1.08;if(k.bo>0)vm*=1+.30*k.bp;if(k.wbst>0)vm*=1.06;if(k.co_>0)vm=43;if(k.fin)vm*=.62;
  if(hurt){k.v=damp(v,0,k.fz>0?.5:k.tu>0?1.1:2.2,dt)}else if(I.br&&!k.dd){k.v=v>0?Math.max(-7,v-34*dt):Math.max(-7,v-14*dt)}else{const ac=(k.bo>0||k.co_>0?46:17*k.ac)*(k.gr?1:.25);k.v=v<vm?Math.min(vm,v+ac*dt*(1-Math.pow(clamp(v/vm,0,1),4)*.72)):Math.max(vm,v-(off||mud?30:k.gr?11:2)*dt);if(k.gr&&!k.dd)k.v-=abs(st)*v*.045*dt*(ice?0:1)}
  k.ex*=Math.exp(-3.2*dt);k.ez*=Math.exp(-3.2*dt);
  if(k.co_>0){const e=at(C.m,this.mainI(k)+9,0);const w2=wrap(Math.atan2(e[0]-k.x,e[2]-k.z)-k.a);k.a=wrap(k.a+clamp(w2,-6*dt,6*dt));k.h=k.a}
  const mh=k.h;k.x+=(Math.sin(mh)*k.v+k.ex)*dt;k.z+=(Math.cos(mh)*k.v+k.ez)*dt;this.where(k,dt);if(k.out>0)return;
  // wind behind somebody
  this.wake(k,dt);this.touch(k,dt)}
 where(k,dt){const C=this.C;let p=k.p,L=locate(C.P[p],k.x,k.z,k.i),pen=abs(L.d)-(C.P[p].H[L.i]+C.P[p].S[L.i]-KR*.8);const tryP=(q,g)=>{const l=locate(C.P[q],k.x,k.z,g,16),e=abs(l.d)-(C.P[q].H[l.i]+C.P[q].S[l.i]-KR*.8);const ed=C.P[q].cl?0:(l.i===0&&l.f<0||l.i===C.P[q].n-1&&l.f>0)?9:0;if(e+ed<pen-(pen>0?0:.7)){p=q;L=l;pen=e}};
  if(!k.p){for(let q=1;q<C.P.length;q++){const P=C.P[q],o=(L.i-P.ma+C.n*2)%C.n;if(o<56)tryP(q,Math.min(P.n-1,o));else if(o>P.ml-56&&o<=P.ml)tryP(q,Math.max(0,P.n-1-(P.ml-o)))}}
  else{const P=C.P[k.p];if(L.i<56)tryP(0,C.m.ix(P.ma+L.i));if(L.i>P.n-56)tryP(0,C.m.ix(P.ma+P.ml-(P.n-1-L.i)))}
  const P=C.P[p];if(p!==k.p){k.p=p}k.i=L.i;k.f=L.f;k.d=L.d;
  const m0=this.mainI(k);let dp=(m0-(k.mi==null?m0:k.mi))%C.n;if(dp>C.n/2)dp-=C.n;if(dp<-C.n/2)dp+=C.n;k.mi=m0;k.pr+=dp;
  // walls
  const lim=P.H[k.i]+P.S[k.i]-KR*.8,op=P.op[k.i];if(abs(k.d)>lim&&!op){const s=sgn(k.d),a=P.A[k.i],e=abs(k.d)-lim;k.x-=Math.cos(a)*e*s;k.z+=Math.sin(a)*e*s;k.d=s*lim;const into=Math.sin(wrap(k.h-a))*s;// + = drives into the wall
   const nx=Math.cos(a)*s,nz=-Math.sin(a)*s,en=k.ex*nx+k.ez*nz;if(en>0){k.ex-=en*1.5*nx;k.ez-=en*1.5*nz}
   if(into>.02){const hard=into*k.v;k.v*=1-Math.min(.5,into*(hard>9?.75:.35));const na=a-s*.03;k.h=wrap(a+wrap(k.h-a)*.12);k.a=wrap(k.a+wrap(na-k.a)*(1-Math.exp(-(hard>9?26:9)*dt)));k.ex-=nx*Math.min(5,hard*.35);k.ez-=nz*Math.min(5,hard*.35);if(hard>7&&this.t-k.ls>.35){k.ls=this.t;this.ev_('wall',{id:k.id,x:k.x+nx,y:k.y+.6,z:k.z+nz,f:hard});if(k.dd){k.dd=0;k.dc=0;k.dl=0}}}}
  // height
  let g=op&&abs(k.d)>P.H[k.i]+P.S[k.i]+.2?null:groundAt(P,k.i,k.f,k.d);const gv=g==null?-1e9:g,y0=k.y;k.g=g;
  if(k.gr){const vy=clamp((gv-y0)/dt,-40,24);if(g==null||vy<k.vy-GRV*dt-3.2&&k.v>9){k.gr=0;k.air=0;k.ys=y0;k.y=y0+k.vy*dt;k.vy=Math.max(k.vy,0)}else{k.y=g;k.vy=vy*.5+k.vy*.5}}
  if(!k.gr){k.air+=dt;k.vy-=GRV*dt;k.y+=k.vy*dt;if(k.tr)k.trk+=dt;if(g!=null&&k.y<=g&&k.y>g-2.6){const f=-k.vy;k.y=g;k.gr=1;k.vy=0;if(f>6)this.ev_('land',{id:k.id,f,x:k.x,y:k.y,z:k.z});if(k.tr){if(k.trk>.22)this.boost(k,.9,1);k.tr=0}k.air=0}
   const lo=Math.min(P.Y[P.ix(k.i-12)],P.Y[k.i],P.Y[P.ix(k.i+12)])-9;if(k.y<lo)this.fall(k)}
  if(k.gr){const g2=groundAt(P,P.ix(k.i+1),0,k.d),g1=groundAt(P,P.ix(k.i-1),0,k.d);k.pi=damp(k.pi,g2!=null&&g1!=null?Math.atan2(g2-g1,2*P.ds):k.pi,14,dt);k.ro=damp(k.ro,P.T[k.i],10,dt)}else k.pi=damp(k.pi,clamp(k.vy*.022,-.4,.4),4,dt);
  const lp=Math.floor(k.pr/C.n)+1;if(lp>k.lp&&!k.fin){k.lt.push(this.t-(k.l0||0));if(this.t-(k.l0||0)>9)k.be=Math.min(k.be,this.t-(k.l0||0));k.l0=this.t;k.lp=lp;if(lp>this.laps){k.fin=1;k.ft=this.t-(k.pr-this.laps*C.n)/Math.max(5,k.v);this.rank();this.ev_('fin',{id:k.id,pl:k.pl,t:k.ft})}else this.ev_('lap',{id:k.id,lap:lp})}}
 fall(k){k.dea++;const P=this.C.P[k.p];let i=k.i;for(let n=0;n<40&&(P.gap[P.ix(i)]||P.gap[P.ix(i+2)]||P.gap[P.ix(i-2)]);n++)i++;for(const r of P.rp){const q=i-r.a;if(q>=-1&&q<=r.l+1)i=r.a-4}this.ev_('fall',{id:k.id,x:k.x,y:k.y,z:k.z});const pr=k.pr;this.put(k,k.p,i+3,clamp(k.d,-P.H[k.i]*.5,P.H[k.i]*.5));k.mi=null;k.out=1.5;k.co=Math.max(0,k.co-3);k.bo=0;k.co_=0;k.pr=pr;k.tr=0}
 boost(k,t,p,l){k.bo=Math.max(k.bo,t);k.bp=p||l>2?1:.8;this.ev_('boost',{id:k.id,l:l||0,t})}
 // ---- what happens to somebody
 hit(k,ty,x,z,by,o){if(k.fin||k.ko||k.out>0||k.rem)return 0;if(k.iv>0||k.co_>0||k.sp>0||k.tu>0||k.fz>0||k.sq>0||k.gi>0&&ty!=='push')return 0;if(k.sh>0){k.sh=0;k.iv=1;this.ev_('block',{id:k.id});return 0}
  k.hits++;const dx=k.x-x,dz=k.z-z,l=hyp(dx,dz)||1;k.dd=0;k.dc=0;k.dl=0;k.bo=0;const L=Math.min(k.co,ty==='tumble'||ty==='train'?4:2);k.co-=L;if(ty==='spin'){k.sp=1.05;k.v*=.55}else if(ty==='tumble'||ty==='train'||ty==='lift'){k.tu=ty==='lift'?1.5:1.75;k.vy=ty==='train'?13:ty==='lift'?13:10.5;k.gr=0;k.air=0;k.v*=.5;const f=ty==='train'?16:9;k.ex+=dx/l*f;k.ez+=dz/l*f}else if(ty==='freeze'){k.fz=1.7;k.v*=.8}else if(ty==='squash'){k.sq=3;k.sp=.5;k.v*=.25}
  if(by!=null&&by!==k.id){const b=this.K[by];if(b){b.kn=(b.kn||0)+1}}this.ev_('hit',{id:k.id,ty,by,x:k.x,y:k.y,z:k.z,co:L,sp:o||''});return 1}
 bump(k,x,z,f){const dx=k.x-x,dz=k.z-z,l=hyp(dx,dz)||1;k.ex+=dx/l*f;k.ez+=dz/l*f}
 wake(k,dt){let q=0;if(k.v>18&&!k.fz)for(const o of this.K){if(o===k||o.ko)continue;const dx=o.x-k.x,dz=o.z-k.z,f=dx*Math.sin(k.h)+dz*Math.cos(k.h),s=abs(dx*Math.cos(k.h)-dz*Math.sin(k.h));if(f>2.5&&f<15&&s<1.5){q=1;break}}k.wk=clamp((k.wk||0)+(q?dt:-dt*2),0,1.3);if(k.wk>=1.2){k.wk=0;this.boost(k,.7,0);this.ev_('slip',{id:k.id})}}
 // boxes, coins, pads, crates, obstacles
 touch(k,dt){const C=this.C,near=(o,r)=>{const dx=k.x-o.x,dz=k.z-o.z;return dx*dx+dz*dz<r*r},win=(o)=>{if((o.pi||0)!==k.p&&!(o.pi&&!k.p||!o.pi&&k.p))return false;return true},s=k.gi>0?1.7:1;
  C.box.forEach((b,j)=>{if(this.bx[j]>this.t)return;if(near(b,2.05*s)&&abs(k.y+1-b.y)<2.6){this.bx[j]=this.t+4.5;this.ev_('box',{j,id:k.id});if(!k.it&&!k.nit&&!k.fin){k.nit=this.roll(k);k.itT=k.bot?.9:1.15}}});
  C.coin.forEach((b,j)=>{if(this.cn[j]>this.t)return;if(near(b,1.7*s)&&abs(k.y+.9-b.y)<2.4){this.cn[j]=this.t+14;if(k.co<10)k.co++;k.ct=(k.ct||0)+1;this.ev_('coin',{j,id:k.id})}});
  if(k.gr)for(const b of C.pad)if(near(b,2.3)&&!(k.pdT>this.t)){k.pdT=this.t+.5;this.boost(k,1.05,1);this.ev_('pad',{id:k.id})}
  if(!k.out)C.brk.forEach((b,j)=>{if(this.bk[j]>this.t)return;if(near(b,1.75*s)&&abs(k.y+.7-b.y-.7)<2.2){this.smash(j,k);if(k.bo<=0&&k.co_<=0&&k.gi<=0&&!k.rem)k.v*=b.k==='cone'?.97:b.up?1:.86}});
  for(const h of C.haz){const q=((k.pr%C.n)+C.n)%C.n;let e=abs(q-h.i);e=Math.min(e,C.n-e);if(e>62)continue;hazAt(C,h,this.t,(x,y,z,r,ty,i,a,b)=>{if(r===0)return;if(ty==='fan'){const e2=Math.min(e,99);if(e2<11&&k.p===0&&!k.fz){const A=C.m.A[h.i],f=i*a*21*dt/(k.ms||1);k.ex+=Math.cos(A)*f;k.ez-=Math.sin(A)*f}return}
    const dx=k.x-x,dz=k.z-z,rr=r+KR*(k.gi>0?1.6:.85),dd=dx*dx+dz*dz;if(dd>rr*rr||y-k.y>r+1.7||k.y-y>r+.4)return;
    if(ty==='wall'){const l=Math.sqrt(dd)||1,nx=dx/l,nz=dz/l,e3=rr-l;k.x+=nx*e3;k.z+=nz*e3;const inn=-(Math.sin(k.h)*nx+Math.cos(k.h)*nz)*k.v;if(inn>5&&!(k.wT>this.t)){k.wT=this.t+.4;if(k.gi>0||k.co_>0){k.v*=.9}else{k.v*=.30;k.ex+=nx*7;k.ez+=nz*7;k.dd=0;k.dc=0;k.dl=0}this.ev_('wall',{id:k.id,x:x+nx*r,y:k.y+.7,z:z+nz*r,f:inn*1.3})}else k.v*=1-dt*2;return}
    if(ty==='fire'){return}if(this.hit(k,ty,x,z,null,h.k)&&h.k==='roll')this.bump(k,x,z,5)})}}
 smash(j,k){const b=this.C.brk[j];if(this.bk[j]>this.t)return;this.bk[j]=this.t+(b.k==='fence'||b.k==='crate'?16:11);this.ev_('smash',{j,id:k?k.id:-1,v:k?k.v:20,h:k?k.h:0})}
 things(dt){}
 roll(k){const n=Math.max(1,this.K.length-1),f=clamp((k.pl-1)/n,0,1)*3,a=Math.floor(Math.min(2.999,f)),t=f-a;let s=0;const W=SPK.map(q=>{let w=lerp(SPW[q][a],SPW[q][a+1],t);if(this.K.length<2)w=q==='turbo'?1:0;if((q==='comet'||q==='giant'||q==='bolt')&&(this.t<14||this.K.some(o=>o.co_>0||o.it===q)))w=0;if(q==='swap'&&k.pl===1)w=0;s+=w;return w});let r=(k.bot||k.rem?this.R():Math.random())*s;for(let i=0;i<SPK.length;i++){r-=W[i];if(r<=0)return SPK[i]}return'turbo'}
 // ---- spells
 use(k,o){const it=k.it;k.it='';k.used=(k.used||0)+1;let to=null;if(it==='swap')for(const q of this.K)if(q.pl===k.pl-1&&!q.fin&&!q.ko&&q.out<=0)to=q.id;this.ev_('use',{id:k.id,it,to,x:k.x,y:k.y,z:k.z});this.cast(k,it,to==null?-1:to)}
 cast(k,it,to){const s=Math.sin(k.h),c=Math.cos(k.h),add=o=>{const q={id:this.uid++,by:k.id,t:0,x:k.x,y:k.y+.8,z:k.z,...o};this.S.push(q);return q},v=Math.max(10,k.v);
  if(it==='fire')for(const a of[-.0])add({k:'fire',x:k.x+s*2.6,z:k.z+c*2.6,vx:Math.sin(k.h+a)*(v+21),vz:Math.cos(k.h+a)*(v+21),l:3.4,p:k.p,i:k.i,b:0});
  if(it==='bomb')add({k:'bomb',x:k.x+s*2,z:k.z+c*2,y:k.y+2.2,vx:s*(v+13),vz:c*(v+13),vy:9.5,l:2.3,p:k.p,i:k.i});
  if(it==='ice')for(const q of[-1.7,0,1.7])add({k:'ice',x:k.x-s*(3.4+abs(q)*.4)+c*q*1.3,z:k.z-c*(3.4+abs(q)*.4)-s*q*1.3,y:k.y,l:16,p:k.p,i:k.i});
  if(it==='wind')add({k:'wind',l:5.2,s:this.mainI(k)+6,ph:k.d,y:k.y});
  if(it==='bolt')add({k:'bolt',l:1.05,to:this.K.filter(q=>q.pl<k.pl&&!q.ko&&!q.fin).map(q=>q.id)});
  if(it==='shield'){k.sh=8}if(it==='turbo'&&!k.rem)this.boost(k,1.9,1);if(it==='giant'){k.gi=6.5;k.sq=0}if(it==='comet'){k.co_=4.2;k.iv=0;k.sp=k.tu=k.fz=k.sq=0}
  if(it==='glove')add({k:'glove',l:.42,hit:{}});
  if(it==='swap'){const b=this.K[to];if(b)this.swap(k,b);else if(!k.rem)this.boost(k,1.4,1)}}
 swap(a,b){const F=['x','y','z','p','i','f','d','pr','mi','lp','a','h','g'],q={};for(const f of F)q[f]=a[f];const own=k=>!k.rem;if(own(a)){for(const f of F)a[f]=b[f];a.v=Math.max(a.v,b.v,20);a.gr=0;a.vy=5;a.iv=1}if(own(b)){for(const f of F)b[f]=q[f];b.gr=0;b.vy=5;b.iv=1}this.ev_('swap',{a:a.id,b:b.id})}
 blast(x,y,z,r,by,sp){this.ev_('blast',{x,y,z,r});for(const k of this.K){const d=hyp(k.x-x,k.z-z);if(d<r&&abs(k.y-y)<6)this.hit(k,'tumble',x,z,by,sp)}this.C.brk.forEach((b,j)=>{if(hyp(b.x-x,b.z-z)<r+.6&&abs(b.y-y)<5)this.smash(j,null)})}
 gnd(q){const P=this.C.P[q.p],L=locate(P,q.x,q.z,q.i,6);q.i=L.i;q.d=L.d;q.g=groundAt(P,L.i,L.f,L.d);return[P,L]}
 spells(dt){const C=this.C;for(const q of this.S){q.t+=dt;const near=(r,f)=>{for(const k of this.K){if(k.ko||k.out>0||k.id===q.by&&q.t<(q.k==='ice'?1.2:.6))continue;const dx=k.x-q.x,dz=k.z-q.z,e=r+(k.gi>0?1.6:.9);if(dx*dx+dz*dz<e*e&&abs(k.y+.6-q.y)<3)if(f(k)===0)return}};
   if(q.k==='fire'){q.x+=q.vx*dt;q.z+=q.vz*dt;const[P,L]=this.gnd(q),lim=P.H[L.i]+P.S[L.i]-.4;q.y=q.g==null?q.y:damp(q.y,q.g+.8,12,dt);if(abs(L.d)>lim&&!P.op[L.i]&&!(q.wt>q.t)){q.wt=q.t+.12;const a=P.A[L.i],nx=Math.cos(a),nz=-Math.sin(a),e=q.vx*nx+q.vz*nz;if(e*L.d>0){q.vx-=2*e*nx;q.vz-=2*e*nz;q.b++;this.ev_('ric',{x:q.x,y:q.y,z:q.z});if(q.b>3)q.l=0}}
     near(1.2,k=>{q.l=0;this.hit(k,'spin',q.x-q.vx,q.z-q.vz,q.by,'fire');this.ev_('pop',{x:q.x,y:q.y,z:q.z});return 0});C.brk.forEach((b,j)=>{if(this.bk[j]<=this.t&&hyp(b.x-q.x,b.z-q.z)<1.7&&abs(b.y-q.y)<2.5){this.smash(j,null);q.l=0;this.ev_('pop',{x:q.x,y:q.y,z:q.z})}})}
   else if(q.k==='bomb'){q.x+=q.vx*dt;q.z+=q.vz*dt;q.vy-=GRV*dt;q.y+=q.vy*dt;this.gnd(q);if(q.g!=null&&q.y<q.g+.7&&q.vy<0){q.y=q.g+.7;q.vy*=-.42;q.vx*=.62;q.vz*=.62}near(1.4,k=>{q.l=0;return 0});if(q.t>=q.l&&!q.dn){q.dn=1;this.blast(q.x,q.y,q.z,5.6,q.by,'bomb')}}
   else if(q.k==='ice')near(1.05,k=>{q.l=0;this.hit(k,'freeze',q.x,q.z,q.by,'ice');this.ev_('icepop',{x:q.x,y:q.y,z:q.z});return 0});
   else if(q.k==='wind'){q.s+=33*dt;const i=C.m.ix(Math.floor(q.s)),e=at(C.m,q.s,Math.sin(q.t*2.3+q.ph)*(C.m.H[i]-1.4)*Math.min(1,q.t));q.x=e[0];q.z=e[2];q.y=damp(q.y,e[1]+.6,8,dt);near(2.1,k=>{if(k.id===q.by)return 1;this.hit(k,'lift',q.x,q.z,q.by,'wind')})}
   else if(q.k==='bolt'){if(q.t>=q.l&&!q.dn){q.dn=1;const to=q.to.map(i=>this.K[i]).sort((a,b)=>b.pl-a.pl).slice(0,4);for(const k of to){this.ev_('zap',{x:k.x,y:k.y,z:k.z,id:k.id});this.hit(k,'spin',k.x,k.z-1,q.by,'bolt')}}}
   else if(q.k==='glove'){const o=this.K[q.by];q.x=o.x;q.y=o.y+.6;q.z=o.z;for(const k of this.K)if(k!==o&&!k.ko&&!q.hit[k.id]&&hyp(k.x-o.x,k.z-o.z)<5.6&&abs(k.y-o.y)<3){q.hit[k.id]=1;if(k.sh<=0&&k.gi<=0&&k.co_<=0&&!k.rem&&k.iv<=0)this.bump(k,o.x,o.z,13);this.hit(k,'spin',o.x,o.z,q.by,'glove')}}}
  this.S=this.S.filter(q=>q.t<q.l)}
 // ---- karts push each other
 pairs(dt){const K=this.K;for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=K[i],b=K[j];if(a.out>0||b.out>0||a.ko||b.ko||abs(a.y-b.y)>2)continue;const ra=KR*(a.gi>0?1.8:1),rb=KR*(b.gi>0?1.8:1),dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz),r=ra+rb;if(d>=r||d<1e-4)continue;const nx=dx/d,nz=dz/d,e=r-d,ma=a.ms*(a.gi>0?5:1),mb=b.ms*(b.gi>0?5:1),wa=a.rem?0:b.rem?1:mb/(ma+mb),wb=b.rem?0:a.rem?1:ma/(ma+mb);a.x-=nx*e*wa;a.z-=nz*e*wa;b.x+=nx*e*wb;b.z+=nz*e*wb;
   if(a.co_>0&&b.co_<=0){this.hit(b,'tumble',a.x,a.z,a.id,'comet');continue}if(b.co_>0&&a.co_<=0){this.hit(a,'tumble',b.x,b.z,b.id,'comet');continue}if(a.gi>0&&b.gi<=0){this.hit(b,'squash',a.x,a.z,a.id,'giant');continue}if(b.gi>0&&a.gi<=0){this.hit(a,'squash',b.x,b.z,b.id,'giant');continue}
   const rv=(Math.sin(a.h)*a.v+a.ex-Math.sin(b.h)*b.v-b.ex)*nx+(Math.cos(a.h)*a.v+a.ez-Math.cos(b.h)*b.v-b.ez)*nz;if(rv>0){const J=Math.min(9,rv*.55+1.4);a.ex-=nx*J*wa*1.25;a.ez-=nz*J*wa*1.25;b.ex+=nx*J*wb*1.25;b.ez+=nz*J*wb*1.25;if(rv>2.5&&this.t-(a.bT||-9)>.3){a.bT=this.t;this.ev_('bump',{a:a.id,b:b.id,x:(a.x+b.x)/2,y:a.y+.6,z:(a.z+b.z)/2,f:rv})}}}}
 remote(k,dt){k.iv=Math.max(0,k.iv-dt);if(k.net)k.net(k,dt);const C=this.C;const L=locate(C.P[k.p]||C.m,k.x,k.z,k.i,14);k.i=L.i;k.f=L.f;k.d=L.d;if(!k.out)this.touchLite(k)}
 touchLite(k){const C=this.C;C.brk.forEach((b,j)=>{if(this.bk[j]<=this.t&&hyp(k.x-b.x,k.z-b.z)<1.75&&abs(k.y-b.y)<2.2)this.smash(j,k)});C.box.forEach((b,j)=>{if(this.bx[j]<=this.t&&hyp(k.x-b.x,k.z-b.z)<2.05&&abs(k.y+1-b.y)<2.6){this.bx[j]=this.t+4.5;this.ev_('box',{j,id:k.id})}});C.coin.forEach((b,j)=>{if(this.cn[j]<=this.t&&hyp(k.x-b.x,k.z-b.z)<1.7&&abs(k.y+.9-b.y)<2.4){this.cn[j]=this.t+14;this.ev_('coin',{j,id:k.id})}})}
 // ---- rivals: look at five lanes, take the best one. q = skill 0..1
 think(k,dt){const b=k.bot||(k.bot_=k.bot_||{q:.55}),C=this.C,I=k.inp,q=b.q;b.t=(b.t||0)-dt;const P=C.P[k.p],mi=this.mainI(k),near=k.p?0:1;
  if(b.t<=0){b.t=lerp(.34,.13,q)*(1+this.R()*.5);const hw=P.H[k.i],look=clamp(k.v*1.05,14,34);let bs=-1e9,bd=0;const kk=P.K[P.ix(k.i+Math.round(10+k.v*.5))]||0;
   // a side way?
   if(!k.p&&!b.sw)for(let s=1;s<C.P.length;s++){const e=(P.ix(k.i)-C.P[s].ma+C.n*2)%C.n;if(e>C.n-34){b.sw=s;b.swy=this.R()<(C.P[s].q.mud?.10+(k.it==='turbo'||k.it==='comet'?.6:0):.16+q*.30)}}if(b.sw&&!k.p){const e=(k.i-C.P[b.sw].ma+C.n*2)%C.n;if(e>40&&e<C.n-40)b.sw=0}
   for(let l=-3;l<=3;l++){const d=l/3*(hw-1.5);let s=-abs(d-k.d)*.10;s+=clamp(kk*28,-1,1)*d/hw*1.5;s-=abs(l)===3?.35:0;s+=(hsh(k.id*7+l+Math.floor(this.t*.4))-.5)*lerp(1.5,.3,q);
    if(near){for(const h of C.haz){let e=h.i-(mi%C.n+C.n)%C.n;if(e<-C.n/2)e+=C.n;if(e<-6||e>look+16)continue;if(this.R()>q*.75+.25)continue;const tt=this.t+Math.max(0,e)/Math.max(8,k.v);hazAt(C,h,tt,(x,y,z,r,ty,i,a)=>{if(ty==='fan'){return}if(!r&&h.k!=='press'&&h.k!=='fall')return;if(h.k==='fall'&&a<.3)return;const pt=at(C.m,h.i+(h.k==='fall'?0:0),d),w=(h.k==='snow'?at(C.m,mi+Math.max(4,e*.5),d):pt),dd=hyp(w[0]-x,w[2]-z),R2=(r||2.4)+2.0;if(dd<R2)s-=(ty==='wall'?2.6:4)*(1-dd/R2)+1.2})}
     for(const o of this.S){if(o.k!=='ice')continue;const f=(o.x-k.x)*Math.sin(k.h)+(o.z-k.z)*Math.cos(k.h);if(f>0&&f<26&&q>.25&&abs(o.d-d)<2)s-=2.5;if(o.d==null)this.gnd(o)}
     for(const c of C.box){if(k.it||k.nit)break;let e=c.i-k.i;if(e<-C.n/2)e+=C.n;if(e>2&&e<look+8&&abs(c.d-d)<1.6){s+=1.5;break}}
     for(const c of C.pad){if(c.pi)continue;let e=c.i-k.i;if(e<-C.n/2)e+=C.n;if(e>1&&e<look+6&&abs(c.d-d)<1.7)s+=2.6*q+.6}
     for(const c of C.brk){if(c.pi)continue;let e=c.i-k.i;if(e<-C.n/2)e+=C.n;if(e>0&&e<24&&abs(at(C.m,c.i,d)[0]-c.x)+abs(at(C.m,c.i,d)[2]-c.z)<2.6)s-=.8}
     for(const r of P.rp){let e=r.a-k.i;if(e<-C.n/2)e+=C.n;if(e>-4&&e<30&&d>r.d0&&d<r.d1)s+=.9}
     for(const o of this.K){if(o===k||o.ko)continue;const e=o.pr-k.pr;if(e>0&&e<9&&o.v<k.v+1&&abs(o.d-d)<2)s-=.7;if(abs(e)<4&&abs(o.d-d)<1.5&&k.gi<=0&&o.gi<=0)s-=.35}}
    if(s>bs){bs=s;bd=d}}
   b.d=bd}
  const L=lerp(7,10,q)+k.v*.36;let T;if(k.p){const n=P.n-1;T=k.i+L>=n?at(C.m,P.ma+P.ml+(k.i+L-n)*1.0-14,b.d*.4):at(P,k.i+L,0)}else if(b.sw&&b.swy){const S=C.P[b.sw],e=(k.i-S.ma+C.n*2)%C.n,si=e>C.n/2?e-C.n:e;T=si+L>2?at(S,Math.min(S.n-1,si+L),0):at(C.m,k.i+L,S.q.da*.7)}else T=at(P,k.i+L,b.d||0);
  let e=wrap(Math.atan2(T[0]-k.x,T[2]-k.z)-k.h);b.e=e;const kA=abs(P.K[P.ix(k.i+Math.round(k.v*.35))]||0);
  I.st=clamp(e*(k.dd?2.4:3.0),-1,1);if(k.dd)I.st=clamp((e*k.dd*4.2-.55)*k.dd,-1,1);
  const want=q>.2&&kA>1/34&&abs(e)>.10&&k.v>15&&!k.p;if(!k.dd)I.dr=want&&sgn(e)===sgn(P.K[P.ix(k.i+6)])?1:0;else I.dr=!(e*k.dd<-.10||kA<1/75&&(k.dl>0||k.dc<.2))?1:0;
  if(!k.gr&&k.air>.2&&!k.tr&&q>.4&&k.vy<3&&this.R()<.04*q)I.dr=k.pd?0:1;
  I.br=0;if(abs(e)>1.0&&k.v>13&&!k.dd)I.br=1;if(k.v<2.5&&!k.sp&&!k.tu&&!k.fz&&this.t>2){b.stk=(b.stk||0)+dt;if(b.stk>1.1){b.rv=.8;b.stk=0}}else b.stk=0;if(b.rv>0){b.rv-=dt;I.br=1;I.st=-I.st;I.dr=0}
  // speed of the rivals: skill, and a soft rubber band to the player
  if(k.bot){const me=this.K.find(o=>!o.bot&&!o.ko);let r=0;if(me){const g=clamp((me.pr-k.pr)/130,-1,1);r=g>0?g*.085:g*.055}k.bf=lerp(.875,1.0,q)*(1+r)*(b.w=b.w||1+((k.id*37%11)/11-.5)*.022)}
  // spells
  I.use=0;if(k.it&&!k.fin){b.ut=(b.ut==null?lerp(3.4,1.1,q)*(.5+this.R()):b.ut-dt);if(b.ut<=0){let ok=1;const ah=(m)=>this.K.some(o=>o!==k&&!o.ko&&o.pr-k.pr>2&&o.pr-k.pr<m&&(!o.rem||1)),bh=m=>this.K.some(o=>o!==k&&!o.ko&&k.pr-o.pr>2&&k.pr-o.pr<m);const it=k.it;if(it==='fire')ok=ah(38)&&kA<1/40;if(it==='bomb')ok=ah(26);if(it==='ice')ok=bh(26);if(it==='glove')ok=this.K.some(o=>o!==k&&!o.ko&&hyp(o.x-k.x,o.z-k.z)<4.8);if(it==='turbo'||it==='comet')ok=kA<1/55||k.p&&P.q&&P.q.mud;if(it==='shield')ok=this.S.some(s=>(s.k==='fire'||s.k==='wind')&&hyp(s.x-k.x,s.z-k.z)<16)||this.S.some(s=>s.k==='bolt');b.w8=(b.w8||0)+dt;if(b.w8>9)ok=1;if(ok&&!(this.t<5)){I.use=1;b.ut=null;b.w8=0}}}else b.ut=null}
}
