// ================= 3D: RENDERER, QUALITY STEPS, LAST PASSES =================
const T3=THREE,CNV=$('c');
T3.ShaderChunk.tonemapping_pars_fragment=T3.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure*1.16;float p=max(c.r,max(c.g,c.b));c=mix(c,vec3(p),smoothstep(1.8,9.,p)*.5);c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*c*(3.-2.*c),.16);return clamp(mix(vec3(l),c,1.12),0.,1.);}');
// shadows: four looks at the corners first; only where they do not agree (the edge) all of them. Most of the picture costs a quarter
{const C=T3.ShaderChunk,a='shadow = (\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 )',k=C.shadowmap_pars_fragment,i=k.indexOf(a),j=k.indexOf('* ( 1.0 / 17.0 );',i);if(i>0&&j>0){const t=(x,y)=>'texture2DCompare( shadowMap, shadowCoord.xy + vec2( '+x+', '+y+' ), shadowCoord.z )';C.shadowmap_pars_fragment=k.slice(0,i)+'shadow = '+t('dx0','dy0')+'+'+t('dx1','dy0')+'+'+t('dx0','dy1')+'+'+t('dx1','dy1')+';if(shadow>.5&&shadow<3.5){shadow=(shadow+'+t('0.0','dy0')+'+'+t('dx0','0.0')+'+'+t('dx1','0.0')+'+'+t('0.0','dy1')+'+'+t('dx2','dy2')+'+'+t('dx3','dy3')+'+'+t('dx3','dy2')+'+'+t('dx2','dy3')+'+'+t('0.0','0.0')+')/13.;}else shadow*=.25;'+k.slice(j+17)}}
// a glass without see-through: materials keep "how shiny" in the alpha for the last passes, it must never shine through to the page
const RD=(()=>{const q={canvas:CNV,antialias:true,powerPreference:'default',alpha:false};try{const c=CNV.getContext('webgl2',{alpha:false,depth:true,stencil:false,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'default'});if(c)q.context=c}catch(e){}return new T3.WebGLRenderer(q)})();
RD.outputColorSpace=T3.SRGBColorSpace;RD.shadowMap.enabled=true;RD.shadowMap.type=T3.PCFShadowMap;RD.shadowMap.autoUpdate=false;RD.toneMapping=T3.CustomToneMapping;RD.toneMappingExposure=0.8;RD.info.autoReset=false;
let w=0,h=0,QUAL=0,POST=null,rt=0;
// 0 best (computers) .. 3 simplest: d = sharpness, ms = smooth edges, ssr = real reflections on wet ground, mb = motion blur, sh = shadow map, sv = a new shadow every n frames
const TIER=[{d:2,post:1,ms:4,ssr:12,mb:0,sh:2048,sv:1},{d:2.4,post:0,ms:0,ssr:0,mb:0,sh:2048,sv:1},{d:1.7,post:0,ms:0,ssr:0,mb:0,sh:1024,sv:2},{d:1.2,post:0,ms:0,ssr:0,mb:0,sh:1024,sv:3}];
// steps 1-3 draw straight to the glass (no last passes): a phone has power for a really sharp picture then. DPS = the sharpness this device can hold (measured), never more than the step allows
let DPS=9;const dprOf=()=>Math.max(1,Math.min(TIER[QUAL].d,DPS,window.devicePixelRatio||1));
const SC=new T3.Scene(),CAM=new T3.PerspectiveCamera(50,1,0.1,2400);SC.add(CAM);
const col=c=>new T3.Color(c),V1=new T3.Vector3(),V2=new T3.Vector3(),VV3=new T3.Vector3(),VP=new T3.Vector3(),M4=new T3.Matrix4(),M5=new T3.Matrix4(),QT4=new T3.Quaternion(),E3=new T3.Euler(),C1=new T3.Color(),C2=new T3.Color(),UP=new T3.Vector3(0,1,0);
const HEMI=new T3.HemisphereLight('#cfe2ff','#3a4560',0.2),SUN=new T3.DirectionalLight('#fff4de',2.4);SUN.castShadow=true;
{const c=SUN.shadow.camera;c.near=1;c.far=260;SUN.shadow.bias=-0.0006;SUN.shadow.normalBias=0.05;SUN.shadow.radius=1.6}
SC.add(HEMI,SUN,SUN.target);SC.fog=new T3.FogExp2('#888',.001);
let SHD=1;function layout(){w=innerWidth;h=innerHeight;const q=TIER[QUAL];RD.setPixelRatio(dprOf());RD.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix();if(q.post)postSize();else postFree();
 if(SUN.shadow.mapSize.x!==q.sh){SUN.shadow.mapSize.set(q.sh,q.sh);if(SUN.shadow.map){SUN.shadow.map.dispose();SUN.shadow.map=null}}SHD=1}
