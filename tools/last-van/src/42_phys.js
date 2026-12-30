// ================= THINGS THAT MOVE: the van, everything loose, the ground (Jolt) =================
let JO=null,JW=null;const LST=0,LMV=1,LVN=2,LPC=3;
async function physInit(){if(JO)return;JO=await initJolt()}
const jv={};
class Phys{constructor(road){const J=JO;this.rd=road;const st=new J.JoltSettings(),pr=new J.ObjectLayerPairFilterTable(4);pr.EnableCollision(LST,LMV);pr.EnableCollision(LMV,LMV);pr.EnableCollision(LST,LVN);pr.EnableCollision(LVN,LMV);pr.EnableCollision(LST,LPC);
  const bp=new J.BroadPhaseLayerInterfaceTable(4,2);bp.MapObjectToBroadPhaseLayer(LST,new J.BroadPhaseLayer(0));for(const l of[LMV,LVN,LPC])bp.MapObjectToBroadPhaseLayer(l,new J.BroadPhaseLayer(1));st.mObjectLayerPairFilter=pr;st.mBroadPhaseLayerInterface=bp;st.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(bp,2,pr,4);
  this.jolt=new J.JoltInterface(st);J.destroy(st);this.ps=this.jolt.GetPhysicsSystem();this.bi=this.ps.GetBodyInterface();this.g=11.5;const g=new J.Vec3(0,-this.g,0);this.ps.SetGravity(g);J.destroy(g);
  this.a=new J.Vec3();this.b=new J.Vec3();this.r=new J.RVec3();this.q=new J.Quat(0,0,0,1);this.ch=new Map();this.dead=0}
 kill(){if(this.dead)return;this.dead=1;JO.destroy(this.a);JO.destroy(this.b);JO.destroy(this.r);JO.destroy(this.q);JO.destroy(this.jolt)}
 body(shape,x,y,z,o){const J=JO;this.r.Set(x,y,z);const q=o.q;if(q)this.q.Set(q[0],q[1],q[2],q[3]);else this.q.Set(0,0,0,1);const c=new J.BodyCreationSettings(shape,this.r,this.q,o.st?J.EMotionType_Static:J.EMotionType_Dynamic,o.l==null?(o.st?LST:LMV):o.l);if(o.fr!=null)c.mFriction=o.fr;if(o.re!=null)c.mRestitution=o.re;if(o.ld!=null)c.mLinearDamping=o.ld;if(o.ad!=null)c.mAngularDamping=o.ad;if(o.m){c.mOverrideMassProperties=J.EOverrideMassProperties_CalculateInertia;c.mMassPropertiesOverride.mMass=o.m}if(o.ccd)c.mMotionQuality=J.EMotionQuality_LinearCast;const b=this.bi.CreateBody(c);J.destroy(c);if(o.ns)b.SetAllowSleeping(false);this.bi.AddBody(b.GetID(),o.st?J.EActivation_DontActivate:J.EActivation_Activate);return b}
 del(b){this.bi.RemoveBody(b.GetID());this.bi.DestroyBody(b.GetID())}
 vec(x,y,z){this.a.Set(x,y,z);return this.a}
 vel(b,x,y,z){this.bi.SetLinearVelocity(b.GetID(),this.vec(x,y,z))}
 imp(b,x,y,z){this.bi.ActivateBody(b.GetID());this.bi.AddImpulse(b.GetID(),this.vec(x,y,z))}
 spin(b,x,y,z){this.bi.SetAngularVelocity(b.GetID(),this.vec(x,y,z))}
 // pieces of ground near the van, for loose things and for the belly of the van
 ground(z,far){const L=16;const k0=Math.floor((z-far)/L),k1=Math.floor((z+far)/L);for(const[k,b]of this.ch)if(k<k0-1||k>k1+1){for(const e of b)this.del(e);this.ch.delete(k)}for(let k=k0;k<=k1;k++)if(!this.ch.has(k)){this.ch.set(k,this.piece(k*L,L));return}}
 piece(z0,L){const J=JO,T=this.rd,xs=[-34,-26,-19,-14,-10.5,-8,-6,-4.6,-3.4,-2.4,-1.4,-.5,.5,1.4,2.4,3.4,4.6,6,8,10.5,14,19,26,34],n=xs.length,tl=new J.TriangleList(),nz=16;tl.resize((n-1)*nz*2);const P=[];for(let j=0;j<=nz;j++){const z=z0+j*L/nz,cx=T.rx(z);for(let i=0;i<n;i++)P.push([xs[i]+cx,T.gh(xs[i]+cx,z),z])}let t=0;const set=(a,b,c)=>{const q=tl.at(t++);for(const[k,p]of[[0,a],[1,b],[2,c]]){const v=q.get_mV(k);v.x=p[0];v.y=p[1];v.z=p[2]}};
  for(let j=0;j<nz;j++)for(let i=0;i<n-1;i++){const a=P[j*n+i],b=P[j*n+i+1],c=P[j*n+n+i],d=P[j*n+n+i+1];set(a,c,b);set(b,c,d)}
  const ms=new J.PhysicsMaterialList(),s=new J.MeshShapeSettings(tl,ms),rs=s.Create(),sh=rs.Get(),out=[this.body(sh,0,0,0,{st:1,fr:.8})];J.destroy(tl);J.destroy(ms);J.destroy(s);
  for(const o of T.solids||[])if(o.z>=z0&&o.z<z0+L){const shp=o.b?new J.BoxShape(this.vec(...o.b),.04,null):new J.SphereShape(o.r,null);out.push(this.body(shp,o.x,o.y,o.z,{st:1,fr:.7,q:o.q}))}return out}
}
// ---- the van. its own space: y 0 = ground, z = nose. boxes [x,y,z, half sizes, name]
const WHL=[[.90,1.72],[-.90,1.72],[.90,-1.62],[-.90,-1.62]],WR=.50,BED=1.05,BOX=[
 [0,.72,0,.55,.17,2.55,'low'],[0,.96,-1.12,1.12,.09,1.72,'floor'],[0,1.42,1.36,1.02,.64,.70,'cab'],[0,2.10,1.32,.98,.14,.72,'roof'],[0,1.10,2.45,.72,.42,.52,'nose'],
 [1.09,1.30,-1.12,.045,.26,1.70,'railL'],[-1.09,1.30,-1.12,.045,.26,1.70,'railR'],[0,1.30,.57,1.12,.26,.05,'railF'],[0,1.42,.20,.50,.38,.36,'stove'],[.80,1.36,.24,.26,.31,.27,'barrel']],GATE=[0,1.30,-2.80,1.08,.26,.05,'gate'];
