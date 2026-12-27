// ================= ATHLETES: who they are, what they wear, what they hold =================
const ATH=[{id:'timur',nm:'Timur',c:'🇺🇿',k:['#0f6fd6','#f4f7fb','#19c37d',1]},{id:'aziza',nm:'Aziza',c:'🇺🇿',k:['#e8edf2','#12a5a0','#ffb400',3]},{id:'marcus',nm:'Marcus',c:'🇺🇸',k:['#c21f2b','#14171d','#f2f2ee',5]},{id:'zoe',nm:'Zoe',c:'🇬🇧',k:['#6b2fd1','#ff5fa2','#ffffff',6]},{id:'leo',nm:'Leo',c:'🇫🇷',k:['#14264f','#f5f5f2','#e2342b',4]},{id:'freya',nm:'Freya',c:'🇸🇪',k:['#ffc21a','#0f58b8','#ffffff',1]},{id:'diego',nm:'Diego',c:'🇲🇽',k:['#0d7a45','#f6f3e8','#d6202c',2]},{id:'yuki',nm:'Yuki',c:'🇯🇵',k:['#f3f3f5','#e0213f','#14171d',5]},{id:'viktor',nm:'Viktor',c:'🇷🇸',k:['#1a1d24','#ff6a1f','#e8e8e4',3]},{id:'amara',nm:'Amara',c:'🇳🇬',k:['#0aa06e','#ffe14a','#0d2f2a',6]}],AI={};ATH.forEach((a,i)=>AI[a.id]=i);
const SEATC=['#ffc21a','#2ea8ff','#ff4d3d','#3ddc84','#c07bff','#ff9a3d','#4fe3e3','#ff7ac0','#b7e34a','#e8edf2'];
// looks of the clothes that can be bought: main, second, lines, pattern
const KITS=[['#101216','#f5c518','#ffffff',4],['#0b3b2e','#e8d9a8','#c8102e',1],['#f7f7f4','#111318','#ff3b28',2],['#ff4f1f','#1b1030','#ffd84a',6],['#0d1b4c','#3fd0ff','#ffffff',5],['#8a0f2a','#f2c6a0','#1a1a1a',3],['#1fd1a5','#0b1f3a','#f4ff61',6],['#2b2d42','#ef233c','#edf2f4',4]];
const kitOf=(id,x)=>{const a=ATH[AI[id]].k,k=x>0&&KITS[x-1]?KITS[x-1]:a;return{c1:k[0],c2:k[1],c3:k[2],pat:k[3]}};
const boneRoot=new T3.Vector3(),AV=Array.from({length:12},()=>new T3.Vector3()),AQ=Array.from({length:10},()=>new T3.Quaternion());
const QX=new T3.Vector3(1,0,0),QY=UP,QZ=new T3.Vector3(0,0,1),axq=(q,a,r)=>q.setFromAxisAngle(a,r);
// friends in the same place are drawn as light: a grid of holes and a bright edge
const GHF='uniform vec4 uGh;uniform float uHc;varying vec3 vRp;\n';
const GHC=`if(uGh.a>0.){vec2 g=floor(mod(gl_FragCoord.xy,4.));float th=fract((g.x+g.y*2.5)*.3125+floor(g.y*.5)*.125);float nv=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);if(uGh.a*.42+pow(1.-nv,2.)*min(.6,uGh.a*1.6)<th*.95+.04)discard;}`;
function ghostly(m,u,hair){const pre=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{pre&&pre.call(m,s,r);s.uniforms.uGh=u.uGh;s.uniforms.uHc=u.uHc;s.vertexShader='varying vec3 vRp;\n'+s.vertexShader.replace('#include <begin_vertex>','vRp=position;\n#include <begin_vertex>');s.fragmentShader=GHF+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+GHC+(hair?'if(uHc>0.&&vMapUv.y>.25&&vRp.y>uHc)discard;':'')).replace('#include <opaque_fragment>','if(uGh.a>0.){float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight=mix(outgoingLight,uGh.rgb*(dot(outgoingLight,vec3(.35))+.12),.5)+uGh.rgb*pow(1.-nv,2.2)*1.1;}\n#include <opaque_fragment>')};return m}
// ---- things people wear and hold
const GEAR={};const gearGeo=(k,f)=>GEAR[k]||(GEAR[k]=f());
let GMAT=null,GMATS=null;const gMat=()=>GMAT||(GMAT=mkGM()),gMatS=()=>GMATS||(GMATS=mkGM()),mkGM=()=>lit(new T3.MeshStandardMaterial({vertexColors:true,envMapIntensity:1.1}),{key:'gear',a:'-1.',vp:'attribute vec3 aq;varying vec3 vQ;',v:'vQ=aq;',fp:'varying vec3 vQ;',r:[['#include <roughnessmap_fragment>','float roughnessFactor=vQ.x;'],['#include <metalnessmap_fragment>','float metalnessFactor=vQ.y;']],o:'outgoingLight+=diffuseColor.rgb*vQ.z*3.;'});
function capGeo(hd,c1,c2){const mx=hd[1],mn=hd[0],R=[(mx[0]-mn[0])/2+.011,.118,(mx[2]-mn[2])/2+.008],G=Geo();
 {const p=[],ix=[],N=40,M=12;for(let j=0;j<=M;j++){const t=j/M,y=Math.sin(t*PI/2),r=Math.pow(Math.max(0,1-Math.pow(y,2.7)),1/2.2);for(let i=0;i<=N;i++){const a=i/N*TAU,f=Math.cos(a),k=1-.012*Math.pow(abs(Math.cos(a*3)),18);p.push(Math.sin(a)*R[0]*r*k,y*R[1]*(1+.05*f*(1-t))+(f<0?.012*f*(1-t):.004),f*R[2]*r*k+(1-t)*.0);if(i<N&&j<M){const q=j*(N+1)+i;ix.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}}}add(G,geoF(p,null,ix),new T3.Matrix4(),c1,{q:[.88,0,0]})}
 for(const dn of[0,1]){const p=[],ix=[],n=20,m=6;for(let i=0;i<=n;i++){const a=lerp(-1.02,1.02,i/n),sd=abs(a)/1.02;for(let j=0;j<=m;j++){const t=j/m,l=.066*Math.pow(1-Math.pow(sd,2.6),.62)*t;p.push(Math.sin(a)*(R[0]+.001+l*.32),.016-l*.22-.018*sd*sd*(.35+t*.65)-dn*.0045,Math.cos(a)*(R[2]+.001)+l*(1-.12*sd))}if(i<n)for(let j=0;j<m;j++){const k=i*(m+1)+j;if(dn)ix.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1);else ix.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2)}}add(G,geoF(p,null,ix),new T3.Matrix4(),dn?'#20242c':c2,{q:[.85,0,0]})}
 add(G,sph(.007,8,6),TM(0,R[1]+.001,0),c2,{q:[.8,0,0]});const o=bake(G);o.off=[0,mx[1]-R[1]+.012,(mx[2]+mn[2])/2-.004];return o}
