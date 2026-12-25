// ================= PEOPLE: ten fighters, their guns, how they move =================
const BONES=['hips','sp1','sp2','sp3','neck','head','Lclav','Luarm','Lfarm','Lhand','LthA','LthB','LinA','LinB','LfgA','LfgB','Lthigh','Lshin','Lfoot','Ltoe','Rclav','Ruarm','Rfarm','Rhand','RthA','RthB','RinA','RinB','RfgA','RfgB','Rthigh','Rshin','Rfoot','Rtoe'],PAR=[-1,0,1,2,3,4,3,6,7,8,9,10,9,12,9,14,0,16,17,18,3,20,21,22,23,24,23,26,23,28,0,30,31,32],BI={};BONES.forEach((n,i)=>BI[n]=i);
const NB=BONES.length,V3=(x,y,z)=>new T3.Vector3(x,y,z),AV=Array.from({length:18},()=>V3()),AQ=Array.from({length:14},()=>new T3.Quaternion()),EU=new T3.Euler(0,0,0,'YXZ'),QX=V3(1,0,0),QY=V3(0,1,0),QZ=V3(0,0,1);
const eu=(q,x,y,z)=>q.setFromEuler(EU.set(x,y,z||0,'YXZ'));
const mkP=()=>({q:BONES.map(()=>new T3.Quaternion()),p:V3()}),P1=mkP(),P2=mkP();
const CLIP={},MD={},GN={};
async function loadMoves(){if(CLIP.walk)return;const{J,A}=await loadPk(DIR+'p/moves.bin'+VER);for(const k in J.clips){const c=J.clips[k];CLIP[k]={n:c.n,fps:30,dur:(c.n-1)/30,q:A[k+'q'],p:A[k+'p'],v:c.v,o:0}}}
function sample(c,t,out){let f=clamp(t,0,1)*(c.n-1),i=Math.min(c.n-2,Math.floor(f));const k=f-i,q=c.q,p=c.p;for(let b=0;b<NB;b++){const o=(i*NB+b)*4,z=o+NB*4;let ax=q[o],ay=q[o+1],az=q[o+2],aw=q[o+3],bx=q[z],by=q[z+1],bz=q[z+2],bw=q[z+3];if(ax*bx+ay*by+az*bz+aw*bw<0){bx=-bx;by=-by;bz=-bz;bw=-bw}out.q[b].set(ax+(bx-ax)*k,ay+(by-ay)*k,az+(bz-az)*k,aw+(bw-aw)*k).normalize()}const o=i*3;out.p.set((p[o]+(p[o+3]-p[o])*k)/8192,(p[o+1]+(p[o+4]-p[o+1])*k)/8192,(p[o+2]+(p[o+5]-p[o+2])*k)/8192);return out}
// ---------- files: one body, one picture for each person; all guns together ----------
const manImg=(u,sz)=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{let s=i;if(sz&&i.width>sz){s=document.createElement('canvas');s.width=s.height=sz;s.getContext('2d').drawImage(i,0,0,sz,sz)}const t=new T3.Texture(s);t.colorSpace=T3.NoColorSpace;t.flipY=false;t.anisotropy=4;t.needsUpdate=true;res(t)};i.onerror=()=>rej(Error(u));i.src=u});
function manData(id){return MD[id]||(MD[id]=(async()=>{await loadMoves();const[{J,A},t]=await Promise.all([loadPk(DIR+'p/'+id+'.bin'+VER),manImg(DIR+'p/'+id+'.webp'+VER,QUAL>1?512:0)]);const n=A.v.length/3,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=A.v[i]/8000;const at={position:new T3.BufferAttribute(p,3),normal:new T3.BufferAttribute(A.n,3,true),uv:new T3.BufferAttribute(A.u,2,true),skinIndex:new T3.BufferAttribute(A.b,4),skinWeight:new T3.BufferAttribute(A.w,4,true)},mk=ix=>{const g=new T3.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);g.setIndex(new T3.BufferAttribute(ix,1));g.boundingSphere=new T3.Sphere(V3(0,1,0),2);return g};const d={id,J:J.J,h:J.h,eye:J.eye,g:mk(A.i),z:mk(A.j),t};
 // where in the walk and the run the left foot is in front: both start there
 if(!CLIP.walk.o){const R=new Rig(d.J,PAR,BI),lm=1;for(const k of['walk','run']){let m=-9;for(let i=0;i<60;i++){sample(CLIP[k],i/60,P1);R.run(P1.q,AV[0].set(0,1,0));const z=R.P[BI.Lfoot].z-R.P[BI.Rfoot].z;if(z>m){m=z;CLIP[k].o=i/60}}}}
 return d})())}
