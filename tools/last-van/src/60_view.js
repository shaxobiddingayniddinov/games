// ================= PEOPLE ON THE PICTURE =================
const Y1=new T3.Vector3(),Y2=new T3.Vector3(),Y4=new T3.Vector3(),Y5=new T3.Vector3(),Y6=new T3.Vector3(),TQ=new T3.Quaternion(),TQ2=new T3.Quaternion(),TQ5=new T3.Quaternion(),SQ=new T3.Quaternion(),TE=new T3.Euler();
function malletGeo(){const G=Geo();add(G,cyl(.017,.020,.52,8),TM(0,.26,0),'#8a5a30',{q:[.7,0,0]});add(G,rbox(.055,.062,.105,.014),TM(0,.52,0),'#3c3a40',{q:[.38,.85,0]});add(G,cyl(.024,.024,.05,8),TM(0,.10,0),'#7a2018',{q:[.8,0,0]});return bake(G)}
class ManView{constructor(m,a){this.m=m;this.a=a;this.lean=new T3.Vector2();this.lt=0;this.st=0;this.ph=0;this.hit=0;this.dn=0;SC.add(a.g);a.g.rotation.order='YXZ';a.fn=(A,P2)=>this.pose(A,P2);this.ham=a.hold(malletGeo());this.ham.visible=false;this.saw=a.hold(sawGeo());this.saw.visible=false;this.li=new T3.Vector3();this.sip=0}
 kill(){this.a.dispose&&this.a.dispose()}
 upd(G,k,dt){const m=this.m,a=this.a,V=G.van,g=a.g;const vq=VV.g.quaternion;this.G=G;
  if(m.seat){VV.pt(SEAT[0],.50,SEAT[2]-.10,g.position);g.quaternion.copy(vq);this.lean.set(0,0)}else{
   g.position.lerpVectors(m.w0,m.w,k);const wy=m.wy0+wrap(m.wy-m.wy0)*k;this.yw=wy;
   TQ.setFromAxisAngle(UP,wy);
   if(m.on){/* stands on the shaking bed: keeps the balance */const l=G.aL,c=Math.cos(m.yw),s=Math.sin(m.yw),ax=clamp(l.x,-9,9),az=clamp(l.z,-9,9),fz=ax*s+az*c,fx=ax*c-az*s;this.lean.x=damp(this.lean.x,clamp(fz*.030,-.22,.22),6,dt);this.lean.y=damp(this.lean.y,clamp(-fx*.030,-.22,.22),6,dt);TQ2.copy(vq).multiply(TQ5.setFromAxisAngle(UP,m.yw));TQ.slerp(TQ2,.42);TQ.multiply(TQ5.setFromEuler(TE.set(this.lean.x,0,this.lean.y)))}
   else{const run=m.fl?m.sp/5:.4;this.lean.x=damp(this.lean.x,run*.10,6,dt);this.lean.y=damp(this.lean.y,0,6,dt);TQ.multiply(TQ5.setFromEuler(TE.set(this.lean.x,0,this.lean.y)))}
   if(this.gq&&!this.was)this.gq.slerp(TQ,1-Math.exp(-22*dt));else{this.gq=this.gq||new T3.Quaternion();this.gq.copy(TQ)}g.quaternion.copy(this.gq)}
  this.was=m.seat;
  // which movement the legs do
  const v=m.seat||m.clm?0:m.sp,busy=m.act&&m.act.T>.4;let n='idle',sp=1;if(G.phz==='end'&&G.eT>.8&&!m.seat&&!m.hold){n=['dance','happy','groove'][m.n%3]}else if(!busy&&v>.35){if(v<1.9){n='walk';sp=clamp(v/1.25,.5,1.7)}else{n='run';sp=clamp(v/4.0,.72,1.35)}}
  if(!m.fl&&!m.clm&&!m.seat&&n!=='idle')sp*=.45;a.play(n,{f:n==='idle'?.22:.16});if(a.cur)a.cur.sp=sp;
  // feet on the floor: one sound for every step
  if((n==='walk'||n==='run')&&m.fl){this.ph+=dt*sp/(a.cur.c.dur/2);if(this.ph>1){this.ph%=1;VE_.step&&VE_.step(m,v)}}else this.ph=.6;
  const fc=m.stum>.3?{wow:1}:m.act&&m.act.held?{push:.9}:m.hold&&m.hold.bf?{wow:1}:G.phz==='end'?{joy:1}:G.storm.d<16||V.boil>.3?{wow:.55}:V.turbo>0?{joy:.9}:{smile:.45};a.feel(fc);
  a.lookY=m.seat?-V.st*.7:0;a.step(dt);this.pt=1}
 // world -> space of this person
 loc(p,o){return o.copy(p).sub(this.a.g.position).applyQuaternion(TQ5.copy(this.a.g.quaternion).invert())}
 arm(P2,S,x,y,z,ex,ey,ez,k){const s=S==='L'?1:-1;this.a.rig.reach(P2.q,S,'a',Y5.set(x,y,z),Y6.set(ex*s,ey,ez),k==null?1:k)}
 hand(P2,S,fx,fy,fz,nx,ny,nz,k){const s=S==='L'?1:-1;this.a.rig.hand(P2.q,S,Y5.set(fx*s,fy,fz).normalize(),Y6.set(nx*s,ny,nz).normalize(),k==null?1:k)}
 leg(P2,S,x,y,z,px,py,pz,tip){const s=S==='L'?1:-1,R=this.a.rig;R.reach(P2.q,S,'l',Y5.set(x*s,y,z),Y6.set((px||.1)*s,py||0,pz==null?1:pz));R.foot(P2.q,S,TQ5.setFromEuler(TE.set(tip||0,.12*s,0)))}
 bend(P2,x,y,z){const k=[.30,.36,.34];['sp1','sp2','sp3'].forEach((b,i)=>P2.q[BI[b]].multiply(SQ.setFromEuler(TE.set(x*k[i],y*k[i],z*k[i]))))}
 fold(P2,x,y,z){['sp1','sp2','sp3'].forEach((b,i)=>P2.q[BI[b]].setFromEuler(TE.set(x/3,y/3,z/3)))}
 pose(a,P2){const m=this.m,G=this.G;if(!G)return;const R=a.rig,W=a.D.b.h.h/1.85,dt=a.dtt||.016,K=(n,v,s)=>a.k(n,v,s,dt),V=G.van,ac=m.act,t=G.t;this.ham.visible=this.saw.visible=false;a.hs=0;
  if(m.seat){/* behind the wheel */a.hip(P2,0,.52*W,0);P2.q[0].setFromEuler(TE.set(-.12,0,0));const st=K('st',V.st,14),b=K('brk',V.brk?1:0,10);this.fold(P2,.16+b*.10,0,-st*.18);a.run(P2);this.leg(P2,'L',.14,.10,.44,.35,1,.2,-.25);this.leg(P2,'R',.13,.10-.02*b,.46,.35,1,.2,-.25-b*.2);const cx=0,cy=.80*W,cz=.43,q=st*2.1,r=.185;for(const S of['L','R']){const s=S==='L'?1:-1,an=(S==='L'?.25:PI-.25)-q,x=cx+Math.cos(an)*r,y=cy+Math.sin(an)*r;this.arm(P2,S,x,y-.02,cz-.06-Math.sin(an)*.05,.7,-.8,-.3);this.hand(P2,S,-.25,.35,1,-.2,-.9,.3);a.grip[s>0?0:1]=.95}a.hg=1;TQ2.setFromEuler(TE.set(.04,K('ly',-st*.8,6),0,'YXZ'));a.turn(P2,'head',TQ2);return}
  if(m.clm){const c=m.clm,u=clamp(c.t/c.T,0,1),s=Math.sin(u*PI);if(c.k==='up'){a.hip(P2,0,lerp(.80,.90,u)*W,-.05*s);this.fold(P2,.75*s,0,0);a.run(P2);this.leg(P2,'L',.15,.16+.42*s,.24*s,.4,.3,1,-.2);this.leg(P2,'R',.12,.06+.18*s,-.30*s,.2,0,1,.6*s);for(const S of['L','R']){this.arm(P2,S,(S==='L'?1:-1)*.26,lerp(1.25,.50,u)*W,.30+.05*s,.9,-.1,-.4);this.hand(P2,S,.15,-.35,1,0,-1,-.3)}return}
   a.hip(P2,0,.80*W,0);this.fold(P2,.7*s,0,0);a.run(P2);for(const S of['L','R']){this.leg(P2,S,.14,.10+.40*s,.26*s+.05,.4,.4,1,-.2);this.arm(P2,S,(S==='L'?1:-1)*(.24+.18*s),(1.05+.35*s)*W,.36,.9,-.3,-.4);this.hand(P2,S,.1,.3,1,0,-1,.3)}return}
  const air=K('air',!m.fl&&m.air>.06?1:0,m.fl?16:9),st=K('stu',m.stum>.05?clamp(m.stum*2.2,.35,1):0,m.stum>.05?16:6),hd=K('hd',m.hold?1:0,14),crr=m.hold;
  const work=ac&&(ac.k==='nut'||ac.k==='puton'||ac.k==='gate');const w=K('wk',work?1:0,10);
  if(w>.02&&(work||this.wk)){if(work)this.wk={k:ac.k,x:ac.x,y:ac.y,z:ac.z};const q=this.wk;if(work)this.u=clamp(ac.t/ac.T,0,1);/* down on one knee, or bent over the rail */
   VV.pt(q.x,q.y,q.z,Y1);this.loc(Y1,Y2);const low=clamp(1-Y2.y/1.0,0,1),hy=lerp(.92,q.k==='gate'?.74:.60,w)*W;a.hip(P2,0,hy,-.10*w);this.bend(P2,(q.k==='gate'?.55:.42+low*.25)*w,0,0);a.run(P2);
   if(q.k==='gate'){this.leg(P2,'L',.19,.055,.16,.4,0,1);this.leg(P2,'R',.17,.055,-.16,.4,0,1,.25);const y=lerp(.42,1.10,sst(.15,.95,this.u))*W;for(const S of['L','R']){this.arm(P2,S,(S==='L'?1:-1)*.30,y,.46,.8,-.5,-.3);this.hand(P2,S,.1,.35,1,0,.9,-.4);a.grip[S==='L'?0:1]=.7}a.hg=1;return}
   this.leg(P2,'L',.17,.055,.26,.3,0,1);this.leg(P2,'R',.14,.09,-.34,.15,-.6,1,.95);
   if(q.k==='puton'&&crr){this.hold(P2,a,crr,1);return}
   // hammer: up slowly, down fast. the blow falls on the hub
   const N=4,f=(this.u*N)%1,dn=f<.62?Math.sin(f/.62*PI/2):1-Math.pow((f-.62)/.20,2),up=clamp(f<.62?dn:Math.max(0,dn),0,1);const bl=Math.floor(this.u*N+.18);if(work&&bl!==this.bl){this.bl=bl;if(bl>0)G.vev.push({k:'clang',p:Y1.clone(),m:m.n})}
   const hx=clamp(Y2.x,-.35,.35),hy2=clamp(Y2.y,.32,1.0),hz=clamp(Y2.z,.42,.66);const ang=lerp(1.45,-.10,up)/* handle: forward -> up */,gx=hx-.10,gy=hy2+.06+up*.52,gz=hz-.42-up*.02;this.arm(P2,'R',gx,gy,gz,.7,-.2,-.6,w);this.hand(P2,'R',.25,.1,1,-1,0,.1,w);a.grip[1]=.95;a.hs=2;
   this.arm(P2,'L',hx+.16,hy2+.02,hz-.10,.8,.1,-.5,w);this.hand(P2,'L',-.3,-.3,1,0,-1,-.3,w);a.run(P2);this.ham.visible=w>.35;this.ham.quaternion.setFromEuler(TE.set(ang,0,-.06));this.ham.position.copy(R.P[BI.Rhand]).add(Y4.set(.0,-.02,.07)).addScaledVector(Y5.set(0,Math.cos(ang),Math.sin(ang)),-.10);return}
  this.wk=null;this.bl=0;
  if(ac&&ac.k==='saw'){/* bent over the trunk, long strokes */const u=Math.sin(t*9.2),hy=.80*W;a.hip(P2,0,hy,-.10+u*.02);this.bend(P2,.62,0,-.10);a.run(P2);this.leg(P2,'L',.20,.055,.24,.35,0,1);this.leg(P2,'R',.18,.055,-.26,.2,0,1,.35);const gx=-.05,gy=.66,gz=.30+u*.13;this.arm(P2,'R',gx,gy,gz,.75,.1,-.6);this.hand(P2,'R',.05,-.25,1,-1,0,0);a.grip[1]=.95;this.arm(P2,'L',.14,.52,.50,.8,.2,-.4);this.hand(P2,'L',-.2,-.35,1,0,-1,0);a.run(P2);a.hs=2;this.saw.visible=true;this.saw.position.set(gx,gy-.02,gz+.06);this.saw.quaternion.setFromEuler(TE.set(.42,0,0));return}
  if(air>.02){const fl=Math.sin(t*22)*.10*clamp(m.air-.35,0,1),p=P2.p.y;this.bend(P2,.18*air,0,0);a.run(P2);if(m.stum<.6){const F=S=>Y4.copy(R.P[BI[S+'foot']]);for(const[S,x,y,z]of[['L',.13,.30,.20],['R',-.13,.16,-.20]]){F(S);Y5.set(x,y*W,z);Y4.lerp(Y5,air);R.reach(P2.q,S,'l',Y1.copy(Y4),Y2.set(S==='L'?.2:-.2,.1,1));R.foot(P2.q,S,TQ5.setFromEuler(TE.set(.35*air,0,0)),air)}}
   if(!crr)for(const S of['L','R']){const s=S==='L'?1:-1;Y4.copy(R.P[BI[S+'hand']]).lerp(Y5.set(s*.60,(1.38+fl*s)*W,.06),air);R.reach(P2.q,S,'a',Y1.copy(Y4),Y2.set(s*.5,-.6,-.6))}}
  if(st>.02){const q=t*17+m.n*2;this.bend(P2,(.10+Math.sin(q)*.16)*st,Math.sin(q*.6)*.25*st,Math.cos(q*.8)*.24*st);a.run(P2);if(!crr)for(const S of['L','R']){const s=S==='L'?1:-1;Y4.copy(R.P[BI[S+'hand']]).lerp(Y5.set(s*(.52+.10*Math.cos(q)),(1.36+.34*Math.sin(q*.9+s))*W,.10+.32*Math.cos(q*.9+s)),st);R.reach(P2.q,S,'a',Y1.copy(Y4),Y2.set(s*.6,-.5,-.5))}
   if(m.stum>.6&&!m.fl)for(const S of['L','R']){const s=S==='L'?1:-1;R.reach(P2.q,S,'l',Y1.set(s*.16,.20+.16*Math.sin(q+s),.26*Math.cos(q+s)),Y2.set(s*.2,.2,1))}}
  if(crr){this.bend(P2,-.10*hd,0,0);a.run(P2);this.hold(P2,a,crr,hd)}
  // the throw: both arms go through the thing that flies away
  if(m.thr>0&&!crr){const u=1-m.thr/.36,e=Math.sin(Math.min(1,u*1.25)*PI),s1=1-u;this.bend(P2,-.20*s1*s1+.42*e,0,0);a.run(P2);for(const S of['L','R']){const s=S==='L'?1:-1;Y4.copy(R.P[BI[S+'hand']]).lerp(Y5.set(s*.20,lerp(1.55,1.0,u)*W,lerp(.50,.62,e)),clamp(e*1.5,0,1));R.reach(P2.q,S,'a',Y1.copy(Y4),Y2.set(s*.7,-.6,-.2));this.hand(P2,S,.05,.5,1,-.3,-.6,.6,e)}}
  if(ac&&ac.k==='bucket'){const u=clamp(ac.t/ac.T,0,1);this.bend(P2,.35,0,0);a.run(P2);for(const S of['L','R']){this.arm(P2,S,(S==='L'?1:-1)*.16,1.0*W,.48,.8,-.5,-.3);this.hand(P2,S,.1,-.3,1,-1,0,0)}}
  // a free hand on the bed holds the hat when the storm is near
  if(!crr&&!m.act&&st<.05&&air<.1&&(G.storm.d<20||V.turbo>0)&&a.cur&&a.cur.n==='idle'){const k=K('hat',1,5);a.run(P2);const h=R.P[BI.head];this.arm(P2,'L',h.x+.10,h.y+.20,h.z+.02,1,.1,.2,k);this.hand(P2,'L',-1,.1,.2,-.2,-1,0,k)}else K('hat',0,8)}
 // both hands on what I carry
 hold(P2,a,i,k){const K2=i.K,d=K2.d,R=a.rig;Y1.lerpVectors(i.p0,i.p,1);this.loc(Y1,Y2);const c=Y2.clone();let hx,hy,hz,up=0;if(i.k==='wheel'){hx=.40;hy=-.05;hz=-.02}else if(K2.s==='c'){hx=Math.min(.27,d[0]*.62);hy=-d[1]-.03;hz=-.05;up=1}else if(K2.s==='o'){hx=d[0]*.86;hy=-d[0]*.42;hz=-.07}else{hx=d[0]+.035;hy=-d[1]*.35;hz=-.07;if(i.k==='bucket'){hx=.17;hy=.02}}
  for(const S of['L','R']){const s=S==='L'?1:-1;Y4.copy(R.P[BI[S+'hand']]).lerp(Y5.set(c.x+s*hx,c.y+hy,c.z+hz),k);R.reach(P2.q,S,'a',Y1.copy(Y4),Y6.set(s*.75,-.55,-.5));if(up)this.hand(P2,S,-.15,.12,1,0,1,-.1,k);else this.hand(P2,S,0,.15,1,-1,.25,0,k);a.grip[s>0?0:1]=.38}a.hg=1}}