function setQ(q){QUAL=clamp(q,0,3);layout()}
const TXL=[];function cvTex(ww,hh,draw,o){o=o||{};const c=document.createElement('canvas');c.width=ww;c.height=hh;draw(c.getContext('2d'),ww,hh,rng(ww*31+hh+draw.toString().length));const t=new T3.CanvasTexture(c);t.colorSpace=o.lin?T3.NoColorSpace:T3.SRGBColorSpace;t.anisotropy=o.an||4;if(o.rep)t.wrapS=t.wrapT=T3.RepeatWrapping;TXL.push(t);return t}
function dataTex(ww,hh,f,o){o=o||{};const a=new Uint8Array(ww*hh*4);for(let y=0,i=0;y<hh;y++)for(let x=0;x<ww;x++,i+=4){const c=f(x,y);a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2];a[i+3]=c[3]==null?255:c[3]}const t=new T3.DataTexture(a,ww,hh);t.colorSpace=o.srgb?T3.SRGBColorSpace:T3.NoColorSpace;t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=o.an||4;t.needsUpdate=true;TXL.push(t);return t}
// ---- last passes
const FQ=new T3.Mesh(new T3.PlaneGeometry(2,2)),FS=new T3.Scene(),FC=new T3.OrthographicCamera(-1,1,1,-1,0,1);FQ.frustumCulled=false;FS.add(FQ);
const VQ='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function pass(mat,rt2){const a=RD.autoClear;RD.autoClear=false;FQ.material=mat;RD.setRenderTarget(rt2);RD.render(FS,FC);RD.setRenderTarget(null);RD.autoClear=a}
const FM=(f,u,d)=>new T3.ShaderMaterial({uniforms:u,vertexShader:VQ,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,defines:d||{}}),PM_={},U2=()=>({value:new T3.Vector2()}),UT=()=>({value:null}),UM=()=>({value:new T3.Matrix4()});
PM_.dn=FM('varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+d).rgb+texture2D(t,v-d).rgb+texture2D(t,v+vec2(d.x,-d.y)).rgb+texture2D(t,v+vec2(-d.x,d.y)).rgb;c/=8.;c=min(c,vec3(24.));if(k>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(k*.7,k*2.2,l);c=min(c,vec3(9.));}gl_FragColor=vec4(c,1.);}',{t:UT(),d:U2(),k:{value:0}});
PM_.up=FM('varying vec2 v;uniform sampler2D t,b;uniform vec2 d;uniform float k;void main(){vec3 c=texture2D(t,v+vec2(d.x*2.,0)).rgb+texture2D(t,v-vec2(d.x*2.,0)).rgb+texture2D(t,v+vec2(0,d.y*2.)).rgb+texture2D(t,v-vec2(0,d.y*2.)).rgb;c+=2.*(texture2D(t,v+d).rgb+texture2D(t,v-d).rgb+texture2D(t,v+vec2(d.x,-d.y)).rgb+texture2D(t,v+vec2(-d.x,d.y)).rgb);gl_FragColor=vec4(c/12.*k+texture2D(b,v).rgb,1.);}',{t:UT(),b:UT(),d:U2(),k:{value:1}});
// reflections on wet ground: march through the picture itself. The alpha of the picture says how much a pixel mirrors (cars = negative)
const SSRF=n=>FM(`varying vec2 v;uniform sampler2D t,c,z;uniform mat4 pm,pi,vi,vw;uniform float time,rip;
vec3 vp(vec2 u){vec4 q=pi*vec4(vec3(u,texture2D(z,u).r)*2.-1.,1.);return q.xyz/q.w;}
float hs(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
void main(){float m=texture2D(t,v).a;if(m<.012){gl_FragColor=vec4(0.);return;}
vec3 p=vp(v),nn=cross(dFdx(p),dFdy(p));if(dot(nn,nn)<1e-12){gl_FragColor=vec4(0.);return;}nn=normalize(nn);
vec3 wu=(vw*vec4(0.,1.,0.,0.)).xyz;if(dot(nn,wu)<.8)nn=wu;vec3 wp=(vi*vec4(p,1.)).xyz;float dist=-p.z;
vec2 b=vec2(n2(wp.xz*9.),n2(wp.zx*9.+7.))-.5;b+=(vec2(n2(wp.xz*2.3+time*.7),n2(wp.zx*2.3-time*.6))-.5)*rip;b*=.055/(1.+dist*.05);
vec3 n=normalize(nn+(vw*vec4(b.x,0.,b.y,0.)).xyz),r=reflect(normalize(p),n);float st=.22+dist*.035,j=hs(gl_FragCoord.xy);vec3 q=p+r*st*j;vec2 u=v;float hit=0.;
for(int i=0;i<STP;i++){q+=r*st;vec4 s=pm*vec4(q,1.);if(s.w<=0.||q.z>-.1)break;u=s.xy/s.w*.5+.5;if(u.x<-.02||u.x>1.02||u.y>1.||u.y<0.)break;float d=vp(u).z;if(q.z<d-.02&&q.z>d-st*2.2-.5){vec3 a=q-r*st,e=q;for(int k=0;k<4;k++){vec3 mm=(a+e)*.5;vec4 s2=pm*vec4(mm,1.);vec2 w=s2.xy/s2.w*.5+.5;if(mm.z<vp(w).z-.02)e=mm;else a=mm;u=w;}hit=1.;break;}st*=1.32;}
if(hit<.5){vec4 s=pm*vec4(p+r*900.,1.);if(s.w>0.){vec2 w=s.xy/s.w*.5+.5;if(w.y<1.&&w.y>0.&&texture2D(z,clamp(w,0.,1.)).r>.99995){u=w;hit=.85;}}}
float e=smoothstep(0.,.07,u.x)*smoothstep(1.,.93,u.x)*smoothstep(1.,.86,u.y);vec2 y=vec2(0.,.006+.004*j);
vec3 o=(texture2D(c,u).rgb*2.+texture2D(c,u+y).rgb+texture2D(c,u-y).rgb)*.25;gl_FragColor=vec4(min(o,vec3(12.)),hit*e);}`,{t:UT(),c:UT(),z:UT(),pm:UM(),pi:UM(),vi:UM(),vw:UM(),time:{value:0},rip:{value:0}},{STP:n});
const FINF=(mb)=>FM(`varying vec2 v;uniform sampler2D t,b,s,z,dr;uniform mat4 pi,vi,pv;uniform float kb,time,bw,zm,ks,mk,wet,asp,ca,vgn,flash;uniform vec3 lo,hi;
#include <tonemapping_pars_fragment>
vec4 tex(vec2 u){vec4 c=texture2D(t,u);
#ifdef SSR
if(c.a>.012&&ks>0.){vec4 r=texture2D(s,u);c.rgb=mix(c.rgb,r.rgb,clamp(c.a,0.,1.)*r.a);}
#endif
return c;}
void main(){vec2 u=v,q=v-.5;
#ifdef DROPS
vec4 dp=texture2D(dr,vec2(v.x*asp,v.y)*1.15);float dk=dp.b*wet;u+=(dp.rg-.5)*.11*dk;
#endif
vec4 c0=tex(u);vec3 c=c0.rgb;
#if MB>0
if(mk>0.&&c0.a>-.5){float d=texture2D(z,u).r;vec4 wp=pi*vec4(vec3(u,min(d,.99999))*2.-1.,1.);wp=vi*vec4(wp.xyz/wp.w,1.);vec4 pp=pv*wp;vec2 vl=(u-(pp.xy/pp.w*.5+.5))*mk;float l=length(vl);vl*=min(1.,.055/max(l,1e-5));
if(l>.0015){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),wt=1.;for(int i=1;i<MB;i++){vec4 k=tex(u-vl*((float(i)+n)/float(MB)-.5));float a=k.a>-.5?1.:.0;c+=k.rgb*a;wt+=a;}c/=wt;}}
#endif
if(zm>0.){vec3 e=vec3(0.);for(int i=1;i<5;i++)e+=texture2D(t,u-q*zm*float(i)*.03).rgb;c=mix(c,e*.25,.7*smoothstep(.1,.5,length(q)));}
if(ca>0.){vec2 o=q*dot(q,q)*ca;c.r=mix(c.r,texture2D(t,u-o).r,.8);c.b=mix(c.b,texture2D(t,u+o).b,.8);}
c+=texture2D(b,u).rgb*kb;c+=flash;c*=1.-dot(q,q)*vgn;c=CustomToneMapping(c);float l=dot(c,vec3(.3,.59,.11));c+=(lo*(1.-l)+hi*l)*.03;c=mix(c,vec3(l)*vec3(1.03,1.,.94),bw);
c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(v+time,vec2(12.9898,78.233)))*43758.5)-.5)/180.;gl_FragColor=vec4(c,1.);}`,{t:UT(),b:UT(),s:UT(),z:UT(),dr:UT(),pi:UM(),vi:UM(),pv:UM(),kb:{value:.5},time:{value:0},bw:{value:0},zm:{value:0},ks:{value:0},mk:{value:0},wet:{value:0},asp:{value:1},ca:{value:0},vgn:{value:.26},flash:{value:0},lo:{value:new T3.Vector3(-.15,-.05,.3)},hi:{value:new T3.Vector3(.25,.08,-.15)},toneMappingExposure:{value:.8}},mb);
// drops on the lens: rg = direction, b = strength
let DROPT=null;function dropTex(){if(DROPT)return DROPT;const N=256,a=new Float32Array(N*N*3),r=rng(77);for(let k=0;k<150;k++){const R=k<14?5+r()*8:1.4+r()*3.4,cx=r()*N,cy=r()*N,ey=1+r()*.5;for(let y=-R*2|0;y<R*2;y++)for(let x=-R*2|0;x<R*2;x++){const d=hyp(x/R,y/(R*ey));if(d>=1)continue;const i=(((cy+y+N)|0)%N*N+((cx+x+N)|0)%N)*3;a[i]=x/R*d;a[i+1]=y/R*d;a[i+2]=1-d*d*d}}
 return DROPT=dataTex(N,N,(x,y)=>{const i=(y*N+x)*3;return[127+a[i]*127,127+a[i+1]*127,a[i+2]*255]})}
