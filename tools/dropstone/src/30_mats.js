// ================= MATERIALS: solid through and through (the picture is made inside the block, so every cut and splinter shows the real inside) =================
// c = 7 stones, 7 old stone, 8 frame; bg = back wall; sun/env/hemi = light; ui = colour of the page
const MATS=[
 {id:'wood',n:'Wood',c:['#e3bd80','#8a4f2a','#b9301f','#5f8a3a','#6d3f7c','#33586b','#d9822b','#6f655a','#6e4526'],bg:'#1d130c',sun:['#ffdcae',1.75],env:.50,hemi:.18,ui:'#e8a94e',r:.085,n_:2,sh:'long'},
 {id:'crystal',n:'Crystal',c:['#43d6ff','#ffd23e','#c04bff','#38f08a','#ff3d6a','#3f6bff','#ff8a2e','#8d95ad','#4b4a78'],bg:'#0a0a16',sun:['#dfe6ff',1.7],env:1.0,hemi:.12,ui:'#8f9bff',r:.13,n_:1,sh:'shard'},
 {id:'stone',n:'Black stone',c:['#25c9ff','#ffc421','#c94bff','#4dff7a','#ff2f2f','#3f78ff','#ff7a18','#57504c','#2a2220'],bg:'#0d0908',sun:['#ffcfa6',2.0],env:.80,hemi:.14,ui:'#ff7a2e',r:.07,n_:1,sh:'chunk'},
 {id:'marble',n:'Marble',c:['#f1ede4','#d9a441','#a03a4c','#3f8f6c','#2c2c33','#5a7fae','#d98f78','#9b958a','#ded8cc'],bg:'#2b2925',sun:['#fff3df',1.7],env:.70,hemi:.22,ui:'#e2c078',r:.075,n_:2,sh:'chunk',p:3000},
 {id:'ice',n:'Ice',c:['#7fe4ff','#f4fbff','#8f7bff','#48e6b4','#ff86b8','#2f86ff','#c7f06a','#8fa4b4','#a9d3e6'],bg:'#0a1c2c',sun:['#d6f0ff',2.3],env:1.1,hemi:.4,ui:'#7fe0ff',r:.12,n_:2,sh:'shard',p:3000},
 {id:'lava',n:'Lava',c:['#ff7a10','#ffd21a','#ff2f7a','#6dff3a','#ff2410','#3fa8ff','#fff0c0','#4a403c','#2b1f1c'],bg:'#120604',sun:['#ffb070',1.7],env:.45,hemi:.10,ui:'#ff5a1e',r:.1,n_:2,sh:'chunk',p:5000},
 {id:'gold',n:'Gold',c:['#ffc23c','#e9eef2','#c9683a','#7fae5a','#d9808a','#4f86c9','#8a6a3a','#6e6a66','#b98a2c'],bg:'#1c1208',sun:['#fff0cf',1.9],env:1.25,hemi:.2,ui:'#ffcf55',r:.1,n_:2,sh:'chunk',p:8000},
 {id:'neon',n:'Neon',c:['#16e6ff','#ffe21a','#d02bff','#2bff7a','#ff1f5a','#3a5bff','#ff8a16','#6a7088','#1c1d2b'],bg:'#07070f',sun:['#cfd6ff',.9],env:.28,hemi:.08,ui:'#ff3fa4',r:.11,n_:2,sh:'shard',p:8000}];
