// ================= 3D: ONE SIMPLE, SHARP PICTURE (straight to the glass, no last passes) =================
const T3=THREE,CNV=$('c');
T3.ShaderChunk.tonemapping_pars_fragment=T3.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure*1.12;float p=max(c.r,max(c.g,c.b));c=mix(c,vec3(p),smoothstep(1.6,9.,p)*.6);c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*c*(3.-2.*c),.16);return clamp(mix(vec3(l),c,1.12),0.,1.);}');
const RD=(()=>{const q={canvas:CNV,antialias:true,powerPreference:'default',alpha:false};try{const c=CNV.getContext('webgl2',{alpha:false,depth:true,stencil:false,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'default'});if(c)q.context=c}catch(e){}return new T3.WebGLRenderer(q)})();
RD.outputColorSpace=T3.SRGBColorSpace;RD.shadowMap.enabled=true;RD.shadowMap.type=T3.PCFSoftShadowMap;RD.shadowMap.autoUpdate=false;RD.toneMapping=T3.CustomToneMapping;RD.toneMappingExposure=1;RD.info.autoReset=false;
let VWF=null,w=0,h=0,QUAL=0,rt=0,FT=0,DPS=9,SHD=1,shF=0;
// 0 best .. 3 simplest: d = sharpness, sh = shadow map, sv = a new shadow every n pictures, n = how many splinters
const TIER=[{d:2.5,sh:2048,sv:1,n:360},{d:2.2,sh:1024,sv:1,n:280},{d:1.7,sh:1024,sv:2,n:240},{d:1.25,sh:512,sv:2,n:140}];
const dprOf=()=>Math.max(1,Math.min(TIER[QUAL].d,DPS,window.devicePixelRatio||1));
const SC=new T3.Scene(),CAM=new T3.PerspectiveCamera(24,1,1,200);SC.add(CAM);
const col=c=>new T3.Color(c),V1=new T3.Vector3(),V2=new T3.Vector3(),M4=new T3.Matrix4(),QT=new T3.Quaternion(),E3=new T3.Euler(),C1=new T3.Color();
const HEMI=new T3.HemisphereLight('#cfe2ff','#3a3030',.3),SUN=new T3.DirectionalLight('#fff4de',2.4);SUN.castShadow=true;{const c=SUN.shadow.camera;c.near=1;c.far=60;c.left=-9.5;c.right=9.5;c.top=9.5;c.bottom=-9.5;SUN.shadow.bias=-.0015;SUN.shadow.normalBias=.02;SUN.shadow.radius=3.5}
SUN.position.set(-7,9,17);SC.add(HEMI,SUN,SUN.target);
function layout(){w=innerWidth;h=innerHeight;const q=TIER[QUAL];RD.setPixelRatio(dprOf());RD.setSize(w,h,false);CAM.aspect=w/h;if(SUN.shadow.mapSize.x!==q.sh){SUN.shadow.mapSize.set(q.sh,q.sh);if(SUN.shadow.map){SUN.shadow.map.dispose();SUN.shadow.map=null}}SHD=1;if(VWF)VWF()}
function setQ(q){QUAL=clamp(q,0,3);layout()}
let glOff=false;CNV.addEventListener('webglcontextlost',e=>{e.preventDefault();glOff=true});CNV.addEventListener('webglcontextrestored',()=>{setTimeout(()=>{ENVK='';envSet(VW.wo.env);layout();glOff=false},60)});
function renderFrame(dt){if(glOff)return;if(SHD||++shF>=TIER[QUAL].sv){SHD=0;shF=0;RD.shadowMap.needsUpdate=true}RD.info.reset();RD.info.render.frame++;RD.setRenderTarget(null);RD.render(SC,CAM)}
// ---- light from around: real rooms (jpg of c/(1+c)); half floats, an iPhone cannot smooth full ones
let ENVK='',ENVR=null;const HDRI={},ENVC={};
function loadHdr(k){return HDRI[k]||(HDRI[k]=new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,512,256);const a=x.getImageData(0,0,512,256).data,f=new Uint16Array(512*256*4),hf=T3.DataUtils.toHalfFloat;for(let y=0;y<256;y++)for(let z=0;z<512;z++){const s=(y*512+z)*4,d=((255-y)*512+z)*4;for(let k=0;k<3;k++){const v=Math.pow(a[s+k]/255,2);f[d+k]=hf(Math.min(40,v/(1.0045-v)))}f[d+3]=15360}const t=new T3.DataTexture(f,512,256,T3.RGBAFormat,T3.HalfFloatType);t.mapping=T3.EquirectangularReflectionMapping;t.magFilter=t.minFilter=T3.LinearFilter;t.colorSpace=T3.LinearSRGBColorSpace;t.needsUpdate=true;res(t)};i.onerror=()=>{delete HDRI[k];res(null)};i.src='../dropstone/env/'+k+'.jpg?v=1'}))}
async function envSet(k){if(ENVK===k)return;const t=await loadHdr(k);if(!t)return;ENVK=k;const pm=new T3.PMREMGenerator(RD),r=pm.fromEquirectangular(t);if(ENVR)ENVR.dispose();ENVR=r;SC.environment=r.texture;pm.dispose()}
// ---- one material for all things that stand on the table: colour, roughness, metal and glow sit in the points
const PU={uGl:{value:1},uT:{value:0}};
const PMAT=new T3.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:.8});PMAT.onBeforeCompile=s=>{Object.assign(s.uniforms,PU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 pm;varying vec3 vPm;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPm=pm;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPm;uniform float uGl;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vPm.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vPm.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vPm.z*uGl;')};PMAT.customProgramCacheKey=()=>'pmat';
const TM=(x,y,z,rx,ry,rz,sx,sy,sz)=>new T3.Matrix4().compose(new T3.Vector3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx||0,ry||0,rz||0)),new T3.Vector3(sx==null?1:sx,sy==null?(sx==null?1:sx):sy,sz==null?(sx==null?1:sx):sz));
// finishes: [roughness, metal, glow]
const FN={br:[.28,1,0],st:[.35,1,0],ir:[.62,.9,0],wo:[.55,0,0],en:[.16,0,0],ma:[.85,0,0],gl:[.05,0,.08],hot:[.7,0,1.1],lamp:[.4,0,1.2],go:[.2,1,0]};
class Heap{constructor(){this.p=[];this.n=[];this.c=[];this.m=[]}
 add(g,m,c,f){const q=g.index?g.toNonIndexed():g,P0=q.attributes.position,N0=q.attributes.normal,nm=new T3.Matrix3().getNormalMatrix(m),k=typeof c==='string'?col(c):c,F=Array.isArray(f)?f:FN[f||'wo'];for(let i=0;i<P0.count;i++){V1.fromBufferAttribute(P0,i).applyMatrix4(m);V2.fromBufferAttribute(N0,i).applyMatrix3(nm).normalize();this.p.push(V1.x,V1.y,V1.z);this.n.push(V2.x,V2.y,V2.z);this.c.push(k.r,k.g,k.b);this.m.push(...F)}return this}
 put(H,m){const nm=new T3.Matrix3().getNormalMatrix(m);for(let i=0;i<H.p.length;i+=3){V1.set(H.p[i],H.p[i+1],H.p[i+2]).applyMatrix4(m);V2.set(H.n[i],H.n[i+1],H.n[i+2]).applyMatrix3(nm).normalize();this.p.push(V1.x,V1.y,V1.z);this.n.push(V2.x,V2.y,V2.z);this.c.push(H.c[i],H.c[i+1],H.c[i+2]);this.m.push(H.m[i],H.m[i+1],H.m[i+2])}return this}
 geo(){const g=new T3.BufferGeometry(),f=(n,a)=>g.setAttribute(n,new T3.Float32BufferAttribute(a,3));f('position',this.p);f('normal',this.n);f('color',this.c);f('pm',this.m);return g}
 mesh(sh){const m=new T3.Mesh(this.geo(),PMAT);m.castShadow=sh!==0;m.receiveShadow=true;return m}}