function postFree(){if(POST){POST.s.depthTexture&&POST.s.depthTexture.dispose();POST.s.dispose();for(const r of POST.m)r.dispose();POST=null}}
function postSize(){const v=RD.getDrawingBufferSize(new T3.Vector2()),o={type:T3.HalfFloatType,depthBuffer:false};if(POST&&POST.w===v.x&&POST.h===v.y&&POST.q===QUAL)return;postFree();const q=TIER[QUAL],m=[];let a=v.x,b=v.y;const rtN=(x,y)=>new T3.WebGLRenderTarget(Math.max(2,x|0),Math.max(2,y|0),o);const hf=rtN(a/2,b/2);for(let i=0;i<5;i++){a=a/(i?2:4);b=b/(i?2:4);m.push(rtN(a,b))}
 const s=new T3.WebGLRenderTarget(v.x,v.y,{type:T3.HalfFloatType,samples:q.ms});s.depthTexture=new T3.DepthTexture(v.x,v.y,T3.UnsignedIntType);const u=m.slice(0,4).map(q=>rtN(q.width,q.height)),sr=q.ssr?rtN(v.x/2,v.y/2):null;
 POST={w:v.x,h:v.y,q:QUAL,s,hf,sr,d:m,u,m:[hf,...m,...u,...(sr?[sr]:[])]};PM_.ssr=q.ssr?SSRF(q.ssr):null;const df={MB:q.mb};if(q.ssr){df.SSR=1;df.DROPS=1}PM_.fin=FINF(df);
 RD.setRenderTarget(s);const g=RD.getContext(),ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;RD.setRenderTarget(null);if(!ok&&!g.isContextLost()){for(const t of TIER)t.post=0;postFree()}}