const MBY={};MATS.forEach((m,i)=>{m.i=i;MBY[m.id]=m});let MAT=MATS[0];
const GU={uT:{value:0},uB:{value:null},uN:{value:null},uV:{value:null},uFl:{value:0},uDk:{value:0},uPl:{value:new T3.Vector3(0,10,2)},uC:{value:MATS[0].c.map(c=>col(c))},uGl:{value:1}};
// two pictures made at the start: smooth noise that is read as 3D noise, and a net of cracks (distance to the next edge)
{const N=128,R=rng(5),a=new Uint8Array(N*N*4),v=[];for(let i=0;i<N*N;i++)v.push(R()*255|0);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;a[i]=v[y*N+x];a[i+1]=v[((y-17+N)%N)*N+(x-37+N)%N];a[i+2]=v[(y*N+x+7777)%(N*N)];a[i+3]=v[(y*N+x+3333)%(N*N)]}const t=new T3.DataTexture(a,N,N);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=t.minFilter=T3.LinearFilter;t.needsUpdate=true;GU.uN.value=t}
{const N=256,K=9,R=rng(23),pt=[];for(let i=0;i<K*K;i++)pt.push([R(),R(),R()]);const a=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*K,v=y/N*K,ix=u|0,iy=v|0;let b=9,bx=0,by=0,id=0;const L=[];for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=pt[((iy+j+K)%K)*K+(ix+i+K)%K],dx=ix+i+q[0]*.86+.07-u,dy=iy+j+q[1]*.86+.07-v,d=dx*dx+dy*dy;L.push([dx,dy]);if(d<b){b=d;bx=dx;by=dy;id=q[2]}}let e=9;for(const[dx,dy]of L){const ax=dx-bx,ay=dy-by,l=hyp(ax,ay);if(l>1e-4)e=Math.min(e,((dx+bx)*.5*ax+(dy+by)*.5*ay)/l)}const i=(y*N+x)*4;a[i]=clamp(e*2,0,1)*255;a[i+1]=id*255;a[i+2]=Math.sqrt(b)*255;a[i+3]=255}const t=new T3.DataTexture(a,N,N);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;GU.uV.value=t}
// what stands in the well: rgb = its light, a = is there something. Blocks, walls and frame read it: soft shade and coloured light from the neighbours
const BDT=new Uint8Array(BW*BT*4),BTX=new T3.DataTexture(BDT,BW,BT);BTX.magFilter=BTX.minFilter=T3.LinearFilter;BTX.needsUpdate=true;GU.uB.value=BTX;
const PARS=`
uniform float uT,uFl,uDk,uGl;uniform sampler2D uB,uN,uV;uniform vec3 uC[9],uPl;varying vec3 vO,vNo,vP,vW;varying vec4 vA,vI;
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=(i.xy+vec2(37.,17.)*i.z)+f.xy;vec2 r=texture2D(uN,(u+.5)/128.).yx;return mix(r.x,r.y,f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.03+7.)*.27+n3(p*4.1+3.)*.15+n3(p*8.2)*.08;}
vec4 bd(vec2 p){return texture2D(uB,(p+vec2(5.,0.))/vec2(10.,22.));}
// the net of cracks on the side we look at
vec4 crk(vec3 q,vec3 n,float s){vec3 a=abs(n);vec2 u=a.z>.6?q.xy:a.y>a.x?q.xz+vec2(.37,.11):q.zy+vec2(.71,.43);return texture2D(uV,u*s+vec2(q.z*.03));}
// distance from the outline of the whole stone, 0 at its edge
float outl(){float m=floor(vA.x+.5),d=9.;if(m>15.)return .5;vec2 p=vP.xy;float r=mod(m,2.),u=mod(floor(m/2.),2.),l=mod(floor(m/4.),2.),b=floor(m/8.);if(r<.5)d=min(d,.5-p.x);if(u<.5)d=min(d,.5-p.y);if(l<.5)d=min(d,.5+p.x);if(b<.5)d=min(d,.5+p.y);return d;}
`;
// per material: base colour b, roughness ro, metal me, own light em, bump height hh (from solid point q, side no, colour k)
const BODY={
wood:`vec3 ax=vec3(3.+sd*5.,1.6+fract(sd*7.)*2.2,-1.4-fract(sd*13.)*2.);float wr=n3(q*vec3(.45,1.1,1.1)+sd*40.)*.75+n3(q*vec3(1.1,3.,3.)+9.)*.16;float r=length((q-ax).yz+wr*.5)*(5.2+fract(sd*3.)*2.)+wr*1.2;float f=fract(r),ring=smoothstep(0.,.72,f)*(1.-smoothstep(.86,1.,f));
 float fi=n3(q*vec3(1.6,30.,30.)+sd*9.),po=smoothstep(.70,.98,n3(q*vec3(1.5,26.,26.)));float big=n3(q*vec3(.6,1.7,1.7)+sd*21.);
 b=k*mix(.98,.56,ring*.85)*mix(.86,1.05,fi)*mix(.86,1.08,big);b=mix(b,b*b*.5+b*.22,po*.6*(1.-abs(no.x)*.6));if(abs(no.x)>.7&&old<.5)b*=mix(.62,.84,ring);ro=.36+ring*.12+po*.22;hh=(ring*.4-po*.3)*.0010;
 if(old>.5){float g=n3(q*vec3(2.,9.,9.));b=mix(b*.8,vec3(.15,.13,.11),.55)*mix(.5,1.1,g);ro=.85;hh=g*.012;}`,
crystal:`vec3 V=normalize(cameraPosition-vW),Nw=inverseTransformDirection(normal,viewMatrix);float s1=n3(q*2.3+sd*31.),s2=n3(q*vec3(5.,1.3,2.)+sd*17.);float pl=abs(fract(dot(q,normalize(vec3(.6,.7,.4)))*1.3+sd*3.+s1*.35)-.5);float cr=smoothstep(.030,.0,pl)*smoothstep(.35,.7,s2);
 vec3 I=refract(-V,normalize(Nw+(vec3(s1,s2,n3(q*3.1))-.5)*.55),.66);vec3 rf=ENVF(I,.12);vec3 I2=refract(-V,normalize(Nw+(vec3(s2,s1,.5)-.5)*.9),.60);rf=mix(rf,ENVF(I2,.3),.45);
 float fr=pow(1.-max(dot(V,Nw),0.),3.);vec3 kk=k*k*1.2+k*.12;float up=smoothstep(-.6,.6,vP.y+vP.x*.35);b=k*.06;ro=.05;em=rf*kk*1.55+k*(.10+.20*up)*uGl+k*cr*1.3+mix(k,vec3(1.),.5)*fr*.30;em+=kk*smoothstep(.62,.92,n3(q*3.4+sd*5.))*.55;hh=0.;
 if(old>.5){float g=fb(q*2.6);em=rf*.03*vec3(.8,.85,1.)+vec3(.30,.35,.9)*smoothstep(.74,.80,n3(q*4.+3.))*.10;b=vec3(.075,.078,.115)*mix(.5,1.5,g);ro=.62;hh=g*.009;}`,
stone:`float cl=fb(q*1.7+sd*20.);vec4 c1=crk(q+sd*9.+(cl-.5)*.16,no,.155),c2=crk(q*1.02+sd*5.+(cl-.5)*.1,no,.41);float fl=.62+.38*sin(uT*1.6+sd*30.+q.x*1.3+q.y)*n3(q*1.5+vec3(0.,-uT*.35,0.));float e1=smoothstep(.085,.012,c1.x),h1=smoothstep(.34,.0,c1.x),e2=smoothstep(.055,.0,c2.x)*smoothstep(.55,.28,c1.x)*smoothstep(.35,.6,n3(q*1.1+sd*8.));
 b=vec3(.020,.019,.021)*mix(.6,2.1,cl)+k*.010;ro=mix(.10,.32,smoothstep(.45,.75,cl));em=(k*(e1*2.3+e2*1.0)*fl+mix(k,vec3(1.),.55)*smoothstep(.03,.0,c1.x)*1.6*fl+k*h1*h1*.16)*uGl;b*=1.-.7*e1;hh=(-e1*.9-e2*.5)*.010;if(vA.y>7.5){float c3=smoothstep(.030,.0,c1.x)*smoothstep(.42,.6,n3(q*.8+9.));b=vec3(.050,.044,.042)*mix(.45,1.7,cl)*(1.-.8*c3);em=vec3(1.,.30,.05)*c3*smoothstep(.60,.76,n3(q*.30+3.))*fl*1.5*uGl;ro=.34+.3*cl;hh=(fb(q*2.2)*.8-c3*.6)*.010;}
 if(old>.5){b=k*mix(.45,1.15,fb(q*3.1+sd*9.));b*=mix(1.,.45,e1*.8);ro=.86;em=vec3(0.);hh=(cl*1.2-e1*.8+n3(q*9.)*.3)*.010;}`,
marble:`float wa=fb(q*1.25+sd*40.);vec3 qq=q+(vec3(wa,fb(q*1.3+19.),wa*.7)-.5)*1.5;float v1=abs(sin(dot(qq,vec3(1.7,2.3,1.1))*1.25+sd*20.)),v2=abs(sin(dot(qq,vec3(-2.6,1.2,2.))*2.1+sd*9.));float ve=pow(1.-v1,9.)*.95+pow(1.-v2,16.)*.55;float cl=fb(q*2.4+sd*12.);float lk=dot(k,vec3(.3,.6,.1));vec3 vc=lk>.45?k*vec3(.42,.42,.46):lk<.07?vec3(.92,.88,.80):mix(k,vec3(.96,.93,.88),.72);
 b=mix(k*mix(.84,1.08,cl),vc,clamp(ve,0.,1.)*.8);ro=.13+cl*.08;hh=0.;float ol=outl();if(old<.5&&vA.y<7.5){float gd=smoothstep(.092,.080,ol)*step(.3,no.z+.45*step(ol,.075));gd=max(gd*step(.6,no.z),step(no.z,.93)*step(.05,no.z));if(vA.x>15.5)gd=abs(vA.y-1.)<.5&&vA.x<16.5?1.:0.;vec3 G=vec3(1.,.70,.28);b=mix(b,G,gd);me=gd;ro=mix(ro,.24,gd);}
 if(old>.5){b=k*mix(.5,1.05,fb(q*2.6));ro=.8;hh=n3(q*12.)*.012;}`,
ice:`vec3 V=normalize(cameraPosition-vW),Nw=inverseTransformDirection(normal,viewMatrix);float s1=n3(q*2.1+sd*31.),s2=n3(q*4.3+sd*17.),fr0=fb(q*3.2+sd*8.);vec4 c1=crk(q+sd*9.+(s1-.5)*.3,no,.12);float cr=smoothstep(.05,.0,c1.x)*smoothstep(.25,.6,s2);vec3 bq=q*7.;float bu=smoothstep(.80,.86,n3(bq+sd*50.));
 vec3 I=refract(-V,normalize(Nw+(vec3(s1,s2,s1)-.5)*.5),.75);vec3 rf=ENVF(I,.3);float fre=pow(1.-max(dot(V,Nw),0.),2.6);float ed=smoothstep(.20,.03,outl()+(fr0-.5)*.16);float up=smoothstep(-.6,.6,vP.y);b=mix(k*.16,vec3(.72,.85,.95),ed*.62+cr*.25);ro=mix(.09,.55,ed);
 em=(rf*(k*k*.8+k*.35)*1.05+k*(.07+.17*up))*(1.-ed*.7)*uGl+vec3(.75,.92,1.)*(cr*.35+bu*.28)+mix(k,vec3(1.),.6)*fre*.20;hh=(ed*fr0*.9+n3(q*6.)*.12)*.007;
 if(old>.5){b=vec3(.62,.74,.84)*mix(.6,1.1,fr0);em=rf*.05;ro=.75;hh=fr0*.010;}`,
lava:`if(vA.y>7.5)k=vec3(1.,.22,.03);float cl=fb(q*1.6+sd*20.);vec3 fq=q+vec3(0.,uT*.05,0.);float w1=n3(fq*1.9+sd*7.),w2=n3(fq*4.6-vec3(uT*.12,0.,uT*.08)+3.);vec4 c1=crk(q+sd*9.+(cl-.5)*.34,no,.135);float ho=smoothstep(.40,.06,c1.x+(cl-.5)*.36);float cr=1.-ho;float pu=.75+.25*sin(uT*2.1+sd*40.+w1*6.);vec3 hot=mix(k*.9,mix(k,vec3(1.,.95,.75),.62),smoothstep(.35,.85,w2*ho*1.25));
 b=vec3(.050,.040,.036)*mix(.5,1.9,cl)*cr;ro=.86;em=(hot*ho*ho*(1.05+w2*1.5)*pu+k*smoothstep(.62,.30,c1.x)*.12)*uGl;hh=(cr*.9+n3(q*6.)*.3)*.009;if(vA.y>7.5){float on=smoothstep(.60,.74,n3(q*.42+5.));em*=on*.55;ro=.95;b=mix(vec3(.050,.040,.036)*mix(.5,1.9,cl),b,on);}
 if(old>.5){b=k*mix(.4,1.1,fb(q*3.));em=k*ho*ho*vec3(1.,.3,.1)*.25;ro=.9;}`,
gold:`float cl=n3(q*2.+sd*11.);vec4 c1=crk(q+sd*9.,no,.29);float du=c1.z;float br=n3(q*vec3(2.,60.,60.));b=k*mix(.86,1.08,cl);me=1.;ro=.20+.12*cl+br*.05;hh=(du*du*1.7)*.0065;if(vA.y>7.5){b*=.62+.2*cl;ro=.34;hh*=.5;}float ol=outl();if(old<.5&&vA.y<7.5&&no.z>.7){float gr=smoothstep(.150,.165,ol)*smoothstep(.215,.200,ol);b*=1.-.62*gr;hh=mix(hh*step(.2,ol),-.008,gr);if(ol<.15){ro=.16;}}
 if(old>.5){b=k*mix(.35,.9,fb(q*3.));me=.55;ro=.66;hh=n3(q*6.)*.008;}`,
neon:`float ol=outl();float cl=n3(q*3.);vec3 V=normalize(cameraPosition-vW),Nw=inverseTransformDirection(normal,viewMatrix);float fre=pow(1.-max(dot(V,Nw),0.),3.);float tb=smoothstep(.055,.018,abs(ol-.17))*step(.5,no.z),gw=exp(-abs(ol-.17)*9.)*max(no.z,.35),co=smoothstep(.022,.0,abs(ol-.17))*step(.5,no.z);float hu=.94+.06*sin(uT*50.+sd*70.)*step(.8,fract(sd*9.+uT*.15));b=vec3(.012,.013,.022)+k*.02;ro=.09;em=(k*tb*1.75+vec3(1.)*co*.55+k*gw*.30+k*fre*.30+k*.045)*hu*uGl;hh=0.;if(vA.y>7.5){em=vec3(0.);b=vec3(.022,.022,.036);ro=.42;}
 if(old>.5){b=vec3(.075,.08,.11);ro=.45;em=vec3(0.);hh=smoothstep(.17,.19,ol)*.006;}`};