const flat=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
// shapes stand on the table: z is up
const cyl=(a,b,hh,s,o)=>new T3.CylinderGeometry(a,b,hh,s||28,1,!!o).rotateX(PI/2),sph=(r,a,b)=>new T3.SphereGeometry(r,a||22,b||16),tor=(r,t,a,b,arc)=>new T3.TorusGeometry(r,t,a||10,b||36,arc||TAU),box=(x,y,z)=>new T3.BoxGeometry(x,y,z);
// a disc with a round edge
const disc=(r,hh,e,s)=>{e=e||.05;const P=[[0,hh/2],[r-e,hh/2],[r-e*.3,hh/2-e*.3],[r,hh/2-e],[r,-hh/2],[0,-hh/2]].map(p=>new T3.Vector2(p[0],p[1])).reverse();return flat2(new T3.LatheGeometry(P,s||40).rotateX(PI/2))};
const flat2=g=>{g.computeVertexNormals();return g};
const rock=(r,s,q)=>{const R=rng(s),g=new T3.IcosahedronGeometry(r,q==null?1:q),p=g.attributes.position,M={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(a=>a.toFixed(3)).join(),f=M[k]||(M[k]=.76+R()*.42);p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f*.75)}return flat(g)};
const gemst=(r,l,s)=>{const R=rng(s||1),tp=r*(1.3+R()),g=new T3.CylinderGeometry(r*.86,r,l,6,1).translate(0,l/2,0),t=new T3.ConeGeometry(r*.86,tp,6).translate(0,l+tp/2,0),H=new Heap();H.add(flat(g),new T3.Matrix4(),'#fff').add(flat(t),new T3.Matrix4(),'#fff');const n=new T3.BufferGeometry();n.setAttribute('position',new T3.Float32BufferAttribute(H.p,3));n.setAttribute('normal',new T3.Float32BufferAttribute(H.n,3));return n.rotateX(PI/2)};
// a flat shape pulled up: points of the outline, holes
const ext=(P,hh,bv,hol)=>{const s=new T3.Shape(P.map(p=>new T3.Vector2(p[0],p[1])));for(const q of hol||[])s.holes.push(new T3.Path(q.map(p=>new T3.Vector2(p[0],p[1]))));return new T3.ExtrudeGeometry(s,{depth:hh,bevelEnabled:!!bv,bevelSize:bv||0,bevelThickness:bv||0,bevelSegments:2,curveSegments:16}).translate(0,0,bv||0)};
const circ=(r,n,x,y)=>Array.from({length:n||24},(_,i)=>[(x||0)+Math.cos(i/(n||24)*TAU)*r,(y||0)+Math.sin(i/(n||24)*TAU)*r]);
// a toothed wheel
const gearG=(r,n,hh,sp)=>{const P=[],w=TAU/n,t=.62*TAU*r/n;for(let i=0;i<n;i++){const a=i*w;for(const[d,k]of[[-.30,0],[-.17,1],[.17,1],[.30,0]])P.push([Math.cos(a+d*w)*(r-.0+k*t*.55),Math.sin(a+d*w)*(r+k*t*.55)])}const H=[];sp=sp==null?5:sp;if(sp){const r0=r*.30,r1=r*.78,gp=.17;for(let i=0;i<sp;i++){const a0=i/sp*TAU+gp*.9,a1=(i+1)/sp*TAU-gp*.9,q=[];for(let k=0;k<=8;k++)q.push([Math.cos(lerp(a0,a1,k/8))*r1,Math.sin(lerp(a0,a1,k/8))*r1]);for(let k=8;k>=0;k--)q.push([Math.cos(lerp(a0+.12,a1-.12,k/8))*r0,Math.sin(lerp(a0+.12,a1-.12,k/8))*r0]);H.push(q)}}H.push(circ(r*.10,14));return ext(P,hh,.018,H)};
