// ================= PEOPLE: who stands, walks, shakes hands =================
const Y1=new T3.Vector3(),Y2=new T3.Vector3(),Y4=new T3.Vector3(),Y5=new T3.Vector3(),Y6=new T3.Vector3(),TQ=new T3.Quaternion(),TQ2=new T3.Quaternion(),TQ5=new T3.Quaternion(),SQ=new T3.Quaternion(),TE=new T3.Euler();
const MENP={};const manOf=id=>MENP[id]||(MENP[id]=(async()=>{const a=await mkMan(id);a.noGz=0;SC.add(a.g);a.g.visible=false;return a})());
const NPS=[];
class Npc{constructor(id){this.id=id;this.x=this.z=0;this.y=0;this.a=null;this.m='stand';this.v=0;this.path=[];this.mood={smile:.35};this.sk=0;this.on=1;this.t=rnd()*9;NPS.push(this);manOf(id).then(a=>{if(this.dead)return;this.a=a;a.fn=(A,P2)=>this.pose(A,P2);a.own=this;a.g.visible=true;a.snap&&a.snap();this.sync()})}
 kill(){this.dead=1;const i=NPS.indexOf(this);if(i>=0)NPS.splice(i,1);if(this.a&&this.a.own===this){this.a.g.visible=false;this.a.own=null;this.a.fn=null}}
 sync(){const g=this.a.g;g.rotation.order='YXZ';g.position.set(this.x,this.h||0,this.z);g.rotation.set(0,this.y,0)}
 at(x,z,y){this.x=x;this.z=z;if(y!=null)this.y=y;return this}
 go(L,cb){this.path=L.slice();this.cb=cb}
 face(x,z){this.fy=Math.atan2(x-this.x,z-this.z)}
 play(n,k){this.do_=n;this.doT=k||2.4}
 upd(dt){this.t+=dt;let v=0;if(this.path.length){const[x,z]=this.path[0],dx=x-this.x,dz=z-this.z,d=hyp(dx,dz);if(d<.35){this.path.shift();if(!this.path.length&&this.cb){const f=this.cb;this.cb=null;f()}}else{v=this.run?3.8:1.35;this.fy=Math.atan2(dx,dz);const s=Math.min(d,v*dt);this.x+=dx/d*s;this.z+=dz/d*s}}else if(this.v)v=this.v;
  if(this.ridP){this.ridP.step(dt);if(this.ridP&&this.ridP.ph!=='walk'&&!this.ride)this.ridP=null}const rd=this.ride;if(this.fy!=null&&!rd)this.y+=clamp(wrap(this.fy-this.y),-7*dt,7*dt);if(!this.a)return;const a=this.a;if(rd){v=0;rd.place(a.g)}else this.sync();const far=hyp(this.x-CAM.position.x,this.z-CAM.position.z);a.g.visible=this.on&&far<70;if(!a.g.visible)return;a.setLod&&a.setLod(far>14?1:0);
  this.cv=damp(this.cv||0,v,12,dt);let n='idle',sp=1;if(this.doT>0){this.doT-=dt;n=this.do_}else if(this.cv>.25){if(this.cv<2.1){n='walk';sp=clamp(this.cv/1.25,.5,1.8)}else{n='run';sp=clamp(this.cv/4.0,.7,1.4)}}
  a.play(n,{f:.2});if(a.cur)a.cur.sp=sp;if((n==='walk'||n==='run')&&this.me){this.ph=(this.ph||0)+dt*sp/(a.cur.c.dur/2);if(this.ph>1){this.ph%=1;SFX.step&&SFX.step(n==='run'?1:.6)}}
  a.feel(this.mood);a.lookY=this.look||0;if(far>26&&!this.me){this.sk2=(this.sk2||0)+dt;if(this.sk2<.05)return;dt=this.sk2;this.sk2=0}a.step(dt)}
 loc(p,o){return o.copy(p).sub(this.a.g.position).applyQuaternion(TQ5.copy(this.a.g.quaternion).invert())}
 arm(P2,S,x,y,z,ex,ey,ez,k){const s=S==='L'?1:-1;this.a.rig.reach(P2.q,S,'a',Y5.set(x,y,z),Y6.set(ex*s,ey,ez),k==null?1:k)}
 hand(P2,S,fx,fy,fz,nx,ny,nz,k){const s=S==='L'?1:-1;this.a.rig.hand(P2.q,S,Y5.set(fx*s,fy,fz).normalize(),Y6.set(nx*s,ny,nz).normalize(),k==null?1:k)}
 bend(P2,x,y,z){const k=[.30,.36,.34];['sp1','sp2','sp3'].forEach((b,i)=>P2.q[BI[b]].multiply(SQ.setFromEuler(TE.set(x*k[i],y*k[i],z*k[i]))))}
 pose(a,P2){if(this.ride){this.ride.pose(a,P2);return}const dt=a.dtt||.016,W=a.D.b.h.h/1.85,K=(n,v,s)=>a.k(n,v,s,dt),R=a.rig;
  // the handshake: SHK.p = where the hands meet
  const s=K('shk',this.shk?1:0,9);if(s>.02&&SHK.on){this.loc(SHK.p,Y1);const c=Y1.clone();this.bend(P2,.10*s+.05*SHK.v*s,-.16*s,0);a.run(P2);this.arm(P2,'R',c.x-.015,c.y,c.z-.085,.75,-.75,-.25,s);this.hand(P2,'R',.14,.12,1,-1,.05,.0,s);a.grip[1]=.55*s;a.hg=1;
   if(this.boss){/* the other hand talks */const q=this.t*3.1,w=K('lh',this.talk>0?1:.35,5);this.arm(P2,'L',.30+.07*Math.sin(q),(1.02+.12*Math.sin(q*1.3))*W,.30+.08*Math.cos(q),.9,-.6,-.4,s*w);this.hand(P2,'L',-.2,.5,.8,-.2,.7,-.6,s*w)}else{const w=s*.85;this.arm(P2,'L',.21,.98*W,.24,.9,-.6,-.4,w*.0+0)}a.run(P2);return}
  const pt=K('pt',this.point?1:0,8);if(pt>.02){this.loc(this.point||Y4,Y1);a.run(P2);const l=Y1.length();Y1.multiplyScalar(Math.min(1,.62/l)).y=lerp(1.25*W,Math.min(1.5*W,Y1.y+.9),.4);this.arm(P2,'R',Y1.x-.1,Y1.y,Math.max(.25,Y1.z),.8,-.6,-.2,pt);this.hand(P2,'R',0,.1,1,0,-1,.1,pt);a.run(P2)}}}
