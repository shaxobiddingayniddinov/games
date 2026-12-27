// ================= THE BALL, THE RULES, THE PLAYERS (no pictures; also runs in node) =================
// x to the right, y up, side 0 stands at +z and looks to -z, side 1 the other way round. local places: right hand side = x*sg, own end = z*sg
const SPR3={
 // k air, cm spin lift, e bounce, mu grip of the floor, al how light the shell is, ts how fast the clock of the ball runs, W strongest spin
 tt:{w:1.525,l:2.74,top:.76,net:.1525,nw:.9125,r:.02,k:.112,cm:.0040,e:.88,mu:.26,al:.4,ts:.94,W:380,ws:540,v0:3.8,v1:18,mg:.035,sp:3.7,ac:26,base:2.02,bx:.12,slack:.36,we:.22,wl:.17,rally:1},
 tn:{w:8.23,l:23.77,top:0,net:.95,nw:6.4,r:.0335,k:.0204,cm:.00085,e:.75,mu:.55,al:.36,ts:1,W:310,ws:480,v0:14,v1:48,mg:.16,sp:7,ac:21,base:12.7,bx:0,slack:1.0,we:.24,wl:.19},
 bd:{w:5.18,l:13.4,top:0,net:1.535,nw:3.05,r:.03,k:.206,cm:0,e:.12,mu:.6,al:.4,ts:.97,W:0,ws:0,v0:5.2,v1:58,mg:.07,sp:5.4,ac:24,base:3.55,bx:0,slack:.88,we:.24,wl:.19}};
const SIMH=1/120;
// one whole flight, worked out at once: where the ball is at every moment, what it touches
function fly(K,p,v,w,o){o=o||{};const S=SPR3[K],N=o.n||(K==='tn'?760:520),P=new Float32Array(N*3),ev=[];let x=p[0],y=p[1],z=p[2],a=v[0],b=v[1],c=v[2],wx=w[0],wy=w[1],wz=w[2],n=0,dead=0,netted=0,fl=0;const tb=K==='tt',hw=S.w/2+S.r*.6,hl=S.l/2+S.r*.6;let under=0,wb=null,bi=1e9;const spun=i=>{if(!wb){wb=[wx,wy,wz];bi=i}};
 for(let i=0;i<N;i++){P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;n=i+1;if(dead)continue;
  let q=1/(1+S.k*Math.sqrt(a*a+b*b+c*c)*SIMH);if(S.cm&&!fl){const ax=S.cm*(wy*c-wz*b),ay=S.cm*(wz*a-wx*c),az=S.cm*(wx*b-wy*a);a+=ax*SIMH;b+=ay*SIMH;c+=az*SIMH}b-=9.81*SIMH;a*=q;b*=q;c*=q;
  const ox=x,oy=y,oz=z;x+=a*SIMH;y+=b*SIMH;z+=c*SIMH;
  // the net
  if(oz*z<=0&&oz!==z&&!netted){const u=oz/(oz-z),ny=oy+(y-oy)*u,nx=ox+(x-ox)*u;const hh=S.top+S.net+(K==='tn'?Math.min(.12,Math.abs(nx)*.024)-.036:0),lo=K==='bd'?.76:S.top;ev.push({t:i+u,k:'x',x:nx,y:ny,z:0});
   if(Math.abs(nx)<S.nw&&ny-S.r<hh&&ny>lo-.02){if(ny>hh-S.r*.55&&K!=='bd'){ev.push({t:i+u,k:'c',x:nx,y:ny,z:0});c*=.42;b=Math.abs(b)*.25+(K==='tt'?.7:1.6);a*=.8;wx=wy=wz=0;y=Math.max(y,hh+S.r*.6)}
    else{ev.push({t:i+u,k:'n',x:nx,y:ny,z:0,v:Math.abs(c)});netted=1;z=oz>0?S.r+.012:-S.r-.012;c*=-.09;a*=.25;b*=.25;wx=wy=wz=0}}}
  // the table
  if(tb&&!under){if(b<0&&y-S.r<S.top&&oy-S.r>=S.top-.012&&Math.abs(x)<hw&&Math.abs(z)<hl){ev.push({t:i+1,k:'b',s:z>0?0:1,x,z,in:1,y:S.top,v:-b,edge:Math.abs(x)>S.w/2-.004||Math.abs(z)>S.l/2-.004});y=S.top+S.r;kick();spun(i+1);if(b<.25&&netted){b=0}}else if(y<S.top-.01)under=1}
  if(y<S.r&&b<0){const inn=Math.abs(x)<=S.w/2+S.r&&Math.abs(z)<=S.l/2+S.r;ev.push({t:i+1,k:tb?'f':'b',s:z>0?0:1,x,z,in:inn?1:0,y:0,v:-b});y=S.r;if(K==='bd'){b=-b*S.e;a*=.25;c*=.25;fl++;if(fl>1||Math.abs(b)<.35){dead=1}}else{kick();spun(i+1);if(tb){fl=1;b*=.86;a*=.8;c*=.8}if(Math.abs(b)<.35){b=0;a*=.96;c*=.96}}}
 }
 return{K,P,n,ev,v,w,p,wb:wb||w,bi};
 function kick(){const e=S.e,al=S.al,vn=-b,rr=S.r;/* speed of the lowest point over the floor */const ux=a+wz*rr,uz=c-wx*rr,u=Math.hypot(ux,uz);b=vn*e;if(u>1e-4){const J=Math.min(al*u,S.mu*(1+e)*vn),jx=-ux/u*J,jz=-uz/u*J;a+=jx;c+=jz;const I=(1/al-1)/rr;wz+=jx*I;wx-=jz*I}wy*=.9}}
