// ================= 3D: RENDERER, QUALITY STEPS, LAST PASSES =================
const T3=THREE,CNV=$('c');
T3.ShaderChunk.tonemapping_pars_fragment=T3.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;float p=max(c.r,max(c.g,c.b));c=mix(c,vec3(p),smoothstep(1.6,9.,p)*.55);return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}');
// a phone smooths the edges in its own picture (ms); a second time on the screen itself would only cost power
const PHN=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent),RD=new T3.WebGLRenderer({canvas:CNV,antialias:!PHN||save.gq===2,stencil:false,powerPreference:'high-performance',alpha:false});
RD.outputColorSpace=T3.SRGBColorSpace;RD.toneMapping=T3.CustomToneMapping;RD.toneMappingExposure=1.02;RD.info.autoReset=false;
let w=0,h=0,QUAL=0,POST=null,rt=0;
// 0 best .. 3 simplest: d = sharpness of the screen, r = sharpness of the 3D picture before it is sharpened up to d, ms = smooth edges, sh = shadow map, sv = a new shadow every n frames, pl = small lights
const TIER=[{d:2,r:1.75,post:1,ms:4,pl:4},{d:2,r:1.3,post:1,ms:2,pl:3},{d:1.6,r:1.1,post:1,ms:0,pl:PHN?3:2},{d:1,r:1,post:0,ms:0,pl:1}];
let RS=1;// 1 .. .7: less sharpness on a phone that is a little too slow (see pace in the last file)
const SC=new T3.Scene(),CAM=new T3.PerspectiveCamera(30,1,1,120);SC.add(CAM);
const col=c=>new T3.Color(c),V1=new T3.Vector3(),V2=new T3.Vector3(),VV3=new T3.Vector3(),VP=new T3.Vector3(),M4=new T3.Matrix4(),M5=new T3.Matrix4(),QT4=new T3.Quaternion(),E3=new T3.Euler(),C1=new T3.Color(),C2=new T3.Color(),UP=new T3.Vector3(0,1,0);
function layout(){w=innerWidth;h=innerHeight;const q=TIER[QUAL];RD.setPixelRatio(Math.min(q.d,window.devicePixelRatio||1));RD.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix();if(q.post)postSize();else postFree();}
function setQ(q,k){q=clamp(q,0,3);const n=q!==QUAL||!POST;QUAL=q;RS=k||1;layout();if(n)matQ()}
const TXL=[];function cvTex(ww,hh,draw,o){o=o||{};const c=document.createElement('canvas');c.width=ww;c.height=hh;draw(c.getContext('2d'),ww,hh,rng(ww*31+hh+draw.toString().length));const t=new T3.CanvasTexture(c);t.colorSpace=o.lin?T3.NoColorSpace:T3.SRGBColorSpace;t.anisotropy=o.an||4;if(o.rep)t.wrapS=t.wrapT=T3.RepeatWrapping;TXL.push(t);return t}
function dataTex(ww,hh,f,o){o=o||{};const a=new Uint8Array(ww*hh*4);for(let y=0,i=0;y<hh;y++)for(let x=0;x<ww;x++,i+=4){const c=f(x,y);a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2];a[i+3]=c[3]==null?255:c[3]}const t=new T3.DataTexture(a,ww,hh);t.colorSpace=o.srgb?T3.SRGBColorSpace:T3.NoColorSpace;t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=o.an||4;t.needsUpdate=true;TXL.push(t);return t}
// ---- last passes
const FQ=new T3.Mesh(new T3.PlaneGeometry(2,2)),FS=new T3.Scene(),FC=new T3.OrthographicCamera(-1,1,1,-1,0,1);FQ.frustumCulled=false;FS.add(FQ);
const VQ='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function pass(mat,rt2){const a=RD.autoClear;RD.autoClear=false;FQ.material=mat;RD.setRenderTarget(rt2);RD.render(FS,FC);RD.setRenderTarget(null);RD.autoClear=a}
const FM=(f,u,d)=>new T3.ShaderMaterial({uniforms:u,vertexShader:VQ,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,defines:d||{}}),PM_={},U2=()=>({value:new T3.Vector2()}),UT=()=>({value:null}),UM=()=>({value:new T3.Matrix4()});
PM_.dn=FM('varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+d).rgb+texture2D(t,v-d).rgb+texture2D(t,v+vec2(d.x,-d.y)).rgb+texture2D(t,v+vec2(-d.x,d.y)).rgb;c/=8.;c=min(c,vec3(24.));if(k>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(k*.7,k*2.2,l);c=min(c,vec3(9.));}gl_FragColor=vec4(c,1.);}',{t:UT(),d:U2(),k:{value:0}});
PM_.up=FM('varying vec2 v;uniform sampler2D t,b;uniform vec2 d;uniform float k;void main(){vec3 c=texture2D(t,v+vec2(d.x*2.,0)).rgb+texture2D(t,v-vec2(d.x*2.,0)).rgb+texture2D(t,v+vec2(0,d.y*2.)).rgb+texture2D(t,v-vec2(0,d.y*2.)).rgb;c+=2.*(texture2D(t,v+d).rgb+texture2D(t,v-d).rgb+texture2D(t,v+vec2(d.x,-d.y)).rgb+texture2D(t,v+vec2(-d.x,d.y)).rgb);gl_FragColor=vec4(c/12.*k+texture2D(b,v).rgb,1.);}',{t:UT(),b:UT(),d:U2(),k:{value:1}});
const FINF=()=>FM(`varying vec2 v;uniform sampler2D t,b;uniform float kb,time,bw,zm,ca,vgn,flash;uniform vec3 lo,hi,hurt;uniform vec2 px;uniform float shp;
#include <tonemapping_pars_fragment>
void main(){vec2 u=v,q=v-.5;vec3 c=texture2D(t,u).rgb;
if(shp>0.){vec3 n=texture2D(t,u+vec2(0.,px.y)).rgb,s=texture2D(t,u-vec2(0.,px.y)).rgb,e=texture2D(t,u+vec2(px.x,0.)).rgb,w=texture2D(t,u-vec2(px.x,0.)).rgb;c=clamp(c+(c*4.-n-s-e-w)*shp,min(c,min(min(n,s),min(e,w))),max(c,max(max(n,s),max(e,w))));}
if(zm>0.){vec3 e=vec3(0.);for(int i=1;i<5;i++)e+=texture2D(t,u-q*zm*float(i)*.03).rgb;c=mix(c,e*.25,.7*smoothstep(.1,.5,length(q)));}
if(ca>0.){vec2 o=q*dot(q,q)*ca;c.r=mix(c.r,texture2D(t,u-o).r,.8);c.b=mix(c.b,texture2D(t,u+o).b,.8);}
c+=texture2D(b,u).rgb*kb;c+=flash;float vg=dot(q,q);c*=1.-vg*vgn;c=CustomToneMapping(c);float l=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),c+(lo*(1.-l)+hi*l)*.05);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.96);
c=mix(c,vec3(l)*vec3(.92,.96,1.05),bw);c=mix(c,hurt,smoothstep(.10,.55,vg)*step(.001,dot(hurt,hurt))*.75);
c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(v+time,vec2(12.9898,78.233)))*43758.5)-.5)/95.;gl_FragColor=vec4(c,1.);}`,{t:UT(),b:UT(),kb:{value:.5},time:{value:0},bw:{value:0},zm:{value:0},ca:{value:0},vgn:{value:.8},flash:{value:0},lo:{value:new T3.Vector3()},hi:{value:new T3.Vector3()},hurt:{value:new T3.Vector3()},px:U2(),shp:{value:0},toneMappingExposure:{value:.8}});
function postFree(){if(POST){POST.s.dispose();for(const r of POST.m)r.dispose();POST=null}}
function postSize(){const v=RD.getDrawingBufferSize(new T3.Vector2()),kr=Math.min(1,Math.min(TIER[QUAL].r,window.devicePixelRatio||1)*RS/RD.getPixelRatio());v.x=Math.round(v.x*kr);v.y=Math.round(v.y*kr);const o={type:T3.HalfFloatType,depthBuffer:false};if(POST&&POST.w===v.x&&POST.h===v.y&&POST.q===QUAL)return;postFree();const q=TIER[QUAL],m=[];let a=v.x,b=v.y;const rtN=(x,y)=>new T3.WebGLRenderTarget(Math.max(2,x|0),Math.max(2,y|0),o);const hf=rtN(a/2,b/2);for(let i=0;i<5;i++){a=a/(i?2:4);b=b/(i?2:4);m.push(rtN(a,b))}
 const s=new T3.WebGLRenderTarget(v.x,v.y,{type:T3.HalfFloatType,samples:q.ms});const u=m.slice(0,4).map(q=>rtN(q.width,q.height));
 POST={k:kr,w:v.x,h:v.y,q:QUAL,s,hf,d:m,u,m:[hf,...m,...u]};if(!PM_.fin)PM_.fin=FINF();
 RD.setRenderTarget(s);const g=RD.getContext(),ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;RD.setRenderTarget(null);if(!ok&&!g.isContextLost()){for(const t of TIER)t.post=0;postFree()}}
