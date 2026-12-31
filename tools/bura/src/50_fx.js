// ================= EFFECTS: one draw call for all particles, small 3D things that fly =================
const FXN=900,FX=[],fxG=new T3.InstancedBufferGeometry();{const q=new T3.PlaneGeometry(1,1);fxG.index=q.index;fxG.setAttribute('position',q.attributes.position);fxG.setAttribute('uv',q.attributes.uv)}
const fA={};for(const[n,k]of[['aP',4],['aC',4],['aS',4],['aV',4]]){fA[n]=new T3.InstancedBufferAttribute(new Float32Array(FXN*k),k).setUsage(T3.DynamicDrawUsage);fxG.setAttribute(n,fA[n])}fxG.instanceCount=0;
// shapes: 0 glow, 1 star, 2 puff, 3 shard, 4 ring, 5 heart, 6 crystal, 7 paper, 8 streak, 9 drop, 10 suit star
const fxM=new T3.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,side:T3.DoubleSide,uniforms:{time:suitU.time},vertexShader:`attribute vec4 aP,aC,aS,aV;varying vec2 v;varying vec4 c;varying vec3 s;
void main(){v=uv*2.-1.;c=aC;s=vec3(aS.x,aS.z,aS.w);float co=cos(aS.y),si=sin(aS.y);vec2 q=position.xy;vec4 p;if(aV.w<.5){q=vec2(q.x*co-q.y*si,q.x*si+q.y*co)*aP.w;p=modelViewMatrix*vec4(aP.xyz,1.);p.xy+=q;}
else if(aV.w<1.5){q=vec2(q.x*co-q.y*si,q.x*si+q.y*co)*aP.w;p=modelViewMatrix*vec4(aP.x+q.x,aP.y,aP.z+q.y,1.);}
else{vec4 a=modelViewMatrix*vec4(aP.xyz,1.),b=modelViewMatrix*vec4(aP.xyz+aV.xyz,1.);vec2 d=b.xy-a.xy;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);p=mix(a,b,position.x+.5);p.xy+=vec2(-d.y,d.x)*position.y*aP.w+d*position.x*aP.w*.5;}gl_Position=projectionMatrix*p;}`,
fragmentShader:`varying vec2 v;varying vec4 c;varying vec3 s;uniform float time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float k=s.x,a=0.,r=length(v);vec3 q=c.rgb;
if(k<.5){a=pow(max(0.,1.-r),2.2);}else if(k<1.5){float t=max(0.,1.-r);a=pow(t,3.)+max(0.,1.-abs(v.x)*14.*(1.-0.)-r)*t+max(0.,1.-abs(v.y)*14.-r)*t;a=min(a*1.6,1.);}
else if(k<2.5){float w=n(v*2.2+s.z*9.)*.6+n(v*5.+s.z*5.)*.4;a=smoothstep(.0,.5,1.-r-w*.42);q*=.78+.4*w+v.y*.14;}
else if(k<3.5){float d=max(abs(v.x)*1.5+v.y*.5,-v.y)-.55;a=1.-smoothstep(-.03,.03,d);q*=1.+.5*step(0.,v.x);}
else if(k<4.5){float w=.07+s.z*.3;a=1.-smoothstep(0.,w,abs(r-(1.-w)));a*=a;}
else if(k<5.5){vec2 p=vec2(abs(v.x)*1.15,v.y*1.1+.25-abs(v.x)*.62);a=1.-smoothstep(.56,.62,length(p));q*=1.+.35*smoothstep(.5,.1,length(v-vec2(-.3,.35)));}
else if(k<6.5){float an=abs(mod(atan(v.y,v.x)+.5236,1.0472)-.5236);vec2 p=r*vec2(cos(an),sin(an));a=(1.-smoothstep(.03,.08,p.y))*step(p.x,.95);a=max(a,(1.-smoothstep(.02,.07,abs(p.y-(p.x-.45)*.9)))*step(.45,p.x)*step(p.x,.72));}
else if(k<7.5){a=(1.-smoothstep(.55,.62,abs(v.y)))*(1.-smoothstep(.85,.95,abs(v.x)));q*=.75+.5*step(0.,v.y+v.x*.3);}
else if(k<8.5){a=pow(max(0.,1.-abs(v.y)),2.)*(1.-smoothstep(.7,1.,abs(v.x)));q+=pow(max(0.,1.-abs(v.y)*2.2),2.)*.9;}
else if(k<9.5){vec2 p=v;p.y+=.2;float d=length(vec2(p.x*(1.+max(0.,p.y)*1.4),p.y));a=1.-smoothstep(.6,.68,d);q*=1.+.6*smoothstep(.3,.0,length(v-vec2(-.18,.0)));}
else{float an=mod(atan(v.y,v.x),.7854)-.3927;float d=r*cos(an);a=1.-smoothstep(.62,.68,d);}
a*=c.a;if(a<.003)discard;gl_FragColor=vec4(q*a,a*(1.-s.y));
#include <colorspace_fragment>
}`});
const fxI=new T3.Mesh(fxG,fxM);fxI.frustumCulled=false;fxI.renderOrder=8;SC.add(fxI);
const CC={};const cl3=c=>CC[c]||(CC[c]=new T3.Color(c));
// o: x y z, vx vy vz, s size, s1 end size, t life, c colour, a alpha, sh shape, g gravity, dr drag, add glow 0..1, m 0 face the eye 1 flat 2 beam, rot, vr, dly
function pt(o){if(FX.length>=FXN)FX.shift();const c=cl3(o.c||'#fff');FX.push({x:o.x,y:o.y,z:o.z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,s:o.s||.1,s1:o.s1==null?o.s||.1:o.s1,e:-(o.dly||0),t:o.t||.6,r:c.r*(o.br||1),gr:c.g*(o.br||1),b:c.b*(o.br||1),a:o.a==null?1:o.a,sh:o.sh||0,g:o.g||0,dr:o.dr||0,ad:o.add==null?1:o.add,m:o.m||0,rot:o.rot==null?rnd()*6:o.rot,vr:o.vr||0,sd:o.sd==null?rnd():o.sd,fl:o.fl||0,fo:o.fo||0,lx:o.lx||0,ly:o.ly||0,lz:o.lz||0})}
function burst(p,n,o){const sp=o.sp||1.6,cs=[].concat(o.c||'#fff');for(let i=0;i<n;i++){const a=rnd()*TAU,u=rnd()*2-1,k=Math.sqrt(1-u*u),v=sp*(.35+rnd()*.65);pt(Object.assign({},o,{x:p.x+(o.rad||0)*cos(a)*k,y:p.y+(o.rad||0)*abs(u),z:p.z+(o.rad||0)*sin(a)*k,vx:cos(a)*k*v,vy:(o.up||0)+(o.hemi?abs(u):u)*v,vz:sin(a)*k*v,c:cs[i%cs.length],s:(o.s||.1)*(.6+rnd()*.8),t:(o.t||.6)*(.6+rnd()*.7),dly:(o.dly||0)+(o.jit||0)*rnd(),vr:o.vr?(rnd()-.5)*o.vr:0}))}}
const ring=(p,c,s,t,o)=>pt(Object.assign({x:p.x,y:p.y+.02,z:p.z,s:s*.1,s1:s,t:t||.5,c,sh:4,m:1,sd:.4,add:1,rot:0},o));
function bolt(a,b,c,o){o=o||{};const n=o.n||9,d=V1.copy(b).sub(a).clone(),l=d.length();let px=a.x,py=a.y,pz=a.z;for(let i=1;i<=n;i++){const t=i/n,j=i===n?0:(o.j||.13)*l*.6,x=a.x+d.x*t+(rnd()-.5)*j,y=a.y+d.y*t+(rnd()-.5)*j,z=a.z+d.z*t+(rnd()-.5)*j;pt({x:px,y:py,z:pz,lx:x-px,ly:y-py,lz:z-pz,s:o.s||.07,s1:.01,t:(o.t||.3)*(.7+rnd()*.5),c,sh:8,m:2,add:1,br:1.8,dly:o.dly||0,fl:1});if(rnd()<.3&&l>.5)pt({x,y,z,lx:(rnd()-.5)*.4,ly:(rnd()-.5)*.4,lz:(rnd()-.5)*.4,s:.035,s1:.005,t:.2,c,sh:8,m:2,br:1.4,dly:o.dly||0});px=x;py=y;pz=z}}
function fxDraw(dt){let n=0;const P=fA.aP.array,C=fA.aC.array,S=fA.aS.array,V=fA.aV.array;for(let i=0;i<FX.length;i++){const f=FX[i];f.e+=dt;if(f.e>=f.t){FX[i]=FX[FX.length-1];FX.pop();i--;continue}if(f.e<0)continue;const k=f.e/f.t,dr=Math.exp(-f.dr*dt);f.vx*=dr;f.vy=f.vy*dr-f.g*dt;f.vz*=dr;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;if(f.fo&&f.y<.02){f.y=.02;f.vy*=-.35;f.vx*=.6;f.vz*=.6;f.vr*=.5}f.rot+=f.vr*dt;const o=n*4;P[o]=f.x;P[o+1]=f.y;P[o+2]=f.z;P[o+3]=lerp(f.s,f.s1,f.sh===4?eOut(k):k);const al=f.a*(k<.12?k/.12:1)*(k>.55?1-(k-.55)/.45:1)*(f.fl?(rnd()<.8?1:.3):1);C[o]=f.r;C[o+1]=f.gr;C[o+2]=f.b;C[o+3]=f.sh===4||f.sh===8?f.a*(1-k)*(f.fl?(rnd()<.8?1:.4):1):al;S[o]=f.sh;S[o+1]=f.rot;S[o+2]=f.ad;S[o+3]=f.sd;V[o]=f.lx;V[o+1]=f.ly;V[o+2]=f.lz;V[o+3]=f.m;n++}
 fxG.instanceCount=n;for(const k in fA)fA[k].needsUpdate=true}