async function gunData(){if(GN.rifle)return GN;const[{J,A},t]=await Promise.all([loadPk(DIR+'p/guns.bin'+VER),manImg(DIR+'p/guns.webp'+VER)]);GN.t=t;for(const n in J.ml){const[vo,vn,io,ic]=J.ml[n],g=new T3.BufferGeometry(),p=new Float32Array(vn*3);for(let i=0;i<vn*3;i++)p[i]=A.v[vo*3+i]/16000;g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(A.n.slice(vo*3,(vo+vn)*3),3,true));g.setAttribute('uv',new T3.BufferAttribute(A.u.slice(vo*2,(vo+vn)*2),2,true));g.setAttribute('pt',new T3.BufferAttribute(Float32Array.from(A.p.subarray(vo,vo+vn)),1));g.setIndex(new T3.BufferAttribute(A.i.slice(io,io+ic),1));g.computeBoundingSphere();GN[n]=g}return GN}
// z of the muzzle, place of the left hand, how it is held
const GP={rifle:{mz:.52,my:.062,L:[0,-.018,.255],up:0,mg:[0,-.075,.105],sd:.026},smg:{mz:.36,my:.051,L:[0,-.012,.224],up:0,mg:[0,-.085,.096],sd:.022},shot:{mz:.575,my:.062,L:[0,.012,.288],up:1,mg:[0,.012,.045],sd:.085},pist:{mz:.145,my:.058,L:[0,-.045,-.012],up:0,mg:[0,-.085,-.03],sd:.034}};
// ---------- the look: painted picture, light of the air, an edge light that lifts the person from the floor ----------
const SKN={vp:'\n#include <skinning_pars_vertex>\n',v:'{#include <skinbase_vertex>\nmat4 sm=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;p=(bindMatrixInverse*(sm*(bindMatrix*vec4(p,1.)))).xyz;n=mat3(bindMatrixInverse)*(mat3(sm)*n);}'.replace('{#','\n{\n#')};
const PLK={cut:1,fd:1,f:'float gl0=clamp(t.a*2.-1.,0.,1.);m=vec3(0.,1.-gl0*.8,0.);E=max(E,vec3(.10,.115,.14));E*=1.10;',fp:'uniform vec3 uRim;',o:'{float r=pow(e,2.6);c+=(uRim*.55+al*.9)*r*(.35+.65*clamp(n.y+.35,0.,1.))*(.35+.65*min(1.4,dot(E,vec3(.33))));c+=uRim*uTint.a*.0;}'};
const manMat=t=>wmat(Object.assign({map:t,u:{uRim:{value:new T3.Vector3(.55,.65,.8)},uSn:{value:1}}},PLK,SKN));
const gunMat=()=>wmat(Object.assign({map:GN.t,u:{uRim:{value:new T3.Vector3(.55,.65,.8)},uSn:{value:1},uMg:{value:new T3.Vector4(0,0,0,1)},uSl:{value:0}}},PLK,{cut:0,vp:'attribute float pt;uniform vec4 uMg;uniform float uSl;',v:'if(pt>.5&&pt<1.5)p=p*uMg.w+uMg.xyz;if(pt>1.5)p.z-=uSl;'}));
// ---------- shadows: people laid flat on the floor, drawn into a small picture that the floor reads ----------
const SHS=new T3.Scene(),SHU={uSd:{value:new T3.Vector2()}};SHS.matrixWorldAutoUpdate=false;let SHT=null;
const shMat=(sk,gun)=>new T3.ShaderMaterial({uniforms:gun||{},vertexShader:(sk?SKN.vp:'')+(gun?'attribute float pt;uniform vec4 uMg;uniform float uSl;':'')+'uniform vec2 uSd;\n#include <common>\nvoid main(){vec3 p=position,n=normal;'+(sk?SKN.v:'')+(gun?'if(pt>.5&&pt<1.5)p=p*uMg.w+uMg.xyz;if(pt>1.5)p.z-=uSl;':'')+'vec4 w=modelMatrix*vec4(p,1.);w.xz-=uSd*max(0.,w.y);w.y=.015;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float uSk;void main(){gl_FragColor=vec4(uSk,uSk,uSk,1.);}',depthTest:false,depthWrite:false,side:2,toneMapped:false,blending:T3.CustomBlending,blendEquation:T3.MaxEquation,blendSrc:T3.OneFactor,blendDst:T3.OneFactor});
function shadowPass(){const s=RD.getDrawingBufferSize(V2A);if(FXR.w)s.set(FXR.w,FXR.h);const w=Math.max(64,s.x>>1),h=Math.max(64,s.y>>1);if(!SHT||SHT.width!==w||SHT.height!==h){if(SHT)SHT.dispose();SHT=new T3.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:false});WU.uSh.value=SHT.texture}WU.uShR.value.set(1/(FXR.w||s.x),1/(FXR.h||s.y));RD.setRenderTarget(SHT);RD.setClearColor(0,1);const ac=RD.autoClear;RD.autoClear=true;RD.render(SHS,CAM);RD.autoClear=ac;RD.setRenderTarget(null)}
const V2A=new T3.Vector2(),FXR={w:0,h:0};
// ---------- one fighter ----------
const K3=(T,t)=>{// place between key points [t,x,y,z]
 let i=0;while(i<T.length-2&&t>T[i+1][0])i++;const a=T[i],b=T[i+1],k=ease(clamp((t-a[0])/(b[0]-a[0]),0,1));return[lerp(a[1],b[1],k),lerp(a[2],b[2],k),lerp(a[3],b[3],k)]};