const FXV={zoom:0,grey:0,ca:0,flash:0,bloom:.6,lo:[.05,.10,.20],hi:[.22,.10,-.10],th:1.25,vgn:.55,hurt:new T3.Vector3()};
let glOff=false;CNV.addEventListener('webglcontextlost',e=>{e.preventDefault();glOff=true});CNV.addEventListener('webglcontextrestored',()=>{setTimeout(()=>{POST=null;ENVK='';layout();glOff=false},60)});
function renderFrame(dt){if(glOff||window.NOR)return;RD.info.reset();FXR.w=POST?POST.w:0;FXR.h=POST?POST.h:0;shadowPass();if(!POST){RD.setRenderTarget(null);RD.render(SC,CAM);return}
 const p=POST,D=PM_.dn.uniforms,U=PM_.up.uniforms,Z=PM_.fin.uniforms;RD.setRenderTarget(p.s);RD.render(SC,CAM);RD.setRenderTarget(null);
 D.t.value=p.s.texture;D.d.value.set(1/p.w,1/p.h);D.k.value=0;pass(PM_.dn,p.hf);
 let src=p.hf;for(let i=0;i<5;i++){D.t.value=src.texture;D.d.value.set(1/src.width,1/src.height);D.k.value=i?0:FXV.th;pass(PM_.dn,p.d[i]);src=p.d[i]}
 for(let i=3;i>=0;i--){const q=i===3?p.d[4]:p.u[i+1];U.t.value=q.texture;U.b.value=p.d[i].texture;U.d.value.set(1/q.width,1/q.height);U.k.value=.88;pass(PM_.up,p.u[i])}
 Z.t.value=p.s.texture;Z.b.value=p.u[0].texture;Z.kb.value=FXV.bloom*.32;Z.time.value=rt%7;Z.px.value.set(1/p.w,1/p.h);Z.shp.value=p.k<.97?.34:.12;Z.bw.value=FXV.grey;Z.zm.value=FXV.zoom>.02?FXV.zoom:0;Z.ca.value=FXV.ca;Z.flash.value=FXV.flash;Z.vgn.value=FXV.vgn;Z.hurt.value.copy(FXV.hurt);Z.lo.value.fromArray(FXV.lo);Z.hi.value.fromArray(FXV.hi);Z.toneMappingExposure.value=RD.toneMappingExposure;
 pass(PM_.fin,null)}