const SHK={on:0,p:new T3.Vector3(),v:0,w:0,t:0,
 set(A,B){this.on=1;this.A=A;this.B=B;A.shk=B.shk=1;this.v=0;this.w=0;this.y0=1.03},off(){if(!this.on)return;this.A.shk=this.B.shk=0;this.A.boss=this.B.boss=0;this.offT=.6},
 pump(k){this.w-=(k||1)*3.2},
 upd(dt){if(!this.on)return;if(this.offT>0){this.offT-=dt;if(this.offT<=0)this.on=0}this.t+=dt;this.w+=(-this.v*190-this.w*9)*dt;this.v+=this.w*dt;const A=this.A,B=this.B;this.p.set((A.x+B.x)/2,this.y0+this.v*.9+Math.sin(this.t*2.3)*.012,(A.z+B.z)/2)}};
// ================= ME: on foot or behind the wheel =================
const ME={x:-20,z:-12,y:0,v:0,car:null,n:null,vx:0,vz:0};
const inBox=(b,x,z,r)=>x>b[0]-r&&x<b[2]+r&&z>b[1]-r&&z<b[3]+r;
// push a round thing out of walls, posts and cars. returns how far it was pushed
function pushOut(o,r,skip){let s=0;for(const b of SOLB){if(!inBox(b,o.x,o.z,r))continue;const cx=clamp(o.x,b[0],b[2]),cz=clamp(o.z,b[1],b[3]);let dx=o.x-cx,dz=o.z-cz,d=hyp(dx,dz);if(d>r)continue;if(d<1e-4){const e=[o.x-b[0],b[2]-o.x,o.z-b[1],b[3]-o.z],m=Math.min(...e),i=e.indexOf(m);o.x+=i===0?-m-r:i===1?m+r:0;o.z+=i===2?-m-r:i===3?m+r:0;s+=m+r;continue}const p=r-d;o.x+=dx/d*p;o.z+=dz/d*p;s+=p}
 for(const c of SOLC){const dx=o.x-c[0],dz=o.z-c[1],q=r+c[2],d=dx*dx+dz*dz;if(d<q*q&&d>1e-8){const l=Math.sqrt(d);o.x+=dx/l*(q-l);o.z+=dz/l*(q-l);s+=q-l}}
 for(const v of CVS){if(v===skip||!v.root.visible||v.ghost)continue;const p=v.root.position,a=v.root.rotation.y,dx=o.x-p.x,dz=o.z-p.z;if(abs(dx)>5||abs(dz)>5)continue;const c=Math.cos(a),n=Math.sin(a),lx=dx*c-dz*n,lz=dx*n+dz*c,hx=v.sp.W+.02,z0=v.zr,z1=v.zf;const cx=clamp(lx,-hx,hx),cz=clamp(lz,z0,z1);let ex=lx-cx,ez=lz-cz,d=hyp(ex,ez);if(d>r)continue;let qx,qz;if(d<1e-4){const m=hx-abs(lx);qx=sgn(lx||1)*(m+r);qz=0}else{qx=ex/d*(r-d);qz=ez/d*(r-d)}o.x+=qx*c+qz*n;o.z+=-qx*n+qz*c;s+=hyp(qx,qz)}
 for(const m of NPS){if(m===ME.n||m.shk||!m.on||m.ride)continue;const dx=o.x-m.x,dz=o.z-m.z,q=r+.26,d=dx*dx+dz*dz;if(d<q*q&&d>1e-8){const l=Math.sqrt(d);o.x+=dx/l*(q-l);o.z+=dz/l*(q-l)}}
 return s}