const VE_={},ZV=new T3.Vector3();let VV=null;
// ================= THE CAMERA =================
const CM={y:0,ox:0,oy:0,hold:0,p:new T3.Vector3(),f:new T3.Vector3(),tr:0,fov:50,d:8,h:4,on:0,mode:'play',
 snap(){this.on=0},shake(k){this.tr=Math.min(1,this.tr+k)},
 upd(G,me,mv,dt){const V=G.van,vp=VV.g.position,q=VV.g.quaternion;Y1.set(0,0,1).applyQuaternion(q);const vy=Math.atan2(Y1.x,Y1.z),L=w>h,run=clamp(V.sp/14,0,1.3),T=G.rd;
  const seat=me&&me.seat,mp=me?mv.a.g.position:vp;let off=0,ty=vy;if(me&&!me.on){off=clamp((mp.distanceTo(vp)-2.6)/7,0,1)}this.off=damp(this.off||0,off,2.6,dt);
  // the camera turns with the van, softly; a finger can turn it
  if(this.hold<=0){this.ox=damp(this.ox,0,1.6*(.3+run),dt);this.oy=damp(this.oy,0,1.6,dt)}else this.hold-=dt;
  this.y=this.on?this.y+wrap(ty-this.y)*(1-Math.exp(-(1.9+run*1.6)*dt)):ty;const ya=this.y+this.ox;
  const s=damp(this.s||0,seat?1:0,2.4,dt);this.s=s;const d0=(L?lerp(6.1,8.3,s):lerp(8.7,10.6,s))+run*1.1+this.off*3.2+(V.turbo>0?1.2:0),h0=(L?lerp(4.15,3.7,s):lerp(6.0,5.2,s))+this.off*1.0;this.d=damp(this.on?this.d:d0,d0,3,dt);this.h=damp(this.on?this.h:h0,h0,3,dt);
  const fx=Math.sin(ya),fz=Math.cos(ya);Y2.set(lerp(vp.x,mp.x,.12+this.off*.62)+fx*lerp(1.2,3.4,s)*(1-this.off*.8),lerp(vp.y,mp.y,this.off*.7)+lerp(1.55,1.75,s),lerp(vp.z,mp.z,.12+this.off*.62)+fz*lerp(1.2,3.4,s)*(1-this.off*.8));
  // who walks beside the van never leaves the picture (narrow upright phones)
  if(this.off>.01&&me){const lt=(mp.x-Y2.x)*fz-(mp.z-Y2.z)*fx,lm=hyp(this.d,this.h)*Math.tan(this.fov*PI/360)*w/h*.46,ex=(lt-clamp(lt,-lm,lm))*Math.min(1,this.off*4);Y2.x+=fz*ex;Y2.z-=fx*ex}
  if(!this.on)this.f.copy(Y2);else{this.f.x=damp(this.f.x,Y2.x,16,dt);this.f.z=damp(this.f.z,Y2.z,16,dt);this.f.y=damp(this.f.y,Y2.y,6,dt)}
  const cp=clamp(this.h/this.d+this.oy,.12,1.2),D=hyp(this.d,this.h);Y4.set(this.f.x-fx*Math.cos(cp)*D,this.f.y+Math.sin(cp)*D-.9,this.f.z-fz*Math.cos(cp)*D);const g=Math.max(T.gh(Y4.x,Y4.z),T.gh(lerp(Y4.x,this.f.x,.3),lerp(Y4.z,this.f.z,.3))-.4)+1.35;if(Y4.y<g)Y4.y=g;if(!this.on)this.p.copy(Y4);else{this.p.x=damp(this.p.x,Y4.x,18,dt);this.p.z=damp(this.p.z,Y4.z,18,dt);this.p.y=damp(this.p.y,Y4.y,7,dt)}this.on=1;
  CAM.position.copy(this.p);CAM.lookAt(this.f);this.tr=Math.max(0,this.tr-dt*1.5);const k=this.tr*this.tr+(G.storm.d<14?.015:0)+(V.turbo>0?.012:0);if(k>0){const e=rt*31;CAM.rotateZ(noise(e,3)*.05*k);CAM.rotateX(noise(e,9)*.05*k);CAM.rotateY(noise(e,17)*.05*k)}
  const fv=(L?50:61)+run*3+(V.turbo>0?8:0);this.fov=damp(this.fov,fv,3,dt);if(abs(CAM.fov-this.fov)>.02){CAM.fov=this.fov;CAM.updateProjectionMatrix()}CAM.updateMatrixWorld();CAM.matrixWorldInverse.copy(CAM.matrixWorld).invert()},
 look(x,y){this.ox=clamp(this.ox-x,-2.6,2.6);this.oy=clamp(this.oy+y,-.35,.6);this.hold=1.4}};