const VMASS=1750;
class Van{constructor(ph,x,z,yaw){this.ph=ph;const J=JO,T=ph.rd;const mk=gate=>{const s=new J.StaticCompoundShapeSettings(),p=new J.Vec3(),q=new J.Quat(0,0,0,1);for(const b of gate?[...BOX,GATE]:BOX){p.Set(b[0],b[1],b[2]);const e=new J.Vec3(b[3],b[4],b[5]);s.AddShapeShape(p,q,new J.BoxShape(e,Math.min(.03,b[3]*.4,b[4]*.4,b[5]*.4),null),0);J.destroy(e)}const r=s.Create().Get();
   // the weight lies low
   const c=r.GetCenterOfMass();p.Set(-c.GetX(),.62-c.GetY(),.12-c.GetZ());const f=new J.OffsetCenterOfMassShape(r,p);f.AddRef();J.destroy(p);J.destroy(q);return f};this.sh=[mk(0),mk(1)];
  const y=T.gh(x,z,1)+.04,n=T.nor(x,z,{}),E=new T3.Quaternion().setFromUnitVectors(UP,V1.set(n.x,n.y,n.z)).multiply(new T3.Quaternion().setFromAxisAngle(UP,yaw));
  this.b=ph.body(this.sh[1],x,y,z,{l:LVN,m:VMASS,fr:.62,ns:1,ld:.01,ad:.35,q:[E.x,E.y,E.z,E.w]});
  this.p=new T3.Vector3(x,y,z);this.q=E.clone();this.p0=this.p.clone();this.q0=E.clone();this.v=new T3.Vector3();this.w=new T3.Vector3();this.a=new T3.Vector3();this.lv=new T3.Vector3();this.f=new T3.Vector3();this.r=new T3.Vector3();this.u=new T3.Vector3();
  this.W=WHL.map((w,i)=>({x:w[0],z:w[1],on:1,nut:1,c:.2,sp:0,a:0,gr:0,sl:0,i,luck:.7+rnd()*.9}));this.st=0;this.steer=0;this.brk=0;this.gate=1;this.latch=1;this.fire=.55;this.boil=0;this.turbo=0;this.drv=null;this.sp=0;this.roll=0;this.air=0;this.dist=0;this.wetT=0;this.hot=0;this.hop=0;this.cap=99;this.kGr=1;this.kTop=0;this.read()}
 read(){const b=this.b,p=b.GetPosition(),r=b.GetRotation(),v=b.GetLinearVelocity(),w=b.GetAngularVelocity();this.p.set(p.GetX(),p.GetY(),p.GetZ());this.q.set(r.GetX(),r.GetY(),r.GetZ(),r.GetW());this.v.set(v.GetX(),v.GetY(),v.GetZ());this.w.set(w.GetX(),w.GetY(),w.GetZ());const c=b.GetCenterOfMassPosition();this.c=this.c||new T3.Vector3();this.c.set(c.GetX(),c.GetY(),c.GetZ());this.f.set(0,0,1).applyQuaternion(this.q);this.r.set(1,0,0).applyQuaternion(this.q);this.u.set(0,1,0).applyQuaternion(this.q);this.sp=this.v.dot(this.f)}
 get yaw(){return Math.atan2(this.f.x,this.f.z)}
 // van space <-> world
 out(x,y,z,o){return o.set(x,y,z).applyQuaternion(this.q).add(this.p)}
 into(p,o){return o.copy(p).sub(this.p).applyQuaternion(_a.copy(this.q).invert())}
 // speed of a point of the van
 at(p,o){return o.copy(p).sub(this.c).cross(this.w).negate().add(this.v)}
 setGate(on){if(!!this.gate===!!on)return;this.gate=on?1:0;this.latch=on?1:0;this.ph.bi.SetShape(this.b.GetID(),this.sh[this.gate],false,JO.EActivation_Activate)}
 get off(){let n=0;for(const w of this.W)if(!w.on)n++;return n}
 // how fast the fire can push the van
 get top(){const F=clamp(this.fire,0,1.15);let t=F<=.02?2.3:3.4+F*(10.6+this.kTop*.42);/* cold: it still crawls on the last steam, nobody is ever stuck */if(this.turbo>0)t=Math.max(t,13)+7;if(this.off)t=Math.min(t,3.4);if(this.dead>0)t=0;return Math.min(t,this.cap)}
 step(dt,ev){this.lv.copy(this.v);this.read();this.a.copy(this.v).sub(this.lv).divideScalar(dt);const T=this.ph.rd,F=VA.set(0,0,0),M=VB.set(0,0,0),u=this.u;const vf=this.sp,sa=abs(vf);
  // steering: slow at speed, never a jerk
  const mx=lerp(.60,.13,sst(2,19,sa));this.st+=clamp(this.steer*mx-this.st,-dt*1.9,dt*1.9);
  const drive=this.drv!=null,top=this.top;let want=drive?top:Math.min(top,Math.max(0,vf-1.2));let acc=0;const pw=(2.0+4.4*clamp(this.fire,0,1.1)+(this.turbo>0?6:0))*(this.fire<=.02&&this.turbo<=0?1.25:1);
  if(this.brk>0)acc=-clamp(vf*3,-7.5,7.5)*this.brk;else if(vf<want)acc=Math.min(pw,(want-vf)*1.6);else acc=Math.max(-2.6,(want-vf)*.7);
  if(want<.4&&abs(vf)<1.6&&this.brk<=1)acc=-clamp(vf*4,-7.5,7.5);
  if(this.brk>1.5&&vf>-2.4)acc=vf>.6?-7.5:-2.6; // back
  let onG=0;const kd=T.kind(this.p.z),wt=T.water(this.p.z);this.kd=kd;
  for(const w of this.W){const sg=w.i<2?1:0,A=VC.set(w.x,1.02,w.z).applyQuaternion(this.q).add(this.p),R=w.on?WR:.18,L0=.60;const g=T.gh(A.x,A.z),dst=(A.y-g)/Math.max(.35,u.y);let c=L0+R-dst;w.g=g;w.hx=A.x;w.hz=A.z;const pc=w.c;w.c=clamp(c,-.10,.42);w.gr=0;
   if(c<=0||c>1.15||u.y<.2){w.sp=damp(w.sp,w.on?want:0,1,dt);w.a+=w.sp/WR*dt;continue}onG++;w.gr=1;T.nor(A.x,A.z,VN);const C=VD.set(A.x,g,A.z),vr=this.at(C,VE),vn=vr.dot(VN);
   let N=VMASS*this.ph.g/4*(c/.20)-vn*VMASS*1.55;if(c>.36)N+=(c-.36)*VMASS*150;N=clamp(N,0,VMASS*42);
   const s=sg?this.st:0,fx=VF.copy(this.f).applyAxisAngle(u,s);fx.addScaledVector(VN,-fx.dot(VN)).normalize();const sx=VG.crossVectors(VN,fx).normalize();const vl=vr.dot(sx),vg=vr.dot(fx),mu=T.mu[kd]*this.kGr*(w.on?1:.55)*(wt>g?.8:1);
   let fl=-vl*VMASS*.25/dt*.30,fg=acc*VMASS*.25-vg*VMASS*.25*(T.dr[kd]*.45+(w.on?.012:1.1)+(wt>g+.1?.22:0));const lim=mu*N,m=hyp(fl,fg);if(m>lim){fl*=lim/m;fg*=lim/m;w.sl=clamp((m/lim-1)*.6,0,1)}else w.sl=damp(w.sl,0,6,dt);
   VH.copy(VN).multiplyScalar(N).addScaledVector(sx,fl).addScaledVector(fx,fg);F.add(VH);C.y+=.30;/* less rolling over */M.add(VE.copy(C).sub(this.c).cross(VH));w.sp=vg;w.a+=vg/WR*dt;w.kick=Math.max(0,(w.c-pc)/dt)}
  this.air=onG?0:this.air+dt;this.onG=onG;
  // water carries and holds back
  if(wt>this.p.y+.25){const k=clamp((wt-this.p.y-.25)/.8,0,1);F.addScaledVector(this.v,-VMASS*.55*k)}
  // never lies on its side for long: a soft hand
  const up=u.y;this.roll=up;if(up<.80){VE.crossVectors(u,UP);const s=VE.length();if(s>1e-4){VE.multiplyScalar(1/s);M.addScaledVector(VE,VMASS*clamp((.80-up)*26,0,17));M.addScaledVector(this.w,-VMASS*1.4)}}
  if(!onG){M.addScaledVector(VE.crossVectors(u,UP),VMASS*2.2);M.addScaledVector(this.w,-VMASS*.9)}
  this.ph.a.Set(F.x,F.y,F.z);this.ph.b.Set(M.x,M.y,M.z);this.ph.bi.AddForceAndTorque(this.b.GetID(),this.ph.a,this.ph.b);
 }}