function walk(dt){const l=Math.min(1,hyp(IN.x,IN.y)),a=Math.atan2(-IN.x,IN.y)+CM.y;const v=l<.06?0:l<.55?1.7:l<.9?3.4:4.9,tx=Math.sin(a)*v,tz=Math.cos(a)*v;ME.vx=damp(ME.vx,tx,v?11:15,dt);ME.vz=damp(ME.vz,tz,v?11:15,dt);ME.x+=ME.vx*dt;ME.z+=ME.vz*dt;for(let i=0;i<2;i++)pushOut(ME,.30);ME.x=clamp(ME.x,XMIN,XMAX);ME.z=clamp(ME.z,ZMIN,ZMAX);const s=hyp(ME.vx,ME.vz);if(s>.3)ME.y+=clamp(wrap(Math.atan2(ME.vx,ME.vz)-ME.y),-11*dt,11*dt);const n=ME.n;if(n){n.x=ME.x;n.z=ME.z;n.y=ME.y;n.fy=null;n.v=s}}
// ---- my car on the road. faults of the motor and the brakes are felt
const ACC={D:3.4,C:4.6,B:6.2,A:8.2,S:10.5},VMX={D:17,C:21,B:26,A:31,S:36};
class Drive{constructor(v){this.v=v;this.c=v.c;this.x=v.root.position.x;this.z=v.root.position.z;this.a=v.root.rotation.y;this.s=0;this.st=0;this.lat=0;this.heat=0;this.t=0;this.jerk=0;this.km=0;this.off=0;const u=hpK(v.c);this.acc=(ACC[v.sp.cl]||4)*(1+(u-1)*.85);this.mx=(VMX[v.sp.cl]||18)*(1+(u-1)*.42);this.gr=v.c.up&&v.c.up.k?1.3:1}
 step(dt,ix,iy){const c=this.c,mo=c.mo;this.t+=dt;let g=clamp(iy,-1,1),k=1;if(abs(g)<.12)g=0;if(mo.plg<.5){this.jerk-=dt;if(this.jerk<-.18)this.jerk=.5+rnd()*1.2;if(this.jerk<0&&g>0)k=-.15}if(mo.flt<.5)k*=.68;if(mo.rad<.5){this.heat=clamp(this.heat+(g>0?.030:-.03)*dt,0,1);if(this.heat>.62)k*=.5}
  const br=(mo.brk<.5?.45:1)*this.gr,rv=this.s<-.1;let a=0;if(g>0)a=this.s<-.2?9*br:this.acc*k*g*(1-Math.pow(clamp(this.s/this.mx,0,1),2));else if(g<0)a=this.s>.3?-13*br*-g:this.s>-5?-3.2*-g:0;else a=-sgn(this.s)*Math.min(abs(this.s)/dt,1.1);this.br=g<0&&this.s>.3;this.gas=g>0?g:0;
  this.s+=a*dt;const pull=mo.brk<.5&&this.br?.12:c.wh[0]<.15||c.wh[1]<.15?.05:0;const tx=(-ix+pull*Math.sin(this.t*.7+c.s))*lerp(.62,.16,clamp(abs(this.s)/24,0,1));this.st=damp(this.st,tx,8*this.gr,dt);const sp=this.v.sp,L=sp.ax[0]-sp.ax[1],w=this.s*Math.tan(this.st)/L;this.a+=clamp(w,-2.2,2.2)*dt;
  const n=Math.sin(this.a),q=Math.cos(this.a);const ox=this.x,oz=this.z;this.x+=n*this.s*dt;this.z+=q*this.s*dt;
  // three round bumpers keep the car out of the walls
  const R=sp.W*.93,P2=[[this.v.zf-R,0],[(this.v.zf+this.v.zr)/2,0],[this.v.zr+R,0]];let hit=0;for(const[e]of P2){const o={x:this.x+n*e,z:this.z+q*e},x0=o.x,z0=o.z,p=pushOut(o,R,this.v);if(p>.001){const dx=o.x-x0,dz=o.z-z0;this.x+=dx;this.z+=dz;const l=hyp(dx,dz)||1;const im=abs((n*dx+q*dz)/l)*abs(this.s);const lx=(dx*q-dz*n)/l,lz=(dx*n+dz*q)/l;this.a+=clamp(-lx*e*.05,-.05,.05);if(im>hit){hit=im;this.hn=[-lx,0,-lz,e]}}}
  if(hit>.6){this.s*=hit>3?-.18:.55;if(!(this.off>0)){this.off=.5;this.hit=hit}}else if(hit>0)this.s*=.985;this.off-=dt;
  {const X=clamp(this.x,XMIN+3,XMAX-3),Z=clamp(this.z,ZMIN+3,ZMAX-3);if(X!==this.x||Z!==this.z){this.s*=.9;this.x=X;this.z=Z}};const d=hyp(this.x-ox,this.z-oz);this.km+=d;const v=this.v;v.st=this.st;v.spin(this.s*dt);v.put(this.x,this.z,this.a);v.springs(dt,(g>0?a:this.br?a:0)+(k<0?-6*sgn(this.jerk):0),this.s*w,this.s);v.U.uHd.value=ST.h>18.3?1:0;v.U.uBr.value=this.br?1:0;v.U.uRv.value=this.s<-.2?1:0;ME.x=this.x;ME.z=this.z;ME.y=this.a;ME.v=this.s}}
