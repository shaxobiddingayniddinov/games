// ================= THE MAP: baked light, floor, walls, furniture, what we can see =================
const HM=1.6,WU={uT:{value:0},uMap:{value:new T3.Vector2(56,40)},uVis:{value:null},uVk:{value:1},uG:{value:new T3.Vector2(1,1)},uRm:{value:null},uAv:{value:null},uLp:{value:[0,1,2,3].map(()=>new T3.Vector4(0,-99,0,1))},uLc:{value:[0,1,2,3].map(()=>new T3.Vector3())},uSky:{value:new T3.Vector3(.55,.40,.42)},uExp:{value:1},uCut:{value:0},uSn:{value:0},uSh:{value:null},uShR:{value:new T3.Vector2(1,1)}};
const WGL=`uniform vec2 uMap,uG;uniform sampler2D uVis,uRm,uAv;uniform float uT,uVk,uExp,uCut;uniform vec4 uLp[4];uniform vec3 uLc[4],uSky;
vec3 dl(vec3 v){return v*v*4.;}
vec3 lin(vec3 c){return c*(c*(c*.305306011+.682171111)+.012522878);}
vec3 smallL(vec3 wp,vec3 n){vec3 s=vec3(0.);for(int i=0;i<NPL;i++){vec3 d=uLp[i].xyz-wp;float q=dot(d,d),r=uLp[i].w,f=clamp(1.-q/(r*r),0.,1.);if(f>0.)s+=uLc[i]*f*f*(.25+.75*max(0.,dot(n,d)/sqrt(q+.01)))/(.5+q*.35);}return s;}
float grp(vec2 p){vec3 r=texture2D(uRm,p/uMap).rgb;return r.r*uG.x+r.g*uG.y+r.b;}
vec3 fin(vec3 c){
#ifdef DIRECT
c*=1.02;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
#endif
return c;}
uniform float uSn;
vec3 seen(vec3 c,vec2 p){float v=mix(1.,max(uSn,texture2D(uVis,p/uMap).r),uVk),l=dot(c,vec3(.3,.59,.11));l=l/(1.+l*1.6);vec3 h=mix(vec3(l),c,.22)*vec3(.40,.45,.55)+vec3(.004,.006,.010);vec2 o=max(vec2(0.),max(-p,p-uMap));return mix(h,c*1.05,v)*clamp(1.-max(o.x,o.y)*.16,0.,1.);}
`;
const WMQ=[],WDEF=()=>TIER[QUAL].post&&!window.NOPOST?{NPL:TIER[QUAL].pl}:{NPL:TIER[QUAL].pl,DIRECT:1};function matQ(){for(const m of WMQ){const d=WDEF();if(m.defines&&m.defines.NPL===d.NPL&&m.defines.DIRECT===d.DIRECT)continue;m.defines=d;m.needsUpdate=true}}// materials that depend on the number of small lights
// one material for all things. o.st = light kept in the corners, else light from the air of the map; o.inst; o.cut = leaves
function wmat(o){o=o||{};const m=new T3.ShaderMaterial({uniforms:Object.assign({uA:{value:o.map||null},uM:{value:o.mr||null},uTint:{value:new T3.Vector4(1,1,1,0)},uOp:{value:1}},WU,o.u||{}),defines:WDEF(),transparent:!!o.tr,depthWrite:!o.tr,side:o.ds?2:0,toneMapped:false,
 vertexShader:`varying vec2 vU;varying vec3 vN,vW;${o.st?'attribute vec4 lS,lL;varying vec3 vS,vA;varying float vG;':''}${o.vp||''}
#include <common>
void main(){vU=uv;vec3 p=position,n=normal;${o.v||''}
#ifdef USE_INSTANCING
vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*n);
#else
vec4 w=modelMatrix*vec4(p,1.);vN=normalize(mat3(modelMatrix)*n);
#endif
vW=w.xyz;${o.st?'vS=dlv(lS.rgb);vA=dlv(lL.rgb);vG=lS.a;':''}gl_Position=projectionMatrix*viewMatrix*w;}`.replace('void main',o.st?'vec3 dlv(vec3 v){return v*v*4.;}\nvoid main':'void main'),
 fragmentShader:`varying vec2 vU;varying vec3 vN,vW;${o.st?'varying vec3 vS,vA;varying float vG;':''}uniform sampler2D uA${o.mr?',uM':''};uniform vec4 uTint;uniform float uOp;${WGL}${o.fp||''}
void main(){${o.fd?'if(uOp<.995){vec2 k=floor(mod(gl_FragCoord.xy,4.));float b=mod(k.x*7.+k.y*11.+k.x*k.y*5.,16.)/16.;if(b>=uOp)discard;}':''}vec4 t=texture2D(uA,vU);${o.cut?'if(t.a<.42)discard;':''}vec3 al=lin(t.rgb)*uTint.rgb,m=${o.mr?'texture2D(uM,vU).rgb':'vec3(0.,.7,0.)'},n=normalize(vN),V=normalize(cameraPosition-vW);${o.cut||o.ds?'if(dot(n,V)<0.)n=-n;':''}
${o.st?'al*=1.12-.30*smoothstep(.20,.85,dot(al,vec3(.33)));':''}
${o.st?'float g=vG<.25?uG.x:vG<.6?uG.y:1.;vec3 E=vS*(uCut>.5&&vG<.6?mix(.30,1.,min(g,1.)):1.)+vA*g;':'vec2 q=vW.xz/uMap;vec3 s0=dl(texture2D(uAv,vec2(q.x,q.y/3.)).rgb),a0=dl(texture2D(uAv,vec2(q.x,(q.y+1.)/3.)).rgb)*grp(vW.xz),d0=normalize(texture2D(uAv,vec2(q.x,(q.y+2.)/3.)).rgb*2.-1.);float k0=dot(n,d0);vec3 E=(s0+a0)*max(.22,.62+.62*k0);'}
E+=smallL(vW,n);${o.f||''}
float e=1.-max(0.,dot(n,V));vec3 R=reflect(-V,n);vec3 c=al*E*(1.-m.b*.55);
float gl=1.-m.g;c+=E*(m.b>.3?al*1.6:vec3(.05))*(gl*gl)*(.35+1.4*smoothstep(-.2,1.,R.y)*smoothstep(.0,1.,.6+.5*sin(R.x*3.+R.z*2.)))+E*al*e*e*.35;c+=al*m.r*2.6+uTint.rgb*uTint.a;${o.o||''}
gl_FragColor=vec4(fin(seen(c*uExp,vW.xz+n.xz*.22)),${o.tr?'uOp':'1.'});}`});if(!o.one)WMQ.push(m);return m}