const flAt=(f,i,o)=>{i=i<0?0:i>f.n-1.001?f.n-1.001:i;const a=i|0,k=i-a,P=f.P,b=a*3;o[0]=P[b]+(P[b+3]-P[b])*k;o[1]=P[b+1]+(P[b+4]-P[b+1])*k;o[2]=P[b+2]+(P[b+5]-P[b+2])*k;return o};
// is it a good ball? what may the other side do with it, and who gets the point when nobody touches it again
function judge(K,f,by,sv){const S=SPR3[K],rs=1-by,B=[];let net=0;for(const e of f.ev){if(e.k==='n')net=e.t;if(e.k==='b'||e.k==='f')B.push(e)}
 const R={ok:0,why:'',t0:0,t1:0,td:0,win:rs,b:null,net},first=B[0],cross=(f.ev.find(e=>e.k==='x')||{t:1e9}).t,ow=e=>e.s===by;
 const bad=(w,e)=>{R.why=w;R.td=(e||{t:f.n-1}).t;if(net&&w!=='own')R.td=Math.min(R.td,net+26);R.b=e||null;return R};
 if(K==='tt'){let i=0;if(sv){if(net&&(!first||net<first.t))return bad('net',first);if(!first||first.k!=='b'||!ow(first))return bad('out',first);i=1}const e=B[i];if(net&&(!e||net<e.t))return bad('net',e);if(!e||e.k!=='b')return bad('out',e);if(ow(e))return bad('net',e);const nx=B[i+1];R.ok=1;R.b=e;R.t0=e.t+3;R.t1=nx?nx.t-2:f.n-2;R.td=nx?nx.t:f.n-2;R.win=by;return R}
 if(net&&(!first||net<first.t))return bad('net',first);if(!first)return bad('out');
 if(ow(first))return bad('net',first);const box=sv?inBox(K,first.x,first.z,rs,sv.d):first.in;
 if(K==='bd'){R.b=first;R.t0=cross+4;R.t1=first.t-3;R.td=first.t;R.ok=box?1:0;R.win=box?by:rs;R.why=box?'':'out';return R}
 const nx=B[1];R.b=first;R.ok=box?1:0;R.why=box?'':'out';R.t0=sv?first.t+3:cross+5;R.t1=box?(nx?nx.t-3:f.n-2):first.t-3;R.td=box?(nx?nx.t:f.n-2):first.t;R.win=box?by:rs;return R}
// service boxes. d = which half the server stands in (+1 the right hand side seen from the server)
function inBox(K,x,z,rs,d){const S=SPR3[K],sg=rs?-1:1,lz=z*sg,lx=x*sg;/* the box is across: the receiver has the same local side */const m=S.r;if(K==='tn')return lz>=-m&&lz<=6.4+m&&lx*d>=-m&&lx*d<=S.w/2+m;return lz>=1.98-m&&lz<=S.l/2+m&&lx*d>=-m&&lx*d<=S.w/2+m}
// how must the ball leave the racket to land on (tx,tz)? vh = speed over the ground. too fast over the net -> slower, until it fits
function spinOf(S,dx,dz,top,sd){const T=top*S.W,U=sd*S.ws;/* up x d = (dz,0,-dx) */return[dz*T,U,-dx*T]}
function land(K,p,v,w,ty,sg){const S=SPR3[K];let x=p[0],y=p[1],z=p[2],a=v[0],b=v[1],c=v[2],nety=1e9,ox,oy,oz;const H2=1/90;for(let i=0;i<460;i++){const q=1/(1+S.k*Math.sqrt(a*a+b*b+c*c)*H2);if(S.cm){const ax=S.cm*(w[1]*c-w[2]*b),ay=S.cm*(w[2]*a-w[0]*c),az=S.cm*(w[0]*b-w[1]*a);a+=ax*H2;b+=ay*H2;c+=az*H2}b-=9.81*H2;a*=q;b*=q;c*=q;ox=x;oy=y;oz=z;x+=a*H2;y+=b*H2;z+=c*H2;if(oz*z<=0&&oz!==z)nety=oy+(y-oy)*oz/(oz-z);if(y<ty&&b<0){const u=(oy-ty)/(oy-y||1);return[ox+(x-ox)*u,oz+(z-oz)*u,nety,i]}}return[x,z,nety,460]}
function solve(K,p,tx,tz,vh,top,sd,mg,o){o=o||{};const S=SPR3[K],ty=S.top+S.r,hN=S.top+S.net+S.r;let best=null,gm=null;const cr=p[2]*tz<0,tol=K==='tt'?.004:.02;
 // a shuttle this slow cannot get there at all, however it is hit: faster at once
 if(K==='bd'&&!o.raw){const dx=tx-p[0],dz=tz-p[2],d=Math.hypot(dx,dz)||1;for(let i=0;i<30;i++){let R=0;for(const c of[.62,.85,1.1]){const r=land(K,p,[dx/d*vh,vh*c,dz/d*vh],[0,0,0],ty);R=Math.max(R,(r[0]-p[0])*dx/d+(r[1]-p[2])*dz/d)}if(R>=d-.3)break;vh*=1.10}}
 for(let tr=0;tr<30;tr++){let ax=tx,az=tz,v,w,r;for(let k=0;k<3;k++){const dx=ax-p[0],dz=az-p[2],d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;w=spinOf(S,ux,uz,top,sd);let lo=-vh*1.1-2,hi=K==='bd'?Math.max(24,vh*1.6):Math.max(9,vh*1.2);if(K==='tt')hi=7;
   // the climb that carries it exactly d far: guess along the straight line between the last short and the last long one, from time to time the middle
   let fl=0,fh=0,m=gm;for(let i=0;i<16;i++){if(m==null||m<=lo||m>=hi)m=fl&&fh&&i%3?clamp(lo+(hi-lo)*fl/(fl-fh),lo+(hi-lo)*.04,hi-(hi-lo)*.04):(lo+hi)/2;v=[ux*vh,m,uz*vh];r=land(K,p,v,w,ty);const D=(r[0]-p[0])*ux+(r[1]-p[2])*uz-d;gm=null;if(Math.abs(D)<tol){gm=m;break}if(hi-lo<.002)break;if(D<0){lo=m;fl=D}else{hi=m;fh=D}m=null}
   const ex=tx-r[0],ez=tz-r[1];if(Math.hypot(ex,ez)<(K==='tt'?.02:.08))break;if(k<2){ax+=ex;az+=ez}}
  const off=Math.hypot(tx-r[0],tz-r[1]);const ok=(!cr||r[2]>hN+mg)&&off<(K==='tt'?.12:.6);best={v,w,vh,net:r[2]-hN,off,ok};if(ok||o.raw)break;
  if(off>=(K==='tt'?.12:.6)&&r[2]>hN+mg)vh*=1.10;else vh*=cr&&r[2]<hN-.55?.82:.92;if(vh<1.2)break}
 return best}
