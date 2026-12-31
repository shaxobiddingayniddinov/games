// ================= CAR MATERIALS, WHEELS =================
// shared numbers for all shaders
// clear coat over the paint: one more look into the sky picture, and a sharp sun
const COAT=`vec3 cvR(vec3 r,float ro){
#ifdef ENVMAP_TYPE_CUBE_UV
return textureCubeUV(envMap,r,ro).rgb*envMapIntensity;
#else
return vec3(.2);
#endif
}`;
// up to 4 street lamps near the car: diffuse light and long glints in the lacquer
const LAMPF=`for(int i=0;i<4;i++){vec4 lp=uLp[i];if(lp.w<=0.)continue;vec3 lv=lp.xyz-vWp;float ld=length(lv);lv/=ld;float la=lp.w/(1.+ld*ld*.035);LD+=uLc*la*max(dot(wN,lv),0.);vec3 hv=normalize(lv+wV);LS+=uLc*la*pow(max(dot(wN2,hv),0.),420.)*26.;}`;
function paintMat(t){const m=new T3.MeshStandardMaterial({map:t.c,roughness:.4,metalness:.2});m.envMapIntensity=1;m.userData.u={uTD:{value:t.d},uTE:{value:t.e},uHd:{value:1},uBr:{value:0},uRv:{value:0},uDirt:{value:0},uDmg:{value:0},uIn:{value:new T3.Vector4(0,0,0,0)},uTc:{value:col('#ff1408')},uHc:{value:col('#fff1d6')},uDc:{value:col('#4a3a28')}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU,m.userData.u);
  s.vertexShader='attribute float dm;varying float vDm;varying vec3 vL,vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDm=dm;vL=position;vWp=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying float vDm;varying vec3 vL,vWp;uniform sampler2D uTD,uTE,uDrop,uCrk;uniform vec4 uIn;uniform float uT,uWet,uRain,uHd,uBr,uRv,uDirt,uDmg,uSnow;uniform vec3 uTc,uHc,uDc,uLc;uniform vec4 uLp[4];\n'+s.fragmentShader.replace('void main() {',COAT+'\nvoid main(){vec4 TD=texture2D(uTD,vMapUv),TE=texture2D(uTE,vMapUv);vec3 CR=texture2D(uCrk,vL.zy*vec2(.8,.8)+vL.x*.31).rgb;float isGl=smoothstep(.12,.06,TD.r)*step(.8,TD.g)*(1.-TE.r)*(1.-TE.g);if(uIn.w>.5&&vL.z<uIn.y&&vL.z>uIn.x&&vL.y<uIn.z+.12&&(uIn.w>.5&&inverseTransformDirection(normalize(vNormal),viewMatrix).y>.55))discard;')
   .replace('#include <map_fragment>',`#include <map_fragment>
float mud=0.;if(uDirt>0.){float hN=inverseTransformDirection(normalize(vNormal),viewMatrix).y,bk=smoothstep(-1.3,-2.2,vL.z);vec2 cq=hN>.62?vL.zx:abs(vL.z)>1.95&&bk+smoothstep(1.9,2.1,vL.z)>.6?vL.xy:vL.zy;float fi=texture2D(uCrk,cq*3.7+.2).b,sp=texture2D(uCrk,cq*11.+.6).b,la=texture2D(uCrk,cq*.9+.4).b;
if(uSnow>.5){float wh=exp(-pow((abs(vL.z)-1.35)*1.5,2.)),lo=smoothstep(.40,.66,uDirt*(.50-vL.y*.80+bk*.26+wh*.16)+la*.20+fi*.24+sp*.20-.10),to=smoothstep(.62,.93,hN)*smoothstep(.46,.62,la*.44+fi*.30+sp*.14+uDirt*.20-.02)*.92;mud=max(lo*.96,to)*(1.-isGl*(hN>.62?.35:.80))*(1.-TE.g*.8)*(1.-TE.r*.7);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.46,.46,.48),vec3(.80,.84,.90),smoothstep(.10,.55,vL.y+fi*.35+to))*(.86+.20*sp),mud);}
else{mud=smoothstep(.15,.75,uDirt*(1.15-vL.y*.75+bk*.25+CR.b*.5-.15)*(.45+CR.b*.6+fi*.6))*(1.-isGl*.6)*(1.-TE.g*.7)*(1.-TE.r*.5);diffuseColor.rgb=mix(diffuseColor.rgb,uDc*(.6+CR.b*.4+fi*.35),mud*.85);}}
float scr=smoothstep(.25,.8,vDm*(.55+CR.b*.9))*(1.-isGl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.23,.24)*(.5+CR.r),scr*.8);float ck=isGl*smoothstep(.12,.35,vDm)*CR.g;diffuseColor.rgb+=ck*.55;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(TD.r,.05,1.),.85,max(mud,scr*.6));').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(TD.g>.8&&isGl<.5?.18:0.,1.,step(.4,TE.b))*(1.-mud);')
   .replace('#include <normal_fragment_maps>',`{vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);vec2 ux=dFdx(vMapUv),uy=dFdy(vMapUv);float h0=TD.b,hx=texture2D(uTD,vMapUv+ux).b-h0,hy=texture2D(uTD,vMapUv+uy).b-h0;vec3 r1=cross(-dy,normal),r2=cross(normal,-dx);float dt=dot(-dx,r1);vec3 g=sign(dt)*(hx*r1+hy*r2)*.03;float g2=length(g)/max(abs(dt),1e-9);if(g2>1.2)g*=1.2/g2;normal=normalize(abs(dt)*normal-g);}
#ifndef LOWQ
if(uRain>0.){vec2 q=abs(vL.y)>.001?vec2(vL.z+vL.x,vL.y*1.2+(abs(normal.y)>.0?0.:0.))*3.4:vL.xz;vec3 dp=texture2D(uDrop,q+vec2(0.,uT*.015*(1.-smoothstep(.5,.9,normal.y)))).rgb;normal=normalize(normal+vec3(dp.rg-.5,0.)*dp.b*1.5*uRain);}
#endif`)
   .replace('#include <opaque_fragment>',`{vec3 wV=normalize(cameraPosition-vWp),wN2=inverseTransformDirection(normal,viewMatrix),wN=inverseTransformDirection(nonPerturbedNormal,viewMatrix);wN2=normalize(mix(wN,wN2,.75));float nv=clamp(dot(wN2,wV),0.,1.),fr=.045+.955*pow(1.-nv,5.);float coat=clamp((TD.g-.3)*1.6,0.,1.)*(1.-mud)*(1.-scr*.7);
vec3 R=reflect(-wV,wN2);vec3 en=cvR(R,isGl>.5?.0:.03);float occ=smoothstep(-.35,.15,R.y)*.85+.15;vec3 LD=vec3(0.),LS=vec3(0.);${LAMPF}
outgoingLight+=diffuseColor.rgb*LD*.32;outgoingLight=mix(outgoingLight,en*occ,fr*coat)+LS*coat*(.25+fr);
#if NUM_DIR_LIGHTS>0
vec3 sl=inverseTransformDirection(directionalLights[0].direction,viewMatrix),hv=normalize(sl+wV);outgoingLight+=directionalLights[0].color*pow(max(dot(wN2,hv),0.),1400.)*coat*14.*step(0.,dot(wN,sl))*(.3+fr);
#endif
outgoingLight+=uHc*TE.r*uHd*(1.-scr*.8)*3.4;outgoingLight+=uTc*TE.g*(.55*step(.05,uHd)+uBr*3.6)*(1.-scr*.7);outgoingLight+=vec3(1.,.97,.9)*smoothstep(.75,.95,TE.r)*TE.g*uRv*2.;}
#include <opaque_fragment>
gl_FragColor.a=-1.;`)};
 m.customProgramCacheKey=()=>'paint'+(QUAL>2?'l':'h');m.defines=m.defines||{};if(QUAL>2)m.defines.LOWQ=1;return m}