// ================= THE CAMERA =================
const CM={y:0,x:.16,d:4.4,p:new T3.Vector3(),f:new T3.Vector3(),fov:52,m:'walk',sh:0,on:0,o:{y:0,x:.2,d:4.6,p:new T3.Vector3()},f0:new T3.Vector3(),p0:new T3.Vector3(),idle:9,
 look(dx,dy){this.idle=0;if(this.m==='orb'){this.o.y-=dx;this.o.x=clamp(this.o.x+dy,-.02,1.05);return}this.y-=dx;this.x=clamp(this.x+dy,-.10,.75)},
 snap(){this.on=0},shake(k){this.sh=Math.max(this.sh,k)},
 // walls stand in the way: come nearer
 free(f,p){let k=1;const dx=p.x-f.x,dz=p.z-f.z,dy=p.y-f.y;for(const b of SOLB){const H=b[4]||2.05,r=.18;let t0=0,t1=1,ok=1;for(const[o,d,a,c]of[[f.x,dx,b[0]-r,b[2]+r],[f.z,dz,b[1]-r,b[3]+r]]){if(abs(d)<1e-6){if(o<a||o>c)ok=0;continue}let u=(a-o)/d,v=(c-o)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}if(!ok||t0>t1||t0>=k||t0<=0)continue;if(f.y+dy*t0<H+.1)k=Math.max(.12,t0-.02)}return k},
 upd(dt){const P2=h>w,c=ME.car;this.idle+=dt;let kp=9,kf=12,fv=P2?62:50;if(this.m==='orb'){const o=this.o,ro=P2?1.42:1;Y2.set(o.p.x+Math.sin(o.y)*Math.cos(o.x)*o.d*ro,o.p.y+Math.sin(o.x)*o.d*ro,o.p.z+Math.cos(o.y)*Math.cos(o.x)*o.d*ro);Y1.copy(o.p);Y2.y=Math.max(.35,Y2.y);kp=7;kf=8;fv=P2?56:46}
  else if(this.m==='fix'){Y2.copy(this.p0);Y1.copy(this.f0);kp=4.2;kf=5;fv=this.ff||(P2?56:44)}
  else if(c){if(this.idle>1.1&&abs(ME.v)>1.5)this.y+=wrap((ME.v<-.5?ME.y:ME.y)-this.y)*(1-Math.exp(-2.6*dt));this.x=damp(this.x,.20,this.idle>1.1?1.5:0,dt);const D=(P2?8.2:6.6)+abs(ME.v)*.05,H=c.v.hh;Y1.set(ME.x+Math.sin(ME.y)*.6,H*.72+.35,ME.z+Math.cos(ME.y)*.6);Y2.set(Y1.x-Math.sin(this.y)*Math.cos(this.x)*D,Y1.y+Math.sin(this.x)*D+.25,Y1.z-Math.cos(this.y)*Math.cos(this.x)*D);kp=14;kf=18;fv=(P2?64:54)+clamp(abs(ME.v)/30,0,1)*8;const k=this.free(Y1,Y2);Y2.lerpVectors(Y1,Y2,k)}
  else{const v=hyp(ME.vx,ME.vz);if(this.idle>1.4&&v>1.2&&IN.y>-.35)this.y+=wrap(ME.y-this.y)*(1-Math.exp(-.75*abs(IN.x)*dt*1.6));const D=P2?5.0:4.1;Y1.set(ME.x,1.52,ME.z);const sx=P2?0:.42;Y1.x-=Math.cos(this.y)*sx;Y1.z+=Math.sin(this.y)*sx;Y2.set(Y1.x-Math.sin(this.y)*Math.cos(this.x)*D,Y1.y+Math.sin(this.x)*D+.22,Y1.z-Math.cos(this.y)*Math.cos(this.x)*D);kp=16;kf=20;const k=this.free(Y1,Y2);Y2.lerpVectors(Y1,Y2,k)}
  if(!this.on){this.on=1;this.p.copy(Y2);this.f.copy(Y1);this.fv=fv}this.p.lerp(Y2,1-Math.exp(-kp*dt));this.f.lerp(Y1,1-Math.exp(-kf*dt));this.fv=damp(this.fv,fv,5,dt);this.sh=Math.max(0,this.sh-dt*2.2);const s=this.sh*this.sh*.12;CAM.position.copy(this.p);if(s>0)CAM.position.add(Y4.set(noise(rt*24,1)*s,noise(rt*24,5)*s,noise(rt*24,9)*s));CAM.lookAt(this.f);if(abs(CAM.fov-this.fv)>.01){CAM.fov=this.fv;layout.f=1;CAM.updateProjectionMatrix()}CAM.updateMatrixWorld();CAM.matrixWorldInverse.copy(CAM.matrixWorld).invert()}};