const FXV={zoom:0,grey:0,ca:0,flash:0,mb:1,wet:0,rip:0,bloom:.55,lo:[-.15,-.05,.3],hi:[.25,.08,-.15],th:1.15,vgn:.26},PVM=new T3.Matrix4();let pvOk=0;
let glOff=false;CNV.addEventListener('webglcontextlost',e=>{e.preventDefault();glOff=true});CNV.addEventListener('webglcontextrestored',()=>{setTimeout(()=>{POST=null;ENVK='';layout();glOff=false},60)});
let shF=0;function renderFrame(dt){if(glOff)return;if(SHD||++shF>=(TIER[QUAL].sv||1)){SHD=0;shF=0;RD.shadowMap.needsUpdate=true}RD.info.reset();/* every picture has its own number, or the bodies stay one picture behind their helmets and boards when the shadows rest */RD.info.render.frame++;if(!POST){RD.setRenderTarget(null);drawScene();return}
 const p=POST,D=PM_.dn.uniforms,U=PM_.up.uniforms,Z=PM_.fin.uniforms;RD.setRenderTarget(p.s);drawScene();RD.setRenderTarget(null);
 D.t.value=p.s.texture;D.d.value.set(1/p.w,1/p.h);D.k.value=0;pass(PM_.dn,p.hf);
 if(p.sr){const S=PM_.ssr.uniforms;S.t.value=p.s.texture;S.c.value=p.hf.texture;S.z.value=p.s.depthTexture;S.pm.value.copy(CAM.projectionMatrix);S.pi.value.copy(CAM.projectionMatrixInverse);S.vi.value.copy(CAM.matrixWorld);S.vw.value.copy(CAM.matrixWorldInverse);S.time.value=rt%97;S.rip.value=FXV.rip;if(FXV.rip>=0)pass(PM_.ssr,p.sr)}
 let src=p.hf;for(let i=0;i<5;i++){D.t.value=src.texture;D.d.value.set(1/src.width,1/src.height);D.k.value=i?0:FXV.th;pass(PM_.dn,p.d[i]);src=p.d[i]}
 for(let i=3;i>=0;i--){const q=i===3?p.d[4]:p.u[i+1];U.t.value=q.texture;U.b.value=p.d[i].texture;U.d.value.set(1/q.width,1/q.height);U.k.value=.88;pass(PM_.up,p.u[i])}
 Z.t.value=p.s.texture;Z.b.value=p.u[0].texture;Z.z.value=p.s.depthTexture;Z.kb.value=FXV.bloom*.32;Z.time.value=rt%7;Z.bw.value=FXV.grey;Z.zm.value=FXV.zoom>.02?FXV.zoom:0;Z.ca.value=FXV.ca;Z.flash.value=FXV.flash;Z.vgn.value=FXV.vgn;Z.lo.value.fromArray(FXV.lo);Z.hi.value.fromArray(FXV.hi);Z.toneMappingExposure.value=RD.toneMappingExposure;
 Z.pi.value.copy(CAM.projectionMatrixInverse);Z.vi.value.copy(CAM.matrixWorld);Z.pv.value.copy(PVM);Z.mk.value=pvOk&&dt?clamp(FXV.mb*.55/60/dt,0,1):0;Z.wet.value=FXV.wet;Z.asp.value=p.w/p.h;if(p.sr){Z.s.value=p.sr.texture;Z.ks.value=FXV.rip>=0?1:0;Z.dr.value=dropTex()}
 pass(PM_.fin,null);PVM.multiplyMatrices(CAM.projectionMatrix,CAM.matrixWorldInverse);pvOk=1}