// plain parts: colours in the corners, aq = roughness, metal, glow
function partMat(o){o=o||{};const m=new T3.MeshStandardMaterial({vertexColors:true,side:o.side||T3.FrontSide});m.userData.u={uBr:{value:0},uHd:{value:1}};m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU,m.userData.u);
  s.vertexShader='attribute vec3 aq;varying vec3 vQ,vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=aq;vWp=(modelMatrix*'+(o.inst?'instanceMatrix*':'')+'vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 vQ,vWp;uniform float uBr,uHd,uWet;uniform vec3 uLc;uniform vec4 uLp[4];\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vQ.x,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vQ.y;').replace('#include <opaque_fragment>',`{vec3 wV=normalize(cameraPosition-vWp),wN=inverseTransformDirection(normal,viewMatrix),wN2=wN,LD=vec3(0.),LS=vec3(0.);${LAMPF}outgoingLight+=diffuseColor.rgb*LD*.32+LS*.08*(1.-vQ.x);if(vQ.y>.95&&vQ.x<.05){vec3 R=reflect(-wV,wN);float hy=R.y+.05*sin(atan(R.x,R.z)*8.);outgoingLight=mix(vec3(.15,.15,.16),mix(vec3(.30,.29,.27),mix(vec3(.72,.78,.84),vec3(.36,.54,.78),smoothstep(.2,.8,R.y)),smoothstep(.10,.15,hy)),smoothstep(-.03,.03,hy));}outgoingLight+=diffuseColor.rgb*(vQ.z>1.5?uBr*(vQ.z-1.)*4.+.3*uHd:vQ.z*4.*(${o.hd?'uHd':'1.'}));}
#include <opaque_fragment>
gl_FragColor.a=${o.a||'-1.'};`)};m.customProgramCacheKey=()=>'part'+JSON.stringify(o);return m}
// cracks and scratches: r fine scratches, g glass cracks, b blotches
function crackTex(){if(GU.uCrk.value)return;GU.uCrk.value=cvTex(512,512,(x,ww,hh,r)=>{const L=(c,w2)=>{x.strokeStyle=c;x.lineWidth=w2};x.fillStyle='#000';x.fillRect(0,0,512,512);x.globalCompositeOperation='lighter';for(let i=0;i<260;i++){const a=r()*512,b=r()*512,l=20+r()*90,t=r()*.7-.2;L('rgba('+(90+r()*150|0)+',0,0,.7)',.5+r()*1.4);x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(t)*l,b+Math.sin(t)*l);x.stroke()}
  for(let k=0;k<9;k++){const cx=r()*512,cy=r()*512;for(let i=0;i<15;i++){let a=TAU*i/15+r()*.3,px=cx,py=cy;L('rgba(0,'+(150+r()*100|0)+',0,.9)',.7+r());x.beginPath();x.moveTo(px,py);for(let q=0;q<7;q++){a+=(r()-.5)*.5;px+=Math.cos(a)*(8+q*5);py+=Math.sin(a)*(8+q*5);x.lineTo(px,py)}x.stroke()}for(let q=1;q<5;q++){L('rgba(0,170,0,.7)',.8);x.beginPath();for(let i=0;i<=15;i++){const a=TAU*i/15,d=q*q*4+6+r()*5;x.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}x.stroke()}}
  const im=x.getImageData(0,0,512,512),a=im.data;for(let y=0,i=0;y<512;y++)for(let z=0;z<512;z++,i+=4){let v=0,am=.5,f=1/64;for(let o=0;o<4;o++){const n=Math.round(512*f),X=z*f,Y=y*f,xi=X|0,yi=Y|0,u=ease(X-xi),v2=ease(Y-yi),g=(p,q)=>NP[(p%n)|((q%n)<<8)];v+=am*lerp(lerp(g(xi,yi),g(xi+1,yi),u),lerp(g(xi,yi+1),g(xi+1,yi+1),u),v2);am*=.55;f*=2}a[i+2]=clamp(128+v*170,0,255)}GU.crb=new Uint8Array(512*512);for(let i=0;i<512*512;i++)GU.crb[i]=a[i*4+2];x.putImageData(im,0,0)},{lin:1,rep:1})}
