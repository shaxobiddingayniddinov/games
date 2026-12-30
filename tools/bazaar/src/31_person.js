// ================= SPORT CLOTHES: painted by code on one picture. places as in the body builder =================
const XN=['blink','smile','joy','push','sad','wow'];
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const mixc=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const lum=a=>{const v=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16));return(v[0]*.3+v[1]*.59+v[2]*.11)/255};
let NOISE=null;function noiseC(){if(NOISE)return NOISE;const c=cv(128),x=c.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<128*128;i++){const v=118+Math.random()*20;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);return NOISE=c}
// k: c1 main, c2 second, c3 small lines, pat pattern, num number, set clothes
function paintKit(k,S=1024){const c=cv(S),x=c.getContext('2d'),R=(u,v,w,h,f)=>{x.fillStyle=f;x.fillRect(u*S,(1-v-h)*S,w*S,h*S)},{c1,c2,c3}=k,win=k.set=='win',dark=mixc(c1,'#000000',.35),low=k.c4||c2,ink=lum(c1)>.55?mixc(c2,'#000000',lum(c2)>.55?.75:.1):lum(c2)>.35?c2:'#ffffff';
x.fillStyle=c1;x.fillRect(0,0,S,S);
const Y=y=>.5+.5*(y+1.2)/7.8; // height on the body (10 cm) -> place
for(const s of[0,1]){const o=s*.5;x.save();x.beginPath();x.rect(o*S,0,.5*S,.5*S);x.clip();const P=(pts,f)=>{x.fillStyle=f;x.beginPath();pts.forEach(([u,y],i)=>x[i?'lineTo':'moveTo']((o+.25+(s?-1:1)*u/10)*S,(1-Y(y))*S));x.closePath();x.fill()},B=(y0,y1,f)=>R(o,Y(y0),.5,Y(y1)-Y(y0),f);
switch(k.pat){
case 1:P([[-3,5.6],[-3,3.9],[3,1.2],[3,2.9]],c2);P([[-3,3.75],[-3,3.6],[3,.9],[3,1.05]],c3);break; // sash
case 2:for(let i=-4;i<4;i+=2)P([[i*.42-.02,-2],[i*.42+.42,-2],[i*.42+.42,8],[i*.42-.02,8]],c2);break; // stripes
case 3:B(-2,2.2,c2);B(2.2,2.34,c3);P([[-3,2.3],[0,3.4],[3,2.3]],c2);break; // two halves with a peak
case 4:B(3.1,4.5,c2);B(4.5,4.6,c3);B(3,3.1,c3);break; // band
case 5:for(let i=0;i<9;i++)P([[-3+i*.7,-2],[-2.8+i*.7,-2],[-.9+i*.7,7],[-1.1+i*.7,7]],mixc(c1,c2,.55));P([[-3,6.8],[-3,4.9],[-1.3,5.6],[-.8,6.8]],c2);P([[3,6.8],[3,4.9],[1.3,5.6],[.8,6.8]],c2);break; // shoulders
case 6:{const g=x.createLinearGradient(0,0,0,.5*S);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(o*S,0,.5*S,.5*S);for(let i=0;i<22;i++){const a=(i*37%22)/22,b=(i*13%9)/9;P([[-2.4+a*4.8,b*5-.5],[-2+a*4.8,b*5-.1],[-2.2+a*4.8,b*5+.5]],mixc(c2,c3,.6))}break} // pieces
}
if(!win)P([[-2.6,-2],[-1.75,-2],[-1.55,3.3],[-2.6,3.6]],win?dark:mixc(c1,c2,.85));if(!win)P([[2.6,-2],[1.75,-2],[1.55,3.3],[2.6,3.6]],win?dark:mixc(c1,c2,.85));
x.fillStyle=x.strokeStyle=ink;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
if(k.num!=null){x.save();x.translate((o+.25)*S,(1-Y(s?3.75:4.35))*S);const z=(s?.128:.062)*S;x.font=`800 ${z}px ${FNT}`;x.lineWidth=z*.12;x.strokeStyle=lum(ink)>.5?mixc(c1,'#000000',.55):'#ffffff';x.strokeText(k.num,s?0:.052*S,0);x.fillText(k.num,s?0:.052*S,0);if(s&&k.name){x.font=`700 ${.028*S}px ${FNT}`;x.fillText(k.name.slice(0,12).toUpperCase(),0,-.093*S)}x.restore()}
if(win&&!s){R(o+.249,.5,.003,.5,'#1b1d22');for(const u of[-1,1])P([[u*.55,1.9],[u*1.25,1.5],[u*1.25,1.42],[u*.55,1.82]],'#1b1d22')}
if(win){B(6,7,mixc(c1,'#000000',.25));for(let y=-1;y<6;y+=.82)B(y,y+.05,mixc(c1,'#000000',.18))}else{B(-1.2,.55,mixc(c1,c2,.9));B(.55,.62,c3)}
x.restore()}
// sleeves
for(const s of[0,1]){const u=s*.25;R(u,.25,.25,.25,win?c2:k.pat==5||k.pat==3?c2:c1);R(u+.115,.25,.02,.25,win?c1:c3);if(win){R(u,.25,.25,.018,'#1b1d22');for(let i=1;i<6;i++)R(u,.25+i*.042,.25,.0025,mixc(c2,'#000000',.2))}else{R(u,.386,.25,.012,c3);R(u,.25,.25,.012,c2)}}
// legs: the outer side is in the middle
for(const s of[0,1]){const u=.5+s*.25;R(u,0,.25,.5,win?k.c4||'#24272e':low);R(u+.112,0,.026,.5,win?c2:c1);R(u+.112,0,.004,.5,c3);R(u+.134,0,.004,.5,c3);if(win){R(u+.02,.27,.21,.05,mixc(k.c4||'#24272e','#ffffff',.08));R(u,0,.25,.02,'#111317')}else for(const v of[.318,.247])R(u,v,.25,.006,c1);if(k.num!=null&&s&&!win){x.fillStyle=lum(low)>.55?mixc(c1,'#000000',.3):'#ffffff';x.font=`800 ${.032*S}px ${FNT}`;x.textAlign='center';x.save();x.translate((u+.165)*S,(1-.36)*S);x.scale(-1,1);x.fillText(k.num,0,0);x.restore()}}
// socks, gloves
R(0,0,.125,.25,k.set=='foot'?c1:k.set=='cas'?mixc(low,'#000000',.3):'#f3f3f1');R(0,.2,.125,.012,c2);R(0,.18,.125,.008,c2);R(.125,0,.125,.25,'#1d2027');R(.125,.19,.125,.06,c1);R(.165,.06,.045,.09,mixc(c1,'#1d2027',.35));
// shoes or boots
if(win){R(.25,0,.25,.25,'#2a2d34');R(.25,0,.25,.038,'#f0efe9');R(.25,.038,.25,.006,c1);R(.355,.09,.04,.16,'#15171b');for(let i=0;i<8;i++)R(.358,.1+i*.018,.034,.004,'#d8d8d2');R(.25,.2,.25,.018,c1);R(.25,.232,.25,.018,'#0f1114');R(.27,.06,.05,.05,c1);R(.43,.06,.05,.05,c1)}
else{const s0=k.shoe||'#f4f4f2',G=(a,f)=>{x.fillStyle=f;x.beginPath();a.forEach(([u,v],i)=>x[i?'lineTo':'moveTo']((.25+u*.25)*S,(.75+v*.25)*S));x.closePath();x.fill()};R(.25,0,.25,.25,s0);
G([[0,0],[1,0],[1,.27],[0,.27]],'#2c2f36');for(let i=0;i<14;i++)G([[.26+i*.052,.02],[.285+i*.052,.02],[.27+i*.052,.26],[.245+i*.052,.26]],c1);
G([[.03,.31],[.2,.27],[.26,.5],[.2,.62]],mixc(s0,'#22252b',.75));G([[.97,.31],[.8,.27],[.74,.5],[.8,.62]],mixc(s0,'#22252b',.75)); // heel
G([[.16,.62],[.36,.52],[.38,.57],[.2,.74]],c1);G([[.84,.62],[.64,.52],[.62,.57],[.8,.74]],c1);G([[.2,.76],[.37,.6],[.385,.63],[.23,.82]],c2);G([[.8,.76],[.63,.6],[.615,.63],[.77,.82]],c2);
G([[.24,.86],[.5,.78],[.76,.86],[.66,.98],[.5,1],[.34,.98]],mixc(s0,c1,.5));G([[.4,.46],[.6,.46],[.57,.78],[.43,.78]],mixc(s0,'#000000',.12));for(let i=0;i<6;i++)G([[.41,.5+i*.045],[.59,.515+i*.045],[.59,.53+i*.045],[.41,.515+i*.045]],i%2?'#ffffff':c2);
G([[.02,.29],[.05,.3],[.36,1],[.3,1]],'#ffffff');G([[.98,.29],[.95,.3],[.64,1],[.7,1]],'#ffffff')}
x.globalCompositeOperation='overlay';x.globalAlpha=.5;x.fillStyle=x.createPattern(noiseC(),'repeat');x.fillRect(0,0,S,S);x.globalAlpha=1;x.globalCompositeOperation='source-over';
const t=new THREE.CanvasTexture(c);t.colorSpace='srgb';t.anisotropy=4;return t}
// ---- folds of cloth, as a normal map in the same places
let FOLD=null;function foldTex(){if(FOLD)return FOLD;const n=512,H=new Float32Array(n*n),g=mulberry(7),W=[];for(let i=0;i<60;i++){W.push([g()*n,g()*n,(g()-.5)*1.2+(g()<.5?.9:-.9),20+g()*60,3+g()*7,.4+g()])}
const vn=(x,y,p)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,h=(a,b)=>{let t=((a%p+p)%p)*374761393+((b%p+p)%p)*668265263;t=(t^(t>>>13))*1274126177;return((t^(t>>>16))>>>0)/4294967296},s=t=>t*t*(3-2*t),a=s(fx),b=s(fy);return(h(xi,yi)*(1-a)+h(xi+1,yi)*a)*(1-b)+(h(xi,yi+1)*(1-a)+h(xi+1,yi+1)*a)*b};
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,w=vn(u*8,v*8,8)*2+vn(u*16+3,v*16,16),r=vn(u*9+w*.9,v*4+w*.6,64),q=vn(u*20+w*.6,v*10+w*.8+9,64);H[y*n+x]=Math.sin(r*9)*.55+Math.sin(q*8)*.22+vn(u*128,v*128,128)*.05}
const c=cv(n),X=c.getContext('2d'),d=X.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n],b=H[((y+1)%n)*n+x]-H[((y+n-1)%n)*n+x],s=2.6,l=Math.hypot(a*s,b*s,1),i=(y*n+x)*4;d.data[i]=(-a*s/l*.5+.5)*255;d.data[i+1]=(b*s/l*.5+.5)*255;d.data[i+2]=(1/l*.5+.5)*255;d.data[i+3]=255}
X.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return FOLD=t}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---- faces move: six looks as small steps of the head points
function addLooks(G,D,parts,hair){const n=G.A.attributes.position.count,b=D.b;if(G.A.attributes.x0)return;XN.forEach((e,k)=>{const a=new Int8Array(n*4);if(hair){const s=b.g('hair.'+e);for(let i=0;i<n;i++)for(let j=0;j<3;j++)a[i*4+j]=s[i*3+j]}else for(const [q,,o] of parts){const s=b.g(q+'.'+e);if(s)for(let i=0;i<s.length/3;i++)for(let j=0;j<3;j++)a[(o+i)*4+j]=s[i*3+j]}const at=new THREE.BufferAttribute(a,4,true);G.A.setAttribute('x'+k,at);G.Z.setAttribute('x'+k,at)})}
const LOOKV='attribute vec4 x0,x1,x2,x3,x4,x5;uniform float uX[6];\n',LOOKP='transformed+=(x0.xyz*uX[0]+x1.xyz*uX[1]+x2.xyz*uX[2]+x3.xyz*uX[3]+x4.xyz*uX[4]+x5.xyz*uX[5])*.05;\n';
function hookMat(m,o){m.userData.u=o.u;const ob=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{ob&&ob.call(m,s,r);Object.assign(s.uniforms,o.u);if(o.look){s.vertexShader=LOOKV+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+LOOKP)}if(o.frag)s.fragmentShader=o.frag(s.fragmentShader)};const k=o.key;m.customProgramCacheKey=()=>k;return m}
function skinMat(D,X){const m=new THREE.MeshStandardMaterial({map:D.s,roughness:.56,metalness:0});return hookMat(m,{u:{uX:{value:X}},look:1,key:'skin1'+(typeof fogKey=='string'?fogKey:''),frag:f=>f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nbool eye=vMapUv.x>.5&&vMapUv.x<.75&&vMapUv.y>.25&&vMapUv.y<.5;if(eye)roughnessFactor=.08;else{float sh=smoothstep(.25,.8,dot(diffuseColor.rgb,vec3(.33)));roughnessFactor=mix(.62,.5,sh);}').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
if(!eye){float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
#if NUM_DIR_LIGHTS>0
float nl=dot(normal,directionalLights[0].direction);float wrap=smoothstep(-.45,.35,nl)*(1.-smoothstep(.0,.55,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.28,.16)*directionalLights[0].color*wrap*.075;
#endif
reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.55,.4)*pow(1.-nv,3.)*.16;}`)})}
function hairMat(D,X){const m=new THREE.MeshStandardMaterial({map:D.h,roughness:.7,metalness:0,side:2,alphaTest:.42});return hookMat(m,{u:{uX:{value:X}},look:1,key:'hair1'+(typeof fogKey=='string'?fogKey:''),frag:f=>f.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{vec3 V=normalize(vViewPosition),T=normalize(cross(normal,vec3(.2,1.,.1)));T=normalize(cross(T,normal));vec3 H=normalize(V+directionalLights[0].direction);float th=dot(T,H),sn=sqrt(max(0.,1.-th*th));float br=step(.25,vMapUv.y);reflectedLight.directSpecular+=directionalLights[0].color*(diffuseColor.rgb+.04)*pow(sn,90.)*.10*br*max(0.,dot(normal,directionalLights[0].direction)+.3);}
#endif`)})}
// ================= HELP FOR BONES: aim, bend, hold (used by all people) =================
const _q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_m1=new THREE.Matrix4(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_v3=new THREE.Vector3(),_v4=new THREE.Vector3();
// a turn that has d as its first axis and n as its third
const frameQ=(o,d,n)=>{_v1.copy(d).normalize();_v3.copy(n).addScaledVector(_v1,-n.dot(_v1)).normalize();_v2.crossVectors(_v3,_v1);_m1.makeBasis(_v1,_v2,_v3);return o.setFromRotationMatrix(_m1)};
class Rig{ // J = joints at rest, par = parents. All bones are unturned at rest
constructor(J,par,I){this.J=J;this.par=par;this.I=I;const n=par.length;this.G=par.map(()=>new THREE.Quaternion());this.P=par.map(()=>new THREE.Vector3());this.o=J.map((j,i)=>par[i]<0?new THREE.Vector3(...j):new THREE.Vector3(j[0]-J[par[i]][0],j[1]-J[par[i]][1],j[2]-J[par[i]][2]));
const D=(a,b)=>new THREE.Vector3(J[I[b]][0]-J[I[a]][0],J[I[b]][1]-J[I[a]][1],J[I[b]][2]-J[I[a]][2]);this.L={};
for(const s of['L','R']){const u=D(s+'uarm',s+'farm'),f=D(s+'farm',s+'hand'),t=D(s+'thigh',s+'shin'),c=D(s+'shin',s+'foot'),h=D(s+'hand',s+'fgA'),th=D(s+'hand',s+'thA'),z=new THREE.Vector3(0,0,1),X=(d,n)=>frameQ(new THREE.Quaternion(),d,n).invert();
const na=new THREE.Vector3().crossVectors(u,z).normalize(),nl=new THREE.Vector3(1,0,0);const palm=new THREE.Vector3().crossVectors(h,th).normalize();if(s=='R')palm.negate();
this.L[s]={a:{i:I[s+'uarm'],j:I[s+'farm'],k:I[s+'hand'],l1:u.length(),l2:f.length(),q1:X(u,na),q2:X(f,na),d2:f.clone().normalize()},l:{i:I[s+'thigh'],j:I[s+'shin'],k:I[s+'foot'],l1:t.length(),l2:c.length(),q1:X(t,nl),q2:X(c,nl),d2:c.clone().normalize()},palm,hd:h.clone().normalize(),hq:X(h,palm)}}}
// places and turns of all bones from the local ones (q = quaternions, root = place of the hips)
run(q,root,upto){const n=upto||this.par.length;for(let i=0;i<n;i++){const p=this.par[i];if(p<0){this.G[i].copy(q[i]);this.P[i].copy(root)}else{this.G[i].multiplyQuaternions(this.G[p],q[i]);this.P[i].copy(this.o[i]).applyQuaternion(this.G[p]).add(this.P[p])}}}
// two bones reach a point. pole = the side where the elbow or knee goes. k = how much
reach(q,s,kind,to,pole,k=1){const C=this.L[s][kind],i=C.i,p=this.par[i],S=this.P[i],a=C.l1,b=C.l2;_v4.subVectors(to,S);let d=_v4.length();const D=Math.min(Math.max(d,Math.abs(a-b)+.01),(a+b)*.998);_v4.multiplyScalar(1/(d||1));const c=(a*a+D*D-b*b)/(2*a*D),h=a*Math.sqrt(Math.max(0,1-c*c));const e=new THREE.Vector3().copy(pole).addScaledVector(_v4,-pole.dot(_v4)).normalize();this.calm(s+kind,e,_v4);const E=new THREE.Vector3().copy(_v4).multiplyScalar(c*a).addScaledVector(e,h),F=new THREE.Vector3().copy(_v4).multiplyScalar(D).sub(E),nn=new THREE.Vector3().crossVectors(E,F);if(nn.lengthSq()<1e-8)nn.crossVectors(e,_v4).negate();
if(kind=='l'&&0)nn.negate();const g1=frameQ(new THREE.Quaternion(),E,nn).multiply(C.q1),g2=frameQ(new THREE.Quaternion(),F,nn).multiply(C.q2);const l1=_q1.copy(this.G[p]).invert().multiply(g1),l2=_q2.copy(g1).invert().multiply(g2);
if(k<1){q[i].slerp(l1,k);q[C.j].slerp(l2,k)}else{q[i].copy(l1);q[C.j].copy(l2)}this.G[i].multiplyQuaternions(this.G[p],q[i]);this.G[C.j].multiplyQuaternions(this.G[i],q[C.j]);this.P[C.j].copy(this.o[C.j]).applyQuaternion(this.G[i]).add(this.P[i]);this.P[C.k].copy(this.o[C.k]).applyQuaternion(this.G[C.j]).add(this.P[C.j])}
// elbows and knees never jump to the other side at once: they turn there. tick() starts a new moment
fr=0;
 tick(dt){this.fr++;this.lm=Math.min(.6,dt*13);for(const k in this.cc)this.cc[k]=0}
calm(k,e,ax){if(!this.lm)return;const C=this.cc||(this.cc={}),M=this.cm||(this.cm={}),n=k+(C[k]=(C[k]||0)+1),o=M[n];if(o){o.addScaledVector(ax,-o.dot(ax));if(o.lengthSq()>1e-3){o.normalize();const an=Math.atan2(_v3.crossVectors(o,e).dot(ax),o.dot(e));if(Math.abs(an)>this.lm)e.copy(o).applyAxisAngle(ax,Math.sign(an)*this.lm)}o.copy(e)}else M[n]=e.clone()}
// the hand looks with its fingers to d and with its palm to n
hand(q,s,d,n,k=1){const H=this.L[s],C=H.a;_q3.copy(frameQ(_q1,d,n)).multiply(H.hq);const l=_q2.copy(this.G[C.j]).invert().multiply(_q3);if(k<1)l.copy(_q1.copy(q[C.k]).slerp(l,k));const t=l.x*C.d2.x+l.y*C.d2.y+l.z*C.d2.z,w=l.w,g=Math.hypot(t,w)||1;let an=2*Math.atan2(t/g,w/g);if(an>Math.PI)an-=2*Math.PI;if(an<-Math.PI)an+=2*Math.PI;{const W=this.tw||(this.tw={}),w0=W[s];if(w0&&this.fr-w0[1]<3){if(an-w0[0]>Math.PI)an-=2*Math.PI;else if(w0[0]-an>Math.PI)an+=2*Math.PI;if(Math.abs(an)>4.2)an-=Math.sign(an)*2*Math.PI}W[s]=[an,this.fr]}an*=.55;const tw=_q1.setFromAxisAngle(C.d2,an);q[C.j].multiply(tw);this.G[C.j].multiply(tw);q[C.k].copy(tw).invert().multiply(l);this.G[C.k].multiplyQuaternions(this.G[C.j],q[C.k])}
foot(q,s,g,k=1){const i=this.L[s].l.k,p=this.par[i];const l=_q2.copy(this.G[p]).invert().multiply(g);if(k<1)q[i].slerp(l,k);else q[i].copy(l)}}
// ================= A PERSON: bones, clips, looks =================
const CLIP={};let MOB=null;
async function loadMoves(){if(MOB)return;MOB=await loadBin(DIR+'p/moves.bin'+VER);for(const k in MOB.h.clips){const c=MOB.h.clips[k];CLIP[k]={n:c.n,fps:c.f||30,loop:c.l,dur:(c.n-1)/(c.f||30),q:MOB.g(k+'.q'),p:MOB.g(k+'.p'),ev:c.e||{},v:c.v||0}}mkMoves()}
const _a=new THREE.Quaternion(),_b=new THREE.Quaternion(),_v=new THREE.Vector3(),_w=new THREE.Vector3();
class Person{constructor(D,set,kit,o={}){this.D=D;this.set=set;const G=this.G=setGeo(D,set),B=BASE.h;G.use=(G.use||0)+1;D.use=(D.use||0)+1;this.g=new THREE.Group();this.bones=B.bones.map((n,i)=>{const b=new THREE.Bone();b.name=n;return b});const J=D.b.h.J;this.J=J;B.par.forEach((p,i)=>{const b=this.bones[i];if(p<0){b.position.set(...J[i]);this.g.add(b)}else{b.position.set(J[i][0]-J[p][0],J[i][1]-J[p][1],J[i][2]-J[p][2]);this.bones[p].add(b)}});
this.sk=new THREE.Skeleton(this.bones,J.map(j=>new THREE.Matrix4().makeTranslation(-j[0],-j[1],-j[2])));this.X=new Float32Array(6);addLooks(G.skin,D,G.skin.parts);addLooks(G.hair,D,null,1);
this.kit=kit;const cm=o.cloth||new THREE.MeshStandardMaterial({map:(kit.trv?paintTrip:paintKit)({...kit,set},o.tex||1024),normalMap:foldTex(),normalScale:new THREE.Vector2(.55,.55),roughness:set=='win'?.62:.78,metalness:0});this.mats=[skinMat(D,this.X),cm,hairMat(D,this.X)];
this.m=[G.skin,G.cloth,G.hair].map((g,i)=>{const m=new THREE.SkinnedMesh(g.A,this.mats[i]);m.frustumCulled=false;m.castShadow=i<2||!o.noHairShadow;m.receiveShadow=true;m.bind(this.sk,new THREE.Matrix4());this.g.add(m);return m});
{const a=J[BI.Lthigh],b=J[BI.Rthigh],c=J[BI.Lshin],d=J[BI.Lfoot],h=J[0];this.am=d[1];this.lm=Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])+Math.hypot(d[0]-c[0],d[1]-c[1],d[2]-c[2]);this.ho=V3((a[0]+b[0])/2-h[0],(a[1]+b[1])/2-h[1],(a[2]+b[2])/2-h[2])}this.fing();this.grip=[.28,.28];this.cur=null;this.old=null;this.fade=0;this.fd=.2;this.look={};this.blT=1+Math.random()*3;this.lod=0;this.add=null;this.hide=[];this.cap=0}
fing(){const J=this.J,G=this.G;/* where the fingers really point: from the knuckle to the middle of the finger tips. Every finger bends round its own knuckle, towards the palm */if(!G.fx){const g=G.skin.A,p=g.attributes.position,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,M={};for(let i=0;i<p.count;i++){let m=0,k=0;for(let c=0;c<4;c++)if(sw[i*4+c]>m){m=sw[i*4+c];k=si[i*4+c]}const q=M[k]||(M[k]=[0,0,0,0]);q[0]+=p.getX(i);q[1]+=p.getY(i);q[2]+=p.getZ(i);q[3]++}
 G.fx=['L','R'].map(s=>{const g=n=>V3(...J[BI[s+n]]),to=(n,m)=>{const q=M[BI[s+m]];return(q?V3(q[0]/q[3],q[1]/q[3],q[2]/q[3]):g(m)).sub(g(n)).normalize()},d=to('fgA','fgB'),e=to('inA','inB'),ac=g('fgA').sub(g('inA')).normalize(),pr=v=>V3().copy(ac).addScaledVector(v,-ac.dot(v)).normalize().multiplyScalar(s=='L'?1:-1),ax=pr(d),n=V3().crossVectors(ax,d).normalize(),td=to('thA','thB');return{ax,ix:pr(e),tx:V3().crossVectors(td,V3().copy(n).multiplyScalar(.6).addScaledVector(d,.85)).normalize()}})}this.fx=G.fx}