// ---- camera: rest, shake, punch, look somewhere for a moment
const CK={tr:0,z:0,zv:0,x:0,y:0,fx:null,fk:0,ft:0,t:0};
const shake=v=>{CK.tr=Math.min(1,CK.tr+v)},punch=v=>{CK.zv+=v};
function focusOn(p,k,t){CK.fx=p.clone();CK.fg=k;CK.ft=t}
function camStep(dt){CK.t+=dt;CK.tr=Math.max(0,CK.tr-dt*1.9);CK.zv+=(-CK.z*150-CK.zv*15)*dt;CK.z+=CK.zv*dt;CK.ft-=dt;CK.fk=damp(CK.fk,CK.ft>0?CK.fg:0,5,dt);const q=CK.tr*CK.tr,t=CK.t;CAM.position.copy(CB.p);V1.copy(CB.t);if(CK.fk>.002&&CK.fx){V2.copy(CK.fx).sub(CB.p);CAM.position.addScaledVector(V2,CK.fk*.42);V1.lerp(CK.fx,CK.fk*.6)}V2.copy(V1).sub(CAM.position);CAM.position.addScaledVector(V2,CK.z);CAM.position.x+=sin(t*.31)*.035+CK.x*.12;CAM.position.y+=sin(t*.23)*.02+CK.y*.06;CAM.lookAt(V1);if(q>.0001){CAM.rotateX((noise1(t*31)*.03)*q);CAM.rotateY((noise1(t*29+50)*.03)*q);CAM.rotateZ((noise1(t*27+99)*.05)*q)}CAM.updateMatrixWorld()}
const noise1=x=>sin(x)*.6+sin(x*1.73+1.3)*.4;
// ---- small things: built once, drawn when needed
const TG_={};const TGM={
 bomb(G){add(G,sph(.16,24,18),TM(0,0,0),'#1d252f',{q:[.22,.35]});add(G,cyl(.05,.06,.06,14),TM(0,.165,0),'#4a5c70',{q:MET});add(G,tor(.16,.012,6,30),TM(0,0,0,PI/2),GOLD,{q:MET});for(let i=0;i<4;i++)add(G,star3(.045),TM(sin(i*PI/2)*.148,0.02,cos(i*PI/2)*.148,0,i*PI/2),SU[i][3],{q:GLW});for(let i=0;i<5;i++)add(G,cap(.012,.03,6),TM(.012*i*i*.35,.2+i*.027,0,0,0,-i*.18),'#d8c090',{q:CLO})},
 ice(G){const R=rng(5);for(let i=0;i<16;i++){const a=i/16*TAU+R()*.3,r=.3+R()*.12,hh=.45+R()*.7;add(G,new T3.CylinderGeometry(.0,.1+R()*.06,hh,5),TM(sin(a)*r,-.25+hh/2,cos(a)*r,cos(a)*.32,R()*3,-sin(a)*.32),['#c8f2ff','#8adcff','#e8fbff'][i%3],{q:[.08,.1,.25]})}},
 gift(G){add(G,rbox(.15,.12,.15,.02),TM(0,0,0),'#d8283c',{q:[.4,.05]});add(G,rbox(.165,.035,.165,.015),TM(0,.12,0),'#f03a50',{q:[.4,.05]});add(G,bx(.05,.29,.32),TM(0,.015,0),GOLD,{q:MET});add(G,bx(.32,.29,.05),TM(0,.015,0),GOLD,{q:MET});for(const s of[-1,1])add(G,tor(.05,.017,8,18),TM(s*.05,.2,0,0,.3*s,s*.5,1.2,.8,1),GOLD,{q:MET})},
 tomato(G){add(G,sph(.13,20,14),TM(0,0,0,0,0,0,1,.86,1),'#e8281c',{q:[.18,0]});for(let i=0;i<5;i++)add(G,cone_(.022,.09,5),TM(sin(i*1.26)*.045,.105,cos(i*1.26)*.045,cos(i*1.26)*1.25,0,-sin(i*1.26)*1.25),'#2a8a2a',{q:CLO});add(G,cyl(.01,.013,.05,6),TM(0,.13,0),'#2a6a1a',{q:CLO})},
 slipper(G){add(G,rbox(.075,.016,.17,.016),TM(0,0,0),'#324152',{q:CLO});add(G,rbox(.07,.014,.162,.014),TM(0,.022,0),'#f0c85a',{q:CLO});add(G,new T3.SphereGeometry(.09,18,10,0,TAU,0,PI/2),TM(0,.02,.075,0,0,0,.86,.85,1),'#d8283c',{q:CLO});add(G,cone_(.028,.09,8),TM(0,.055,.185,.6),'#d8283c',{q:CLO});add(G,sph(.02,8,6),TM(0,.09,.215),GOLD,{q:MET});add(G,star3(.035),TM(0,.095,.09,-1.1),GOLD,{q:MET})},
 pie(G){add(G,cyl(.17,.13,.05,24),TM(0,0,0),'#c8803a',{q:CLO});for(let i=0;i<14;i++)add(G,sph(.03,8,6),TM(sin(i/14*TAU)*.155,.028,cos(i/14*TAU)*.155),'#e09a50',{q:CLO});add(G,sph(.14,20,10),TM(0,.03,0,0,0,0,1,.45,1),'#fff6ec',{q:[.5,0]});for(let i=0;i<6;i++)add(G,sph(.035,10,8),TM(sin(i*1.05)*.085,.075,cos(i*1.05)*.085),'#ffffff',{q:[.5,0]});add(G,sph(.035,12,8),TM(0,.115,0),'#e0203a',{q:[.15,0]})},
 rose(G){for(let i=0;i<9;i++)add(G,sph(.05,10,7),TM(sin(i*2.4)*(.012+i*.004),.03+i*-.004,cos(i*2.4)*(.012+i*.004),sin(i)*.5,i,0,1,.8,.4),i%2?'#e0183a':'#b80e2c',{q:CLO});add(G,cyl(.009,.009,.24,6),TM(0,-.14,0),'#2a7a2a',{q:CLO});for(const s of[-1,1])add(G,sph(.04,8,6),TM(s*.035,-.12+s*.03,0,0,0,s*.7,1.2,.4,.6),'#3a9a3a',{q:CLO})},
 snow(G){add(G,sph(.11,16,12),TM(0,0,0),'#f4faff',{q:WL});for(let i=0;i<14;i++)add(G,sph(.035,7,5),TM(sin(i*2.4)*.09*Math.sqrt(1-Math.pow(i/7-1,2)),(i/7-1)*.09,cos(i*2.4)*.09*Math.sqrt(1-Math.pow(i/7-1,2))),'#ffffff',{q:WL})},
 egg(G){add(G,sph(.09,18,14),TM(0,0,0,0,0,0,.86,1.15,.86),'#fff2dc',{q:[.35,0]})},
 rocket(G){add(G,cyl(.045,.045,.22,14),TM(0,0,0),'#f5f7fa',{q:SHN});add(G,cone_(.05,.1,14),TM(0,.16,0),'#ff3a5a',{q:SHN});for(let i=0;i<3;i++)add(G,bx(.012,.09,.07),TM(sin(i*2.09)*.06,-.09,cos(i*2.09)*.06,0,i*2.09),'#ff3a5a',{q:SHN});add(G,cyl(.047,.047,.03,14),TM(0,.04,0),'#5a7aff',{q:SHN})}};
