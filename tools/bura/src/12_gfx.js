// ================= 3D: RENDERER, QUALITY STEPS =================
const T3=THREE,cv=$('c');
T3.ShaderChunk.tonemapping_pars_fragment=T3.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.3,.59,.11));return clamp(mix(vec3(l),c,1.12),0.,1.);}');
const RD=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'default'});
RD.outputColorSpace=T3.SRGBColorSpace;RD.shadowMap.enabled=true;RD.shadowMap.type=T3.PCFSoftShadowMap;RD.shadowMap.autoUpdate=false;RD.toneMapping=T3.CustomToneMapping;RD.toneMappingExposure=0.8;RD.info.autoReset=false;
let w=0,h=0,QUAL=0,POST=null,rt=0;
// 0 best .. 3 simplest. post = bloom and grading; sh = shadow map size; cr = people in the stands
// phones draw straight to the glass, as sharp as they can: a card must be read at once (the old extra pass made everything soft)
const PHONE=matchMedia('(pointer:coarse)').matches,TIER=PHONE?[{d:3,post:0,sh:1536,sv:2},{d:2.5,post:0,sh:1024,sv:2},{d:1.8,post:0,sh:1024,sv:4},{d:1.3,post:0,sh:512,sv:8}]:[{d:2,post:1,sh:2048,sv:2},{d:2,post:1,sh:1024,sv:2},{d:1.5,post:0,sh:1024,sv:4},{d:1,post:0,sh:512,sv:8}];
const SC=new T3.Scene(),CAM=new T3.PerspectiveCamera(40,1,0.1,260);
const col=c=>new T3.Color(c),V1=new T3.Vector3(),V2=new T3.Vector3(),VP=new T3.Vector3(),M4=new T3.Matrix4(),Q4=new T3.Quaternion(),E3=new T3.Euler(),N3=new T3.Matrix3(),C1=new T3.Color(),C2=new T3.Color(),VS=new T3.Vector3(1,1,1),UP=new T3.Vector3(0,1,0);
const HEMI=new T3.HemisphereLight('#cfe2ff','#3a4560',0.7),SUN=new T3.DirectionalLight('#fff4de',2.4);SUN.castShadow=true;
{const c=SUN.shadow.camera;c.near=1;c.far=16;c.left=-3.4;c.right=3.4;c.top=3.4;c.bottom=-3.4;SUN.shadow.bias=-0.0006;SUN.shadow.normalBias=0.02;SUN.shadow.radius=4}
SC.add(HEMI,SUN,SUN.target);
let SHD=1,GCAM=null;function layout(){w=innerWidth;h=innerHeight;const q=TIER[QUAL];RD.setPixelRatio(Math.min(q.d,window.devicePixelRatio||1));RD.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix();if(q.post)postSize();else postFree();
 if(SUN.shadow.mapSize.x!==q.sh){SUN.shadow.mapSize.set(q.sh,q.sh);if(SUN.shadow.map){SUN.shadow.map.dispose();SUN.shadow.map=null}}SHD=1}
