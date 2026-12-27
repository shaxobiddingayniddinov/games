// ================= THE HAND: what the phone does -> where the racket is and when it swings (no pictures; also runs in node) =================
// phone: +y = from the handle to the head of the racket, +z (the glass) = the side of the palm. here: x right, y up, -z = to the net, seen by the player
const qMul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qRot=(q,v)=>{const[x,y,z,w]=q,a=v[0],b=v[1],c=v[2],ix=w*a+y*c-z*b,iy=w*b+z*a-x*c,iz=w*c+x*b-y*a,iw=-x*a-y*b-z*c;return[ix*w-iw*x-iy*z+iz*y,iy*w-iw*y-iz*x+ix*z,iz*w-iw*z-ix*y+iy*x]};
const QEG=[-Math.SQRT1_2,0,0,Math.SQRT1_2];
// f0 = speed of the head (m/s, to the net) that starts a blow, s0..s1 = from the softest to the strongest, L = length of the lever
const SWG={tt:{f0:1.5,s0:1.8,s1:10,L:.55,tc:75},tn:{f0:2.8,s0:3.2,s1:14.5,L:.72,tc:85},bd:{f0:2.3,s0:2.4,s1:14,L:.72,tc:75}};
class Motion{constructor(k,hand){this.K=k||'tt';this.hand=hand||1;this.yaw=0;this.raw=null;this.q=[0,0,0,1];this.dir=[0,0,-1];this.nor=[-1,0,0];this.v=[0,0,0];this.off=[0,0,0];this.f=0;this.sp=0;this.t=-1e9;this.arm=1;this.low=0;this.sw=null;this.last=-1e9;this.mean={fh:-.62,bh:.62,oh:-.05};this.nn={fh:0,bh:0,oh:0};this.big=0;this.onSwing=null;this.side=1;this.ok=0}
 set(k,hand){this.K=k;if(hand)this.hand=hand}
 // the top of the phone (or, when it stands upright, its back) looks to the screen now: this is "ahead"
 straight(){if(!this.raw)return;const q=qMul(QEG,this.raw),y=qRot(q,[0,1,0]),x=qRot(q,[1,0,0]);let fx=y[0],fz=y[2];if(Math.hypot(fx,fz)<.55){fx=x[2];fz=-x[0]}this.yaw=Math.atan2(fx,-fz);this.ok=1;this.turn()}
 turn(){const c=Math.cos(this.yaw/2),s=Math.sin(this.yaw/2);this.q=qMul([0,s,0,c],qMul(QEG,this.raw))}
 feed(s){const S=SWG[this.K],dt=(s.t-this.t)/1000;this.raw=s.q;if(!this.ok)this.straight();this.turn();const d=qRot(this.q,[0,1,0]),n=qRot(this.q,[0,0,1]);if(dt<=0)return;const o=this.dir;this.t=s.t;this.b=s.b;this.r=s.r;
  if(dt>.25){this.dir=d;this.nor=n;this.v=[0,0,0];this.sw=null;return}
  const c=Math.cos(this.yaw),sn=Math.sin(this.yaw),hx=s.v[0],hy=s.v[2],hz=-s.v[1],H=[hx*c+hz*sn,hy,-hx*sn+hz*c],k=1-Math.exp(-dt*75);let V=[0,1,2].map(i=>(d[i]-o[i])/dt*S.L+H[i]*.8);
  // a sample that came twice or a jump of the compass is not a blow
  const m=Math.hypot(V[0],V[1],V[2]);if(m>46)V=V.map(a=>a*46/m);for(let i=0;i<3;i++){this.v[i]+=(V[i]-this.v[i])*k;this.off[i]=(this.off[i]+H[i]*dt)*Math.exp(-dt*3.2)}this.dir=d;this.nor=n;const v=this.v;this.sp=Math.hypot(v[0],v[1],v[2]);this.f=-v[2];
  // which side is the racket on? slowly, so that it does not tremble in the middle
  const sx=d[0]*.9+this.off[0]*1.2+(n[2]<0?1:-1)*this.hand*.42*(1-Math.abs(d[1])*.5);this.sx=(this.sx||0)+(sx-(this.sx||0))*(1-Math.exp(-dt*9));if(this.sx>.22)this.side=1;else if(this.sx<-.22)this.side=-1;
  // overhead blows go up first: count the way up of a racket that is lifted
  // a blow goes to the net and in front of the body to the other side; a backswing goes outwards
  const inw=-Math.sign(d[0])*v[0]*clamp(Math.abs(d[0])*1.6,0,1),F=this.f<-.25*this.sp?0:this.f+Math.max(0,inw)*.55+Math.max(0,d[1]-.2)*Math.max(0,v[1])*.35;this.F=F;
  const w=this.sw;if(w){this.add(w,s);if(this.t-w.t0>S.tc+90)this.sw=null}
  if(F<S.f0*.55){this.low+=dt;if(this.low>.05&&this.t-this.last>220)this.arm=1}else this.low=0;
  if(this.arm&&F>S.f0&&this.f>S.f0*.12){this.arm=0;this.last=this.t;const w=this.sw={t0:this.t,tc:this.t+S.tc,sx:0,sy:0,sz:0,w:0,pk:0,n:[0,0,0],up:d[1],ld:0,sh:{pow:0,ax:0,dep:.8,top:0,sd:0,loft:0}};this.add(w,s);this.onSwing&&this.onSwing(w)}}
 // the blow is read until the ball is met: the words of the shot get better with every sample
 add(w,s){const v=this.v,sp=this.sp,a=sp*sp;w.sx+=v[0]*a;w.sy+=v[1]*a;w.sz+=v[2]*a;w.w+=a;w.ld+=(this.nor[0]*v[0]+this.nor[1]*v[1]+this.nor[2]*v[2])*sp;const turn=Math.min(sp,46);if(turn>w.pk)w.pk=turn;for(let i=0;i<3;i++)w.n[i]+=this.nor[i]*a;if(this.t-w.t0<40)w.up=Math.max(w.up,this.dir[1]);this.say(w)}
 say(w){const S=SWG[this.K],sh=w.sh,l=Math.hypot(w.sx,w.sy,w.sz)||1,x=w.sx/l,y=w.sy/l,z=w.sz/l,nl=Math.hypot(...w.n)||1;let n=w.n.map(a=>a/nl);const c=w.ld/(w.w||1),fh=Math.abs(c)<.22?this.side*this.hand>0:c>0;/* the side of the palm goes first = forehand */if(c<0)n=n.map(a=>-a);w.fh=fh?1:0;const kd=w.up>.6?'oh':fh?'fh':'bh';w.kd=kd;
  // the strongest blow of this hand counts: a gentle player also gets full power
  const s1=this.big?clamp(this.big,S.s1*.60,S.s1*1.25):S.s1*.9,grow=lerp(1.28,1,clamp((this.t-w.t0)/S.tc,0,1)),p=clamp((w.pk*grow-S.s0)/(s1-S.s0),0,1);sh.pow=p;
  w.ang=Math.atan2(x,Math.max(.12,-z));const fa=Math.atan2(n[0],Math.max(.15,-n[2])),m=this.mean[kd]*this.hand;sh.ax=clamp(((w.ang-m)*1.25+clamp(fa-m,-.6,.6)*.35)*(.35+.65*Math.min(1,this.nn[kd]/3)),-1.1,1.1);
  const path=Math.atan2(y,Math.hypot(x,z)),open=Math.asin(clamp(n[1],-1,1));w.path=path;w.open=open;w.high=w.up>.45;
  sh.cut=0;if(this.K==='bd'){if(w.high){const dn=-path-Math.max(0,open)*.4;sh.cut=p<.72?clamp(Math.abs(x)*1.3-.35+(p<.30?.35:0),0,1):0;if(p<.30||sh.cut>.55){sh.loft=0;sh.dep=.15+p*.2;sh.pow=.15+p*.2}else if(dn>.05||open<-.12){sh.loft=0;sh.dep=.62+.14*p;sh.pow=Math.max(.5,p)}else{sh.loft=clamp(.55+path*1.4+open,.35,1);sh.dep=.90;sh.pow=lerp(.36,.6,p)}}
   else if(p<.26){sh.loft=0;sh.dep=.10+p*.3;sh.pow=.05+p*.3;sh.cut=clamp(.35+Math.max(0,open)+Math.max(0,-path),0,1)}else if(path<.12&&open<.15){sh.loft=0;sh.dep=.72;sh.pow=lerp(.25,.7,p)}else{sh.loft=clamp(.6+path,.5,1);sh.dep=.88;sh.pow=lerp(.34,.55,p)}sh.top=0;sh.sd=0}
  else{sh.top=clamp((path-.10)*1.7-Math.max(0,open-.12)*1.3+Math.max(0,-open)*.7+.18,-1,1);sh.sd=clamp(x*(sh.top<0?1:.3),-1,1);sh.loft=open>.45&&path>.05?clamp((open-.45)*2.2,0,1):0;sh.dep=clamp(.66+p*.22+Math.max(0,open)*.12-(sh.top<-.35&&p<.25?.42:0),.14,.95)}}
 // after the blow: remember how strong this hand is and what is straight ahead for it
 done(w){this.big=Math.max((this.big||SWG[this.K].s1*.9)*.985,Math.min(w.pk,40));const m=this.mean,n=this.nn[w.kd]++,a=clamp(w.ang*this.hand,-1.2,1.2);m[w.kd]=lerp(m[w.kd],a,Math.max(.08,.5/(n+1.5)))}}