// ================= BITS THAT FLY =================
const CHN=70,CH={a:[],k:0,init(){const g=new T3.TetrahedronGeometry(1,0);g.computeVertexNormals();const m=this.m=new T3.InstancedMesh(g,lit(new T3.MeshStandardMaterial({roughness:.75}),{key:'chip',a:'-1.'}),CHN);m.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(CHN*3),3);m.frustumCulled=false;m.castShadow=false;m.count=0;SC.add(m);for(let i=0;i<CHN;i++)this.a.push({l:0,p:new T3.Vector3(),v:new T3.Vector3(),r:new T3.Euler(),w:new T3.Vector3(),c:new T3.Color(),s:[1,1,1]})},
 add(p,v,c,s,l){const q=this.a[this.k];this.k=(this.k+1)%CHN;q.p.copy(p);q.v.copy(v);q.c.set(c);q.s=[s*(.6+rnd()*.8),s*(.4+rnd()*.6),s*(.6+rnd()*.8)];q.l=l||2.2;q.r.set(rnd()*6,rnd()*6,rnd()*6);q.w.set((rnd()-.5)*16,(rnd()-.5)*16,(rnd()-.5)*16)},
 burst(p,v,cs,n,s,sp){for(let i=0;i<n;i++){Y1.set((rnd()-.5)*2*sp,rnd()*sp*1.1+.6,(rnd()-.5)*2*sp).addScaledVector(v,.7);Y2.copy(p).add(Y4.set((rnd()-.5)*.25,(rnd()-.5)*.25,(rnd()-.5)*.25));this.add(Y2,Y1,cs[i%cs.length],s)}},
 upd(T,V,dt){let n=0;for(const q of this.a){if(q.l<=0)continue;q.l-=dt;q.v.y-=12*dt;q.p.addScaledVector(q.v,dt);let f=T.gh(q.p.x,q.p.z);VV_in(q.p,Y1);const b=abs(Y1.x)<1.05&&Y1.z<.5&&Y1.z>-2.8&&Y1.y>.6&&Y1.y<1.6;if(b&&Y1.y<BED+.03&&q.v.y<V.v.y+.5){VV.pt(Y1.x,BED+.03,Y1.z,q.p);q.v.lerp(V.v,.5);q.v.y=V.v.y;q.w.multiplyScalar(.6)}else if(!b&&q.p.y<f+.03){q.p.y=f+.03;q.v.y=abs(q.v.y)*.3;q.v.x*=.7;q.v.z*=.7;q.w.multiplyScalar(.6)}q.r.x+=q.w.x*dt;q.r.y+=q.w.y*dt;q.r.z+=q.w.z*dt;const s=Math.min(1,q.l*2.5);IM.compose(q.p,IQ.setFromEuler(q.r),IS.set(q.s[0]*s,q.s[1]*s,q.s[2]*s));this.m.setMatrixAt(n,IM);this.m.setColorAt(n,q.c);n++}IS.set(1,1,1);this.m.count=n;this.m.visible=n>0;if(n){this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true}}};