fingers(P){for(let s=0;s<2;s++){const g=Math.min(1,this.grip[s]),f=this.fx[s],S=s?'R':'L',r=(n,a,ax)=>P.q[BI[S+n]].setFromAxisAngle(ax,a),i=this.pt&&this.pt==s+1?0:g;r('fgA',g*1.22,f.ax);r('fgB',g*1.52,f.ax);r('inA',i*1.16,f.ix);r('inB',i*1.50,f.ix);r('thA',g*.95,f.tx);r('thB',g*.9,f.tx)}}
bone(n){return this.bones[BI[n]]}
setLod(l){if(l==this.lod)return;this.lod=l;const G=[this.G.skin,this.G.cloth,this.G.hair];this.m.forEach((m,i)=>m.geometry=l?G[i].Z:G[i].A)}
// play a movement. t0 start, sp speed, f fade
play(n,o={}){const c=CLIP[n];if(!c)return;if(this.cur&&this.cur.n==n&&!o.re){this.cur.sp=o.sp??this.cur.sp;return}const m=this.cur&&!o.jump&&this.lpp?clipP(n,o.t||0,o.mir,this):null;if(this.cur){this.old=this.cur;this.fade=0;this.fd=o.f??.22}this.cur={n,c,t:o.t||0,sp:o.sp??1,loop:o.loop??c.loop,mir:o.mir||0,done:0,ox:0,oz:0};
// the new movement starts where the hips are now: the person does not slide, only the zero point moves
if(m){const dx=this.lpp.x-m.x,dz=this.lpp.z-m.z;if(o.keep){_v.set(dx*this.lm,0,dz*this.lm).applyQuaternion(this.g.quaternion);this.g.position.x+=_v.x;this.g.position.z+=_v.z;if(this.old){this.old.ox-=dx;this.old.oz-=dz}this.lpp.x-=dx;this.lpp.z-=dz;this.bones[0].position.x-=dx*this.lm;this.bones[0].position.z-=dz*this.lm;if(this.S1){this.S1.p.x-=dx;this.S1.p.z-=dz}}}}
// a jump of the picture: nothing to glide from
snap(){this.S1=null;this.old=null;this.rig&&(this.rig.cm=null)}
// any joint that would jump in one moment gets there softly in about a quarter of a second
soft(P,dt){const q=P.q,S=this.S1;if(!S||!(dt>0)){if(!S)this.S1={l:q.map(x=>x.clone()),o:q.map(()=>new THREE.Quaternion()),p:P.p.clone(),op:new THREE.Vector3(),k:0,T:.24};return}if(S.k>0)S.k=Math.max(0,S.k-dt/S.T);const M=this.MB||(this.MB=BASE.h.bones.map((n,i)=>/fg|in[AB]|th[AB]/.test(n)?-1:i).filter(i=>i>=0));let k=S.k*S.k*(3-2*S.k),mx=0;const go=()=>{for(const i of M){if(k>0){_a.identity().slerp(S.o[i],k);_b.copy(q[i]);q[i].multiplyQuaternions(_a,_b)}}if(k>0)P.p.addScaledVector(S.op,k)};
if(!this.tight){for(const i of M){_a.identity().slerp(S.o[i],k);_b.multiplyQuaternions(_a,q[i]);const d=Math.abs(_b.dot(S.l[i]));if(d<1){const a=2*Math.acos(d);if(a>mx)mx=a}}const hp=Math.hypot(P.p.x+S.op.x*k-S.p.x,P.p.y+S.op.y*k-S.p.y,P.p.z+S.op.z*k-S.p.z);const f=Math.max(1,dt*60);if(mx>.36*f||hp>.09*f){for(const i of M){const o=S.o[i].copy(S.l[i]).multiply(_b.copy(q[i]).invert());if(o.w<0)o.set(-o.x,-o.y,-o.z,-o.w)}S.op.subVectors(S.p,P.p);S.k=1;S.T=mx>1.4?.32:.24;k=.97}}
go();for(const i of M)S.l[i].copy(q[i]);S.p.copy(P.p)}
sample(c,t,out,mir){if(c.fn)return mvPose(this,c,t,out,mir);const n=c.n;let f=t*c.fps;if(f<0)f=0;let i=Math.floor(f),k=f-i;if(i>=n-1){i=n-2;k=1}const N=BASE.h.bones.length,q=c.q,p=c.p;for(let b=0;b<N;b++){const s=mir?MIR[b]:b,o=(i*N+s)*4,o2=o+N*4,Q=out.q[b];let ax=q[o],ay=q[o+1],az=q[o+2],aw=q[o+3],bx=q[o2],by=q[o2+1],bz=q[o2+2],bw=q[o2+3];if(ax*bx+ay*by+az*bz+aw*bw<0){bx=-bx;by=-by;bz=-bz;bw=-bw}Q.set(ax+(bx-ax)*k,ay+(by-ay)*k,az+(bz-az)*k,aw+(bw-aw)*k);if(mir){Q.y=-Q.y;Q.z=-Q.z}Q.normalize()}const o=i*3;out.p.set((p[o]+(p[o+3]-p[o])*k)/8192,(p[o+1]+(p[o+4]-p[o+1])*k)/8192,(p[o+2]+(p[o+5]-p[o+2])*k)/8192);if(mir)out.p.x=-out.p.x}
step(dt){const c=this.cur;if(!c)return;this.dtt=dt;this.rig&&this.rig.tick(dt);const adv=a=>{a.t+=dt*a.sp;if(a.loop){a.t%=a.c.dur;if(a.t<0)a.t+=a.c.dur}else if(a.t>=a.c.dur){a.t=a.c.dur;a.done=1}};adv(c);if(!P1)poseInit();this.sample(c.c,c.t,P1,c.mir);this.hands(dt,c.c.fn);P1.p.x+=c.ox;P1.p.z+=c.oz;if(this.old){this.fade+=dt/this.fd;if(this.fade>=1)this.old=null;else{adv(this.old);this.sample(this.old.c,this.old.t,P2,this.old.mir);P2.p.x+=this.old.ox;P2.p.z+=this.old.oz;const k=this.fade*this.fade*(3-2*this.fade);for(let i=0;i<P1.q.length;i++)P1.q[i].copy(_a.copy(P2.q[i]).slerp(P1.q[i],k));P1.p.lerpVectors(P2.p,_v.copy(P1.p),k)}}
(this.lpp||(this.lpp=new THREE.Vector3())).copy(P1.p);this.fingers(P1);if(this.add)this.add(P1,this);this.soft(P1,dt);if(this.sh)this.stepping(P1);this.apply(P1);if(this.stk)this.stick(P1,dt);this.face(dt)}
// fists of our own movements; a hand that holds something keeps it
hands(dt,on){if(!on&&!this.hg)return;const G=this.mvg;let ok=1;for(let s=0;s<2;s++){if(this.hs===s+1)continue;const w=on?Math.min(1,G[s]):.28;this.grip[s]+=(w-this.grip[s])*Math.min(1,dt*(on?18:8));if(Math.abs(this.grip[s]-w)>.02)ok=0}this.pt=on?G[0]>1.2?1:G[1]>1.2?2:0:0;this.hg=on||!ok?1:0}
apply(P){const B=this.bones;for(let i=0;i<B.length;i++)B[i].quaternion.copy(P.q[i]);_v.copy(P.p).multiplyScalar(this.lm);_v.y+=this.am;_w.copy(this.ho).applyQuaternion(P.q[0]);B[0].position.copy(_v).sub(_w)}
face(dt){const X=this.X;this.blT-=dt;let b=0;if(this.blT<.16){b=1-Math.abs(this.blT-.08)/.08;if(this.blT<0)this.blT=1.5+Math.random()*3.5}X[0]=Math.max(0,b);for(let i=1;i<6;i++){const w=this.look[XN[i]]||0;X[i]+=(w-X[i])*Math.min(1,dt*9)}}
feel(o){this.look=o||{}}
dispose(){this.g.removeFromParent();this.mats[0].dispose();this.mats[2].dispose();if(!this.shared){this.mats[1].map.dispose();this.mats[1].dispose()}this.sk.dispose();if(this.gone)return;this.gone=1;const G=this.G,D=this.D;/* the graphics card forgets what nobody wears; it is sent again when needed */if(--G.use<=0)for(const k of['skin','cloth','hair'])for(const q of['A','Z'])G[k][q].dispose();if(--D.use<=0)for(const m of[this.mats[0],this.mats[2]])for(const k of['map','normalMap','alphaMap','roughnessMap'])m[k]&&m[k].dispose()}}
let P1=null,P2=null,MIR=null;const _cp=new THREE.Vector3();function clipP(n,t,mir,a){const c=CLIP[n];if(c.fn){const Z=AZ||(AZ={q:BASE.h.bones.map(()=>new T3.Quaternion()),p:new T3.Vector3()});mvPose(a,c,t%c.dur,Z,mir);return _cp.copy(Z.p)}let f=Math.max(0,t*c.fps),i=Math.floor(f),k=f-i;if(i>=c.n-1){i=c.n-2;k=1}const p=c.p,o=i*3;return _cp.set((p[o]+(p[o+3]-p[o])*k)/8192*(mir?-1:1),(p[o+1]+(p[o+4]-p[o+1])*k)/8192,(p[o+2]+(p[o+5]-p[o+2])*k)/8192)}
function poseInit(){const N=BASE.h.bones,mk=()=>({q:N.map(()=>new THREE.Quaternion()),p:new THREE.Vector3()});P1=mk();P2=mk();MIR=N.map(n=>{const m=(n[0]=='L'?'R':n[0]=='R'?'L':'')+n.slice(1);return/^[LR][a-z]/.test(n)&&N.includes(m)?N.indexOf(m):N.indexOf(n)})}