const MC={};
// the material: stone:1 = blocks and splinters, frame uses the same one
function matOf(M){if(MC[M.id])return MC[M.id];const m=new T3.MeshStandardMaterial({roughness:.5,metalness:0,color:'#fff',emissive:'#fff',emissiveIntensity:1});m.envMapIntensity=M.env;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 ia,ib;attribute vec3 ai,ad;varying vec3 vO,vNo,vP,vW;varying vec4 vA,vI;uniform float uRd;
vec3 rt(vec3 p,float r){return r<.5?p:r<1.5?vec3(-p.y,p.x,p.z):r<2.5?vec3(-p.xy,p.z):vec3(p.y,-p.x,p.z);}`)
  .replace('#include <beginnormal_vertex>',`vec3 objectNormal=normal,pp=position;
if(ia.x<15.5){float m=floor(ia.x+.5);vec4 c=vec4(mod(m,2.),mod(floor(m/2.),2.),mod(floor(m/4.),2.),floor(m/8.));vec3 I=ai,D=ad,Nn=normal;if(c.x>.5&&ai.x>0.){D.x=0.;Nn.x=0.;I.x=.5;}if(c.z>.5&&ai.x<0.){D.x=0.;Nn.x=0.;I.x=-.5;}if(c.y>.5&&ai.y>0.){D.y=0.;Nn.y=0.;I.y=.5;}if(c.w>.5&&ai.y<0.){D.y=0.;Nn.y=0.;I.y=-.5;}float l=length(D);pp=I+(l>.01?D/l:vec3(0.))*uRd;l=length(Nn);if(l>.05)objectNormal=Nn/l;}`)
  .replace('#include <begin_vertex>',`vec3 transformed=pp;vP=pp;vA=ia;vI=ib;vNo=ia.x<15.5?rt(objectNormal,ib.z):objectNormal;
if(ia.x<15.5)vO=rt(pp,ib.z)+vec3(ib.xy,0.);else if(ia.x<16.5)vO=position;else vO=position*vec3(length(instMat()[0].xyz),length(instMat()[1].xyz),length(instMat()[2].xyz))+vec3(ib.xy,0.);`)
  .replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vW=(modelMatrix*wq).xyz;`).replace('void main() {',`#ifdef USE_INSTANCING
mat4 instMat(){return instanceMatrix;}
#else
mat4 instMat(){return mat4(1.);}
#endif
void main() {`);
  s.uniforms.uRd={value:M.r};
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>'+PARS).replace('#include <envmap_physical_pars_fragment>',`#include <envmap_physical_pars_fragment>
#ifdef ENVMAP_TYPE_CUBE_UV
vec3 ENVF(vec3 d,float r){return textureCubeUV(envMap,d,r).rgb*envMapIntensity;}
#else
vec3 ENVF(vec3 d,float r){return vec3(.4);}
#endif`)
  .replace('#include <color_fragment>',`float sd=vA.z,old=step(6.5,vA.y)*step(vA.y,7.5),ty=vA.w;int ki=int(vA.y+.5);vec3 k=ki==0?uC[0]:ki==1?uC[1]:ki==2?uC[2]:ki==3?uC[3]:ki==4?uC[4]:ki==5?uC[5]:ki==6?uC[6]:ki==7?uC[7]:uC[8];vec3 q=vO+vec3(sd*17.,sd*29.,sd*11.),no=normalize(vNo),b=k,em=vec3(0.);float ro=.5,me=0.,hh=0.;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=.5;').replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
  .replace('#include <normal_fragment_maps>',`{${BODY[M.id]}}
if(ty>1.5&&ty<2.5){/* iron: a plate with rivets over the stone */vec2 p=vP.xy;float rv=length(abs(p)-.33);float br=n3(vec3(p*vec2(3.,40.),sd*9.));float xx=min(abs(p.x-p.y),abs(p.x+p.y))*.7;b=vec3(.40,.42,.46)*mix(.7,1.1,br);me=1.;ro=.38+.2*br;em=vec3(0.);hh=smoothstep(.10,.03,rv)*.05+smoothstep(.10,.07,xx)*.03;float ru=smoothstep(.5,.75,n3(vP*5.+sd*30.));b=mix(b,vec3(.30,.13,.06),ru*.6);ro=mix(ro,.8,ru);me=1.-ru*.6;}
if(hh!=0.){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(hh),hy=dFdy(hh);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float de=dot(dx,r1);vec3 g=sign(de)*(hx*r1+hy*r2);normal=normalize(abs(de)*normal-g*8.);}
{/* shade in the gaps and light of the neighbours, read from the picture of the well */
vec3 Nq=inverseTransformDirection(normal,viewMatrix);float inw=step(vW.z,.75)*step(-.6,vW.z);vec2 bp=vW.xy;if(ia_in(bp)*inw>.5){vec4 a=bd(bp+Nq.xy*.62),c=bd(bp+Nq.xy*1.25);float sh=1.-.45*a.a*(1.-abs(Nq.z))-.12*bd(bp+vec2(0.,1.)).a*step(abs(Nq.z),.9);b*=sh;em+=(a.rgb+c.rgb)*(1.-Nq.z*.85)*uGl*.22;}}
em+=k*vI.w*1.1+vec3(1.)*max(0.,vI.w-.45)*1.3;diffuseColor.rgb=b;roughnessFactor=clamp(ro,.04,1.);metalnessFactor=me;`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=em;')
  // darkness levels: only the light of the falling stone
  .replace('#include <opaque_fragment>',`if(uDk>0.){float d=distance(vW,uPl),v=mix(1.,.045+1.05*exp(-d*d*.055),uDk);outgoingLight*=v;}
#include <opaque_fragment>`);
  s.fragmentShader=s.fragmentShader.replace('void main() {','float ia_in(vec2 p){return step(abs(p.x),5.05)*step(-.1,p.y)*step(p.y,21.);}\nvoid main() {')};
 m.customProgramCacheKey=()=>'dst'+M.id;m.userData.M=M;return MC[M.id]=m}