const VA=new T3.Vector3(),VB=new T3.Vector3(),VC=new T3.Vector3(),VD=new T3.Vector3(),VE=new T3.Vector3(),VF=new T3.Vector3(),VG=new T3.Vector3(),VH=new T3.Vector3(),VN=new T3.Vector3();
// ---- loose things. s shape: b box half sizes, c cylinder [half length, r], o ball; m weight, pr price, fu how well it burns, br breaks at this blow
const KN={
 log:{s:'c',d:[.42,.135],m:16,fu:.30,fr:.75},crate:{s:'b',d:[.29,.27,.29],m:22,pr:20,fu:.24,fr:.70},melon:{s:'o',d:[.20],m:7,pr:8,fu:.07,br:7.5,fr:.8,ad:1.6},
 rug:{s:'c',d:[.58,.15],m:14,pr:35,fu:.34,fr:.95,ad:1.5},pot:{s:'b',d:[.17,.25,.17],m:9,pr:30,fu:0,br:5.2,fr:.75},chili:{s:'b',d:[.24,.20,.24],m:12,pr:25,fu:.12,tb:6,fr:.95},
 hay:{s:'b',d:[.44,.24,.30],m:14,fu:.24,fr:.95},rocket:{s:'b',d:[.24,.19,.33],m:14,pr:40,fu:.1,tb:4.5,rk:1,fr:.8},tea:{s:'b',d:[.25,.17,.20],m:8,fu:.20,fr:.8},silk:{s:'c',d:[.44,.105],m:5,fu:.26,fr:.8,ad:1.2},oil:{s:'c',d:[.28,.20],m:22,fu:.62,fr:.7,ad:.7},statue:{s:'b',d:[.19,.33,.21],m:40,fu:0,fr:.7},
 ice:{s:'b',d:[.25,.21,.25],m:24,fu:-.30,fr:.13},lamp:{s:'b',d:[.16,.25,.16],m:6,fu:0,br:4.6,fr:.75},salt:{s:'b',d:[.32,.13,.21],m:26,fu:0,fr:1.0,ad:1.5},goat:{s:'b',d:[.17,.33,.36],m:24,fu:0,fr:.7,ad:3,live:1},
 rock:{s:'o',d:[.56],m:150,fu:0,fr:.8,ng:1},snowb:{s:'o',d:[.62],m:60,fu:0,fr:.8,br:6,ng:1},wheel:{s:'w',d:[.14,.50],m:26,fr:.8,ad:.12},bucket:{s:'b',d:[.17,.19,.17],m:6,fr:.8}};