let MAP=null;const MTX={};
const mTex=(u,o={})=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{const t=new T3.Texture(i);t.colorSpace=T3.NoColorSpace;t.flipY=false;t.anisotropy=o.an||4;t.wrapS=o.rx||T3.ClampToEdgeWrapping;t.wrapT=o.ry||t.wrapS;if(o.nm){t.generateMipmaps=false;t.minFilter=T3.LinearFilter}t.needsUpdate=true;res(t)};i.onerror=()=>rej(Error(u));i.src=u});
// numbers were stored as differences, bytes sorted by place
async function loadMap(id){
 const bin=loadPk(DIR+'m/'+id+'.bin'+VER);
 const m='m/',v=VER,MR=T3.MirroredRepeatWrapping,RP=T3.RepeatWrapping;const[B,f,g,w,a,am,ls,ll,av]=await Promise.all([bin,mTex(m+id+'_f.webp'+v,{rx:MR,an:8}),mTex(m+id+'_g.webp'+v,{rx:MR}),mTex(m+id+'_w.webp'+v,{rx:RP,ry:T3.ClampToEdgeWrapping,an:8}),mTex(m+'atlas.webp'+v,{an:6}),mTex(m+'atlas_m.webp'+v),mTex(m+id+'_ls.webp'+v,{rx:MR,nm:1}),mTex(m+id+'_ll.webp'+v,{rx:MR,nm:1}),mTex(m+id+'_a.webp'+v,{nm:1})]);
 const G=BSIM.geo(id),{J,A}=B;MAP={id,G,J,A,W:G.w,H:G.h,grp:new T3.Group(),tx:{f,g,w,a,am,ls,ll,av},geo:{}};WU.uMap.value.set(G.w,G.h);WU.uAv.value=av;
 // which lamps light which place: r = first half of the bank, g = second half, b = outside
 {const s=2,d=new Uint8Array(G.w*G.h*s*s*4);for(let j=0;j<G.h*s;j++)for(let i=0;i<G.w*s;i++){const r=BSIM.roomOf(G.M,(i+.5)/s,(j+.5)/s),q=(j*G.w*s+i)*4;d[q+3]=255;d[q+(r<0?2:G.M.rooms[r].lg?1:0)]=255}const t=new T3.DataTexture(d,G.w*s,G.h*s);t.needsUpdate=true;WU.uRm.value=t}
 // lamps on the ceiling, seen in the polished floor
 {const s=8,c=document.createElement('canvas');c.width=G.w*s;c.height=G.h*s;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);for(const[X,Y,W,D,r,g_,b,rm,kd,hh]of J.lamps){if(kd||rm<0)continue;const m=Math.max(r,g_,b);x.fillStyle=`rgb(${r/m*255|0},${g_/m*255|0},${b/m*255|0})`;const w=Math.max(.3,W),e=Math.max(.3,D);x.fillRect((X-w/2)*s,(Y-e/2)*s,w*s,e*s)}const t=new T3.CanvasTexture(c);t.flipY=false;t.colorSpace=T3.NoColorSpace;t.minFilter=T3.LinearMipmapLinearFilter;MAP.tx.lm=t}
 {const i=av.image,c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,i.width,i.height).data,w=i.width,h=i.height/3|0;MAP.air=(X,Y,o)=>{const a=clamp(X/G.w*w|0,0,w-1),b=clamp(Y/G.h*h|0,0,h-1),k=((b+h*2)*w+a)*4;o=o||{};let p=d[k]/127.5-1,q=d[k+1]/127.5-1,r=d[k+2]/127.5-1;const l=hyp(p,q,r)||1;o.x=p/l;o.y=q/l;o.z=r/l;const e=j=>{const k=((b+h*j)*w+a)*4;return Math.pow(d[k+1]/255,2)*4};o.l=e(0)+e(1);return o}}
 floorMesh();wallMesh();thingMesh();visInit();SC.add(MAP.grp);return MAP}