const VV_in=(p,o)=>o.copy(p).sub(VV.g.position).applyQuaternion(TQ5.copy(VV.g.quaternion).invert());
// ================= SMOKE, DUST, WATER, SPARKS =================
const DU=[.66,.46,.27],DUC={gold:[.66,.46,.27],sand:[.76,.44,.22],rain:[.36,.31,.24],snow:[.86,.91,.98],salt:[.62,.66,.80],sea:[.66,.58,.46]};
function puffDust(x,y,z,vx,vz,s,a){PF.add(x,y,z,vx,.5+rnd()*.7,vz,.9+rnd()*.8,s,1.1+rnd()*.9,a,DU[0],DU[1],DU[2],{dr:1.6})}
const FXS={sm:0,wd:[0,0,0,0],hot:0,ste:0};
function fxStep(G,dt){const V=G.van,T=G.rd,f=V.fire,v=abs(V.sp),q2=QUAL>1?.6:1;
 // the chimney tells how hot it is
 FXS.sm-=dt*(3+f*9+(V.turbo>0?16:0))*q2;while(FXS.sm<0){FXS.sm+=1;VV.pt(-.26+VV.ch*.9,2.86,.26,Y1);const hot=V.turbo>0,c=hot?.10+rnd()*.05:lerp(.62,.16,sst(.12,.75,f));PF.add(Y1.x,Y1.y,Y1.z,V.v.x*.55+(rnd()-.5)*.5,1.6+f*1.8+(hot?2:0),V.v.z*.55+(rnd()-.5)*.5,1.1+f*1.1,.14+f*.08,.85+f*.7,.30+f*.34,c,c*.93,c*.86,{dr:1.5});if((hot||f>.85)&&rnd()<.5)SK.add(Y1.x,Y1.y,Y1.z,V.v.x*.8+(rnd()-.5)*2,3+rnd()*3,V.v.z*.8+(rnd()-.5)*2,.5+rnd()*.5,.012,10,4,.9,{gv:3})}
 // steam: it is going to boil over
 if(V.boil>.04||f>1){FXS.ste-=dt*(8+V.boil*36);while(FXS.ste<0){FXS.ste+=1;VV.pt((rnd()<.5?-1:1)*.42,1.62+rnd()*.2,.1+rnd()*.3,Y1);Y2.set((Y1.x-VV.g.position.x)*2.2,1.4+rnd()*1.6,(rnd()-.5)*2);PF.add(Y1.x,Y1.y,Y1.z,V.v.x+Y2.x,V.v.y+Y2.y,V.v.z+Y2.z,.5+rnd()*.35,.08,1.5,.55,.95,.95,.95,{dr:2.4})}}
 V.W.forEach((q,i)=>{if(!q.gr)return;Y1.set(q.hx,q.g,q.hz);const wt=T.water(q.hz),wet=wt>q.g+.03;FXS.wd[i]-=dt*v*(wet?2.6:i>1?1.5:.55)*(1+q.sl*2)*q2;let c=0;while(FXS.wd[i]<0&&c++<4){FXS.wd[i]+=1;if(wet){const s=sgn(q.x);Y2.set(s*(1+rnd()*1.6),0,-.5).applyQuaternion(VV.g.quaternion);PF.add(q.hx,wt,q.hz,V.v.x*.4+Y2.x,1.4+rnd()*v*.28,V.v.z*.4+Y2.z,.45+rnd()*.35,.12,1.3,.42,.80,.86,.88,{dr:2,gv:7});SK.add(q.hx,wt,q.hz,V.v.x*.4+Y2.x*1.3,1.6+rnd()*v*.35,V.v.z*.4+Y2.z*1.3,.5,.010,.9,1.1,1.15,{gv:9})}else if(v>1.6)puffDust(q.hx+(rnd()-.5)*.3,q.g+.08,q.hz,V.v.x*.22+(rnd()-.5),V.v.z*.22+(rnd()-.5),.18+v*.012,Math.min(.42,.10+v*.024+q.sl*.2))}
  const s=V.f.z,sx=s,sz=-V.f.x;if(!wet&&i<4)MK.put('w'+i,q.hx,q.g+.018,q.hz,sx,sz,q.on?.34+q.sl*.3:.55,q.on?.11:.05);else MK.last.delete('w'+i);
  if(!q.on&&v>.6&&rnd()<dt*40){SK.burst(q.hx,q.g+.1,q.hz,-V.f.x*v*.5,-V.f.z*v*.5,2,3)}});
 // feet
 for(const m of G.men)if(!m.on&&m.sp>3&&m.fl&&rnd()<dt*7)puffDust(m.w.x,m.w.y+.04,m.w.z,(rnd()-.5)*.6,(rnd()-.5)*.6,.10,.20);
 // light of the fire, of the lamps
 FL.beg();{const k=clamp(f,0,1.2)*(.85+.15*Math.sin(rt*23)*Math.sin(rt*7.3))+(V.turbo>0?.6:0)+FXS.hot;VV.pt(0,1.47,-.16,Y1);FL.put(Y1.x,Y1.y,Y1.z,.55+k*.55,1.7*k,.55*k,.10*k);for(const l of VV.lamps){VV.pt(l.position.x,l.position.y-.14,l.position.z,Y1);FL.put(Y1.x,Y1.y,Y1.z,.30,.75,.48,.18)}
  {let n=0;for(const i of G.it)if(i.bf&&n++<2)FL.put(i.p.x,i.p.y+.3,i.p.z,.9,1.5,.6,.12)}
  const hl=Math.max(LK.night?1:0,G.storm.on?clamp(sst(120,30,G.storm.d),0,1):0);if(hl>.02)for(const s of[-1,1]){VV.pt(s*.62,1.32,2.72,Y1);Y2.copy(CAM.position).sub(Y1).normalize();Y4.set(0,0,1).applyQuaternion(VV.g.quaternion);const d=clamp(Y2.dot(Y4),0,1);FL.put(Y1.x,Y1.y,Y1.z,.5+d,1.6*hl*(.3+d),1.35*hl*(.3+d),.9*hl*(.3+d))}
  VV.pt(0,1.2,2.6,GU.uHp.value);GU.uHd.value.set(0,-.07,1).normalize().applyQuaternion(VV.g.quaternion);GU.uHr.value.set(1,0,0).applyQuaternion(VV.g.quaternion);GU.uHi.value=hl*1.0}FL.end();
 evFx(G,dt);FXS.hot=Math.max(0,FXS.hot-dt*2.4);FXV.flash=damp(FXV.flash,0,7,dt);FXV.zoom=damp(FXV.zoom,V.turbo>0?1:0,3,dt)}