// ---- a geometry collector: many shapes in, one mesh out. aq = roughness, metal, glow
const TM=(x,y,z,rx,ry,rz,sx,sy,sz)=>new T3.Matrix4().compose(new T3.Vector3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx||0,ry||0,rz||0)),new T3.Vector3(sx==null?1:sx,sy==null?(sx==null?1:sx):sy,sz==null?(sx==null?1:sx):sz));
const Geo=()=>({p:[],n:[],c:[],i:[],q:[],u:[]}),N3=new T3.Matrix3();
function add(G,g,m,c,o){o=o||{};const P0=g.attributes.position,N0=g.attributes.normal,U0=g.attributes.uv,b=G.p.length/3,sh=o.q||[0.7,0,0],us=o.us||1,ud=o.ud||0;N3.getNormalMatrix(m);C1.set(c);if(o.top)C2.set(o.top);let y0=0,y1=1;if(o.dk!=null){y0=1e9;y1=-1e9;for(let i=0;i<P0.count;i++){const y=P0.getY(i);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
 for(let i=0;i<P0.count;i++){V1.fromBufferAttribute(P0,i);const ly=V1.y;V2.fromBufferAttribute(N0,i);V1.applyMatrix4(m);V2.applyMatrix3(N3).normalize();G.p.push(V1.x,V1.y,V1.z);G.n.push(V2.x,V2.y,V2.z);G.q.push(sh[0],sh[1],sh[2]||0);const k=o.dk!=null?lerp(o.dk,1,(ly-y0)/(y1-y0||1)):1,q=o.top&&V2.y>0.6?C2:C1;G.c.push(q.r*k,q.g*k,q.b*k);
  if(o.box){const ax=abs(V2.x),ay=abs(V2.y),az=abs(V2.z);if(ay>ax&&ay>az)G.u.push(V1.x*us,V1.z*us);else if(ax>az)G.u.push(V1.z*us,V1.y*us);else G.u.push(V1.x*us,V1.y*us)}else if(U0)G.u.push(U0.getX(i)*(o.uv?o.uv[2]-o.uv[0]:1)+(o.uv?o.uv[0]:0),U0.getY(i)*(o.uv?o.uv[3]-o.uv[1]:1)+(o.uv?o.uv[1]:0));else G.u.push(0,0)}
 const fl=m.determinant()<0,ix=g.index?k=>g.index.getX(k):k=>k,n=g.index?g.index.count:P0.count;for(let i=0;i<n;i+=3){G.i.push(b+ix(i),b+ix(i+(fl?2:1)),b+ix(i+(fl?1:2)))}return G}
function bake(G){const g=new T3.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T3.Float32BufferAttribute(a,k));f('position',G.p,3);f('normal',G.n,3);f('color',G.c,3);f('aq',G.q,3);f('uv',G.u,2);g.setIndex(G.i);return g}
function rbox(hx,hy,hz,b){b=Math.min(b==null?0.05:b,hx*0.48,hy*0.48,hz*0.48);const g=new T3.BoxGeometry(2,2,2,3,3,3),p=g.attributes.position,n=g.attributes.normal,H=[hx,hy,hz];for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],q=[0,0,0],d=[0,0,0];for(let a=0;a<3;a++){q[a]=Math.sign(v[a])*(H[a]-b);d[a]=Math.abs(v[a])>0.9?Math.sign(v[a]):0}const l=hyp(d[0],d[1],d[2])||1;p.setXYZ(i,q[0]+d[0]/l*b,q[1]+d[1]/l*b,q[2]+d[2]/l*b);n.setXYZ(i,d[0]/l,d[1]/l,d[2]/l)}return g}
const cyl=(a,b,hh,s,o)=>new T3.CylinderGeometry(a,b,hh,s||14,1,!!o),sph=(r,a,b)=>new T3.SphereGeometry(r,a||14,b||10),bx=(x,y,z)=>new T3.BoxGeometry(x,y,z),tor=(r,t,a,b,arc)=>new T3.TorusGeometry(r,t,a||8,b||20,arc);
// ---- light from real sky pictures (jpg of c/(1+c)): used for ambient light and for what the paint mirrors
let ENVK='',ENVR=null;const HDRI={};
function loadHdr(k){return HDRI[k]||(HDRI[k]=new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,512,256);const a=x.getImageData(0,0,512,256).data,f=new Uint16Array(512*256*4),hf=T3.DataUtils.toHalfFloat;for(let y=0;y<256;y++)for(let z=0;z<512;z++){const s=(y*512+z)*4,d=((255-y)*512+z)*4;for(let k=0;k<3;k++){const v=Math.pow(a[s+k]/255,2);f[d+k]=hf(Math.min(60,v/(1.0045-v)))}f[d+3]=15360}/* half floats: an iPhone cannot smooth a full-float picture, all light from around was black there */const t=new T3.DataTexture(f,512,256,T3.RGBAFormat,T3.HalfFloatType);t.mapping=T3.EquirectangularReflectionMapping;t.magFilter=t.minFilter=T3.LinearFilter;t.colorSpace=T3.LinearSRGBColorSpace;t.needsUpdate=true;res(t)};i.onerror=()=>res(null);i.src=DIR+'env/'+k+'.jpg'}))}
async function envSet(k,o){o=o||{};const key=k+(o.k||1);if(ENVK===key)return;const t=await loadHdr(k);if(!t)return;ENVK=key;const pm=new T3.PMREMGenerator(RD);let r;if(o.sky){const s=new T3.Scene();s.background=t;r=pm.fromScene(s,0,.1,50)}else r=pm.fromEquirectangular(t);if(ENVR)ENVR.dispose();ENVR=r;SC.environment=r.texture;pm.dispose();t.dispose()}
// ================= LIGHT AND AIR shared by every shader: fog with sun glow, head lamps, lamp light kept in the corners =================
const GU={uT:{value:0},uWet:{value:0},uRain:{value:0},uDrop:{value:null},uLp:{value:[0,1,2,3].map(()=>new T3.Vector4(0,-99,0,0))},uLc:{value:col('#ffd9a0')},uCrk:{value:null},
 uFg:{value:new T3.Vector4(.004,0,0,.02)},uFc:{value:col('#9aa6b0')},uFs:{value:col('#ffd8a0')},uSd:{value:new T3.Vector3(.4,.4,.8)},uHp:{value:new T3.Vector3()},uHd:{value:new T3.Vector3(0,0,1)},uHr:{value:new T3.Vector3(1,0,0)},uHi:{value:0},uSnow:{value:0},uWind:{value:new T3.Vector2(.6,.3)},uSpl:{value:1}};