function cool_(){PR_battery.free=save.gq===1;PR_battery.heavy=!save.gq;PR_battery.half=save.gq===2;PR_battery.onslow=()=>{if(!save.gq&&QUAL>1)setQ_(QUAL-1)}}
function setQ_(q){QUAL=clamp(q,0,3);layout()}
function cvTex(ww,hh,draw,o){const c=document.createElement('canvas');c.width=ww;c.height=hh;draw(c.getContext('2d'),ww,hh,rng(ww*31+hh+draw.toString().length));const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;if(o&&o.rep)t.wrapS=t.wrapT=T3.RepeatWrapping;return t}
// ---- last pass: bloom and grading
const FQ=new T3.Mesh(new T3.PlaneGeometry(2,2)),FS=new T3.Scene(),FC=new T3.OrthographicCamera(-1,1,1,-1,0,1);FQ.frustumCulled=false;FS.add(FQ);
const VQ='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function pass(mat,rt2){const a=RD.autoClear;RD.autoClear=false;FQ.material=mat;RD.setRenderTarget(rt2);RD.render(FS,FC);RD.setRenderTarget(null);RD.autoClear=a}
const FM=(f,u)=>new T3.ShaderMaterial({uniforms:u,vertexShader:VQ,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false}),PM_={};
PM_.dn=FM('varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+d).rgb+texture2D(t,v-d).rgb+texture2D(t,v+vec2(d.x,-d.y)).rgb+texture2D(t,v+vec2(-d.x,d.y)).rgb;c/=8.;if(any(isnan(c)))c=vec3(0.);if(k>0.){c=min(c,vec3(8.))*step(.9,texture2D(t,v).a);float l=max(c.r,max(c.g,c.b));c*=smoothstep(k*.8,k*1.7,l);}gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T3.Vector2()},k:{value:0}});
PM_.up=FM('varying vec2 v;uniform sampler2D t,b;uniform vec2 d;uniform float k;void main(){vec3 c=texture2D(t,v+vec2(d.x*2.,0)).rgb+texture2D(t,v-vec2(d.x*2.,0)).rgb+texture2D(t,v+vec2(0,d.y*2.)).rgb+texture2D(t,v-vec2(0,d.y*2.)).rgb;c+=2.*(texture2D(t,v+d).rgb+texture2D(t,v-d).rgb+texture2D(t,v+vec2(d.x,-d.y)).rgb+texture2D(t,v+vec2(-d.x,d.y)).rgb);gl_FragColor=vec4(c/12.*k+texture2D(b,v).rgb,1.);}',{t:{value:null},b:{value:null},d:{value:new T3.Vector2()},k:{value:1}});
PM_.fin=FM(`varying vec2 v;uniform sampler2D t,b;uniform float kb,time,bw,zm;uniform vec3 lo,hi;uniform vec4 vg;
#include <tonemapping_pars_fragment>
void main(){vec2 q=v-.5;vec3 c;if(zm>0.){c=vec3(0.);for(int i=0;i<6;i++){c+=texture2D(t,v-q*zm*float(i)*.02).rgb;}c/=6.;}else c=texture2D(t,v).rgb;c+=texture2D(b,v).rgb*kb;c*=1.-dot(q,q)*.55;c=CustomToneMapping(c);float l=dot(c,vec3(.3,.59,.11));c+=(lo*(1.-l)+hi*l)*.05;c=mix(c,c*c*(3.-2.*c),.18);c=mix(c,vec3(l)*vec3(1.02,1.,.94),bw);
c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(v+time,vec2(12.9898,78.233)))*43758.5)-.5)/170.;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},kb:{value:0.5},time:{value:0},bw:{value:0},vg:{value:new T3.Vector4(1,.2,.2,0)},zm:{value:0},lo:{value:new T3.Vector3(-.03,0,.06)},hi:{value:new T3.Vector3(.05,.03,-.03)},toneMappingExposure:{value:0.8}});
function postFree(){if(POST){POST.s.dispose();for(const r of POST.m)r.dispose();POST=null}}
function postSize(){const v=RD.getDrawingBufferSize(new T3.Vector2()),o={type:T3.HalfFloatType,depthBuffer:false};if(POST&&POST.w===v.x&&POST.h===v.y)return;postFree();const m=[];let a=v.x,b=v.y;for(let i=0;i<4;i++){a=Math.max(2,a>>(i?1:2));b=Math.max(2,b>>(i?1:2));m.push(new T3.WebGLRenderTarget(a,b,o))}
 POST={w:v.x,h:v.y,s:new T3.WebGLRenderTarget(v.x,v.y,{type:T3.HalfFloatType,samples:QUAL?2:4}),m,u:m.slice(0,3).map(q=>new T3.WebGLRenderTarget(q.width,q.height,o))};const q=POST;q.m=m.concat(q.u);
 RD.setRenderTarget(q.s);const g=RD.getContext(),ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;RD.setRenderTarget(null);if(!ok&&!g.isContextLost()){for(const t of TIER)t.post=0;postFree()}}
let glOff=false,zoomBlur=0,greyK=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();glOff=true});cv.addEventListener('webglcontextrestored',()=>{setTimeout(()=>{POST=null;ENVT=ENVR=null;envTex(LOOK);layout();glOff=false},60)});
function renderFrame(){if(DEBUG&&window.BLIND)return;if(glOff)return;RD.info.reset();cardMat.uniforms.gA.value=POST?.5:1;if(!POST){RD.setRenderTarget(null);RD.render(SC,CAM);return}
 const p=POST,D=PM_.dn.uniforms,U=PM_.up.uniforms,Z=PM_.fin.uniforms;RD.setRenderTarget(p.s);RD.render(SC,CAM);
 let src=p.s.texture,a=p.w,b=p.h;for(let i=0;i<4;i++){D.t.value=src;D.d.value.set(1/a,1/b);if(!i)D.d.value.multiplyScalar(1.5);D.k.value=i?0:1.5;pass(PM_.dn,p.m[i]);src=p.m[i].texture;a=p.m[i].width;b=p.m[i].height}
 for(let i=2;i>=0;i--){U.t.value=i===2?p.m[3].texture:p.u[i+1].texture;U.b.value=p.m[i].texture;const q=p.m[i+1];U.d.value.set(1/q.width,1/q.height);U.k.value=0.85;pass(PM_.up,p.u[i])}
 Z.t.value=p.s.texture;Z.b.value=p.u[0].texture;Z.kb.value=0.34;Z.time.value=rt%7;Z.bw.value=greyK;Z.zm.value=zoomBlur>0.02?zoomBlur:0;Z.toneMappingExposure.value=RD.toneMappingExposure;pass(PM_.fin,null)}