const SHP={};function shapeOf(k){if(SHP[k])return SHP[k];const J=JO,d=KN[k].d,s=KN[k].s;let h;if(s==='b'){const v=new J.Vec3(d[0],d[1],d[2]);h=new J.BoxShape(v,.035,null);J.destroy(v)}else if(s==='o')h=new J.SphereShape(d[0],null);else h=new J.CylinderShapeSettings(d[0],d[1],.03);
 if(s==='c'||s==='w'){/* lies along x */const p=new J.Vec3(0,0,0),q=new J.Quat(0,0,Math.SQRT1_2,Math.SQRT1_2),t=new J.RotatedTranslatedShapeSettings(p,q,h);h=t.Create().Get()}h.AddRef();return SHP[k]=h}
let ITN=0;for(const k in PRC)if(KN[k])KN[k].pr=k==='hay'?0:PRC[k];
class Item{constructor(G,k,x,y,z,o={}){this.G=G;this.k=k;this.K=KN[k];this.val=o.cargo?Math.round((o.val!=null?o.val:(PRC[k]||0)*(G.rate||1))):0;this.id=++ITN;this.p=new T3.Vector3(x,y,z);this.q=o.q||new T3.Quaternion().setFromAxisAngle(UP,o.ya==null?rnd()*TAU:o.ya);this.p0=this.p.clone();this.q0=this.q.clone();this.v=new T3.Vector3();this.b=null;this.by=null;this.cargo=o.cargo||0;this.full=0;this.t=0;this.gone=0;this.rest=o.rest||0;this.bed=0;this.wh=o.wh;this.l=new T3.Vector3();if(!this.rest)this.wake()}
 wake(v){if(this.b)return;this.rest=0;const K=this.K;this.b=this.G.ph.body(shapeOf(this.k),this.p.x,this.p.y,this.p.z,{m:K.m,fr:K.fr,re:K.s==='o'?.25:K.s==='w'?.35:.08,ld:.05,ad:K.ad||.25,q:[this.q.x,this.q.y,this.q.z,this.q.w]});if(v)this.G.ph.vel(this.b,v.x,v.y,v.z)}
 free(){if(this.b){this.G.ph.del(this.b);this.b=null}}
 read(){if(!this.b)return;const p=this.b.GetPosition(),r=this.b.GetRotation(),v=this.b.GetLinearVelocity();this.p.set(p.GetX(),p.GetY(),p.GetZ());this.q.set(r.GetX(),r.GetY(),r.GetZ(),r.GetW());this.v.set(v.GetX(),v.GetY(),v.GetZ())}}