const FOGF=`uniform vec4 uFg;uniform vec3 uFc,uFs,uSd;
vec3 fogCol(vec3 d){float s=max(dot(d,uSd),0.);return mix(uFc,uFs,clamp(pow(s,5.)*.75+pow(s,40.)*.5,0.,1.));}
vec3 fogIt(vec3 c,vec3 wp){vec3 d=wp-cameraPosition;float l=length(d);d/=l;float hy=max(0.,(wp.y+cameraPosition.y)*.5-uFg.z);float f=1.-exp(-max(0.,l-uFg.y)*uFg.x*exp(-hy*uFg.w));return mix(c,fogCol(d),clamp(f,0.,1.));}`;
{const C=T3.ShaderChunk;C.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFw;\n#endif';C.fog_vertex=`#ifdef USE_FOG
#ifdef USE_INSTANCING
vFw=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
vFw=(modelMatrix*vec4(transformed,1.)).xyz;
#endif
#endif`;C.fog_pars_fragment='#ifdef USE_FOG\nvarying vec3 vFw;\n'+FOGF+'\n#endif';C.fog_fragment='#ifdef USE_FOG\ngl_FragColor.rgb=fogIt(gl_FragColor.rgb,vFw);\n#endif'}
// two beams of the head lamps
const HLF=`uniform vec3 uHp,uHd,uHr;uniform float uHi;
vec3 headL(vec3 wp,vec3 n){if(uHi<=0.)return vec3(0.);vec3 d=wp-uHp;float l=length(d);d/=l;float s=dot(d,uHr),f=dot(d,uHd);if(f<.5)return vec3(0.);float up=dot(cross(uHd,uHr),d);float b=exp(-pow((s-.11)*6.5,2.))+exp(-pow((s+.11)*6.5,2.));b=b*.75+.22*exp(-s*s*7.);b*=exp(-pow(max(0.,up+.02)*11.,2.))*exp(-pow(min(0.,up+.02)*3.4,2.))+.05;return vec3(1.,.93,.80)*uHi*b*smoothstep(.55,.8,f)*max(.32,dot(n,-d)+.12)*26./(4.+l*.55+l*l*.055);}`;
// adds the shared light and the right alpha to any lit material. o.lm = lamp light from the corners, o.a = alpha to write
function lit(m,o){o=o||{};const pre=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(pre)pre.call(m,s,r);Object.assign(s.uniforms,GU,o.u||{});s.vertexShader='varying vec3 vWp;'+(o.lm?'attribute vec3 lm;varying vec3 vLm;':'')+(o.vp||'')+'\n'+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
#ifdef USE_INSTANCING
vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
vWp=(modelMatrix*vec4(transformed,1.)).xyz;
#endif
${o.lm?'vLm=lm;':''}${o.v||''}`);if(o.vb)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+o.vb);
  s.fragmentShader='varying vec3 vWp;'+(o.lm?'varying vec3 vLm;':'')+'uniform float uT,uWet,uRain,uSnow;uniform sampler2D uCrk;\n'+HLF+(o.fp||'')+'\n'+s.fragmentShader;for(const[a,b]of o.r||[])s.fragmentShader=s.fragmentShader.replace(a,b);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`${m.isMeshBasicMaterial?'':`{vec3 wNn=inverseTransformDirection(normal,viewMatrix);vec3 XL=headL(vWp,wNn)${o.lm?'+vLm':''};outgoingLight+=diffuseColor.rgb*XL;}`}
${o.o||''}
#include <opaque_fragment>
gl_FragColor.a=${o.a||'0.'};`)};m.customProgramCacheKey=()=>'L'+(o.key||'')+JSON.stringify([o.a,!!o.lm]);return m}
const bumpG=(h,k)=>`{vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(${h}),hy=dFdy(${h});vec3 r1=cross(-dy,normal),r2=cross(normal,-dx);float dt=dot(-dx,r1);vec3 g=sign(dt)*(hx*r1+hy*r2)*${k};float g2=length(g)/max(abs(dt),1e-9);if(g2>1.6)g*=1.6/g2;normal=normalize(abs(dt)*normal-g);}`;
const TEX={};function loadTex(k,o){o=o||{};return TEX[k]||(TEX[k]=new Promise(res=>{const i=new Image();i.onload=()=>{const t=new T3.Texture(i);t.colorSpace=T3.SRGBColorSpace;if(!o.cl)t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=o.an||6;t.premultiplyAlpha=false;t.needsUpdate=true;TEX[k].t=t;res(t)};i.onerror=()=>{const t=dataTex(4,4,()=>[120,110,100,160]);TEX[k].t=t;res(t)};i.src=(o.own?'tex/':DIR+'tex/')+k+'.webp?v=1'}))}
// ---- sky: colours, clouds, sun, stars. The horizon has the colour of the fog
const SKYM=new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:Object.assign({},GU,{uZ:{value:col('#5b7fa8')},uCl:{value:col('#ffffff')},uCd:{value:col('#77808c')},uCa:{value:.6},uSt:{value:0},uSi:{value:1}}),vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 vD;uniform vec3 uZ,uCl,uCd;uniform float uCa,uSt,uSi,uT;uniform sampler2D uCrk;${FOGF}
float nb(vec2 p){return texture2D(uCrk,p).b;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(fogCol(normalize(vec3(d.x,0.,d.z))),uZ,pow(smoothstep(0.,.62,y),.62));float s=max(dot(d,uSd),0.);
if(uSt>0.){vec3 q=floor(d*190.),sf=fract(d*190.)-.5;float h=fract(sin(dot(q,vec3(12.99,78.2,37.7)))*43758.5);c+=vec3(.9,.95,1.)*step(.9965,h)*smoothstep(.42,.12,length(sf))*uSt*smoothstep(.05,.3,y)*(.4+.6*fract(h*77.));}
vec2 p=d.xz/(d.y+.16)*.085+uT*.0011;float n=nb(p)*.62+nb(p*2.7+.3)*.26+nb(p*6.1)*.12;float a=smoothstep(.62-uCa*.42,.95-uCa*.30,n)*smoothstep(.015,.22,d.y);float lt=smoothstep(.35,.8,nb(p+uSd.xz*.035)+.12);vec3 cc=mix(uCl,uCd,lt*.85+.1)+uFs*pow(s,7.)*.55*(1.-lt*.6);c=mix(c,cc,a*.93);
c+=uFs*(pow(s,900.)*28.+pow(s,60.)*.5+pow(s,8.)*.10)*uSi*(1.-a*.85);gl_FragColor=vec4(c,0.);}`});
const SKY=new T3.Mesh(new T3.SphereGeometry(10,40,24),SKYM);SKY.frustumCulled=false;SKY.renderOrder=-9;SC.add(SKY);