// the back wall of the well: dark, a quiet net of cells, shade behind the stones and their coloured light
function wallMat(){const m=new T3.MeshStandardMaterial({roughness:.7,metalness:0,color:'#fff'});m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU,WU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D uB,uN;uniform vec3 uBg,uPl,uCo;uniform float uT,uDk,uGl,uGr,uCw,uCx;varying vec3 vW;
vec4 bd(vec2 p){return texture2D(uB,(p+vec2(5.,0.))/vec2(10.,22.));}
float n2(vec2 p){return texture2D(uN,p/128.).b;}`).replace('#include <color_fragment>',`vec2 p=vW.xy;vec2 f=fract(p)-.5,g=.5-abs(f);float d=min(g.x,g.y);float ln=smoothstep(.030,.0,d);
float n=n2(p*9.)*.5+n2(p*23.)*.3+n2(p*51.)*.2;vec3 b=uBg*(.72+.6*n)*mix(1.05,.72,smoothstep(0.,18.,p.y)*.6);b=mix(b,b*.45,ln*uGr);b+=uBg*uGr*.55*smoothstep(.055,.03,d)*(1.-ln);
float oc=0.;vec3 li=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785+.4;vec2 o=vec2(cos(a),sin(a));vec4 c=bd(p+o*.55),e=bd(p+o*1.5),e2=bd(p+o*2.9);oc+=c.a*.6+e.a*.4;li+=c.rgb*.5+e.rgb*.4+e2.rgb*.25;}oc/=8.;li/=8.;
b*=1.-.62*oc;float cw=smoothstep(uCw*.5+.12,uCw*.5-.12,abs(p.x-uCx));diffuseColor.rgb=b;vec3 em=li*uGl*.42+uCo*cw*.020*(1.-oc);`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance=em;').replace('#include <opaque_fragment>',`if(uDk>0.){float d2=distance(vW,uPl),v=mix(1.,.05+1.05*exp(-d2*d2*.055),uDk);outgoingLight*=v;}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'dstwall';m.envMapIntensity=.25;return m}
const WU={uBg:{value:col('#222')},uCo:{value:col('#fff')},uGr:{value:1},uCw:{value:0},uCx:{value:0}};
// where the stone would land: only its outline
const GHOST=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:GU.uC,uA:{value:.8},uT:GU.uT},vertexShader:'attribute vec4 ia,ib;varying vec3 vP,vN;varying vec4 vA;void main(){vP=position;vA=ia;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 uC[9];uniform float uA,uT;varying vec3 vP,vN;varying vec4 vA;
void main(){if(vN.z<.5)discard;float m=floor(vA.x+.5),d=9.;vec2 p=vP.xy;float r=mod(m,2.),u=mod(floor(m/2.),2.),l=mod(floor(m/4.),2.),b=floor(m/8.);if(r<.5)d=min(d,.5-p.x);if(u<.5)d=min(d,.5-p.y);if(l<.5)d=min(d,.5+p.x);if(b<.5)d=min(d,.5+p.y);int ki=int(vA.y+.5);vec3 k=ki==0?uC[0]:ki==1?uC[1]:ki==2?uC[2]:ki==3?uC[3]:ki==4?uC[4]:ki==5?uC[5]:ki==6?uC[6]:uC[7];
float e=smoothstep(.095,.075,d)*smoothstep(.02,.035,d);gl_FragColor=vec4(mix(k,vec3(1.),.45),(e*.85+.10)*uA);
#include <colorspace_fragment>
}`});
