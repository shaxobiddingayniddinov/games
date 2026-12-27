// ---- the athlete: a Person with things, a helper for bones and sport poses
const EXTRA=new Map();var AZ=null;
class Ath extends Person{constructor(D,set,o={}){super(D,set,Object.assign({},o.kit||kitOf(D.id,0),{num:o.num,name:o.name}),{tex:o.tex||512,noHairShadow:1});this.id=D.id;this.o=o;this.uG={uGh:{value:new T3.Vector4(1,1,1,0)},uHc:{value:0}};const S=this.mats;S.forEach((m,i)=>{ghostly(m,this.uG,i===2);lit(m,{key:'ath'+i+(set==='win'?'w':''),a:'-1.'});if(i===2){m.alphaToCoverage=false;m.alphaTest=.38}});
 this.rig=new Rig(D.b.h.J,BASE.h.par,BI);this.add=(P2,p)=>this.sport(P2,p);this.mode='';this.s={};this.things=[];this.g.rotation.order='YXZ';this.sm={};this.colr=o.col||'#ffffff';
 const hd=D.b.h.head;if(o.helmet){const k=this.kit,H=gearGeo('hm'+D.id+k.c1+k.c2,()=>helmetGeo(hd,o.hc||k.c1,k.c3));this.wear('head',H,H.off);const g=gearGeo('gg'+D.id+(o.lens||0),()=>goggleGeo(hd,'#f0f0ee',LENS[(o.lens||0)%5]));if(o.goggles!==0)this.wear('head',g,g.off);this.uG.uHc.value=H.off[1]-.075}
 if(o.cap){const k=this.kit,H=gearGeo('cp'+D.id+k.c1+k.c2,()=>capGeo(hd,k.c1,k.c2));this.wear('head',H,H.off);this.uG.uHc.value=H.off[1]+.004}
 if(o.board){const k=o.board,H=gearGeo('bd'+k.join(''),()=>boardGeo(...k));this.board=new T3.Mesh(H,gMat());this.board.castShadow=true;this.g.add(this.board);this.things.push(this.board)}
 if(o.skates){for(const s of['L','R'])this.wear(s+'foot',gearGeo('sk'+this.kit.c2,()=>skateGeo(this.kit.c2)),[D.b.h.J[BI[s+'foot']][0],.028,D.b.h.J[BI[s+'foot']][2]+.045])}}
 wear(b,geo,at){const m=new T3.Mesh(geo,gMat()),j=this.J[BI[b]];m.position.set(at[0]-j[0],at[1]-j[1],at[2]-j[2]);m.castShadow=true;this.bones[BI[b]].add(m);this.things.push(m);return m}
 hold(geo){const m=new T3.Mesh(geo,gMat());m.castShadow=true;this.g.add(m);this.things.push(m);return m}
 ghost(c,a){const q=C1.set(c);this.uG.uGh.value.set(q.r,q.g,q.b,a);this.m.forEach(m=>m.castShadow=!a);for(const t of this.things)t.visible=!a||t!==this.x}
 vis(v){this.g.visible=v}
 // a bat, a club: kept in the space of the right hand, so it goes with the hand also when the arm glides into the next movement
 grab(m){const R=this.rig,i=BI.Rhand,k=this.stk||(this.stk={q:new T3.Quaternion(),o:new T3.Vector3(),tq:new T3.Quaternion(),to:new T3.Vector3(),n:0});k.m=m;AQ[9].copy(R.G[i]).invert();k.tq.copy(AQ[9]).multiply(m.quaternion);k.to.copy(m.position).sub(R.P[i]).applyQuaternion(AQ[9])}
 stick(P,dt){const k=this.stk,R=this.rig,i=BI.Rhand,e=this.tight||!k.n?1:1-Math.exp(-14*dt);k.n=1;k.q.slerp(k.tq,e);k.o.lerp(k.to,e);this.run(P);k.m.quaternion.copy(R.G[i]).multiply(k.q);k.m.position.copy(k.o).applyQuaternion(R.G[i]).add(R.P[i])}
 // the thing hangs in the right hand, its end just over the floor. v = the way it looks when unturned (up for a bat, down for a club)
 carry(P2,m,len,v){this.run(P2);const R=this.rig,W=this.D.b.h.h/1.85,G=AQ[4].copy(R.G[BI.sp1]),h=AV[0].set(-.16,-.46,.09).multiplyScalar(W).applyQuaternion(G).add(R.P[BI.Ruarm]),q=clamp((h.y-.06)/(len-.1),.35,.80),d=AV[2].set(-.14,-q,Math.sqrt(1-q*q)).normalize(),f=AV[4].set(0,-1,-.05);f.addScaledVector(d,-f.dot(d)).normalize().multiplyScalar(.62).add(AV[5].set(0,-.5,0)).normalize();R.reach(P2.q,'R','a',h,AV[3].set(-.5,-.1,-1));R.hand(P2.q,'R',f,AV[5].set(1,0,.05),1);this.grip[1]=.9;m.quaternion.setFromUnitVectors(v,d);m.position.copy(R.P[BI.Rhand]).addScaledVector(f,.085).addScaledVector(AV[5].set(1,0,0),.028).addScaledVector(d,-.10);this.grab(m)}
 // joy or sorrow after a shot: the feet step into it, nothing slides. mir = the other arm, t = from where
 cele(n,o={}){if(this.cur&&this.cur.n===n)return;this.play(n,{f:o.f||.35,keep:1,mir:o.mir||0,t:o.t||0});const p=this.g.position;this.stepTo(o.x==null?p.x:o.x,o.z==null?p.z:o.z,o.ry==null?this.g.rotation.y:o.ry,o.T||.45)}
 // place of the middle of the hips -> what the skeleton needs
 hip(P2,x,y,z){P2.p.set(x/this.lm,(y-this.am)/this.lm,z/this.lm)}
 root(P2){AV[11].copy(this.ho).applyQuaternion(P2.q[0]);return boneRoot.copy(P2.p).multiplyScalar(this.lm).add(AV[10].set(0,this.am,0)).sub(AV[11])}
 run(P2,n){this.rig.run(P2.q,this.root(P2),n)}
 // turn a bone in the space of the person, not of its parent
 turn(P2,b,q){const i=BI[b],p=this.rig.par[i];AQ[9].copy(this.rig.G[p]).invert().multiply(q);P2.q[i].copy(AQ[9])}
 k(n,v,sp,dt){const c=this.sm[n];return this.sm[n]=c==null?v:damp(c,v,sp,dt)}
 // the standing movement looks to the side: bring the eyes back to the front
 gaze(P2,y,k){this.run(P2,6);const F=AQ[7].setFromEuler(E3.set(.03,y,0,'YXZ'));for(const[b,q]of[['neck',.5],['head',1]]){AQ[6].copy(this.rig.G[BI[b]]).slerp(F,k*q);this.turn(P2,b,AQ[6]);this.run(P2)}}
 sport(P2){if(!this.mode&&this.cur&&(this.cur.n==='idle'||this.cur.n==='clap')){const k=this.k('gz',this.noGz?0:.9,6,this.dtt||.016);if(k>.02)this.gaze(P2,(this.lookY||0)+Math.sin(rt*.6+this.D.b.h.h*9)*.10,k)}if(this.mode==='board'||this.mode==='skate'){const ice=this.mode==='skate';(ice?poseSkate:poseBoard)(this,P2);if(this.s.fu>0)poseFall(this,P2,ice)}else if(this.fn)this.fn(this,P2)}
 // where the joints are at a moment of a movement (not shown). f(rig, scratch pose)
 at(n,t,f){const Z=AZ||(AZ={q:BASE.h.bones.map(()=>new T3.Quaternion()),p:new T3.Vector3()});this.sample(CLIP[n],t,Z);this.run(Z);return f(this.rig,Z)}
 // how far a walk or a run carries the body: the foot on the floor does not move. table of the way over one round
 way(n){const W=this.ways||(this.ways={});if(W[n])return W[n];const c=CLIP[n],N=Math.round(c.dur*60),D=[0];let o=null,v=c.v*this.lm;for(let i=0;i<=N;i++){const e=this.at(n,i/N*c.dur,r=>{const a=r.P[BI.Lfoot],b=r.P[BI.Rfoot];return[a.y,a.z,b.y,b.z]});if(o){const L=e[0]+o[0]<e[2]+o[2],dz=L?o[1]-e[1]:o[3]-e[3],lo=Math.min(e[0],e[2])-this.am;const d=lo<.06&&dz>0?dz:D[i-1]-(D[i-2]||0);D.push(D[i-1]+Math.max(0,d))}o=e}
  // a little smoother: steps, not jerks
  const R=D.map((d,i)=>{let s=0,k=0;for(let j=-4;j<=4;j++){let q=i+j,ad=0;if(q<0){q+=N;ad=-D[N]}else if(q>N){q-=N;ad=D[N]}s+=D[q]+ad;k++}return s/k});const b=R[0];return W[n]={D:R.map(d=>d-b),n:N,len:D[N],dur:c.dur}}
 // the way of the running movement in the next dt
 adv(dt){const c=this.cur;if(!c)return 0;return this.wayTo(c.n,c.t,c.t+dt*c.sp)}
 wayTo(n,t0,t1){const W=this.way(n),f=t=>{const r=Math.floor(t/W.dur),x=(t/W.dur-r)*W.n,i=Math.min(W.n-1,x|0);return r*W.len+lerp(W.D[i],W.D[i+1],x-i)};return f(t1)-f(t0)}
 // step over to another place: one foot, then the other. nothing slides
 stepTo(x,z,ry,T){const p=this.g.position,d=hyp(x-p.x,z-p.z);this.g.updateMatrixWorld(true);const f=S=>this.bone(S+'foot').getWorldPosition(new T3.Vector3());const bq=this.g.quaternion.clone().invert(),fq=S=>this.bone(S+'foot').getWorldQuaternion(new T3.Quaternion()).premultiply(bq);this.sh={t:0,T:T||clamp(.34+d*.5,.4,.8),L:f('L'),R:f('R'),qL:fq('L'),qR:fq('R'),x0:p.x,z0:p.z,r0:this.g.rotation.y,x,z,r:this.g.rotation.y+wrap(ry-this.g.rotation.y)}}
 stepping(P2){const s=this.sh;s.t+=this.dtt||.016;const u=clamp(s.t/s.T,0,1),e=u*u*(3-2*u),p=this.g.position;p.x=lerp(s.x0,s.x,e);p.z=lerp(s.z0,s.z,e);this.g.rotation.y=lerp(s.r0,s.r,e);const c=Math.cos(this.g.rotation.y),n=Math.sin(this.g.rotation.y),c1=Math.cos(s.r),n1=Math.sin(s.r);this.run(P2);
  for(const S of['L','R']){const F=this.rig.P[BI[S+'foot']],a=S==='L'?u/.55:(u-.45)/.55,k=sst(0,1,a),wx=s.x+F.x*c1+F.z*n1,wz=s.z-F.x*n1+F.z*c1,A=s[S],x=lerp(A.x,wx,k)-p.x,z=lerp(A.z,wz,k)-p.z;AV[1].set(x*c-z*n,lerp(A.y-p.y,F.y,k)+(1-Math.pow(2*clamp(a,0,1)-1,4))*Math.min(.075,.02+hyp(wx-A.x,wz-A.z)*.4),x*n+z*c);AQ[7].copy(s['q'+S]).slerp(this.rig.G[BI[S+'foot']],k).premultiply(AQ[6].setFromAxisAngle(QY,lerp(s.r0,s.r,k)-this.g.rotation.y));this.rig.reach(P2.q,S,'l',AV[1],AV[2].set(S==='L'?.2:-.2,0,1));this.rig.foot(P2.q,S,AQ[7])}if(u>=1)this.sh=null}
 dispose(){for(const t of this.things){t.removeFromParent();t.traverse(e=>e.geometry&&e.geometry.dispose())}super.dispose()}}
async function mkAth(id,set,o){await loadMoves();const D=await personData(id);const a=new Ath(D,set,o);a.play('idle',{t:rnd()*3});a.step(.001);return a}
const spine=(a,P2,q,k)=>{const n=['sp1','sp2','sp3'];n.forEach((b,i)=>{AQ[8].identity().slerp(q,k[i]);P2.q[BI[b]].copy(AQ[8])})};