// ---- the athlete: a Person with things, a helper for bones and sport poses
const EXTRA=new Map();var AZ=null;
class Ath extends Person{constructor(D,set,o={}){super(D,set,Object.assign({},o.kit||kitOf(D.id,0),{num:o.num,name:o.name}),{tex:o.tex||512,noHairShadow:1});this.id=D.id;this.o=o;this.uG={uGh:{value:new T3.Vector4(1,1,1,0)},uHc:{value:0}};const S=this.mats;S.forEach((m,i)=>{ghostly(m,this.uG,i===2);lit(m,{key:'ath'+i+(set==='win'?'w':''),a:'-1.'});if(i===2){m.alphaToCoverage=false;m.alphaTest=.38}});
 this.rig=new Rig(D.b.h.J,BASE.h.par,BI);this.add=(P2,p)=>this.sport(P2,p);this.mode='';this.s={};this.things=[];this.g.rotation.order='YXZ';this.sm={};this.colr=o.col||'#ffffff';
 const hd=D.b.h.head;if(o.cap){const k=this.kit,H=gearGeo('cp'+D.id+k.c1+k.c2,()=>capGeo(hd,k.c1,k.c2));this.wear('head',H,H.off);this.uG.uHc.value=H.off[1]+.004}}
 wear(b,geo,at){const m=new T3.Mesh(geo,gMat()),j=this.J[BI[b]];m.position.set(at[0]-j[0],at[1]-j[1],at[2]-j[2]);m.castShadow=true;this.bones[BI[b]].add(m);this.things.push(m);return m}
 hold(geo){const m=new T3.Mesh(geo,gMat());m.castShadow=true;this.g.add(m);this.things.push(m);return m}
 ghost(c,a){const q=C1.set(c);this.uG.uGh.value.set(q.r,q.g,q.b,a);this.m.forEach(m=>m.castShadow=!a);for(const t of this.things)t.visible=!a||t!==this.x}
 vis(v){this.g.visible=v}
 // a bat, a club: kept in the space of the right hand, so it goes with the hand also when the arm glides into the next movement
 grab(m){const R=this.rig,i=BI.Rhand,k=this.stk||(this.stk={q:new T3.Quaternion(),o:new T3.Vector3(),tq:new T3.Quaternion(),to:new T3.Vector3(),n:0});k.m=m;AQ[9].copy(R.G[i]).invert();k.tq.copy(AQ[9]).multiply(m.quaternion);k.to.copy(m.position).sub(R.P[i]).applyQuaternion(AQ[9])}
 stick(P,dt){const k=this.stk,R=this.rig,i=BI.Rhand,e=this.tight||!k.n?1:1-Math.exp(-14*dt);k.n=1;k.q.slerp(k.tq,e);k.o.lerp(k.to,e);this.run(P);k.m.quaternion.copy(R.G[i]).multiply(k.q);k.m.position.copy(k.o).applyQuaternion(R.G[i]).add(R.P[i])}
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
 sport(P2){if(!this.mode&&this.cur&&(this.cur.n==='idle'||this.cur.n==='clap')){const k=this.k('gz',this.noGz?0:.9,6,this.dtt||.016);if(k>.02)this.gaze(P2,(this.lookY||0)+Math.sin(rt*.6+this.D.b.h.h*9)*.10,k)}if(this.fn)this.fn(this,P2)}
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