const THRW=['tomato','slipper','pie','rose','snow','egg','rocket'];
const thing=n=>{if(!TG_[n]){const G=Geo();TGM[n](G);TG_[n]=bake(G)}const m=new T3.Mesh(TG_[n],PMAT);m.castShadow=true;return m};
const iceM=new T3.MeshPhysicalMaterial({vertexColors:true,transparent:true,opacity:.62,roughness:.06,metalness:.05,envMapIntensity:2.4,emissive:'#3a8acc',emissiveIntensity:.35,depthWrite:false});
// flying things: {m mesh, a, b, t, up, hit}
const FLY=[];function fling(n,a,b,o){const m=thing(n);m.position.copy(a);SC.add(m);FLY.push(Object.assign({m,a:a.clone(),b:b.clone(),t:.55,e:-(o.dly||0),up:.55,vr:9,n},o));m.visible=!(o.dly>0)}
const JOB=[];const later=(t,f)=>JOB.push({t,f});
function thingsStep(dt){for(let i=0;i<JOB.length;i++){const j=JOB[i];j.t-=dt;if(j.t<=0){JOB.splice(i--,1);j.f()}}
 for(let i=0;i<FLY.length;i++){const f=FLY[i];f.e+=dt;if(f.e<0)continue;f.m.visible=true;if(f.aim)f.aim(f.b);const k=clamp(f.e/f.t,0,1);f.m.position.lerpVectors(f.a,f.b,k);f.m.position.y+=sin(PI*k)*f.up;f.m.rotation.x+=f.vr*dt;f.m.rotation.z+=f.vr*.4*dt;if(f.sc)f.m.scale.setScalar(lerp(f.sc[0],f.sc[1],k));if(f.trail&&rnd()<.8){const p=f.m.position;pt({x:p.x,y:p.y,z:p.z,s:.12,s1:.02,t:.35,c:f.trail,sh:f.n==='rocket'?2:0,add:f.n==='rocket'?0:1,a:.7})}if(k>=1){SC.remove(f.m);FLY.splice(i--,1);f.hit&&f.hit(f)}}}