// a table tennis serve: down on the own half first, then over the net to tz
function serveTT(p,tx,tz,vh,top,sd){const S=SPR3.tt;let best=null,bq=1e9;for(const vy of[-.4,-.8,-1.3,-1.9,-2.6]){let lo=1.4,hi=9.5,f,v,w,dx=tx-p[0],dz=tz-p[2],d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d;for(let k=0;k<2;k++){for(let i=0;i<13;i++){const m=(lo+hi)/2;v=[ux*m,vy,uz*m];w=spinOf(S,ux,uz,top,sd);f=fly('tt',p,v,w,{n:170});const B=f.ev.filter(e=>e.k!=='x'&&e.k!=='c'),j=B[0]&&B[0].k==='b'&&B[0].s===(p[2]>0?0:1)?B[1]:null;const D=B[0]&&(B[0].s!==(p[2]>0?0:1)||B[0].k!=='b')?1e3:!j?1e3:j.k==='n'?-1:Math.abs(j.z-p[2])*(Math.sign(j.z)===Math.sign(p[2])?.2:1);if(D<Math.abs(tz-p[2]))lo=m;else hi=m}
   const j=judge('tt',f,p[2]>0?0:1,1);if(!j.ok)break;const ex=tx-j.b.x;ux+=ex/d;const l=Math.hypot(ux,uz);ux/=l;uz/=l;lo=Math.max(1.2,lo-1.2);hi=Math.min(10,hi+1.2)}
  const j=judge('tt',f,p[2]>0?0:1,1);if(!j.ok)continue;const m=(f.ev.find(e=>e.k==='x')||{y:0}).y-S.top-S.net,sp=Math.hypot(v[0],v[2]);const q=Math.abs(sp-vh)*.4+Math.hypot(j.b.x-tx,j.b.z-tz)*3+(m<.035?2:0);if(q<bq){bq=q;best={v,w,ok:1}}}
 return best}

