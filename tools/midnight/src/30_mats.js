// ================= MARBLES: real glass balls, every colour has its own drawing inside (also for people who mix up colours) =================
const MC=['#d8101c','#f2a408','#0f9440','#1358e8','#8a26dc','#e9e4da'],ML=MC.map(c=>{const k=new T3.Color(c);return[k.r,k.g,k.b]});
// kinds: 0 glass, 1 cut gems, 2 enamelled steel, 3 painted wood, 4 little planets
const SETS=[{id:'glass',n:'Glass',p:0},{id:'gem',n:'Gems',p:2500},{id:'steel',n:'Enamel',p:3500},{id:'wood',n:'Painted wood',p:3000},{id:'planet',n:'Planets',p:6000}];
// crust of the marbles in every world: colour, dark colour, rough, metal
const CRU=[['#8a5a2c','#4a2c14',.6,0],['#4f7a24','#24400f',.95,0],['#d8cdb4','#7c7460',.8,0],['#e8f6ff','#9fc6e0',.18,0],['#8c4a20','#3a1c10',.7,.3],['#2a2c58','#101230',.35,.4]];
const BU={uSet:{value:0},uC0:{value:col('#4f7a24')},uC1:{value:col('#24400f')},uCr:{value:new T3.Vector2(.9,0)},uBt:{value:0},uDk:{value:0},uLm:{value:new T3.Vector4(0,0,3,0)}};
const NOI=`float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const BMAT=new T3.MeshStandardMaterial({roughness:.07,metalness:0,envMapIntensity:.95});
BMAT.onBeforeCompile=s=>{Object.assign(s.uniforms,BU);
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 ia;attribute vec4 ib;varying vec3 vO,vV,vW;varying vec4 vA,vB;varying vec3 vWp;`).replace('#include <begin_vertex>',`#include <begin_vertex>
vO=normalize(position);vA=ia;vB=ib;mat3 im=mat3(modelMatrix)*mat3(instanceMatrix);vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);vWp=wp.xyz;vV=(cameraPosition-wp.xyz)*im;vW=im*position;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO,vV,vW;varying vec4 vA,vB;varying vec3 vWp;uniform int uSet;uniform vec3 uC0,uC1;uniform vec2 uCr;uniform float uBt,uDk;uniform vec4 uLm;vec3 gEm;float gR,gM;${NOI}
vec3 base(float c){return c<.5?vec3(${ML[0].map(v=>v.toFixed(3))}):c<1.5?vec3(${ML[1].map(v=>v.toFixed(3))}):c<2.5?vec3(${ML[2].map(v=>v.toFixed(3))}):c<3.5?vec3(${ML[3].map(v=>v.toFixed(3))}):c<4.5?vec3(${ML[4].map(v=>v.toFixed(3))}):vec3(${ML[5].map(v=>v.toFixed(3))});}
// how much of the inner drawing is at the point q inside the ball
float pat(float c,vec3 q){float l=length(q),a=atan(q.y,q.x);
 if(c<.5)return smoothstep(.34,.10,abs(sin(a*1.5+q.z*1.9)))*smoothstep(.93,.72,l);
 if(c<1.5)return smoothstep(.45,.75,sin(q.y*5.2+sin(q.x*3.4+q.z*2.)*1.5))*smoothstep(1.02,.9,l);
 if(c<2.5)return smoothstep(.45,.75,sin(q.z*8.4+.9))*smoothstep(1.02,.93,l);
 if(c<3.5)return smoothstep(.38,.12,abs(sin(a*.5+q.z*2.2)))*smoothstep(.10,.30,length(q.xy))*smoothstep(1.,.85,l);
 if(c<4.5){vec3 g=abs(q);return smoothstep(.24,.15,min(min(max(g.x,g.y),max(g.y,g.z)),max(g.x,g.z)))*smoothstep(.96,.8,l);}
 return smoothstep(.20,.13,abs(q.z))*smoothstep(.55,.75,l);}
vec3 ink(float c){return c<.5?vec3(1.,.80,.62):c<1.5?vec3(.62,.10,.0):c<2.5?vec3(.42,.92,.22):c<3.5?vec3(.90,.97,1.):c<4.5?vec3(1.,.62,.96):vec3(.045,.045,.07);}`)
 .replace('#include <color_fragment>',`{vec3 o=normalize(vO),V=normalize(vV);float c=vA.x;vec3 B=base(c);gEm=vec3(0.);gR=.07;gM=0.;float f=max(0.,dot(o,V));vec3 W=normalize(vW);
 if(vA.z>.5){float n=vn(o*5.+c),k=vn(o*17.);B=mix(vec3(.17,.165,.17),vec3(.42,.41,.40),n)*(.7+.5*k);diffuseColor.rgb=B;gR=.85;}
 else{
 if(uSet==0){vec3 R=refract(-V,o,.69);float L=-2.*dot(o,R),m=0.;for(int i=0;i<4;i++){vec3 q=o+R*L*(.06+.2*float(i));m=max(m,pat(c,q)*(1.-.13*float(i)));}
  float edge=pow(1.-f,2.2);vec3 T=c>4.5?B:B*(.40+.30*f);T=mix(T,ink(c),m*(c>4.5?1.:.86));T*=1.-edge*.45;diffuseColor.rgb=T;
  // light that went through the glass comes out on the far side
  float g=max(0.,dot(W,normalize(vec3(.38,-.52,.30))));gEm=B*(.03+pow(g,2.6)*(c>4.5?.06:.42))*(1.-m*.6);}
 else if(uSet==1){vec3 cr=normalize(cross(dFdx(vO),dFdy(vO)));float k=max(0.,dot(cr,V));float s=fract(dot(cr,vec3(3.1,5.7,7.3))*1.7);diffuseColor.rgb=B*(.28+.75*s*s+.2*k);gEm=B*pow(s,3.)*.55+B*.06;gR=.03;}
 else if(uSet==2){float m=pat(c,o*.94);diffuseColor.rgb=mix(B*.86,c>4.5?vec3(.06):vec3(.95,.93,.88),smoothstep(.45,.55,m));float q=abs(o.z);float rg=smoothstep(.90,.92,q);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.74,.40),rg);gM=rg;gR=.16;}
 else if(uSet==3){float n=vn(vec3(o.x*3.,o.y*3.,o.z*22.));float m=pat(c,o*.94);diffuseColor.rgb=mix(B*(.72+.28*n),c>4.5?vec3(.10,.07,.05):vec3(.93,.84,.68)*(.8+.2*n),smoothstep(.4,.6,m));gR=.42;}
 else{float n=vn(o*2.6+c*3.)*.6+vn(o*6.+c)*.3+vn(o*14.)*.1;float b=c<.5||c>4.5?smoothstep(.45,.6,n):c<1.5||c>3.5?.5+.5*sin(o.z*13.+n*5.):smoothstep(.48,.54,n);vec3 A=ink(c);diffuseColor.rgb=mix(B*.85,mix(B,A,.75),b*.8);gR=.5;gEm=B*pow(1.-f,2.5)*.9;}
 // crust: moss, shells, ice, rust. The colour stays readable through its holes
 if(vA.y>.01){float n=vn(o*3.2+7.)*.62+vn(o*8.)*.38,k=smoothstep(.40,.47,n+(vA.y-1.)*.6);vec3 K=mix(uC1,uC0,smoothstep(.44,.72,n+.1*vn(o*26.)));diffuseColor.rgb=mix(diffuseColor.rgb*.8,K,k);gEm*=1.-k;gR=mix(gR,uCr.x,k);gM=mix(gM,uCr.y,k);}
 }
 // a sleeping power inside: the whole ball breathes light
 if(vB.x>0.)gEm+=mix(B,vec3(1.,.9,.7),.45)*vB.x*(.35+.30*sin(uBt*7.));
 gEm+=vec3(1.,.95,.85)*vB.y;
 if(uDk>0.){float d=length(vWp.xy-uLm.xy),z=mix(1.,smoothstep(uLm.z,uLm.z*.45,d)*.93+.07,uDk);diffuseColor.rgb*=z;gEm*=z;gR=mix(gR,.6,(1.-z)*.8);}}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gEm;')};
// ================= THE TABLE: one flat sheet, the grooves are cut into it by the picture =================
const FX_=5.9,FY_=8.3,FRES=24;
// way to the next groove, share of the length, way to the next plate
function fieldTex(T,pads){const W=Math.round(FX_*2*FRES),H=Math.round(FY_*2*FRES),D=new Float32Array(W*H).fill(2),S=new Float32Array(W*H),r=1.35;for(const p of T.paths){for(let i=-24;i<p.n;i++){const s=i*p.ds;let hid=false;for(const t of p.tu)if(s>t[0]&&s<t[1]){hid=true;break}if(hid)continue;let X,Y;if(i<0){X=p.X[0]+Math.cos(p.A[0])*s;Y=p.Y[0]+Math.sin(p.A[0])*s}else{X=p.X[i];Y=p.Y[i]}const x0=Math.max(0,Math.floor((X-r+FX_)*FRES)),x1=Math.min(W-1,Math.ceil((X+r+FX_)*FRES)),y0=Math.max(0,Math.floor((Y-r+FY_)*FRES)),y1=Math.min(H-1,Math.ceil((Y+r+FY_)*FRES));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=(x+.5)/FRES-FX_-X,dy=(y+.5)/FRES-FY_-Y,d=dx*dx+dy*dy,k=y*W+x;if(d<D[k]*D[k]){D[k]=Math.sqrt(d);S[k]=s/p.L}}}}
 const f=new Uint16Array(W*H*4),hf=T3.DataUtils.toHalfFloat;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x,X=(x+.5)/FRES-FX_,Y=(y+.5)/FRES-FY_;let d=3;for(const q of pads)d=Math.min(d,hyp(X-q[0],Y-q[1])-q[2]);f[k*4]=hf(D[k]);f[k*4+1]=hf(S[k]);f[k*4+2]=hf(d);f[k*4+3]=15360}
 const t=new T3.DataTexture(f,W,H,T3.RGBAFormat,T3.HalfFloatType);t.magFilter=t.minFilter=T3.LinearFilter;t.needsUpdate=true;t.D=D;t.W=W;t.H=H;return t}
const TU={tD:{value:null},tO:{value:null},tA:{value:null},tN:{value:null},uTs:{value:.12},uSt:{value:1},uTi:{value:col('#fff')},uGc:{value:col('#321')},uMe:{value:col('#fc8')},uOr:{value:new T3.Vector3(.35,1,.9)},uNs:{value:1},uRo:{value:new T3.Vector2(1,0)},uRun:{value:new T3.Vector4(-1,0,0,0)},uDng:{value:0},uDk:BU.uDk,uLm:BU.uLm,uGw:{value:0},uTm:{value:0}};
const TMAT=new T3.MeshStandardMaterial({roughness:1,metalness:1,envMapIntensity:.62});TMAT.onBeforeCompile=s=>{Object.assign(s.uniforms,TU);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vP;varying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position.xy;vWp=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vP;varying vec3 vWp;uniform sampler2D tD,tO,tA,tN;uniform float uTs,uSt,uNs,uDng,uDk,uGw,uTm;uniform vec3 uTi,uGc,uMe,uOr;uniform vec2 uRo;uniform vec4 uRun,uLm;vec3 gN;float gR,gM;vec3 gEm;
vec2 fuv(vec2 p){return(p+vec2(${FX_.toFixed(2)},${FY_.toFixed(2)}))/vec2(${(FX_*2).toFixed(2)},${(FY_*2).toFixed(2)});}`)
 .replace('#include <map_fragment>',`{vec2 u=fuv(vP);vec4 F=texture2D(tD,u);const float E=.05;float dx=texture2D(tD,fuv(vP+vec2(E,0.))).r-texture2D(tD,fuv(vP-vec2(E,0.))).r,dy=texture2D(tD,fuv(vP+vec2(0.,E))).r-texture2D(tD,fuv(vP-vec2(0.,E))).r;vec2 g=vec2(dx,dy);g/=max(.0001,length(g));float d=F.r,px=fwidth(vP.x)+fwidth(vP.y);
 vec3 A=texture2D(tA,vP*uTs).rgb,N=texture2D(tN,vP*uTs).rgb;A=mix(vec3(dot(A,vec3(.3,.6,.1))),A,uSt)*uTi;float o=texture2D(tO,u).r;vec2 oe=vec2(.022,0.);vec2 og=vec2(texture2D(tO,u+oe.xy*.12).r-texture2D(tO,u-oe.xy*.12).r,texture2D(tO,u+oe.yx*.085).r-texture2D(tO,u-oe.yx*.085).r);
 vec3 n=normalize(vec3((N.xy*2.-1.)*uNs,1.));gR=clamp(N.b*uRo.x+uRo.y,.05,1.);gM=0.;gEm=vec3(0.);
 // drawings of metal set into the table
 float k=smoothstep(.35,.65,o)*uOr.y*step(.60,d);A=mix(A,uMe*.92,k);gR=mix(gR,uOr.x,k);gM=mix(gM,uOr.z,k);n=normalize(mix(n,vec3(-og*.5,1.),k));
 // shade around plates and beside the rails
 float sh=smoothstep(-.05,.42,F.b)*.55+.45;A*=sh;A*=mix(1.,.55,smoothstep(.86,.56,d)*step(.565,d));
 float in_=smoothstep(.465+px*.5,.465-px*.5,d),rl=smoothstep(.45,.45+px,d)*smoothstep(.575,.575-px,d);
 // the round bottom of the groove
 float q=clamp(d/.47,0.,.96);vec3 gn=normalize(vec3(-g*q,sqrt(1.-q*q)+.12));vec3 G=uGc*(1.0-.62*smoothstep(.30,1.,q))*(.86+.28*N.b);G*=1.-.35*smoothstep(.12,.0,d);A=mix(A,G,in_);n=normalize(mix(n,gn,in_));gR=mix(gR,.34,in_);gM=mix(gM,.0,in_);
 float t=(d-.512)/.062;A=mix(A,uMe,rl);n=normalize(mix(n,normalize(vec3(g*t*1.15,1.)),rl));gR=mix(gR,.24,rl);gM=mix(gM,1.,rl);
 // light that runs through the grooves; red when the bell is near
 float run=uRun.x>-.5?exp(-abs(F.g-uRun.x)*uRun.y)*uRun.z:0.;gEm+=vec3(1.,.72,.30)*run*(in_*.9+rl*.5);gEm+=vec3(1.,.10,.03)*uDng*smoothstep(.66,1.,F.g)*in_*(.35+.65*smoothstep(.8,.2,q));gEm+=uMe*uGw*(k*.5+rl*.25);
 if(uDk>0.){float z=mix(1.,smoothstep(uLm.z,uLm.z*.45,length(vWp.xy-uLm.xy))*.94+.06,uDk);A*=z;gEm*=z;gR=mix(gR,.8,1.-z);}
 // the edge of the picture goes dark
 float vg=smoothstep(4.6,9.5,abs(vP.x))*.55+smoothstep(7.2,14.,abs(vP.y))*.55;A*=1.-min(.8,vg);
 diffuseColor.rgb=A;gN=n;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;').replace('#include <normal_fragment_maps>','normal=normalize(normalMatrix*gN);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gEm;')
 .replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>\nuniform mat3 normalMatrix;')};