function floorMesh(){const{W,H,tx}=MAP,E=14,g=new T3.PlaneGeometry(W+E*2,H+E*2,1,1);g.rotateX(-PI/2);g.translate(W/2,0,H/2);const m=new T3.ShaderMaterial({uniforms:Object.assign({uF:{value:tx.f},uGl:{value:tx.g},uLs:{value:tx.ls},uLl:{value:tx.ll},uLm:{value:tx.lm},uDc:{value:null}},WU),defines:WDEF(),toneMapped:false,vertexShader:'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vW;uniform sampler2D uF,uGl,uLs,uLl,uLm,uSh;uniform vec2 uShR;${WGL}
void main(){vec2 u=vW.xz/uMap;vec3 a=lin(texture2D(uF,u).rgb);float g=texture2D(uGl,u).r;vec3 r=texture2D(uRm,u).rgb;float k=r.r*uG.x+r.g*uG.y+r.b;
vec3 E=dl(texture2D(uLs,u).rgb)+dl(texture2D(uLl,u).rgb)*k;{vec2 z=gl_FragCoord.xy*uShR,e=uShR*2.2;float s=texture2D(uSh,z).r*.28+(texture2D(uSh,z+vec2(e.x,0.)).r+texture2D(uSh,z-vec2(e.x,0.)).r+texture2D(uSh,z+vec2(0.,e.y)).r+texture2D(uSh,z-vec2(0.,e.y)).r)*.18;E*=1.-s*.62;}vec3 sl=smallL(vW,vec3(0.,1.,0.));E+=sl;vec3 V=normalize(cameraPosition-vW);vec2 q=vW.xz-V.xz/V.y*2.98;float in0=step(0.,q.x);vec3 rm2=texture2D(uRm,q/uMap).rgb;
vec3 L=texture2D(uLm,q/uMap,(1.-g)*4.5).rgb*(rm2.r*uG.x+rm2.g*uG.y)*(1.-r.b);vec3 c=a*E*(1.-.16*g*(1.-r.b));
c+=L*g*g*.42+E*g*g*.05*(1.-r.b)+r.b*g*g*uSky*(.16+.25*smoothstep(.6,1.,g))*(.35+E*.6)+sl*g*.12;
gl_FragColor=vec4(fin(seen(c*uExp,vW.xz)),1.);}`});WMQ.push(m);const q=new T3.Mesh(g,m);q.renderOrder=-5;q.matrixAutoUpdate=false;MAP.floor=q;MAP.grp.add(q)}
function wallMesh(){const{A,J,tx}=MAP,n=A.wv.length/3,p=new Float32Array(n*3),u=new Float32Array(n*2);for(let i=0;i<n*3;i++)p[i]=A.wv[i]/1000;for(let i=0;i<n*2;i++)u[i]=A.wu[i]*8/65535;const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(A.wn,3,true));g.setAttribute('uv',new T3.BufferAttribute(u,2));lightAttr(g,p,A.l,(A.l.length/6|0)-n,n);
 // pieces of 14 m, only those in the picture are drawn
 const m=MAP.wm=wmat({st:1,map:tx.w});chunks(p,A.wi,14,ix=>{const c=new T3.BufferGeometry();for(const k in g.attributes)c.setAttribute(k,g.attributes[k]);c.setIndex(new T3.BufferAttribute(n>65535?new Uint32Array(ix):new Uint16Array(ix),1));sphOf(c,p,ix);const q=new T3.Mesh(c,m);q.matrixAutoUpdate=false;MAP.grp.add(q)})}
function sphOf(g,p,ix){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const i of ix)for(let k=0;k<3;k++){const v=p[i*3+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}const c=new T3.Vector3((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2);g.boundingSphere=new T3.Sphere(c,hyp(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2+.05)}
function chunks(p,ix,s,f){const C={};for(let i=0;i<ix.length;i+=3){const a=ix[i],k=(p[a*3]/s|0)+'_'+(p[a*3+2]/s|0);(C[k]=C[k]||[]).push(ix[i],ix[i+1],ix[i+2])}for(const k in C)f(C[k])}
// light bytes: 3 for sun and sky, 3 for lamps. the 4th tells whose lamps they are
function lightAttr(g,p,l,o,n){const S=new Uint8Array(n*4),L=new Uint8Array(n*4),M=MAP.G.M;for(let i=0;i<n;i++){for(let k=0;k<3;k++){S[i*4+k]=Math.min(255,l[(o+i)*6+k]*4);L[i*4+k]=Math.min(255,l[(o+i)*6+3+k]*4)}const N=g.attributes.normal.array,r=BSIM.roomOf(M,p[i*3]+N[i*3]/127*.2,p[i*3+2]+N[i*3+2]/127*.2);S[i*4+3]=r<0?255:M.rooms[r].lg?128:0}g.setAttribute('lS',new T3.BufferAttribute(S,4,true));g.setAttribute('lL',new T3.BufferAttribute(L,4,true))}
// one model of the atlas as its own shape (doors, shields, the device ...)
function geoOf(n){if(MAP.geo[n])return MAP.geo[n];const{A,J}=MAP,[vo,vn,io,ic]=J.ml[n],g=new T3.BufferGeometry(),p=new Float32Array(vn*3),u=new Float32Array(vn*2);for(let i=0;i<vn*3;i++)p[i]=A.v[vo*3+i]/4000;for(let i=0;i<vn*2;i++)u[i]=A.u[vo*2+i]/65535;g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(A.n.slice(vo*3,(vo+vn)*3),3,true));g.setAttribute('uv',new T3.BufferAttribute(u,2));g.setIndex(new T3.BufferAttribute(A.i.slice(io,io+ic),1));g.computeBoundingSphere();return MAP.geo[n]=g}
function thingMesh(){const{A,J,tx}=MAP,S=8,C={};let lo=0;const mt=MAP.tm=wmat({st:1,map:tx.a,mr:tx.am}),ml=wmat({st:1,map:tx.a,mr:tx.am,cut:1,ds:1});MAP.dm=wmat({map:tx.a,mr:tx.am});MAP.dmc=wmat({map:tx.a,mr:tx.am,cut:1,ds:1});MAP.wdm=wmat({map:tx.w});
 for(const q of J.inst){const n=J.use[q[0]],d=J.ml[n],k=(q[1]/S|0)+'_'+(q[3]/S|0)+(d[4]?'l':'');(C[k]=C[k]||{l:d[4],q:[],v:0,i:0}).q.push([q,d,lo]);C[k].v+=d[1];C[k].i+=d[3];lo+=d[1]}
 const ma=new T3.Matrix4(),nm=new T3.Matrix3(),v=new T3.Vector3();for(const k in C){const c=C[k],p=new Float32Array(c.v*3),nr=new Int8Array(c.v*3),u=new Uint16Array(c.v*2),lt=new Uint8Array(c.v*6),ix=c.v>65535?new Uint32Array(c.i):new Uint16Array(c.i);let b=0,e=0;
  for(const[q,d,l]of c.q){const[vo,vn,io,ic]=d;ma.compose(v.set(q[1],q[2],q[3]),new T3.Quaternion().setFromEuler(new T3.Euler(q[8],q[4],0,'YXZ')),new T3.Vector3(q[5],q[6],q[7]));nm.getNormalMatrix(ma);for(let i=0;i<vn;i++){v.set(A.v[(vo+i)*3]/4000,A.v[(vo+i)*3+1]/4000,A.v[(vo+i)*3+2]/4000).applyMatrix4(ma);p[(b+i)*3]=v.x;p[(b+i)*3+1]=v.y;p[(b+i)*3+2]=v.z;v.set(A.n[(vo+i)*3],A.n[(vo+i)*3+1],A.n[(vo+i)*3+2]).applyMatrix3(nm).normalize();nr[(b+i)*3]=v.x*127;nr[(b+i)*3+1]=v.y*127;nr[(b+i)*3+2]=v.z*127}
   u.set(A.u.subarray(vo*2,(vo+vn)*2),b*2);lt.set(A.l.subarray(l*6,(l+vn)*6),b*6);for(let i=0;i<ic;i++)ix[e+i]=A.i[io+i]+b;b+=vn;e+=ic}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(nr,3,true));g.setAttribute('uv',new T3.BufferAttribute(u,2,true));lightAttr(g,p,lt,0,c.v);g.setIndex(new T3.BufferAttribute(ix,1));g.computeBoundingSphere();const m=new T3.Mesh(g,c.l?ml:mt);m.matrixAutoUpdate=false;MAP.grp.add(m)}}
// ---------- what our team sees: fans of light drawn into a small picture, softened, with a short memory ----------
const VS={n:0,max:12000};
function visInit(){if(VS.g){return}const{W,H}=MAP,q=8,o={depthBuffer:false,type:T3.UnsignedByteType,generateMipmaps:false};VS.a=new T3.WebGLRenderTarget(W*q,H*q,o);VS.b=new T3.WebGLRenderTarget(W*q,H*q,o);VS.c=new T3.WebGLRenderTarget(W*q,H*q,o);VS.p=new Float32Array(VS.max*3);VS.k=new Float32Array(VS.max);const g=VS.g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(VS.p,3).setUsage(T3.DynamicDrawUsage));g.setAttribute('k',new T3.BufferAttribute(VS.k,1).setUsage(T3.DynamicDrawUsage));
 VS.m=new T3.Mesh(g,new T3.ShaderMaterial({uniforms:WU,vertexShader:'attribute float k;uniform vec2 uMap;varying float v;void main(){v=k;vec2 p=position.xy/uMap*2.-1.;gl_Position=vec4(p,0.,1.);}',fragmentShader:'varying float v;void main(){gl_FragColor=vec4(v,v,v,1.);}',depthTest:false,depthWrite:false,blending:T3.CustomBlending,blendEquation:T3.MaxEquation,blendSrc:T3.OneFactor,blendDst:T3.OneFactor,side:2,toneMapped:false}));VS.m.frustumCulled=false;VS.s=new T3.Scene();VS.s.add(VS.m);
 VS.bl=FM('varying vec2 v;uniform sampler2D t,o;uniform vec2 d;uniform float k;void main(){float s=texture2D(t,v).r*.28;for(int i=0;i<6;i++){float a=float(i)*1.0472;s+=texture2D(t,v+vec2(cos(a),sin(a))*d*1.7).r*.12;}gl_FragColor=vec4(vec3(mix(texture2D(o,v).r,smoothstep(.04,.96,s),k)),1.);}',{t:UT(),o:UT(),d:{value:new T3.Vector2(1/(W*q),1/(H*q))},k:{value:1}});VS.f=1}
function visTri(ax,ay,ak,bx,by,bk,cx,cy,ck){let n=VS.n;if(n+3>VS.max)return;const p=VS.p,k=VS.k;p[n*3]=ax;p[n*3+1]=ay;k[n++]=ak;p[n*3]=bx;p[n*3+1]=by;k[n++]=bk;p[n*3]=cx;p[n*3+1]=cy;k[n++]=ck;VS.n=n}
// a fan from a pair of eyes: half = half of the angle, r = how far
function visFan(S,x,y,a,half,r,eye,k){const N=Math.max(8,Math.ceil(half*2/.035));let px=0,py=0,pk=0;for(let i=0;i<=N;i++){const b=a-half+half*2*i/N,X=x+cos(b)*r,Y=y+sin(b)*r,h=BSIM.ray(S,x,y,X,Y,eye);let t=h.t;const e=i===0||i===N?.0:1,qx=x+(X-x)*t+cos(b)*.06,qy=y+(Y-y)*t+sin(b)*.06,q=k*(1-.55*sst(.62,1,t))*(half<3?lerp(.55,1,sst(0,.12,Math.min(i,N-i)/N)):1);if(i)visTri(x,y,k,px,py,pk,qx,qy,q);px=qx;py=qy;pk=q}}
function visEnd(dt){const g=VS.g;g.setDrawRange(0,VS.n);g.attributes.position.needsUpdate=g.attributes.k.needsUpdate=true;const ac=RD.autoClear;RD.autoClear=true;RD.setClearColor(0,1);RD.setRenderTarget(VS.a);RD.render(VS.s,FC);RD.setRenderTarget(null);RD.autoClear=ac;const u=VS.bl.uniforms;u.t.value=VS.a.texture;u.o.value=VS.b.texture;u.k.value=VS.f?1:1-Math.exp(-13*dt);VS.f=0;pass(VS.bl,VS.c);const t=VS.b;VS.b=VS.c;VS.c=t;WU.uVis.value=VS.b.texture;VS.n=0}