// ---- people on the court
const gau=r=>{let s=0;for(let i=0;i<5;i++)s+=r();return(s-2.5)/1.45};
// how the body stands to the ball: [right, ahead] in local measure, for the right hand
const OFFS={tt:{fh:[.46,.38],bh:[-.10,.44],fl:[.40,.55],bl:[-.12,.58],sv:[.30,.32]},tn:{fh:[.78,.42],bh:[-.62,.46],fl:[.95,.6],bl:[-.85,.6],oh:[.28,.30],sv:[.22,.42]},bd:{fh:[.72,.45],bh:[-.62,.45],fl:[.55,.95],bl:[-.50,.95],oh:[.30,.28],sv:[.16,.45]}};
const EASE=[{we:1.25,wl:1.25,err:.35,ts:.88},{we:1,wl:1,err:.75,ts:1},{we:.72,wl:.72,err:1.15,ts:1.12}];
// how strict the game is with a person: d 0 (first match) .. 1 (last one)
const easeOf=d=>{const u=clamp(d*2,0,2),i=Math.min(1,Math.floor(u)),k=u-i,o={};for(const n in EASE[0])o[n]=lerp(EASE[i][n],EASE[i+1][n],k);return o};
class Match{constructor(o){this.o=o;const K=this.K=o.sport;this.S=SPR3[K];this.r=o.rnd||Math.random;this.t=0;this.ts=this.S.ts*(o.pace||1);this.out=[];this.lvl=o.lvl==null?1:o.lvl;this.df=o.df==null?this.lvl*.5:o.df;this.E=easeOf(this.df);this.run=lerp(1.10,.90,this.df);this.f=null;this.j=null;this.live=0;this.hits=0;this.rally=0;
  this.pl=[0,1].map(s=>({s,sg:s?-1:1,hand:1,x:0,z:0,vx:0,vz:0,sp:1,pw:1,ct:1,spn:1,ai:null,fire:0,state:'ready',plan:null,sw:null,rest:0,home:[0,0],st:{ace:0,win:0,perf:0,err:0,top:0,hits:0,smash:0},...(o.pl&&o.pl[s])}));
  this.sc={p:[0,0],g:[0,0],s:[0,0],srv:o.srv||0,first:o.srv||0,n:0,flt:0,over:0,hist:[]};this.cfg=Object.assign({tt:{pts:7,sets:1},tn:{gm:2,sets:1},bd:{pts:7,sets:1}}[K],o.cfg);this.best=0;this.phase='idle';this.ph=0;this.tmp=[0,0,0];this.setup(1)}
 em(k,a){this.out.push(Object.assign({k,t:this.t},a))}
 // ---- between the points
 setup(first){const S=this.S,sc=this.sc,sv=sc.srv,K=this.K;this.f=null;this.j=null;this.live=0;this.toss=null;this.hits=0;this.phase='ready';this.ph=0;const d=this.half();for(const p of this.pl){p.plan=null;p.sw=null;p.rest=0;p.net=0;const me=p.s===sv;let lx,lz;if(K==='tt'){lx=me?-.28:.02;lz=me?1.86:2.05}else if(K==='tn'){lx=d*(me?.55:3.1);lz=me?12.15:12.95}else{lx=d*(me?.5:1.15);lz=me?2.55:3.35}p.home=[lx,lz];if(first){p.x=lx*p.sg;p.z=lz*p.sg}}this.em('ready',{srv:sv,d})}
 // the half the server serves from: +1 = his right hand side
 half(){const sc=this.sc;return this.K==='tn'?((sc.p[0]+sc.p[1])%2?-1:1):this.K==='bd'?(sc.p[sc.srv]%2?-1:1):0}
 can(s){return this.phase==='ready'&&this.sc.srv===s&&this.ph>.2}
 // the ball goes up (badminton: the shuttle is held out)
 throwUp(s){if(!this.can(s)&&!(this.phase==='toss'&&this.sc.srv===s&&this.tossT>1.6))return false;const p=this.pl[s],K=this.K,o=OFFS[K].sv;this.phase='toss';this.tossT=0;const y0=K==='tt'?.98:K==='tn'?1.75:1.10,up=K==='tt'?3.25:K==='tn'?5.05:0;this.toss={x:p.x+p.sg*o[0]*p.hand,z:p.z-p.sg*o[1],y0,up,best:K==='tt'?this.tossAt(1.02,y0,up):K==='tn'?this.tossAt(2.62,y0,up):.35};this.em('toss',{s});return true}
 tossAt(h,y0,up){const g=9.81*.82,v=up*.92;return(v+Math.sqrt(Math.max(0,v*v-2*g*(h-y0))))/g}
 tossY(t){const q=this.toss;if(this.K==='bd')return q.y0;return q.y0+q.up*.92*t-9.81*.82*t*t/2}
 // ---- the wish of a player: swing now. sh={pow 0..1, ax -1..1 (his right), dep 0..1, top -1..1, sd -1..1, loft 0..1}, lead = time until the racket is there
 swing(s,sh,lead){lead=lead==null?.10:lead;const p=this.pl[s],S=this.S;if(this.phase==='toss'&&this.sc.srv===s){const tc=this.tossT+lead,b=this.toss.best,d=tc-b,lim=this.K==='bd'?9:this.K==='tt'?.30:.36;if(this.srvHit)return null;if(this.K!=='bd'&&d<-lim)return this.srvHit={sh,at:b-lim*.8,d:-.8},this.srvHit;if(this.K!=='bd'&&d>lim)return null;this.srvHit={sh,at:this.K==='bd'?Math.max(tc,.12):tc,d:this.K==='bd'?0:d/lim};return this.srvHit}
  if(this.phase!=='rally'||!this.f||this.by===s||p.sw||p.rest>0||!p.plan)return null;const E=p.ai?EASE[1]:this.E,we=S.we*E.we*(p.free?1.3:1),wl=S.wl*E.wl*(p.free?1.3:1),q=p.plan,buf=.30;let tc=this.t+lead,d=tc-q.t;if(d<-we-buf||tc>this.j1){p.rest=.38;this.em('whiff',{s,early:d<0?1:0});return null}if(d<-we){tc=q.t-we;d=-we}if(tc<this.j0)tc=this.j0;if(d>wl||tc>this.j1){p.rest=.38;this.em('whiff',{s,early:0});return null}
  if(d<0&&!p.ai&&!p.free)tc=Math.min(q.t+d*.45,this.j1);p.leave=0;p.sw={sh,t:tc,d,q:1-Math.abs(d)/(d<0?we:wl),at:this.t};this.em('swing',{s,t:tc,kind:q.kind});return p.sw}
 // the spin of the flying ball as the receiver feels it at moment i: t = +1 strong top spin .. -1 strong cut, s = side spin
 spinIn(i){const f=this.f,S=this.S,o={t:0,s:0};if(!f||!S.W)return o;const w=i>f.bi?f.wb:f.w,k=this.K==='tn'&&i>f.bi?.35:0,d=Math.hypot(f.v[0],f.v[2])||1,x=f.v[0]/d,z=f.v[2]/d;o.t=clamp(((w[0]+f.w[0]*k)*z-(w[2]+f.w[2]*k)*x)/S.W,-1,1);o.s=clamp((w[1]+f.w[1]*k*.5)/S.ws,-1,1);return o}
 // ---- a new flight
 begin(by,p,v,w,kind,x){const K=this.K,f=fly(K,p,v,w),sv=x&&x.sv;this.f=f;f.t0=this.t;f.R=1/(120*this.ts*(1+Math.min(.16,this.hits*.006)));this.by=by;const j=this.j=judge(K,f,by,sv?{d:this.half()||1}:0);this.j0=this.t+j.t0*f.R;this.j1=this.t+j.t1*f.R;this.jd=this.t+j.td*f.R;this.evi=0;this.phase='rally';this.hits++;this.sv=sv?1:0;this.kind=kind;const me=this.pl[by],ot=this.pl[1-by];me.plan=null;me.sw=null;me.rest=.1;this.live=1;
  const vs=Math.hypot(v[0],v[1],v[2]);this.spd=vs;me.st.hits++;if(vs>me.st.top)me.st.top=vs;
  this.em('hit',Object.assign({by,p,v,w,kind,sp:vs,sv:sv?1:0,ok:j.ok},x||{}));
  this.home(me,p);if(!this.o.mute||!this.o.mute[1-by]){this.planFor(ot);if(ot.ai&&ot.plan)this.think(ot)}else ot.plan=null;this.viewPlan(ot);/* a ball that clearly flies out: a person may leave it (or still hit it) */if(!ot.ai){ot.leave=0;if(ot.plan&&K!=='tt'&&!j.ok&&j.why==='out'&&!(sv&&K==='bd'&&Math.abs(j.b.z)<2.2)){ot.plan.out=1;ot.leave=1}}}
 viewPlan(ot){if(!ot.plan)this.planFor(ot)}
 // where to wait for the next ball
 home(p,c){const S=this.S,K=this.K;let lx,lz=S.base;const a=this.aim||[0,0];if(K==='tt'){lx=-S.bx*p.hand+a[0]*p.sg*.22}else if(K==='tn'){lx=clamp(a[0]*p.sg*.14,-.9,.9);if(c[2]*p.sg<7.2||p.net){p.net=1;lz=3.2;lx=a[0]*p.sg*.42}if(p.rush)lz=lerp(lz,3.4,p.rush)}else{lx=a[0]*p.sg*.18;lz=S.base}p.home=[lx,lz]}
 // where and when is this ball hit best?
 planFor(p){const S=this.S,K=this.K,f=this.f,j=this.j,sg=p.sg,O=OFFS[K],o=this.tmp;p.plan=null;if(j.t1<=j.t0)return;const lob=0;let best=null,bc=1e9;const st=K==='tt'?1:2,sp=S.sp*p.sp*(p.ai?p.ai.sp:this.run),rd=p.ai?p.ai.rd:.10+.08*this.df;
  for(let i=Math.ceil(j.t0);i<=j.t1;i+=st){flAt(f,i,o);const x=o[0]*sg,y=o[1],z=o[2]*sg,T=i*f.R;let c=0;if(z<(K==='tt'?.42:.35))continue;const vol=K==='tn'&&i<(j.b?j.b.t:0);
   if(K==='tt'){if(y<.52||y>1.75)continue;c+=((y-1.0)/.26)**2+(z<1.52?((1.52-z)/.42)**2:((z-1.72)/.55)**2)*.8}
   else if(K==='tn'){if(y>2.95||y<.22)continue;const hi=y>1.75;c+=hi?((y-2.55)/.28)**2+.35:((y-.98)/.36)**2;if(vol)c+=hi?.5:(z<6.5?.2:3.2);c+=Math.max(0,(z-13.6)/1.4)**2*.7}
   else{if(y>2.78||y<.16)continue;c+=y>1.7?((2.42-y)/.42)**2*(y<2.42?.8:1.6):.9+((1.7-y)/.62)**2;c+=T*.55}
   for(const h of['fh','bh']){const over=K!=='tt'&&y>(K==='tn'?1.85:1.72);if(over&&h==='bh')continue;let kind=over?'oh':h;const low=K==='bd'?y<1.15:K==='tt'?z<1.45:0;if(low&&!over)kind=h==='fh'?'fl':'bl';const q=O[kind],bx=x-q[0]*p.hand,bz=z+q[1];if(K==='tt'&&bz<1.62)c+=0;const Bz=K==='tt'?Math.max(1.66,bz):K==='bd'?Math.max(.75,bz):Math.max(1.0,bz),dx=bx-p.x*sg,dz=Bz-p.z*sg,D=Math.hypot(dx,dz),need=D/sp+(D>.1?.16:0)+rd;let e=c+(K==='tt'?Math.abs(dx)*.55:D*.22)+(h==='bh'?(K==='tt'?.10:.34):0);const late=need-T;if(late>0)e+=late*late*160+late*22;if(e<bc){bc=e;best={i,t:this.t+T,kind,c:[o[0],o[1],o[2]],bx:bx*sg,bz:Bz*sg,vol:vol?1:0,late:Math.max(0,late),y}}}}
  if(best){best.t=f.t0+best.i*f.R;p.plan=best}}
 // ---- a bot makes up its mind
 think(p){const a=p.ai,r=this.r,q=p.plan,S=this.S,K=this.K,op=this.pl[1-p.s],j=this.j,sg=p.sg,sk=a.sk;/* a ball that flies out: leave it? */if(!j.ok&&K!=='tt'&&r()<.35+sk*.6){p.leave=1;return}p.leave=0;
  const hot=clamp(this.spd/(S.v1*.85),0,1.2),opx=op.x*sg,far=clamp(-opx/(S.w*.5)+gau(r)*.35,-1,1);let ax=r()<a.ag?(Math.abs(far)<.25?(r()<.5?-1:1)*.75:Math.sign(far)*(.55+.4*r())):(r()-.5)*1.2,pow=.35+.35*sk*r(),dep=.72+r()*.2,cut=0,top=.35+.5*r()*a.tp,loft=0,sd=(r()-.5)*.5*a.sd;const y=q.c[1],lz=q.c[2]*sg,In=this.spinIn(q.i),cutI=clamp(-In.t,0,1);p.slow=K==='bd'?(this.cutB||0)*.13:0;
  if(K==='tt'){const up=y-S.top;if(up>.24&&lz<1.95&&r()<.35+a.ag*.6){pow=.72+.28*r()*sk;top=.25;dep=.8}else if(cutI>.15&&r()<.62||r()<a.tr*.16){pow=.16+.22*r();top=-(.45+.4*r()*a.tp);sd=(r()-.5)*1.4*a.sd;dep=r()<.35?.30:.85;loft=cutI*.5*(1-sk)}else{pow=.30+.34*r()*(.4+sk*.7);top=.45+.5*r()}if(lz>2.6){pow*=.8;loft=.35}}
  else if(K==='tn'){if(q.kind==='oh'){pow=.8+.2*r();top=.1;dep=.66}else if(q.vol){pow=.42+.2*r();top=0;dep=.55+.3*r()}else{pow=.30+.42*r()*(.35+sk*.75);top=.4+.5*r();if(op.net&&r()<.55){if(r()<.5){loft=.9;pow=.3;dep=.9}else ax=Math.sign(far||1)*.95}else if(r()<.12*a.tr){pow=.12;dep=.16;top=-.7}else if(r()<.10+a.tr*.14){pow=.34+.2*r();top=-(.5+.3*r());dep=.82}}if(cutI>.2&&top>0)pow*=1-.35*cutI*(1.2-sk);if(q.late>.05){pow*=.7;loft=Math.max(loft,.4)}}
  else{if(q.kind==='oh'){const u=r();if(u<.25+a.ag*.45&&lz<5.6){pow=.80+.2*r();dep=.62+.2*r()}else if(u<.62+a.tr*.2&&op.z*op.sg>3){pow=.16+.06*r();dep=.18;cut=r()<.25+a.tr*.45?.6+.3*r():0}else{pow=.42;loft=1;dep=.92}}else if(y<1.25){if(r()<.35+a.tr*.3&&lz<3.6){pow=.05;dep=.10;cut=r()<a.tr*.6?.7:0}else{pow=.4;loft=1;dep=.9}}else{pow=.42;loft=.0;dep=.75}}
  p.sh={pow:clamp(pow*a.pw,0,1),ax:clamp(ax,-1,1),dep,top,sd,loft,cut};const lf=q.late>0?.35:0;let pe=a.er*(.55+.55*hot+lf+(q.kind==='bh'||q.kind==='bl'?.12:0)+p.sh.pow*.35)*(this.fireBall?1.7:1)*(1+(K==='bd'?Math.min(1.8,this.hits*.055):Math.min(.9,this.hits*.035)));if(K!=='bd')pe+=(1-sk*.75)*(cutI*.26+Math.abs(In.s)*.20);else pe+=(this.cutB||0)*(1-sk*.7)*.24;if(this.sv)pe*=this.spd>S.v1*.75?1.5:.9;p.bad=r()<pe?1+(r()*3|0):0;p.miss=0;/* a good ball of mine is not given back badly, it is not reached */if(p.bad&&!this.sv){const hard=clamp(.12+.55*hot+.55*Math.abs(q.bx-p.x)/(S.w*.5)+(this.perf?.22:0),.12,.92);if(r()<hard){p.miss=1;p.bad=0}}p.dq=gau(r)*(1-sk)*.35}
 // ---- racket meets ball
 doHit(p,sh,q,d,serveP){const S=this.S,K=this.K,r=this.r,by=p.s,sg=p.sg,op=this.pl[1-by],E=p.ai?EASE[1]:this.E,df=this.df,kind=serveP?'sv':p.plan.kind,c=serveP||flAt(this.f,(p.sw.t-this.f.t0)/this.f.R,[0,0,0]);const fh=kind==='bh'||kind==='bl'?-1:1;
  let pow=clamp(sh.pow,0,1),top=clamp((sh.top||0)*(p.spn||1),-1,1),sd=clamp((sh.sd||0)*(p.spn||1),-1,1),loft=clamp(sh.loft||0,0,1),ax=clamp(sh.ax||0,-1.15,1.15),dep=sh.dep==null?.8:clamp(sh.dep,0,1.1);const perf=!p.ai&&q>lerp(.78,.86,df)&&!serveP?1:serveP&&!p.ai&&Math.abs(d)<.16?1:p.ai&&p.ai.sk>.6&&q>.93?1:0;
  let fire=0;if(p.fire>=1&&pow>.55&&!loft){fire=1;p.fire=0;pow=Math.min(1,pow+.12)}
  // early = across the body, late = the other way
  if(!p.ai)ax+=-fh*p.hand*(d||0)*-.42*(p.free?1:.6);
  const cutB=K==='bd'?clamp(sh.cut||0,0,1):0,In=serveP?{t:0,s:0}:this.spinIn((p.sw.t-this.f.t0)/this.f.R);let dip=0;
  // the spin of the ball that comes: a cut ball sinks into the net unless it is lifted (up and fast) or cut as well, a cut against top spin floats up, side spin runs away to the side
  if(!serveP&&!p.ai&&K!=='bd'){const k=lerp(.2,1,df)*(perf?.45:1);if(In.t<-.18&&top>=0)dip=clamp(-In.t*1.6-(top*.75+pow*.55),0,1)*k;else if(In.t>.3&&top<0)loft=clamp(loft+(In.t-.2)*.55*k,0,1);ax-=In.s*.20*k}
  const str=serveP?0:clamp(Math.hypot(p.x-p.plan.bx,p.z-p.plan.bz)/S.slack*(this.sv&&!p.ai?.6:1),0,1.4),far=Math.max(0,str-.45);if(far>0&&!fire){pow*=1-far*(p.ai?.45:.30+.25*df);if(!loft&&top>=0&&K!=='bd')loft=Math.min(.6,far*.8)}
  if(p.ai&&!serveP&&!p.bad&&r()<far*(.80-.35*p.ai.sk))p.bad=1+(r()*3|0);const hurt=!p.ai&&!serveP&&!perf&&!fire?df*(Math.max(0,.60-q)*.95+far*.45+clamp(this.spd/S.v1,0,1)*.10*(1-q)):0;
  let sdv=(p.ai?.05+(1-p.ai.sk)*.10:(.03+(1-q)*.16+str*.10+Math.max(0,pow-.7)*.16)*E.err/p.ct);if(perf)sdv*=.3;
  const W=S.w/2,L=S.l/2,mx=p.ai?.86:.90;let tx=clamp(ax,-1.2,1.2)*W*mx+gau(r)*sdv*W,dz=lerp(.20,.93,dep)+gau(r)*sdv*.5;if(K==='tn'&&!serveP)dz=lerp(.16,.90,dep)+gau(r)*sdv*.45;
  const ez=p.ai?0:1-E.err*.8;if(ez>0){tx=lerp(tx,clamp(tx,-W*.93,W*.93),ez);dz=lerp(dz,clamp(dz,.12,.95),ez)}
  let vh=lerp(S.v0,S.v1,Math.pow(pow,K==='bd'?1.25:1.1))*p.pw*(fire?1.14:1);if(serveP)vh=K==='tt'?lerp(2.6,6.4,pow):K==='tn'?lerp(23,54,pow):lerp(6,14,pow);vh*=1-loft*(K==='bd'?.52:.45);
  if(top<0&&K!=='bd')vh*=1+top*.24;if(cutB)vh*=1-cutB*(dep<.3?.08:.25);let mg=S.mg*(1+loft*(K==='tt'?4:K==='tn'?12:8));let res=null,wob=0;
  const bad=p.ai?p.bad:r()<hurt?(r()<.55?1:r()<.4?2:3):0;
  if(serveP){const D=this.half()||1;if(K==='tt'){const T=[clamp(tx,-W*.9,W*.9),-sg*L*clamp(lerp(.35,.92,dep),.3,.94)];res=serveTT(c,T[0],T[1],vh,top,sd)}else{const bw=K==='tn'?6.4:L,b0=K==='tn'?0:1.98;const lx=lerp(.12,.93,clamp((ax*-D*.5+.5)*1,0,1));let T=[-sg*D*W*lx+0,-sg*lerp(b0,bw,K==='tn'?lerp(.62,.93,dep):lerp(.10,.93,dep))];T[0]+=gau(r)*sdv*W*.5;T[1]+=-sg*gau(r)*sdv*bw*.35;if(p.ai&&r()<p.ai.er*.32*(this.sc.flt?.3:1))T[1]=-sg*(bw+.5);res=solve(K,c,T[0],T[1],vh,K==='tn'?Math.max(.12,top*.7):0,sd,K==='tn'?.08:.05)}}
  else{const T=[tx*sg*1,-sg*L*dz];/* ax is his right hand side: local x of the target = ax (seen from him) */
   if(bad===1)T[1]=-sg*L*(1.10+r()*.22);else if(bad===2)T[0]=Math.sign(T[0]||1)*W*(1.14+r()*.25);
   res=solve(K,c,T[0],T[1],vh,top,sd,mg);
   if(res&&bad===3){const k=K==='tt'?.6:K==='tn'?1.5:1.5;res.v=[res.v[0],res.v[1]-k*(.8+res.vh*.06),res.v[2]]}
   if(res&&dip>.04){const k=dip*(K==='tt'?2.6:4);res.v=[res.v[0]*(1-dip*.12),res.v[1]-k,res.v[2]*(1-dip*.12)]}
   // hitting much harder than this ball allows: it goes long
   if(res&&!p.ai){const ov=vh/res.vh-1.18;if(ov>0&&!fire){const g=Math.min(.16,ov*.09)*E.err*(1.1-q*.5)/p.ct;if(this.lvl>0)res.v=[res.v[0]*(1+g),res.v[1]*(1+g*.6)+g*1.4,res.v[2]*(1+g)]}}}
  if(!res)res={v:[(-c[0])*.4,2.5,-sg*3],w:[0,0,0]};this.aim=[0,0];{const l=land(K,c,res.v,res.w,S.top+S.r);this.aim=[l[0],l[1]]}
  if(perf){p.st.perf++;p.fire=Math.min(1,p.fire+.25)}else if(!p.ai&&!serveP)p.fire=Math.min(1,p.fire+.06);else if(p.ai)p.fire=Math.min(1,p.fire+.05*p.ai.sk*2);this.fireBall=fire;this.perf=perf;const sm=(kind==='oh'&&pow>.6)||(K==='tt'&&pow>.75&&c[1]>S.top+.22);if(sm)p.st.smash++;this.cutB=cutB;const cut=K==='bd'?cutB:top<-.2?-top:0;if(cut>.3&&!p.ai)p.st.cut=(p.st.cut||0)+1;
  this.begin(by,c,res.v,res.w,kind,{perf,fire,q,d,sm:sm?1:0,pow,top,loft,sd,cut,dip,...(serveP?{sv:1}:null)})}
 // ---- time goes on
 step(dt){this.t+=dt;this.ph+=dt;const S=this.S,K=this.K;for(const p of this.pl){if(p.rest>0)p.rest-=dt;this.walk(p,dt)}
  if(this.phase==='ready'){const p=this.pl[this.sc.srv];if(p.ai&&this.ph>p.ai.wait){this.throwUp(p.s)}return}
  if(this.phase==='toss'){this.tossT+=dt;const p=this.pl[this.sc.srv],q=this.toss;q.x=p.x+p.sg*OFFS[K].sv[0]*p.hand;q.z=p.z-p.sg*OFFS[K].sv[1];if(p.ai&&!this.srvHit&&this.tossT>q.best-.12){const a=p.ai,r=this.r;this.srvHit={at:q.best,d:0,sh:{pow:K==='tn'?(this.sc.flt?.35:.45+.5*a.sk*r()):.25+.5*r()*a.sk,ax:(r()-.5)*1.7,dep:K==='bd'?(r()<.55?.06:.95):.5+.45*r(),top:K==='tt'?(r()-.35)*1.2:.3,sd:(r()-.5)*1.4*a.sd,loft:0}};if(K==='bd')this.srvHit.sh.loft=this.srvHit.sh.dep>.5?1:0}
   if(this.srvHit&&this.tossT>=this.srvHit.at){const h=this.srvHit;this.srvHit=null;const c=[q.x,this.tossY(h.at),q.z];if(K==='tt')c[1]=clamp(c[1],.92,1.22);else if(K==='tn')c[1]=clamp(c[1],2.2,2.85);this.doHit(p,h.sh,1-Math.abs(h.d),h.d,c)}
   else if(K!=='bd'&&this.tossY(this.tossT)<.35){this.srvHit=null;this.phase='ready';this.ph=.2;this.em('catch',{s:p.s})}return}
  if(this.phase==='rally'){const f=this.f,i=(this.t-f.t0)/f.R;while(this.evi<f.ev.length&&f.ev[this.evi].t<=i){const e=f.ev[this.evi++];if(e.k!=='x')this.em(e.k==='n'?'net':e.k==='c'?'cord':'bounce',{x:e.x,z:e.z,y:e.y,v:e.v||0,in:e.in,s:e.s,by:this.by,edge:e.edge,n:this.evi})}
   const p=this.pl[1-this.by];if(p.plan){if(p.ai&&!p.sw&&!p.leave&&this.t>=p.plan.t-.12){const reach=Math.hypot(p.x-p.plan.bx,p.z-p.plan.bz);if(!p.miss&&reach<S.slack*(p.ai.rc||1)*(K==='tt'?.80:1)*(.74+.24*p.ai.sk))p.sw={sh:p.sh,t:p.plan.t,d:p.dq||0,q:clamp(1-Math.abs(p.dq||0),0,1),at:this.t};else{p.leave=2;this.em('reach',{s:p.s})}}
    if(p.sw&&this.t>=p.sw.t){const c=flAt(f,(p.sw.t-f.t0)/f.R,[0,0,0]);const rch=Math.hypot(c[0]-p.plan.c[0],c[2]-p.plan.c[2])*.0+Math.hypot(p.x-p.plan.bx,p.z-p.plan.bz);if(!p.ai&&rch>S.slack*lerp(1.30,1.0,this.df)*(this.sv?1.8:1)){p.sw=null;p.rest=.5;this.em('whiff',{s:p.s,far:1})}else{this.rally=this.hits+1;this.doHit(p,p.sw.sh,p.sw.q,p.sw.d*(1/(p.sw.d<0?S.we:S.wl)));return}}}
   if(this.t>=this.jd&&!(this.o.net&&this.by===0))this.point(this.j.win,this.j.why||(this.hits===1&&this.sv?'ace':'win'));return}
  if(this.phase==='point'){if(this.ph>this.pause){if(this.sc.over){this.phase='over';this.em('over',{win:this.sc.over-1})}else this.setup()}}}
 walk(p,dt){const S=this.S;let tx,tz,run=1;if(p.plan&&this.phase==='rally'&&this.by!==p.s&&p.leave!==1&&this.t-this.f.t0>(p.ai?p.ai.rd+(p.slow||0):.06+.06*this.df)){tx=p.plan.bx;tz=p.plan.bz}else if(this.phase==='point'){tx=p.x;tz=p.z;run=.5}else{tx=p.home[0]*p.sg;tz=p.home[1]*p.sg;run=this.phase==='rally'?.85:.75}
  const sp=S.sp*p.sp*(p.ai?p.ai.sp*(p.miss&&this.phase==='rally'?.62:1):this.run)*run,ac=S.ac,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);let wx=0,wz=0;if(d>.004){const v=Math.min(sp,Math.sqrt(2*ac*.7*d),d/dt);wx=dx/d*v;wz=dz/d*v}const ex=wx-p.vx,ez=wz-p.vz,e=Math.hypot(ex,ez),m=ac*dt*1.6,k=e>m?m/e:1;p.vx+=ex*k;p.vz+=ez*k;p.x+=p.vx*dt;p.z+=p.vz*dt;if(K_TT(this.K)){const lz=p.z*p.sg;if(lz<1.6){p.z=1.6*p.sg}}else{const lz=p.z*p.sg;if(lz<.7)p.z=.7*p.sg}}
 // ---- points
 point(win,why){if(this.phase==='point'||this.phase==='over')return;const sc=this.sc,K=this.K,sv=sc.srv;if(K==='tn'&&this.sv&&this.hits===1&&why!=='ace'&&why!=='win'){if(!sc.flt){sc.flt=1;this.phase='point';this.ph=0;this.pause=.8;this.em('fault',{s:sv,why});return}why='double'}sc.flt=0;
  if(this.rally>this.best)this.best=this.rally;const w=this.pl[win],l=this.pl[1-win];if(why==='ace')w.st.ace++;else if(why==='win')w.st.win++;else l.st.err++;const nr=this.hits;this.rally=0;sc.p[win]++;sc.n++;sc.hist.push(win);let gm=0,st=0;const c=this.cfg;const two=(a,n,cap)=>a[win]>=n&&(a[win]-a[1-win]>1||a[win]>=(cap||99));
  if(K==='tn'){const tie=sc.g[0]===c.gm&&sc.g[1]===c.gm;if(tie?two(sc.p,5):two(sc.p,4)){gm=1;sc.g[win]++;sc.p=[0,0];sc.srv=1-sc.srv;if(sc.g[win]>c.gm||(sc.g[win]===c.gm&&sc.g[1-win]<c.gm))st=1}else if(tie&&(sc.p[0]+sc.p[1])%2===1)sc.srv=1-sc.srv}
  else if(K==='bd'){sc.srv=win;if(two(sc.p,c.pts,c.pts+4))st=1}
  else{const n=sc.p[0]+sc.p[1],de=sc.p[0]>=c.pts-1&&sc.p[1]>=c.pts-1;if(two(sc.p,c.pts,c.pts+5))st=1;else if(de||n%2===0)sc.srv=1-sc.srv}
  if(st){sc.s[win]++;sc.last=sc.p.slice();if(sc.s[win]>c.sets/2)sc.over=win+1;else{if(K==='tn')sc.g=[0,0];sc.p=[0,0];sc.first=1-sc.first;sc.srv=sc.first}}
  this.phase='point';this.ph=0;this.pause=sc.over?1.9:st||gm?1.9:1.25+Math.min(.5,nr*.035);for(const p of this.pl)p.net=0;this.em('point',{win,why,rally:nr,gm,st,over:sc.over,b:this.j&&this.j.b})}
 ball(o){if(this.f)return flAt(this.f,(this.t-this.f.t0)/this.f.R,o);if(this.phase==='toss'){o[0]=this.toss.x;o[1]=this.tossY(this.tossT);o[2]=this.toss.z;return o}return null}}
const K_TT=k=>k==='tt';
// skill 0..1 -> a bot. ag attack, tp spin, tr tricks, sd side spin
function mkAI(sk,o){return Object.assign({sk,sp:.62+.42*sk,rd:.25-.15*sk,er:.30*Math.pow(1-sk,1.35)+.030,pw:.72+.32*sk,ag:.25+.55*sk,tp:.6+.4*sk,tr:.4,sd:.5,wait:.55,rc:1},o)}
const TNP=['0','15','30','40'];
function scoreTxt(m){const s=m.sc,p=s.p;if(m.K!=='tn')return[String(p[0]),String(p[1])];if(s.g[0]===m.cfg.gm&&s.g[1]===m.cfg.gm)return[String(p[0]),String(p[1])];if(p[0]>=3&&p[1]>=3)return p[0]===p[1]?['40','40']:p[0]>p[1]?['AD','40']:['40','AD'];return[TNP[Math.min(3,p[0])],TNP[Math.min(3,p[1])]]}