class Fighter{
 constructor(d,o={}){this.d=d;this.o=o;this.g=new T3.Group();this.bones=BONES.map((n,i)=>new T3.Bone());PAR.forEach((p,i)=>{const b=this.bones[i],J=d.J;if(p<0){b.position.set(...J[i]);this.g.add(b)}else{b.position.set(J[i][0]-J[p][0],J[i][1]-J[p][1],J[i][2]-J[p][2]);this.bones[p].add(b)}});
  this.sk=new T3.Skeleton(this.bones,d.J.map(j=>new T3.Matrix4().makeTranslation(-j[0],-j[1],-j[2])));this.mt=manMat(d.t);const m=this.m=new T3.SkinnedMesh(o.near?d.g:d.z,this.mt);m.frustumCulled=false;m.bind(this.sk,new T3.Matrix4());this.g.add(m);
  this.rig=new Rig(d.J,PAR,BI);{const J=d.J,a=J[BI.Lthigh],b=J[BI.Rthigh],c=J[BI.Lshin],e=J[BI.Lfoot],h=J[0];this.am=e[1];this.lm=hyp(a[0]-c[0],a[1]-c[1],a[2]-c[2])+hyp(e[0]-c[0],e[1]-c[1],e[2]-c[2]);this.ho=V3((a[0]+b[0])/2-h[0],(a[1]+b[1])/2-h[1],(a[2]+b[2])/2-h[2])}
  this.W=d.h/1.8;this.fing();this.grip=[.8,.85];this.G={};this.wp=V3();this.wq=new T3.Quaternion();this.S1=null;
  const t=this.sm=new T3.SkinnedMesh(d.z,shMat(1,null));t.material.uniforms={uSd:{value:new T3.Vector2()},uSk:{value:1}};t.frustumCulled=false;t.bindMode='detached';t.bind(this.sk,new T3.Matrix4());t.matrixAutoUpdate=false;SHS.add(t);
  this.s={x:0,y:0,a:0,v:0,ma:0,h:0,al:1,gun:'rifle',rl:0,shot:9,act:null,ak:0,nd:0,thr:9,st:0,fl:0,hx:0,hz:0,hv:0,hw:0,run:0,pk:0};this.ph=rnd();this.ly=0;this.bk=0;this.mv=0;this.c=0;this.u=1;this.rn=0;this.w=0;this.kb=0;this.kv=0;this.tm=rnd()*9;this.sw=0;this.dd=0;this.ft=['L','R'].map(()=>({x:0,z:0,y:0,t:1,fx:0,fz:0,fy:0,k:0}));this.op=1;SC.add(this.g)}
 fing(){const J=this.d.J;this.fx=['L','R'].map(s=>{const g=n=>V3(...J[BI[s+n]]),d=g('fgB').sub(g('fgA')).normalize(),t=g('thA').sub(g('hand')),n=V3().crossVectors(d,t).normalize().multiplyScalar(s==='L'?1:-1);const ax=V3().crossVectors(d,n).normalize(),td=g('thB').sub(g('thA')).normalize();return{ax,tx:V3().crossVectors(td,V3().copy(n).multiplyScalar(.6).addScaledVector(d,.85)).normalize()}})}
 fingers(P){for(let s=0;s<2;s++){const g=this.grip[s],f=this.fx[s],S=s?'R':'L',r=(n,a,ax)=>P.q[BI[S+n]].setFromAxisAngle(ax,a),t=s&&this.pt?.35:1;r('fgA',g*1.25,f.ax);r('fgB',g*1.6,f.ax);r('inA',g*1.2*t,f.ax);r('inB',g*1.6*t,f.ax);r('thA',g*1.0,f.tx);r('thB',g*.6,f.tx)}}
 gun(k){let G=this.G[k];if(!G){const m=new T3.Mesh(GN[k],gunMat());m.frustumCulled=false;m.matrixAutoUpdate=false;SC.add(m);const u=m.material.uniforms,sh=new T3.Mesh(GN[k],shMat(0,{uMg:u.uMg,uSl:u.uSl,uSd:this.sm.material.uniforms.uSd,uSk:this.sm.material.uniforms.uSk}));sh.frustumCulled=false;sh.matrixAutoUpdate=false;SHS.add(sh);G=this.G[k]={m,sh,p:V3(),q:new T3.Quaternion(),s:1}}return G}
 rim(r,g,b){this.mt.uniforms.uRim.value.set(r,g,b);for(const k in this.G)this.G[k].m.material.uniforms.uRim.value.set(r,g,b);this.rc=[r,g,b];return this}
 tint(a){this.mt.uniforms.uTint.value.set(1+a*.9,1+a*.8,1+a*.7,a*.10)}
 vis(k){this.op=k;const v=k>.02;this.g.visible=v;this.sm.visible=v;this.mt.uniforms.uOp.value=k;for(const n in this.G){const G=this.G[n];G.m.visible=G.sh.visible=v&&G.on;G.m.material.uniforms.uOp.value=k}}
 kick(k){this.kv+=k}
 hitBy(a,k){/* a = where the bullet flies, in the world */const s=this.s,r=a-s.a;s.hw+=cos(r)*k;s.hv+=-sin(r)*k}
 die(a){const s=this.s;s.al=0;this.dd=0;const front=Math.abs(wrap(a-s.a))>1.5;this.dc=front?'slip':'dive';this.da=wrap((front?a+PI:a)+(rnd()-.5)*.7);this.snapT=0;const G=this.gun(s.gun);this.drop={k:s.gun,vx:cos(a)*1.2+rr(-.5,.5),vy:1.6,vz:sin(a)*1.2+rr(-.5,.5),w:rr(-7,7),r:0,on:1}}
 // the person is suddenly somewhere else: no gliding, feet down at the new place
 jump(){const s=this.s;this.S1=null;this.rig.cm=null;s.hx=s.hz=s.hv=s.hw=0;this.ft.forEach(f=>{f.k=0;f.t=1})}
 back(){const s=this.s;s.al=1;this.S1=null;this.drop=null;this.rig.cm=null;this.op=1;s.hx=s.hz=s.hv=s.hw=0;this.dd=0;this.ft.forEach(f=>{f.k=0;f.t=1})}
 hip(P,x,y,z){P.p.set(x/this.lm,(y-this.am)/this.lm,z/this.lm)}
 root(P){AV[11].copy(this.ho).applyQuaternion(P.q[0]);return AV[12].copy(P.p).multiplyScalar(this.lm).add(AV[10].set(0,this.am,0)).sub(AV[11])}
 run(P,n){this.rig.run(P.q,this.root(P),n)}
 turn(P,b,q){const i=BI[b];AQ[9].copy(this.rig.G[PAR[i]]).invert().multiply(q);P.q[i].copy(AQ[9])}
 // dt seconds. s = what the match says about this person
 step(dt){dt=Math.min(dt,.05);const s=this.s,R=this.rig,W=this.W,P=P1,q=P.q;this.tm+=dt;R.tick(dt);
  if(!s.al){this.fall(dt);return}
  const yaw=PI/2-s.a,gun=s.gun,gp=GP[gun],long=gun!=='pist';this.g.position.set(s.x,0,s.y);this.g.rotation.y=yaw;
  const busy=s.act&&s.act!=='vault'?1:0,vlt=s.act==='vault'?s.ak:-1,mvT=s.v>.3?1:0;this.mv=damp(this.mv,mvT,mvT?9:8,dt);const kneel=s.act==='defuse'||s.act==='charge'?1:0;this.c=damp(this.c,Math.max(ease(s.h),kneel*.96),kneel?7:15,dt);this.w=damp(this.w,busy,9,dt);
  const lowT=s.v>2.6&&!s.aim&&s.shot>.6&&s.rl<=0?1:s.fl>.35?.85:0;this.rn=damp(this.rn,lowT,lowT?4.5:s.shot<.2?18:9,dt);
  // ---- legs: walk and run mixed, turned to where the body goes
  let rel=wrap(s.a-s.ma);if(this.bk?Math.abs(rel)<1.35:Math.abs(rel)>1.85)this.bk^=1;let ly=mvT?(this.bk?wrap(rel+PI):rel):this.ly*.5;{const d=wrap(ly-this.ly);this.ly+=Math.abs(this.ly+d)>PI?0:clamp(d*Math.min(1,dt*12),-dt*8,dt*8)}ly=this.ly;
  const v=s.v/W,kr=sst(1.75,3.25,v),stride=lerp(CLIP.walk.v*CLIP.walk.dur*sst(-.6,1.4,v)*1.08,CLIP.run.v*CLIP.run.dur*.90,kr)*(this.c>.5?.86:1);this.ph+=dt*v/stride*(this.bk?-1:1);this.ph-=Math.floor(this.ph);{const k=this.ph*2|0;if(k!==this.k2){this.k2=k;if(this.mv>.5&&v>.5&&this.onS)this.onS(s.v)}}const fr=x=>x-Math.floor(x);
  sample(CLIP.walk,fr(this.ph+CLIP.walk.o),P1);if(kr>.01){sample(CLIP.run,fr(this.ph+CLIP.run.o),P2);for(let i=0;i<NB;i++)P1.q[i].slerp(P2.q[i],kr);P1.p.lerp(P2.p,kr)}
  const mv=this.mv,c=this.c,py=clamp(ly*.55,-.75,.75)*mv,bx=P.p.x*this.lm*mv,by=P.p.y*this.lm+this.am;let H0=lerp(this.lm+this.am-.055*W,by,mv);
  q[0].premultiply(AQ[0].setFromAxisAngle(QY,py));AV[0].set(bx,by,P.p.z*this.lm*mv);this.hip(P,AV[0].x,AV[0].y,AV[0].z);
  const FT=[AV[13],AV[14]],KP=[AV[15],AV[16]],FQ=[AQ[10],AQ[11]],ex=AQ[1].setFromAxisAngle(QY,ly-py);
  if(mv>.02){this.run(P);for(let k=0;k<2;k++){const S=k?'R':'L',f=R.P[BI[S+'foot']],h=R.P[BI[S+'thigh']],n=R.P[BI[S+'shin']];FT[k].copy(f).applyQuaternion(ex);KP[k].copy(n).sub(AV[1].copy(f).add(h).multiplyScalar(.5)).applyQuaternion(ex);FQ[k].copy(ex).multiply(R.G[BI[S+'foot']])}}
  // ---- standing: the feet are planted and step only when they must
  {const cs=cos(yaw),sn=sin(yaw),wide=long?1:.9;for(let k=0;k<2;k++){const f=this.ft[k],sg=k?-1:1,lx=sg*(k?.135:.120)*W*wide*(1+c*.15),lz=(long?(k?-.19:.17):(k?-.07:.09))*W*(1+c*.55),wy=yaw+(k?(long?-.62:-.30):(long?.05:.18)),X=s.x+lx*cs+lz*sn,Z=s.y-lx*sn+lz*cs;
    if(mv>.55||!f.k){f.k=1;f.t=1;if(mv>.55){const p=FT[k];f.x=s.x+p.x*cs+p.z*sn;f.z=s.y-p.x*sn+p.z*cs;f.y=yaw+ly}else{f.x=X;f.z=Z;f.y=wy}}
    if(f.t>=1&&this.ft[1-k].t>=.8){const d=hyp(X-f.x,Z-f.z),e=Math.abs(wrap(wy-f.y));if(d>.13||e>.55){f.t=0;f.fx=f.x;f.fz=f.z;f.fy=f.y;f.d=d}}
    let up=0;if(f.t<1){f.t=Math.min(1,f.t+dt/(.17+Math.min(.14,(f.d||0)*.4)));const e=ease(f.t);f.x=lerp(f.fx,X,e);f.z=lerp(f.fz,Z,e);f.y=f.fy+wrap(wy-f.fy)*e;up=sin(PI*f.t)*(.05+Math.min(.07,(f.d||0)*.2))}
    const dx=f.x-s.x,dz=f.z-s.y,px=dx*cs-dz*sn,pz=dx*sn+dz*cs,m=1-mv,heel=k&&long?c*.10*W:0;const loc=AV[2].set(px,this.am+up+heel,pz);if(mv<.02)FT[k].copy(loc);else FT[k].lerp(loc,m);const pole=AV[3].set(sg*lerp(.30,k?.55:.15,c),0,1);if(mv<.02)KP[k].copy(pole);else KP[k].normalize().lerp(pole.normalize(),m);eu(AQ[2],heel*3.4,f.y-yaw,0);if(mv<.02)FQ[k].copy(AQ[2]);else FQ[k].slerp(AQ[2],m)}}
  // ---- hips and back
  const br=sin(this.tm*1.7)*.006,drop=c*lerp(.40,.31,mv)*W+(1-mv)*(1-c)*.0+this.rn*.02*W;H0-=drop;let hz=-.02*W+lerp(0,-.03,c)*W,hy=H0+br;
  q[0].slerp(AQ[3].setFromAxisAngle(QY,py),.45+.0*mv).slerp(AQ[3].setFromAxisAngle(QY,(long?-.22:-.05)*(1-this.w)),1-mv);
  const lean=lerp(.02,.05+.11*kr*(this.bk?-.4:1),mv)+c*.16;q[0].premultiply(AQ[3].setFromAxisAngle(AV[1].set(cos(ly*mv),0,-sin(ly*mv)),lean));
  this.hip(P,lerp((FT[0].x+FT[1].x)*.35,bx,mv),hy,lerp((FT[0].z+FT[1].z)*.35+hz,-.02*W+hz,mv));
  s.hv-=(s.hx*190+s.hv*17)*dt;s.hx+=s.hv*dt;s.hw-=(s.hz*190+s.hw*17)*dt;s.hz+=s.hw*dt;
  this.kv-=(this.kb*520+this.kv*30)*dt;this.kb+=this.kv*dt;const kb=clamp(this.kb,-.3,1.4);
  let tw=long?-.50:-.08;const nt=s.nd>0?1:0;this.sw=damp(this.sw,nt,14,dt);const thr=s.thr<.42?s.thr/.42:-1,tk=thr>=0?sin(PI*Math.min(1,thr*1.15)):0;tw=lerp(tw,0,this.w);tw=lerp(tw,-.75,this.sw);if(thr>=0)tw=lerp(-.75,.55,ease(clamp(thr*2.2,0,1)))*(1-ease(clamp(thr*2-1,0,1)))+tw*ease(clamp(thr*2-1,0,1));
  const hq=q[0],hyw=Math.atan2(2*(hq.w*hq.y+hq.x*hq.z),1-2*(hq.x*hq.x+hq.y*hq.y)),pt=(.05+.09*this.rn+c*.10+.10*this.w+(kneel?.30:0)*this.w)-s.hz*.8-kb*.03,tr=wrap(tw-hyw);for(let i=1;i<4;i++)q[i].slerp(eu(AQ[3],pt/3,tr/3,s.hx*.3),i<4?.88:1);
  this.fingers(P);
  // ---- over an obstacle
  if(vlt>=0){const t=vlt,u=sin(PI*clamp(t,0,1));this.hip(P,0,H0+u*.62*W-.10*W*u,.05*W);q[0].premultiply(AQ[3].setFromAxisAngle(QX,.45*u));for(let k=0;k<2;k++){const d=k?.10:0,e=sin(PI*clamp(t*1.15-d,0,1));FT[k].set((k?-.10:.12)*W,this.am+e*.98*W,lerp(k?-.10:.18,k?.10:-.02,t)*W+e*.02);KP[k].set(k?-.5:.7,.3,1);eu(AQ[3],.5*e,0,0);FQ[k].copy(AQ[3])}}
  this.run(P,6);let kickU=0;if((s.act==='open'&&s.kick)||s.act==='kickbar'){const t=s.ak;kickU=sst(.05,.35,t)*(1-sst(.62,1,t));const e=sst(.25,.42,t)*(1-sst(.5,.7,t));AV[4].set(-.04*W,lerp(.62,.86,e)*W,lerp(.22,.72,e)*W);FT[1].lerp(AV[4],kickU);KP[1].lerp(AV[5].set(-.4,1,.6),kickU);FQ[1].slerp(eu(AQ[3],-1.25,0,0),kickU)}
  this.turn(P,'neck',eu(AQ[3],.10+pt*.3,tw*.35+tr*0,0));this.run(P,6);const look=s.act==='defuse'||s.act==='charge'?.55:0;this.turn(P,'head',eu(AQ[3],lerp(.10,.03,this.rn)+look*this.w-s.hz*.5,lerp(long?-.06:0,0,this.w),long?.17*(1-this.rn)*(1-this.w):0));
  this.run(P);for(let k=0;k<2;k++){const S=k?'R':'L';R.reach(q,S,'l',FT[k],KP[k],1);R.foot(q,S,FQ[k],1);if(k&&long)q[BI.Rtoe].setFromAxisAngle(QX,-c*(1-mv)*.55)}
  this.arms(P,dt,{gun,gp,long,kb,c,mv,vlt,thr,tk,W,kneel});this.soft(P,dt);this.apply(P);this.place()}
 // ---- arms: the gun has a place, the hands go to the gun
 arms(P,dt,{gun,gp,long,kb,c,vlt,thr,tk,W,kneel}){const s=this.s,R=this.rig,q=P.q,rs=R.P[BI.Ruarm],ls=R.P[BI.Luarm],hd=R.P[BI.head],hp=R.P[0],B=this.wp,Q=this.wq,bob=sin(this.ph*TAU*2)*.008*this.mv,sway=sin(this.tm*1.3)*.004;
  const ch=R.P[BI.sp3];if(long){B.set(rs.x+.060*W,rs.y-.035*W+bob+sway,rs.z+.375*W-kb*.045);eu(Q,-kb*.055+sway,0,0)}else{B.set(-.015*W,rs.y+.005*W+bob+sway,.47*W+ch.z*.6-kb*.03);eu(Q,-kb*.16,0,0)}
  const rn=this.rn;if(rn>.01){const u=ease(rn);AV[0].set(long?-.10*W:-.07*W,ch.y-.07*W+bob*2.2,ch.z+(long?.25:.30)*W);B.lerp(AV[0],u);Q.slerp(eu(AQ[4],.46,long?.62:.35,long?.12:0),u)}
  // hands busy: the gun hangs on its strap
  const w=this.w;if(w>.01){AV[0].set(.03*W,hp.y+.17*W,ch.z+.17*W);eu(AQ[4],.85,1.15,.2);if(!long){AV[0].set(-.18*W,hp.y+.02*W,hp.z+.05*W);eu(AQ[4],1.45,0,0)}B.lerp(AV[0],w);Q.slerp(AQ[4],w)}
  if(vlt>=0){const u=sin(PI*clamp(vlt,0,1));B.lerp(AV[0].set(-.24*W,ch.y+.02*W,ch.z+.20*W),u);Q.slerp(eu(AQ[4],-.5,.25,0),u)}
  // ---- filling the gun
  let rl=-1,HL=null,mgv=1;const M=this.gun(gun).m.material.uniforms;M.uMg.value.set(0,0,0,1);let sl=0;
  if(s.rl>0){rl=clamp(1-s.rl/s.rlT,0,1);const u=sst(0,.12,rl)*(1-sst(.88,1,rl));if(gun!=='shot'){B.y-=.035*W*u;B.z-=.05*W*u;Q.multiply(eu(AQ[4],-.30*u,.10*u,(long?-.42:-.25)*u));
     const bl=AV[1].set(.15*W,hp.y+.10*W,hp.z+.14*W).sub(B).applyQuaternion(AQ[5].copy(Q).invert()),m=gp.mg,d=[m[0]*1.0,m[1]-.17,m[2]-.02],L=gp.L;HL=K3([[0,...L],[.14,...m],[.20,...m],[.32,...d],[.44,bl.x,bl.y,bl.z],[.54,bl.x,bl.y,bl.z],[.68,...d],[.77,...m],[.80,m[0],m[1]+.012,m[2]],[.90,...L],[1,...L]],rl);if(rl>.20&&rl<.77){const x=HL[0]-m[0],y=HL[1]-m[1],z=HL[2]-m[2];mgv=rl>.44&&rl<.50?0:1;M.uMg.value.set(mgv?x:0,mgv?y:0,mgv?z:0,mgv)}sl=gp.sd*sst(.80,.85,rl)*(1-sst(.88,.90,rl))}
   else{B.y-=.05*W;B.z-=.04*W;Q.multiply(eu(AQ[4],-.18,.06,-.50));const bl=AV[1].set(.13*W,hp.y+.11*W,hp.z+.15*W).sub(B).applyQuaternion(AQ[5].copy(Q).invert());HL=K3([[0,...gp.mg],[.12,...gp.mg],[.45,bl.x,bl.y,bl.z],[.55,bl.x,bl.y,bl.z],[.88,gp.mg[0],gp.mg[1]-.03,gp.mg[2]],[1,...gp.mg]],rl)}}
  const pump=gun==='shot'&&s.shot<.62?sst(.16,.28,s.shot)*(1-sst(.34,.50,s.shot)):0;if(gun==='shot')sl=pump*gp.sd;else if(!rl||rl<0)sl=gp.sd*Math.max(0,1-s.shot*16);M.uSl.value=sl;
  // ---- both hands
  const side=AV[2].set(1,0,0).applyQuaternion(Q),up=AV[3].set(0,1,0).applyQuaternion(Q),fw=AV[4].set(0,0,1).applyQuaternion(Q);let kr=1-w,kl=1-w;
  const gc=AV[5].set(0,-.047,-.014).applyQuaternion(Q).add(B),dR=AV[6].copy(fw).addScaledVector(up,.34).normalize();AV[7].copy(gc).addScaledVector(dR,-.080*W).addScaledVector(side,-.030*W);
  const ndl=Math.max(this.sw,thr>=0?1:0);
  if(ndl>.01){// a throw: the left hand keeps the gun, the right one throws
   AV[0].set(.12*W,ch.y-.10*W,ch.z+.24*W);eu(AQ[4],.55,.25,.3);B.lerp(AV[0],ndl);Q.slerp(AQ[4],ndl);side.set(1,0,0).applyQuaternion(Q);up.set(0,1,0).applyQuaternion(Q);fw.set(0,0,1).applyQuaternion(Q);const bk=[-.36*W,rs.y+.13*W,rs.z-.24*W],fr=[-.02*W,rs.y+.02*W,rs.z+.60*W],dn=[.06*W,rs.y-.34*W,rs.z+.40*W];const t=thr<0?0:clamp(thr*1.0,0,1),X=K3([[0,...bk],[.12,...bk],[.42,...fr],[.70,...dn],[1,rs.x+.03,rs.y-.2*W,rs.z+.3*W]],t);AV[8].set(X[0],X[1]+(t>.12&&t<.42?.10*W*sin((t-.12)/.3*PI):0),X[2]);AV[7].lerp(AV[8],ndl);dR.lerp(AV[9].set(.15,lerp(.95,.1,sst(.1,.5,t)),lerp(.1,1,sst(.1,.5,t))),ndl).normalize();this.hr=AV[7]}
  const nR=AV[9].copy(side);if(w>.01&&!kneel||w>.01){const t=this.tm*7.5,k=s.act,hy=k==='defuse'?.52*W:k==='charge'?.95*W:k==='open'?1.08*W:1.28*W,z=k==='open'||k==='kickbar'?.34*W:.44*W;const st=k==='bar'||k==='heavy'?Math.max(0,sin(t)):0;AV[8].set(-.13*W+(k==='bar'?.05*W*sin(this.tm*1.9):0),hy+st*.16*W+(k==='defuse'?.02*W*sin(t*1.7):0),z-st*.10*W);AV[7].lerp(AV[8],w);dR.lerp(AV[8].set(.25,.45,1),w).normalize();nR.lerp(AV[8].set(.5,-.6,-.1),w).normalize()}
  R.reach(q,'R','a',AV[7],AV[8].set(-.75,-.95,-.25),1);R.hand(q,'R',dR,nR,1);this.pt=1;
  const L=HL||gp.L,tl=AV[5].set(L[0],L[1],L[2]);if(gun==='shot'&&!HL)tl.z-=sl;tl.applyQuaternion(Q).add(B);const dL=AV[6],nL=AV[10],pal=gp.up||(HL&&rl>.1&&rl<.9)?1:0;if(pal){dL.copy(fw).multiplyScalar(.92).addScaledVector(side,-.36).addScaledVector(up,.10);nL.copy(up);if(HL){dL.addScaledVector(up,.4);nL.addScaledVector(side,-.6)}}else if(long){dL.copy(fw).addScaledVector(up,.34).addScaledVector(side,-.18);nL.copy(side).multiplyScalar(-1).addScaledVector(fw,-.12)}else{dL.copy(fw).addScaledVector(up,.20).addScaledVector(side,-.25);nL.copy(side).multiplyScalar(-1)}dL.normalize();nL.normalize();
  tl.addScaledVector(dL,-.082*W).addScaledVector(nL,-.034*W);if(!long&&!HL)tl.addScaledVector(side,.016*W);
  if(vlt>=0){const u=1-sst(.45,.75,vlt);tl.lerp(AV[8].set(.24*W,hp.y+.02*W,hp.z+.30*W),u);nL.lerp(AV[8].set(0,-1,0),u).normalize()}
  if(w>.01){const t=this.tm*7.5,k=s.act,hy=k==='defuse'?.50*W:k==='charge'?.98*W:k==='open'?1.12*W:1.30*W,z=k==='open'?lerp(.30,.60,sin(PI*clamp(s.ak,0,1)))*W:.45*W;AV[8].set((k==='open'?.06:.13)*W,hy+(k==='defuse'?.02*W*sin(t*2.3+1):0),z);tl.lerp(AV[8],w);dL.lerp(AV[8].set(-.25,k==='open'?1:.45,.8),w).normalize();nL.lerp(AV[8].set(k==='open'?-.1:-.5,k==='open'?0:-.6,k==='open'?1:-.1),w).normalize()}
  if(s.fl>.35&&w<.5){const u=sst(.35,.7,s.fl);tl.lerp(AV[8].set(hd.x+.03*W,hd.y+.06*W,hd.z+.19*W),u);dL.lerp(AV[8].set(-.8,.6,.1),u).normalize();nL.lerp(AV[8].set(0,-.1,-1),u).normalize()}
  R.reach(q,'L','a',tl,AV[8].set(.72,-1,-.15),1);R.hand(q,'L',dL,nL,1);this.grip[0]=lerp(HL?.62:.78,.35,w);this.grip[1]=lerp(.86,.45,w)}
 place(){const s=this.s,yq=AQ[12].setFromAxisAngle(QY,this.g.rotation.y);const G=this.gun(s.gun),m=G.m;let ch=0;for(const k in this.G){const g=this.G[k],on=k===s.gun;if(g.on!==on){g.on=on;ch=1}}if(ch)this.vis(this.op);if(this.op<.02)return;if(this.rc&&!G.rc){G.rc=1;m.material.uniforms.uRim.value.set(...this.rc)}
  if(this.drop){const d=this.drop,p=G.p;G.m.matrix.compose(p,G.q,ONE1)}else{G.p.copy(this.wp).applyQuaternion(yq).add(this.g.position);G.q.multiplyQuaternions(yq,this.wq);m.matrix.compose(G.p,G.q,ONE1)}m.matrixWorld.copy(m.matrix);m.matrixWorldNeedsUpdate=false;G.sh.matrix.copy(m.matrix);G.sh.matrixWorld.copy(m.matrix);
  this.g.updateMatrixWorld(true);if(MAP&&MAP.air){const a=MAP.air(this.g.position.x,this.g.position.z,this.al_||(this.al_={})),u=this.sm.material.uniforms.uSd.value,y=Math.max(.45,a.y);let x=a.x/y,z=a.z/y;const l=hyp(x,z);if(l>.8){x*=.8/l;z*=.8/l}u.x=lerp(u.x,x,.15);u.y=lerp(u.y,z,.15)}this.sm.material.uniforms.uSk.value=this.op}
 muz(o){const gp=GP[this.s.gun],G=this.gun(this.s.gun);return(o||V3()).set(0,gp.my,gp.mz).applyQuaternion(G.q).add(G.p)}
 // ---- going down: the recorded fall, turned to where the bullet flew
 fall(dt){const s=this.s,P=P1,c=CLIP[this.dc||'slip'];this.dd+=dt;const F=FALL[this.dc],t=Math.min(1,this.dd/F.T),yaw=PI/2-this.da,y0=this.g.rotation.y;this.g.rotation.y=y0+wrap(yaw-y0)*(1-Math.exp(-9*dt));sample(c,lerp(F.a,F.b,t<1?1-Math.pow(1-t,1.25):1),P);if(this.f0==null||this.dd<=dt)this.f0=[P.p.x,P.p.z];P.p.x-=this.f0[0];P.p.z-=this.f0[1];this.grip[0]=.35;this.grip[1]=.4;this.fingers(P);this.soft(P,dt);this.apply(P);
  const d=this.drop;if(d){const G=this.gun(d.k),p=G.p;if(d.on){d.vy-=9.5*dt;p.x+=d.vx*dt;p.y+=d.vy*dt;p.z+=d.vz*dt;AQ[0].setFromAxisAngle(AV[0].set(.3,1,.2).normalize(),d.w*dt);G.q.premultiply(AQ[0]);if(p.y<.05){p.y=.045;if(Math.abs(d.vy)>1.2){d.vy=-d.vy*.28;d.vx*=.5;d.vz*=.5;d.w*=.5;d.hit=1}else{d.on=0}const a=Math.atan2(2*(G.q.w*G.q.y+G.q.x*G.q.z),1-2*(G.q.x*G.q.x+G.q.y*G.q.y));eu(AQ[1],0,a,PI/2*.96);d.to=AQ[1].clone()}}if(d.to)G.q.slerp(d.to,1-Math.exp(-16*dt))}this.place()}
 soft(P,dt){const q=P.q,S=this.S1;if(!S||!(dt>0)){if(!S)this.S1={l:q.map(x=>x.clone()),o:q.map(()=>new T3.Quaternion()),p:P.p.clone(),op:V3(),k:0,T:.24};return}if(S.k>0)S.k=Math.max(0,S.k-dt/S.T);let k=S.k*S.k*(3-2*S.k),mx=0;const a=AQ[0],b=AQ[1],go=()=>{for(const i of SOFTB)if(k>0){a.identity().slerp(S.o[i],k);b.copy(q[i]);q[i].multiplyQuaternions(a,b)}if(k>0)P.p.addScaledVector(S.op,k)};
  for(const i of SOFTB){a.identity().slerp(S.o[i],k);b.multiplyQuaternions(a,q[i]);const d=Math.abs(b.dot(S.l[i]));if(d<1){const e=2*Math.acos(d);if(e>mx)mx=e}}const hp=hyp(P.p.x+S.op.x*k-S.p.x,P.p.y+S.op.y*k-S.p.y,P.p.z+S.op.z*k-S.p.z),f=Math.max(1,dt*60);if(mx>.42*f||hp>.09*f){for(const i of SOFTB){const o=S.o[i].copy(S.l[i]).multiply(b.copy(q[i]).invert());if(o.w<0)o.set(-o.x,-o.y,-o.z,-o.w)}S.op.subVectors(S.p,P.p);S.k=1;S.T=mx>1.4?.26:.18;k=.96}
  go();for(const i of SOFTB)S.l[i].copy(q[i]);S.p.copy(P.p)}
 apply(P){const B=this.bones;for(let i=0;i<NB;i++)B[i].quaternion.copy(P.q[i]);const v=AV[0].copy(P.p).multiplyScalar(this.lm);v.y+=this.am;B[0].position.copy(v).sub(AV[1].copy(this.ho).applyQuaternion(P.q[0]))}
 lod(near){const g=near?this.d.g:this.d.z;if(this.m.geometry!==g)this.m.geometry=g}
 dispose(){this.g.removeFromParent();this.sm.removeFromParent();const f=m=>{const i=WMQ.indexOf(m);if(i>=0)WMQ.splice(i,1);m.dispose()};f(this.mt);this.sm.material.dispose();for(const k in this.G){const G=this.G[k];G.m.removeFromParent();G.sh.removeFromParent();f(G.m.material);G.sh.material.dispose()}this.sk.dispose()}
}
const ONE1=V3(1,1,1),SOFTB=BONES.map((n,i)=>/fg|in[AB]|th[AB]/.test(n)?-1:i).filter(i=>i>=0),FALL={slip:{a:.05,b:1,T:.95},dive:{a:.05,b:1,T:1.05}};
async function mkFighter(id,o){const[d]=await Promise.all([manData(id),gunData()]);return new Fighter(d,o)}