// ---- wheels: axis = x, outside = +x
const RIMS=['MESH 8','STAR 5','FAN 12','STEEL','DEEP 6','TWIN 10','CLASSIC 5','CHROME CAP','WIRE','MESH 20','TRAIL','TURBINE'];
function wheelGeo(kind,R,W,rc,det){const G=Geo(),seg=det<1?18:34,rr=R*.7,H=W/2;const lathe=(pts,c,q,s2)=>{const g=new T3.LatheGeometry(pts.map(a=>new T3.Vector2(a[0],a[1])),s2||seg);add(G,g,TM(0,0,0,0,0,-PI/2),c,{q})};
 lathe([[R*.68,-H*.86],[R*.73,-H],[R*.88,-H*1.02],[R*.955,-H*.93],[R*.99,-H*.72],[R,-H*.4],[R,H*.4],[R*.99,H*.72],[R*.955,H*.93],[R*.88,H*1.02],[R*.73,H],[R*.68,H*.86]],'#101011',[.88,0,0]);
 if(kind===7||kind===8)for(const e of[1])lathe([[R*.755,H*1.012],[R*.80,H*1.022],[R*.862,H*1.024],[R*.868,H*1.01]].reverse(),'#efece2',[.7,0,0]);
 if(kind===10){const n=det<1?14:22;for(let i=0;i<n;i++){const a=TAU*i/n;for(const e of[-1,1])add(G,bx(W*.40,.026,R*.17),TM(e*W*.27,Math.cos(a+e*.07)*(R+.002),Math.sin(a+e*.07)*(R+.002),a+e*.07,0,0),'#0d0d0e',{q:[.9,0,0]})}}
 const m=[.28,.85,0],dk=[.45,.7,0];
 if(kind===7){lathe([[rr*1.0,H*.95],[rr*.97,H*.9],[rr*.93,H*.62],[rr*.80,H*.44],[rr*.66,H*.62],[rr*.6,H*.66]],rc,[.35,.5,0]);lathe([[rr*.62,H*.62],[rr*.60,H*.78],[rr*.46,H*.96],[rr*.24,H*1.05],[0.001,H*1.08]],'#dfe3e6',[.08,1,0]);if(det>=1)for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;add(G,bx(.006,R*.05,R*.13),TM(H*.50,Math.cos(a)*rr*.80,Math.sin(a)*rr*.80,a,0,0),'#050505',{q:[1,0,0]})}lathe([[rr*.9,-H*.82],[0.001,-H*.8]],'#050505',[.9,0,0],12);return bake(G)}
 if(kind===10){lathe([[rr*1.05,H*.93],[rr*1.04,H*1.05],[rr*.93,H*1.05],[rr*.90,H*.78],[rr*.88,H*.30],[rr*.62,H*.22],[rr*.30,H*.40],[rr*.27,H*.72],[0.001,H*.76]],rc,[.42,.6,0]);for(let i=0;i<8;i++){const a=TAU*i/8;add(G,cyl(R*.085,R*.085,.012,12),TM(H*.27,Math.cos(a)*rr*.62,Math.sin(a)*rr*.62,0,0,-PI/2),'#030303',{q:[1,0,0]})}if(det>=1)for(let i=0;i<16;i++){const a=TAU*i/16;add(G,cyl(.008,.008,.012,6),TM(H*1.06,Math.cos(a)*rr*.985,Math.sin(a)*rr*.985,0,0,-PI/2),'#8b9298',{q:[.25,.9,0]})}lathe([[rr*.9,-H*.82],[0.001,-H*.8]],'#050505',[.9,0,0],12);return bake(G)}
 if(kind===3){lathe([[rr*.99,H*.9],[rr*.97,H*.5],[rr*.86,H*.32],[rr*.62,H*.55],[rr*.3,H*.62],[rr*.22,H*.86],[0.001,H*.9]],rc,[.42,.55,0]);if(det>=1)for(let i=0;i<10;i++){const a=TAU*i/10;add(G,cyl(R*.05,R*.05,.01,8),TM(H*.45,Math.cos(a)*rr*.74,Math.sin(a)*rr*.74,0,0,-PI/2),'#020202',{q:[1,0,0]})}lathe([[rr*.22,H*.8],[rr*.2,H*.95],[0.001,H]],'#c9ced3',[.12,1,0],14);return bake(G)}
 lathe([[rr*1.0,H*.95],[rr*1.02,H*.9],[rr*.965,H*.84],[rr*.93,H*.5],[rr*.9,-H*.8]],rc,m);lathe([[rr*.9,-H*.82],[0.001,-H*.8]],'#050505',[.9,0,0],12);
 const cc=[0,.86,.5,.7,0,.72,.42,0,.80,.45,0,.62][kind]||.5;// how far in the hub sits
 lathe([[rr*.24,H*(cc-.16)],[rr*.25,-H*.3]].reverse(),'#141518',[.6,.5,0],14);lathe([[rr*.25,H*(cc-.2)],[rr*.265,H*(cc-.05)],[rr*.17,H*(cc+.06)],[0.001,H*(cc+.08)]],rc,m,14);
 // brake disc
 lathe([[rr*.78,H*.02],[rr*.78,-H*.1],[rr*.4,-H*.1]],'#777b80',[.35,.9,0],24);lathe([[rr*.78,H*.02],[rr*.4,H*.02]],'#8a8e94',[.3,.95,0],24);
 const sp=(n,w0,w1,tw,y0,y1,dp,off)=>{for(let i=0;i<n;i++){const a=TAU*(i+(off||0))/n,S=det<1?2:4;for(let k=0;k<S;k++){const f=q=>{const t=q/S,r=lerp(rr*.2,rr*.96,t),w2=lerp(w0,w1,t),x=H*(lerp(y0,y1,Math.pow(t,1.7))),b=a+tw*t;return[[r,b,x,w2],[r,b,x-dp,w2*1.25]]};const A=f(k),B=f(k+1),b=G.p.length/3,pts=[];for(const c of[A,B])for(const[q,s]of[[1,-1],[0,-1],[0,1],[1,1]]){const e=c[q],ca=Math.cos(e[1]),sa=Math.sin(e[1]);pts.push([e[2],ca*e[0]-sa*s*e[3]/2,sa*e[0]+ca*s*e[3]/2])}
  const ca=Math.cos(a),sa=Math.sin(a);C1.set(rc);for(const[p,n2]of[[[0,1,5,4],[ .3,sa,-ca]],[[1,2,6,5],[1,0,0]],[[2,3,7,6],[.3,-sa,ca]]]){const o=G.p.length/3,l=hyp(...n2);for(const q of p){G.p.push(...pts[q]);G.n.push(n2[0]/l,n2[1]/l,n2[2]/l);G.c.push(C1.r,C1.g,C1.b);G.q.push(...m);G.u.push(0,0)}G.i.push(o,o+2,o+1,o,o+3,o+2)}}}};
 if(kind===6)sp(5,.105,.062,0,.40,.60,.05);else if(kind===8){const n=det<1?10:20;sp(n,.007,.005,.55,.74,.42,.006);sp(n,.007,.005,-.55,.80,.62,.006)}else if(kind===9){sp(10,.018,.014,.42,.42,.80,.022);sp(10,.018,.014,-.42,.42,.80,.022)}else if(kind===11)sp(16,.026,.052,.45,.62,.88,.02);else if(kind===0){sp(8,.034,.03,0,cc>0?0.45:.45,.86,.03)}else if(kind===1)sp(5,.07,.05,0,.86,.9,.04);else if(kind===2)sp(12,.02,.03,.35,.5,.86,.02);else if(kind===4)sp(6,.05,.04,0,-.05,.55,.035);else if(kind===5){sp(5,.026,.022,.16,.72,.88,.025);sp(5,.026,.022,-.16,.72,.88,.025,.0)}
 if(det>=1)for(let i=0;i<5;i++){const a=TAU*i/5;add(G,cyl(.012,.012,.03,6),TM(H*(cc+.02),Math.cos(a)*rr*.15,Math.sin(a)*rr*.15,0,0,-PI/2),'#202326',{q:[.3,.9,0]})}
 return bake(G)}