const CHC={lamp:['#ffd98a','#e0b050','#fff2d0'],snowb:['#ffffff','#e6f0ff'],tree:['#8a6a48','#d9b27a','#5b4a3a','#6a8a3a'],pot:['#2f8fa8','#e9e2cf','#1f6f8a','#d8c9a0'],melon:['#d8443a','#e8604e','#3f7a34','#2f6a2c'],crate:['#a87844','#8a5f34']};
// what happened -> what is seen
function seeEv(e,G){const V=G.van;switch(e.k){
 case'burn':{VV.pt(0,1.47,-.22,Y1);FXS.hot=1.4;const n=e.kk==='rug'||e.kk==='log'||e.kk==='hay'||e.kk==='crate'?14:8;for(let i=0;i<n;i++){Y2.set((rnd()-.5)*2.4,1+rnd()*3,-1.2-rnd()*2.6).applyQuaternion(VV.g.quaternion).add(V.v);SK.add(Y1.x,Y1.y,Y1.z,Y2.x,Y2.y,Y2.z,.35+rnd()*.5,.011+rnd()*.008,10,4.4,1.1,{gv:5})}for(let i=0;i<5;i++)PF.add(Y1.x,Y1.y,Y1.z,V.v.x+(rnd()-.5),1.4+rnd(),V.v.z-.8,.5,.14,1.2,.42,.95,.45,.14,{dr:2});CM.shake(.12);break}
 case'turbo':FXV.flash=.22;CM.shake(.45);for(let i=0;i<26;i++){VV.pt(-.26,2.9,.26,Y1);SK.add(Y1.x,Y1.y,Y1.z,V.v.x+(rnd()-.5)*5,4+rnd()*6,V.v.z+(rnd()-.5)*5,.5+rnd()*.7,.014,11,4,.8,{gv:6})}break;
 case'boom':FXV.flash=.8;CM.shake(1);VV.pt(0,1.7,.1,Y1);for(let i=0;i<26;i++){const a=rnd()*TAU,s=2+rnd()*5;PF.add(Y1.x,Y1.y,Y1.z,V.v.x+Math.cos(a)*s,1+rnd()*4,V.v.z+Math.sin(a)*s,1+rnd(),.3,2.4,.7,i%3?.92:.25,i%3?.92:.22,i%3?.92:.2,{dr:2})}for(let i=0;i<46;i++)SK.add(Y1.x,Y1.y,Y1.z,V.v.x+(rnd()-.5)*11,2+rnd()*8,V.v.z+(rnd()-.5)*11,.5+rnd()*.8,.016,11,5,1.2);break;
 case'cool':case'splash':{if(e.k==='cool')VV.pt(0,1.7,-.1,Y1);else Y1.copy(e.p).add(Y2.set((e.fx||0)*.6,1,(e.fz||0)*.6));const n=e.k==='cool'?16:8;for(let i=0;i<n;i++)PF.add(Y1.x,Y1.y,Y1.z,V.v.x*(e.k==='cool'?1:.3)+(rnd()-.5)*3+(e.fx||0)*5,1+rnd()*2.4,V.v.z*(e.k==='cool'?1:.3)+(rnd()-.5)*3+(e.fz||0)*5,.7+rnd()*.6,.16,1.8,.5,.92,.95,.97,{dr:2.2,gv:e.k==='cool'?0:6});for(let i=0;i<14;i++)SK.add(Y1.x,Y1.y,Y1.z,V.v.x*.8+(rnd()-.5)*4+(e.fx||0)*5,1.5+rnd()*2.5,V.v.z*.8+(rnd()-.5)*4+(e.fz||0)*5,.5,.012,.9,1.1,1.2,{gv:11});break}
 case'clang':SK.burst(e.p.x,e.p.y+.1,e.p.z,0,0,7,3.2);break;
 case'nut1':case'wheel1':VV.pt(V.W[e.w].x*1.15,.55,V.W[e.w].z,Y1);for(let i=0;i<14;i++)SK.add(Y1.x,Y1.y,Y1.z,V.v.x+(rnd()-.5)*4,1+rnd()*3,V.v.z+(rnd()-.5)*4,.5,.013,1.6,7,3,{gv:6});break;
 case'smash':CH.burst(e.p,e.v,CHC[e.kk]||CHC.crate,e.kk==='melon'?14:16,e.kk==='melon'?.055:.05,2.4);for(let i=0;i<4;i++)PF.add(e.p.x,e.p.y,e.p.z,e.v.x*.4+(rnd()-.5),.8,e.v.z*.4+(rnd()-.5),.5,.12,1,.3,e.kk==='melon'?.8:.6,e.kk==='melon'?.3:.5,e.kk==='melon'?.26:.4);break;
 case'wheel0':VV.pt(V.W[e.w].x,.4,V.W[e.w].z,Y1);SK.burst(Y1.x,Y1.y,Y1.z,V.f.x*3,V.f.z*3,26,5);for(let i=0;i<8;i++)puffDust(Y1.x,Y1.y,Y1.z,(rnd()-.5)*4,(rnd()-.5)*4,.3,.45);CM.shake(.6);break;
 case'gate0':VV.pt(0,1,-3,Y1);SK.burst(Y1.x,Y1.y,Y1.z,-V.f.x*2,-V.f.z*2,12,3);CM.shake(.2);break;
 case'gate1':CM.shake(.12);break;
 case'hit':if(e.s>4.5&&!e.i.bed)for(let i=0;i<3;i++)puffDust(e.p.x,e.p.y,e.p.z,(rnd()-.5)*2,(rnd()-.5)*2,.14,.3);break;
 case'land':{const m=G.men.find(q=>q.n===e.m);if(m&&!m.on)for(let i=0;i<5;i++)puffDust(m.w.x,m.w.y+.03,m.w.z,(rnd()-.5)*2.4,(rnd()-.5)*2.4,.12,.3);break}
 case'treeoff':for(let i=0;i<4;i++){Y1.copy(e.p);Y1.x+=(i-1.5)*1.6;CH.burst(Y1,ZV,CHC.tree,e.ram?9:5,.07,e.ram?5:2);puffDust(Y1.x,Y1.y,Y1.z,(rnd()-.5)*3,(rnd()-.5)*3,.35,.4)}CM.shake(e.ram?.9:.2);break;
 case'sawn':for(let i=0;i<3;i++){const m=G.men.find(q=>q.n===e.m);if(!m)break;Y1.set(Math.sin(m.wy)*.5,.45,Math.cos(m.wy)*.5).add(e.p);PF.add(Y1.x,Y1.y,Y1.z,(rnd()-.5)*1.4,.8+rnd(),(rnd()-.5)*1.4,.6,.05,.22,.5,.92,.74,.46,{gv:3})}break;
 case'bolt':boltAt(e.p);break;
 case'ash':for(let i=0;i<9;i++)PF.add(e.p.x,e.p.y,e.p.z,(rnd()-.5)*1.5,1+rnd()*1.4,(rnd()-.5)*1.5,1.1,.14,.9,.45,.14,.13,.12,{dr:1.6});break;
 case'out':for(let i=0;i<14;i++)PF.add(e.p.x,e.p.y,e.p.z,(rnd()-.5)*2,1.4+rnd()*1.6,(rnd()-.5)*2,.9,.16,1.2,.5,.94,.95,.96,{dr:2});break;
 case'eaten':CH.burst(e.p,e.i.v,CHC[e.i.k]||['#e0a83a','#b52a26','#f2d684'],10,.04,2);break;
 case'shoo':case'stolen':if(e.p)for(let i=0;i<9;i++)CH.add(e.p,Y2.set((rnd()-.5)*3,rnd()*2,(rnd()-.5)*3),'#23242e',.035,1.6);break;
 case'ram':FXV.flash=.12;break;
 case'reset':case'again':case'back':CM.shake(.2);break;
 case'end':for(let i=0;i<40;i++){VV.pt((rnd()-.5)*5,2.5+rnd()*2,4+rnd()*5,Y1);Y2.set((rnd()-.5)*4,3+rnd()*4,(rnd()-.5)*4);CH.add(Y1,Y2,['#e8b13a','#2fa8a0','#d8442f','#f4ead0'][i%4],.05,3.4)}break}}
// a hard landing of the whole van
function vanFeel(G){const V=G.van,k=Math.max(...V.W.map(q=>q.kick||0));if(V.wasA>.35&&V.onG>1){CM.shake(clamp(V.wasA*.55,.2,.9));VE_.thud&&VE_.thud(clamp(V.wasA,.3,1.2));for(const q of V.W)for(let i=0;i<5;i++)puffDust(q.hx,q.g+.1,q.hz,(rnd()-.5)*5,(rnd()-.5)*5,.3,.42)}else if(k>3.4&&!(V.kT>0)){V.kT=.35;CM.shake(Math.min(.3,k*.03));VE_.thud&&VE_.thud(clamp(k*.05,.1,.4))}V.kT=(V.kT||0)-1/60;V.wasA=V.onG?0:V.air}
