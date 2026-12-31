// ================= SOFT HEROES: one round body, two big eyes, a round mouth, one sign each =================
// everything of a hero is one skinned mesh (one draw call): bones 0 seat, 1 head, 2 springy thing on top, 3-8 left arm, 9-14 right arm
// c = body, d = belly / second colour, R H cy k = radius, half height, middle, pear; e = eye size, ex ey = place, i = colour of the iris
const SOFT={
 jasur:{c:'#3f9cec',d:'#74bffb',i:'#2a5f9e',R:.365,H:.60,k:.10},
 lola:{c:'#ff7f9b',d:'#ffabbd',i:'#8a3048',R:.355,H:.62,k:.13},
 tulki:{c:'#ff7f2c',d:'#fff3e2',i:'#7a3a12',R:.355,H:.59,k:.14},
 robo:{c:'#dfe6ec',d:'#26313b',i:'#1fc7d8',R:.365,H:.58,k:.0,e2:2.3},
 malika:{c:'#4cc894',d:'#8ce2bd',i:'#1f6a4a',R:.375,H:.58,k:.12},
 dev:{c:'#ec4f3e',d:'#ff8269',i:'#6a1a14',R:.395,H:.61,k:.07},
 yolbars:{c:'#ffae1c',d:'#fff1d2',i:'#5a7a1c',R:.385,H:.59,k:.09},
 shoh:{c:'#e9a570',d:'#c02c34',i:'#5a3820',R:.41,H:.60,k:.14}};
const SFY=.615,SFM=.405,SCY=.37,softR=(s,y)=>{const t=(y-SCY)/s.H;if(abs(t)>=1)return 0;return s.R*Math.pow(1-Math.pow(abs(t),2.45),1/2.45)*(1-s.k*t)},softZ=(s,x,y)=>{const r=softR(s,y)*.94;return Math.sqrt(Math.max(0,r*r-x*x*.88))};
// the skin: front half on the left, back half on the right of one picture (x -.42..42, y -.42..98)
const softSkin=(id,s)=>cvTex(1024,1024,(g,W,H)=>{const X=x=>(x+.42)/.84*512,Y=y=>(1-(y+.42)/1.4)*1024,K=512/.84,KY=1024/1.4;const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,mixc(s.c,'#ffffff',.10));bg.addColorStop(.40,s.c);bg.addColorStop(1,mixc(s.c,id==='robo'?'#7a8a9a':'#5a1a30',.26));g.fillStyle=bg;g.fillRect(0,0,W,H);
 const el=(x,y,a,b,c,r,f)=>{g.save();g.beginPath();g.rect(f?512:0,0,512,H);g.clip();g.fillStyle=c;g.beginPath();g.ellipse(X(x)+(f?512:0),Y(y),a*K,b*KY,r||0,0,TAU);g.fill();g.restore()},soft=(x,y,a,b,c,al)=>{g.save();g.beginPath();g.rect(0,0,512,H);g.clip();g.translate(X(x),Y(y));g.scale(a*K,b*KY);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,c);q.addColorStop(.35,c);q.addColorStop(1,c+'00');g.globalAlpha=al;g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
 if(id==='tulki'){el(0,.10,.21,.36,s.d);el(-.125,.44,.155,.125,s.d,.25);el(.125,.44,.155,.125,s.d,-.25);el(0,.37,.16,.11,s.d)}
 else if(id==='yolbars'){el(0,.06,.21,.30,s.d);el(-.085,.415,.115,.092,s.d);el(.085,.415,.115,.092,s.d);g.fillStyle='#5a2c10';g.strokeStyle='#5a2c10';g.lineCap='round';const st=(x0,y0,x1,y1,w,o)=>{g.lineWidth=w*K;g.beginPath();g.moveTo(X(x0)+o,Y(y0));g.quadraticCurveTo(X((x0+x1)/2)+o,Y((y0+y1)/2+.02),X(x1)+o,Y(y1));g.stroke()};for(const k of[-1,1]){st(0,.93,0,.80,.030,0);st(k*.085,.90,k*.075,.80,.024,0);for(let i=0;i<3;i++){st(k*.42,.50-i*.17,k*(.245+(i===1?-.02:0)),.475-i*.17,.036,0);st(k*.42,.50-i*.17,k*.10,.475-i*.17,.040,512)}}st(0,.93,0,.70,.036,512)}
 else if(id==='robo'){g.fillStyle=s.d;const x0=X(-.262),x1=X(.262),y0=Y(.80),y1=Y(.27);g.beginPath();g.roundRect(x0,y0,x1-x0,y1-y0,105);g.fill();g.strokeStyle='#b8c4ce';g.lineWidth=9;g.stroke();for(let i=0;i<3;i++)el(-.07+i*.07,.13,.016,.016,['#ef5b4a','#ffc531','#4ac47a'][i]);g.fillStyle='#c4ced8';g.fillRect(0,Y(.215),1024,7)}
 else if(id==='shoh'){g.fillStyle=s.d;g.fillRect(0,Y(.235),1024,1024);g.fillStyle='#fffaf0';g.beginPath();for(let i=0;i<=32;i++){const x=i/32*1024;g.arc(x,Y(.232),24,0,TAU)}g.fill();g.fillStyle='#fffaf0';g.fillRect(X(-.045),Y(.23),.09*K,700);for(let i=0;i<3;i++)el(0,.12-i*.13,.018,.018,'#f2c14e')}
 else el(0,.06,s.R*.62,.27,s.d);
 if(id!=='robo')for(const k of[-1,1])soft(k*(s.R*.66),SFM+.045,.075,.055,id==='dev'?'#b01e2c':'#ff5a6e',id==='lola'?.62:.5)});
// one grid turned round the middle. kind 1 = skin
function softBody(G,s,F){const N=56,M=44,b=G.p.length/3,P=(a,t,o)=>{const f=(t-.5)*PI,y=SCY+s.H*Math.sign(sin(f))*Math.pow(abs(sin(f)),.94),r=softR(s,y);return o.set(sin(a)*r,y,cos(a)*r*.94)},A=new T3.Vector3(),B=new T3.Vector3(),C=new T3.Vector3(),D=new T3.Vector3();
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*TAU,t=clamp(j/M,.0005,.9995);P(a,t,A);P(a+.01,t,B);P(a,Math.min(.99999,t+.002),C);P(a,Math.max(.00001,t-.002),D);B.sub(A);C.sub(D);D.crossVectors(B,C).normalize();if(j===0)D.set(0,-1,0);if(j===M)D.set(0,1,0);G.p.push(A.x,A.y,A.z);G.n.push(D.x,D.y,D.z);G.c.push(1,1,1);G.q.push(.46,0,0);G.u.push(0,0);G.b.push(0);F.push(1,0,0,0);if(i<N&&j<M){const q=b+j*(N+1)+i;G.i.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}}}
function softEye(G,s,F,sd,e){const x=sd*s.ex,y=SFY,z=softZ(s,x,y),b=G.p.length/3,N=30,M=14,yw=Math.atan2(x,z)*.62,cy=cos(yw),sy=sin(yw),dp=.50*e;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*TAU,f=j/M*PI*.56,X=sin(f)*cos(a),Y=sin(f)*sin(a),Z=cos(f),px=X*e,py=Y*e*1.10,pz=Z*dp-.012,nx=X/e,ny=Y/(e*1.1),nz=Z/dp,l=hyp(nx,ny,nz);G.p.push(x+px*cy+pz*sy,y+py,z-px*sy+pz*cy);G.n.push((nx*cy+nz*sy)/l,ny/l,(-nx*sy+nz*cy)/l);G.c.push(1,1,1);G.q.push(.12,0,0);G.u.push(0,0);G.b.push(1);F.push(2,X,Y,sd);if(i<N&&j<M){const q=b+j*(N+1)+i;G.i.push(q,q+N+1,q+1,q+1,q+N+1,q+N+2)}}}
// arms rest along x, 1 m long, bones at 0, .25, .5, .75, 1 and the hand
const ARX=2;
function softArm(G,F,W,base,sd,c,hc){const N=14,M=18,b=G.p.length/3,co=col(c);for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const t=j/M,a=i/N*TAU,r=lerp(.074,.052,sst(0,.8,t));G.p.push(ARX+t,sin(a)*r,cos(a)*r);G.n.push(0,sin(a),cos(a));G.c.push(co.r,co.g,co.b);G.q.push(.46,0,0);G.u.push(0,0);G.b.push(0);F.push(0,0,0,0);W[G.b.length-1]=[base+Math.min(3,Math.floor(t*4)),base+Math.min(4,Math.floor(t*4)+1),t>=1?1:t*4%1];if(i<N&&j<M){const q=b+j*(N+1)+i;G.i.push(q,q+N+1,q+1,q+1,q+N+1,q+N+2)}}
 // a mitten: fingers to +x, thumb to +y, palm to -z
 const n0=G.p.length/3;add(G,sph(1,20,14),TM(ARX+1.045,-.004,0,0,0,0,.086,.066,.050),hc,{q:[.46,0,0]});add(G,sph(1,14,10),TM(ARX+1.020,.058,-.004,0,0,.85,.046,.027,.029),hc,{q:[.46,0,0]});for(let i=n0;i<G.p.length/3;i++){W[i]=[base+5,base+5,0];F.push(0,0,0,0)}}
// the one sign on the head. T = bone 2 (springy)
function softSign(id,G,F,W,s){const n0=G.p.length/3,top=SCY+s.H,A=(g,m,c,o)=>add(G,g,m,c,Object.assign({q:[.5,0,0]},o)),sp=(k,f)=>{const a=G.p.length/3;f();for(let i=a;i<G.p.length/3;i++)W[i]=k};const T=y0=>i=>{};void T;
 const hd=[1,1,0],wb=(f)=>{const a=G.p.length/3;f();let lo=9,hi=-9;for(let i=a;i<G.p.length/3;i++){lo=Math.min(lo,G.p[i*3+1]);hi=Math.max(hi,G.p[i*3+1])}for(let i=a;i<G.p.length/3;i++)W[i]=[1,2,sst(lo,hi,G.p[i*3+1])]};
 // a soft cone that bends: ring list [y, r, dx]
 const lathe=(L,m,c,o)=>{const g=new T3.LatheGeometry(L.map(p=>new T3.Vector2(p[0],p[1])),24);A(g,m,c,o)};
 if(id==='jasur'){const r=softR(s,top-.15)*1.05;sp(hd,()=>{lathe([[r*1.0,-.150],[r*1.03,-.12],[r*.98,-.02],[r*.80,.065],[r*.46,.112],[.0001,.124]],TM(0,top-.008,-.012),'#e8433a');A(tor(r*.985,.021,10,40),TM(0,top-.150,-.012,PI/2),'#c42f2a');A(sph(.021,12,8),TM(0,top+.122,-.012),'#c42f2a');const b=G.p.length/3,N=20,co=col('#c42f2a');for(let k=0;k<2;k++)for(let j=0;j<=5;j++)for(let i=0;i<=N;i++){const a=(i/N-.5)*2.1,q=j/5,R0=r*.96+q*.215*Math.pow(cos(a*.72),.7),y=top-.150-q*q*.050-abs(a)*abs(a)*.018+(k?-.017:0);G.p.push(sin(a)*R0,y,cos(a)*R0-.012);G.n.push(sin(a)*.25*(k?-1:1),k?-1:1,.25);G.c.push(co.r,co.g,co.b);G.q.push(.5,0,0);G.u.push(0,0);G.b.push(0);if(i<N&&j<5){const e=b+k*6*(N+1)+j*(N+1)+i;k?G.i.push(e,e+1,e+N+1,e+1,e+N+2,e+N+1):G.i.push(e,e+N+1,e+1,e+1,e+N+1,e+N+2)}}})}
 else if(id==='lola'){sp(hd,()=>{const r=s.R*.97;A(tor(r,.020,10,40,PI),TM(0,SFY+.02,-.03,0,0,0,1,1.05,1),'#fff6ee');for(const k of[-1,1]){A(sph(1,20,14),TM(k*(r+.012),SFY,-.03,0,0,0,.040,.092,.085),'#38c0b8');A(sph(1,16,10),TM(k*(r+.040),SFY,-.03,0,0,0,.022,.058,.054),'#fff6ee')}});wb(()=>{A(sph(1,14,10),TM(.02,top+.045,0,0,0,-.45,.035,.075,.03),'#ff7490');A(sph(1,14,10),TM(-.045,top+.02,0,0,0,.65,.030,.055,.028),'#ff7490')})}
 else if(id==='tulki'){for(const k of[-1,1])wb(()=>{const ear=(w,h,d,z,c,t)=>{const g=new T3.SphereGeometry(1,24,20),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),q=(y+1)/2,f=Math.pow(1-q,.62)*1.25/Math.max(.25,Math.sqrt(Math.max(.02,1-y*y)));p.setXYZ(i,p.getX(i)*Math.min(1.25,f)*w,q*h,p.getZ(i)*Math.min(1.25,f)*d)}g.computeVertexNormals();const n0=G.p.length/3;A(g,TM(k*.155,top-.115,z,-.06,0,k*-.38),c);if(t){const a=col(t);for(let i=n0;i<G.p.length/3;i++)if(p.getY(i-n0)>h*.70){G.c[i*3]=a.r;G.c[i*3+1]=a.g;G.c[i*3+2]=a.b}}};ear(.105,.30,.055,-.02,s.c,'#5a2c18');ear(.062,.205,.022,.030,'#ffe2c4')});sp(hd,()=>A(sph(1,14,10),TM(0,SFM+.085,softZ(s,0,SFM+.085)+.006,0,0,0,.030,.022,.020),'#4a2414',{q:[.25,0,0]}))}
 else if(id==='robo'){wb(()=>{A(cyl(.011,.015,.15,10),TM(0,top+.055,0),'#9aa8b6',{q:[.3,.6,0]});A(sph(.040,18,14),TM(0,top+.145,0),'#ff6a4a',{q:[.3,0,.55]})});sp(hd,()=>{A(cyl(.055,.075,.035,20),TM(0,top-.012,0),'#b8c4ce',{q:[.35,.4,0]});for(const k of[-1,1]){A(cyl(.062,.070,.06,22),TM(k*(s.R*.985),SFY,0,0,0,k*-PI/2),'#4a9fd8',{q:[.35,.1,0]});A(cyl(.034,.040,.05,18),TM(k*(s.R*.985+.035),SFY,0,0,0,k*-PI/2),'#e6ebf0',{q:[.35,.1,0]})}})}
 else if(id==='malika'){wb(()=>{A(cyl(.010,.014,.13,10),TM(0,top+.045,0),'#3a9a5a');for(const k of[-1,1])A(sph(1,18,12),TM(k*.072,top+.125,0,0,k*.3,k*.50,.082,.022,.046),k<0?'#7be08a':'#58c86c')})}
 else if(id==='dev'){sp(hd,()=>{for(const k of[-1,1]){const cv=new T3.QuadraticBezierCurve3(new T3.Vector3(k*.15,top-.09,-.01),new T3.Vector3(k*.27,top-.03,-.01),new T3.Vector3(k*.245,top+.135,.0)),n=16,g=new T3.TubeGeometry(cv,n,1,16),p=g.attributes.position,c=new T3.Vector3();for(let a=0;a<=n;a++){cv.getPointAt(a/n,c);const r=lerp(.056,.004,Math.pow(a/n,1.5));for(let b=0;b<=16;b++){const e=a*17+b;p.setXYZ(e,c.x+(p.getX(e)-c.x)*r,c.y+(p.getY(e)-c.y)*r,c.z+(p.getZ(e)-c.z)*r)}}A(g,TM(0,0,0),'#ffe6bd',{q:[.35,0,0]})}});}
 else if(id==='yolbars'){for(const k of[-1,1])sp([1,2,.45],()=>{A(sph(1,20,14),TM(k*.205,top-.045,-.02,0,0,k*-.5,.090,.085,.050),s.c);A(sph(1,16,12),TM(k*.202,top-.05,.022,0,0,k*-.5,.056,.052,.024),'#ffe0a8')});sp(hd,()=>A(sph(1,16,10),TM(0,SFM+.085,softZ(s,0,SFM+.085)+.006,0,0,0,.036,.024,.020),'#e8707a',{q:[.25,0,0]}))}
 else if(id==='shoh'){sp(hd,()=>{const r=.205,y=top-.055,c='#ffc93c',q={q:[.24,.75,0]};A(new T3.CylinderGeometry(r*1.08,r,.115,40,1,true),TM(0,y+.055,0),c,q);A(new T3.CylinderGeometry(r*1.05,r*.97,.115,40,1,true),TM(0,y+.055,0,0,0,0,-1,1,1),'#c8922a',q);A(tor(r,.016,8,40),TM(0,y,0,PI/2),c,q);for(let i=0;i<7;i++){const a=i/7*TAU;A(new T3.ConeGeometry(.052,.105,14),TM(sin(a)*r*1.07,y+.150,cos(a)*r*1.07,0,a,0,1,1,.42),c,q);A(sph(.021,12,10),TM(sin(a)*r*1.09,y+.208,cos(a)*r*1.09),i%2?'#ef4a4a':'#fff6e4',{q:[.2,.1,0]})}A(sph(1,14,10),TM(0,y+.055,r*1.05,0,0,0,.026,.032,.014),'#ef4a4a',{q:[.12,.1,.1]})});sp(hd,()=>{for(const k of[-1,1]){A(sph(1,18,12),TM(k*.062,SFM+.088,softZ(s,.062,SFM+.09)+.010,0,k*.25,k*-.30,.076,.032,.030),'#fffaf0',{q:[.7,0,0]});A(sph(1,14,10),TM(k*.165,SFY+.150,softZ(s,.165,SFY+.15)+.004,0,k*.3,k*-.22,.062,.019,.022),'#fffaf0',{q:[.7,0,0]});A(sph(1,14,10),TM(k*.132,SFM+.098,softZ(s,.132,SFM+.1)+.006,0,k*.45,k*.45,.034,.020,.022),'#fffaf0',{q:[.7,0,0]})}})}
 for(let i=n0;i<G.p.length/3;i++)F.push(0,0,0,0)}
const SGEO={};
function softGeo(id){if(SGEO[id])return SGEO[id];const s=SOFT[id],G=Geo(),F=[],W=[],e=s.e||.108;s.ex=s.ex||s.R*.40;softBody(G,s,F);for(let i=0;i<G.p.length/3;i++)W[i]=[0,1,sst(.05,.50,G.p[i*3+1])];const n1=G.p.length/3;softEye(G,s,F,1,e);softEye(G,s,F,-1,e);for(let i=n1;i<G.p.length/3;i++)W[i]=[1,1,0];softSign(id,G,F,W,s);const ac=mixc(s.c,id==='robo'?'#7a8a9a':'#5a1a30',id==='shoh'?0:.07);softArm(G,F,W,3,1,id==='shoh'?s.d:ac,id==='robo'?'#4a9fd8':id==='shoh'?s.c:ac);softArm(G,F,W,9,-1,id==='shoh'?s.d:ac,id==='robo'?'#4a9fd8':id==='shoh'?s.c:ac);
 const g=bake(G),n=W.length,si=new Uint8Array(n*4),sw=new Float32Array(n*4);W.forEach((q,i)=>{si[i*4]=q[0];si[i*4+1]=q[1];sw[i*4]=1-q[2];sw[i*4+1]=q[2]});g.setAttribute('skinIndex',new T3.BufferAttribute(si,4));g.setAttribute('skinWeight',new T3.BufferAttribute(sw,4));g.setAttribute('fk',new T3.Float32BufferAttribute(F,4));return SGEO[id]={g,t:softSkin(id,s)}}
// uM = mouth: half width, half height, flat top 0..1, bend; uM2 = shift x, tongue; uL = lids: upper, lower, tilt, pupil; uG = gaze
const softMat=u=>{const m=new T3.MeshStandardMaterial({vertexColors:true,envMapIntensity:.85});m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU,u);
 s.vertexShader='attribute vec3 aq;attribute vec4 fk;varying vec3 vQ,vR;varying vec4 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=aq;vF=fk;vR=position;');
 s.fragmentShader='varying vec3 vQ,vR;varying vec4 vF;uniform vec3 uRc,uLd,uIr;uniform sampler2D uS;uniform vec4 uM,uL;uniform vec2 uM2,uG;uniform float uE2;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float rou=vQ.x,glo=0.,wet=0.,skn=1.;
 if(vF.x>.5&&vF.x<1.5){float bk=step(vR.z,0.);vec2 uv=vec2((vR.x+.42)/.84*.5+bk*.5,(vR.y+.42)/1.4);uv.x=clamp(uv.x,bk*.5+.002,bk*.5+.498);diffuseColor.rgb=texture2D(uS,uv).rgb;
  if(bk<.5){vec2 p=vec2(vR.x-uM2.x,vR.y-${SFM.toFixed(3)});p.y-=uM.w*p.x*p.x*9.;float a=length(p/uM.xy);float d=(a-1.)*min(uM.x,uM.y)*mix(1.,.9,step(uM.y*2.,uM.x));float cut=p.y-uM.y*mix(1.05,.20,uM.z);
   // soft corner between the round part and the flat top
   float k=.016*uM.z+.0005,h=clamp(.5+.5*(d-cut)/k,0.,1.);d=mix(cut,d,h)+k*h*(1.-h);float aw=fwidth(vR.y)*.8+.0008;float in_=1.-smoothstep(-aw,aw,d);
   float rim=(1.-smoothstep(.0,.014,abs(d)))*(1.-in_);diffuseColor.rgb*=1.-rim*.20;
   vec3 mo=mix(vec3(.16,.018,.035),vec3(.30,.03,.05),smoothstep(uM.y*.5,-uM.y,p.y));vec2 tq=(p-vec2(0.,-uM.y*1.02))/vec2(uM.x*.74,uM.y*.86);float tn=(1.-smoothstep(.94,1.,length(tq)))*uM2.y;mo=mix(mo,vec3(.93,.23,.25)*(.72+.35*smoothstep(-.2,.9,tq.y)),tn);
   diffuseColor.rgb=mix(diffuseColor.rgb,mo,in_);rou=mix(rou,.35,in_);skn=1.-in_;wet=in_;}}
 else if(vF.x>1.5){vec2 p=vF.yz;float sd=vF.w;float aw=fwidth(p.y)*.9+.001;
  float up=1.02-uL.x*2.06+uL.z*p.x*sd-uL.x*(1.-uL.x)*.9*p.x*p.x,lo=-1.04+uL.y*(1.15-1.05*p.x*p.x);float op=smoothstep(-aw,aw,up-p.y)*smoothstep(-aw,aw,p.y-lo);
  vec2 q=p-uG*.36;float r=length(q);float pr=.75*uL.w;vec3 wh=vec3(.97,.965,.95)*mix(.70,1.,smoothstep(1.02,.35,p.y+uL.x));
  vec3 ir=mix(uIr*.42,uIr*2.1,smoothstep(.25,-.62,q.y/pr));ir=mix(ir,vec3(.018,.014,.020),1.-smoothstep(pr*.60,pr*.66,length(q-vec2(0.,.03))));ir=mix(ir,uIr*.25,smoothstep(pr*.86,pr*.95,r));
  vec3 e=mix(wh,ir,1.-smoothstep(pr-aw,pr+aw,r));float hl=1.-smoothstep(.19-aw,.19+aw,length(q-vec2(-.26,.30)*uL.w));hl=max(hl,(1.-smoothstep(.085-aw,.085+aw,length(q-vec2(.25,-.27)*uL.w)))*.85);e=mix(e,vec3(1.),hl);
  float ln=(1.-smoothstep(.02,.085,abs(up-p.y)))*step(p.y,1.5);vec3 ld=uLd*(1.-.55*ln*smoothstep(.02,.2,uL.x+abs(uL.z)));diffuseColor.rgb=mix(ld,e,op);rou=mix(.46,.10,op);glo=hl*op*.55+(uE2>0.?op*(1.-smoothstep(pr-aw,pr+aw,r))*smoothstep(.2,1.,dot(ir,vec3(.5)))*uE2*.25:0.);skn=1.-op;
  diffuseColor.rgb*=mix(1.,.62,smoothstep(.90,1.03,length(p))*op);}
 `).replace('#include <roughnessmap_fragment>','float roughnessFactor=rou;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vF.x>.5?0.:vQ.y;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 {float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
 #if NUM_DIR_LIGHTS>0
 float nl=dot(normal,directionalLights[0].direction);reflectedLight.directDiffuse+=diffuseColor.rgb*mix(vec3(1.),diffuseColor.rgb*1.3,.6)*directionalLights[0].color*smoothstep(-.55,.45,nl)*(1.-smoothstep(.1,.7,nl))*.10*skn;
 #endif
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*pow(1.-nv,2.6)*.38*skn;}`).replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*(vQ.z*3.+glo);float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.)*skn;outgoingLight+=(diffuseColor.rgb*.7+.08)*uRc*rm*.55;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'zsoft';return m};
// moods: mouth w, h, flat top, bend, shift, tongue | lid up, lid low, tilt, pupil
const SMX={calm:[.036,.034,.0,0,0,.6,.05,.0,0,1],happy:[.074,.068,1,.5,0,1,.02,.10,0,1.04],laugh:[.098,.094,1,.6,0,1,.16,.52,0,1],smug:[.060,.013,0,1.6,.022,0,.40,.10,.12,.95],angry:[.052,.030,.55,-1.4,0,.3,.24,.10,.50,.84],shock:[.050,.074,0,0,0,.7,-.03,0,0,.56],sad:[.040,.026,.3,-2.2,0,.4,.20,0,-.42,1.06],cry:[.064,.052,.5,-2.0,0,.9,.56,.30,-.40,1],think:[.026,.024,0,0,.036,0,.20,.0,.10,.95],sleep:[.022,.024,0,0,0,0,1.02,0,0,1],cool:[.066,.050,1,.8,.012,1,.34,.12,.05,1]};
const SQA=new T3.Quaternion(),SQB=new T3.Quaternion(),SM=new T3.Matrix4(),SA=new T3.Vector3(),SB=new T3.Vector3(),SCc=new T3.Vector3(),SD=new T3.Vector3(),ST=new T3.Vector3(),SN=new T3.Vector3(),SU2=new T3.Vector3();
class Soft{constructor(id,o){o=o||{};if(!SOFT[id])id=Object.keys(SOFT)[(Math.max(0,HKEY.indexOf(id)))%8];this.id=id;const s=this.s=SOFT[id];this.g=new T3.Group();this.m=new T3.Group();this.g.add(this.m);if(!o.nochair){const ch=new T3.Mesh(chairGeo(),PMAT);ch.position.y=.03;ch.castShadow=ch.receiveShadow=true;this.g.add(ch)}
  this.t=rnd()*9;this.ph=rnd()*9;this.mood='calm';this.mt=0;this.bl=1+rnd()*3;this.look=new T3.Vector3(0,.8,1.1);this.lk=this.look.clone();this.hL=new T3.Vector3(.13,.05,.42);this.hR=new T3.Vector3(-.3,.05,.40);this.cR=this.hR.clone();this.cL=this.hL.clone();this.hp=HPO.rest.slice();this.act=null;this.sq=0;this.sv=0;this.shk=0;this.hit=0;this.hx=0;this.cold=0;this.lean=0;this.f=SMX.calm.slice();this.sx=[0,0,0,0];this.px=0;this.pz=0;if(!o.off)SC.add(this.g);this.pop=o.off?1:0;
  const G=softGeo(id);this.u={uS:{value:G.t},uLd:{value:col(id==='robo'?'#22303a':s.c).multiplyScalar(.97)},uIr:{value:col(s.i)},uM:{value:new T3.Vector4(.03,.03,0,0)},uM2:{value:new T3.Vector2()},uL:{value:new T3.Vector4(0,0,0,1)},uG:{value:new T3.Vector2()},uE2:{value:s.e2||0}};this.mt_=softMat(this.u);
  this.b=[];const rp=[[0,-.35,0],[0,.20,0],[0,SCY+s.H,0]];for(let k=0;k<2;k++)for(let i=0;i<6;i++)rp.push([ARX+Math.min(1,i/4),0,0]);const inv=rp.map(p=>new T3.Matrix4().makeTranslation(-p[0],-p[1],-p[2]));rp.forEach((p,i)=>{const q=new T3.Bone();q.position.set(...p);this.b.push(q)});this.b[0].add(this.b[1]);this.b[1].position.set(0,.55,0);this.b[1].add(this.b[2]);this.b[2].position.set(0,SCY-.20+s.H,0);this.m.add(this.b[0]);for(let i=3;i<15;i++)this.m.add(this.b[i]);
  this.sk=new T3.Skeleton(this.b,inv);const q=new T3.SkinnedMesh(G.g,this.mt_);q.frustumCulled=false;q.castShadow=q.receiveShadow=true;q.bind(this.sk,new T3.Matrix4());this.m.add(q);this.me=q;this.wait=Promise.resolve();this.step(0);SHD=2}
 set(m,t){this.mood=m;this.mt=t||1.6;if(m==='shock')this.sv+=1.6;else if(m==='laugh'||m==='happy')this.sv+=.9}
 do(k,o){this.act=Object.assign({k,e:0,t:{play:.55,throw:.66,slam:.66,cheer:1.5,laugh:1.6,palm:1.5,wave:1.3,point:1.2,cry:1.8,angry:1.3,think:1.8}[k]||DNC[k]||1},o);this.sv-=.8}
 bump(v){this.sv+=v}
 step(dt){this.t+=dt;const t=this.t,A=this.act,s=this.s;if(this.mt>0){this.mt-=dt;if(this.mt<=0)this.mood=this.base||'calm'}
  this.sv+=(-this.sq*170-this.sv*10)*dt;this.sq+=this.sv*dt;this.sq=clamp(this.sq,-.3,.3);this.shk=Math.max(0,this.shk-dt*1.6);const br=sin(t*2.1+this.ph);let ty=0,rx=0,rz=0,hr=0,yy=0,pk='rest',pw=1;const R0=this.rest||RV.set(-.27,.055,.40);BV.copy(R0);CV.copy(this.hL);let two=0;
  if(A){A.e+=dt;const u=clamp(A.e/A.t,0,1),q=sin(u*PI);pk=A.k;pw=Math.min(1,q*2.6);const w=Math.min(1,q*2.6);
   if(A.k==='play'){BV.lerp(V2.set(-.05,.20,.74),q);ty=q*.16;rx=q*.20}
   else if(A.k==='throw'){const a=sst(0,.45,u),h=sst(.45,.62,u),r=sst(.75,1,u);BV.lerp(V2.set(-.46,.80,-.05),a).lerp(V2.set(-.05,.48,.64),h).lerp(R0,r);ty=-.55*a+.85*h-.3*r;rx=-.18*a+.42*h-.24*r;if(u>.55&&!A.d){A.d=1;A.cb&&A.cb()}}
   else if(A.k==='slam'){const a=sst(0,.4,u),h=eIn(sst(.4,.56,u)),r=sst(.8,1,u);BV.lerp(V2.set(-.34,1.0,.12),a).lerp(V2.set(-.05,.05,.66),h).lerp(R0,r);yy=.09*a-.14*h+.05*r;rx=-.22*a+.50*h-.28*r}
   else if(A.k==='cheer'){BV.lerp(V2.set(-.40,.98+sin(t*16)*.05,.14),w);CV.lerp(V1.set(.40,.98-sin(t*16)*.05,.14),w);two=w;yy=abs(sin(t*9))*.11*w;rz=sin(t*9)*.10*w}
   else if(A.k==='laugh'){rx=-.20*w;yy=abs(sin(t*15))*.035*w;hr=sin(t*15)*.05*w;BV.lerp(V2.set(-.10,.20,.44),w)}
   else if(A.k==='palm'){BV.lerp(V2.set(-.09,.66,.42),w);hr=.26*w}
   else if(A.k==='wave'){BV.lerp(V2.set(-.46+sin(t*13)*.10,.84,.24),w);rz=-.10*w}
   else if(A.k==='point'){BV.lerp(V2.set(-.12,.42,.70),w);rx=.12*w}
   else if(A.k==='cry'){BV.lerp(V2.set(-.14,.52,.40),w);CV.lerp(V1.set(.14,.52,.40),w);two=w;hr=.20*w;rz=sin(t*18)*.03*w}
   else if(A.k==='angry'){BV.lerp(V2.set(-.26,.14+abs(sin(t*13))*.24,.46),w);yy=abs(sin(t*13))*.03*w;rx=.10*w}
   else if(A.k==='think'){BV.lerp(V2.set(-.13,.33,.40),w);rz=.09*w;hr=-.04*w}
   else if(DNC[A.k]){const k=Math.min(1,q*3.2),b=t*TAU*2;two=k;
    if(A.k==='disco'){const h=sin(b*.5)>0?1:0;BV.lerp(V2.set(h?-.50:.08,h?1.04:.20,h?.18:.46),k);CV.lerp(V1.set(.36,.16,.38),k);ty=(h?-.30:.34)*k;rz=sin(b*.5)*.20*k;yy=abs(sin(b*.5))*.08*k}
    else if(A.k==='robot'){const n=Math.floor(t*4)%4,z=sst(0,.35,(t*4)%1),f=j=>[[.66,.18],[.66,.66],[.18,.66],[.18,.18]][(j+4)%4],a=f(n),c=f(n-1);BV.lerp(V2.set(-.48,lerp(c[0],a[0],z),.30),k);CV.lerp(V1.set(.48,lerp(c[1],a[1],z),.30),k);ty=lerp(n%2?-.26:.26,n%2?.26:-.26,z)*k}
    else if(A.k==='wavy'){BV.lerp(V2.set(-.54,.46+sin(b*.5)*.20,.22),k);CV.lerp(V1.set(.54,.46-sin(b*.5)*.20,.22),k);rz=sin(b*.5+.9)*.24*k;yy=abs(sin(b*.5))*.03*k}
    else{const p2=.5+.5*sin(b*.75);BV.lerp(V2.set(-.42,.74+p2*.07,.12),k);CV.lerp(V1.set(.42,.74+p2*.07,.12),k);rx=-.12*k;ty=sin(b*.25)*.22*k}}
   if(u>=1){this.act=null;this.sv-=.5}}
  this.dn=clamp((this.dn||0)+(two>.5&&A&&A.e<A.t-.3?5:-5)*dt,0,1);this.cR.lerp(BV,1-Math.exp(-20*dt));this.cL.lerp(CV,1-Math.exp(-(two?20:10)*dt));
  if(this.pop<1)this.pop=Math.min(1,this.pop+dt*2.2);const pp=this.pop<1?eBack(this.pop):1;
  const m=SMX[this.mood]||SMX.calm,kf=1-Math.exp(-13*dt),f=this.f,tk=A&&(A.k==='laugh'||A.k==='cry')?.78+.26*sin(t*20):1+.05*br;for(let i=0;i<10;i++)f[i]+=(m[i]-f[i])*kf;this.bl-=dt;let bl=0;if(this.bl<.15){bl=sin(clamp(this.bl/.15,0,1)*PI);if(this.bl<=0)this.bl=(rnd()<.2?.22:1.5+rnd()*3.4)}
  const U=this.u;U.uM.value.set(f[0],f[1]*tk,f[2],f[3]);U.uM2.value.set(f[4],f[5]);U.uL.value.set(Math.max(f[6],bl*1.02),f[7]*(1-bl),f[8]*(1-bl),f[9]);
  const q=this.sq,sh=this.shk;this.m.scale.set(pp*(1-q*.55),pp*(1+q*.95),pp*(1-q*.55));this.m.position.set(sin(t*61)*.02*sh,-.11,-.06+this.lean);
  this.lk.lerp(this.look,1-Math.exp(-8*dt));AV.copy(this.lk).sub(V1.set(0,SFY,0));const yw=clamp(Math.atan2(AV.x,Math.max(.12,AV.z)),-1.2,1.2),pt=clamp(-Math.atan2(AV.y,hyp(AV.x,AV.z)),-.5,.62);
  const b=this.b,bx_=rx*.55+br*.012+this.hit*.5,bz=rz*.5+sin(t*.8+this.ph)*.022+this.hx*.4;b[0].position.y=-.35+yy;b[0].rotation.set(bx_*.6,ty*.5+yw*.14,bz*.6,'YXZ');b[1].rotation.set(bx_*.6+rx*.4+hr+pt*.30+this.hit*.4,ty*.4+yw*.36,bz*.7-sin(t*.8+this.ph)*.02,'YXZ');b[1].position.y=.55+br*.006;
  // the thing on top comes a little later than the head
  const S=this.sx,ax=(b[1].rotation.x+bx_)*2.6-this.sv*.10,az=(b[1].rotation.z+bz)*2.2+ty*.5;if(dt>0){const n=Math.min(.03,dt);S[1]+=((-ax-S[0])*150-S[1]*9)*n;S[0]+=S[1]*n;S[3]+=((-az-S[2])*150-S[3]*9)*n;S[2]+=S[3]*n;S[0]=clamp(S[0],-.5,.5);S[2]=clamp(S[2],-.5,.5)}b[2].rotation.set(S[0]*.55,0,S[2]*.55);
  U.uG.value.set(clamp(yw*.75+sin(t*.9+this.ph)*.05,-.62,.62),clamp(-pt*.75,-.55,.5));
  // arms: a soft bow from the shoulder to the hand
  const h2=HPO[pk]||HPO.rest,k2=1-Math.exp(-16*dt);for(let i=0;i<7;i++)this.hp[i]+=((h2[i]*pw+HPO.rest[i]*(1-pw))-this.hp[i])*k2;this.m.updateMatrix();b[0].updateMatrix();b[1].updateMatrix();SM.copy(b[0].matrix).multiply(b[1].matrix);
  for(let k=0;k<2;k++){const sd=k?-1:1,H=k?this.cR:this.cL,o=3+k*6;SA.set(sd*(softR(s,.30)-.045),.30-.20,.055).applyMatrix4(SM);SB.copy(H).sub(this.m.position);SB.x/=this.m.scale.x;SB.y/=this.m.scale.y;SB.z/=this.m.scale.z;const L=SA.distanceTo(SB);SCc.addVectors(SA,SB).multiplyScalar(.5);SCc.x+=sd*(.10+.10*clamp(.6-L,0,.6));SCc.y-=.10*clamp(1.1-H.y,0,1);SCc.z+=.01;
   const hp=this.hp,dn=this.dn;if(k)SD.set(hp[0],hp[1],hp[2]);else SD.set(lerp(-.35,-h2[0],dn),lerp(.70,h2[1],dn),lerp(.42,h2[2],dn));SD.normalize();
   for(let i=0;i<5;i++){const u=i/4,v=1-u,B=b[o+i];B.position.set(v*v*SA.x+2*v*u*SCc.x+u*u*SB.x,v*v*SA.y+2*v*u*SCc.y+u*u*SB.y,v*v*SA.z+2*v*u*SCc.z+u*u*SB.z);ST.set(v*(SCc.x-SA.x)+u*(SB.x-SCc.x),v*(SCc.y-SA.y)+u*(SB.y-SCc.y),v*(SCc.z-SA.z)+u*(SB.z-SCc.z)).normalize();frameX(B.quaternion,ST,SU2.set(0,.25,1))}
   const B=b[o+5];B.position.copy(SB);if(k)SN.set(hp[3],hp[4],hp[5]);else SN.set(lerp(-.35,-h2[3],dn),lerp(.1,h2[4],dn),lerp(-1,h2[5],dn));frameX(B.quaternion,SD,SN.negate(),k)}
  this.hit*=Math.exp(-6*dt);this.hx*=Math.exp(-6*dt)}
 grip(o){this.g.updateMatrixWorld();return o.set(this.cL.x-.05,this.cL.y+.05,this.cL.z+.045).applyMatrix4(this.g.matrixWorld)}
 head(o){return this.g.localToWorld(o.set(0,.74,.05))}
 kill(){this.dead=1;SC.remove(this.g);this.sk.dispose();this.mt_.dispose()}}
// x axis along d, z axis near n
const frameX=(o,d,n,fl)=>{_v1.copy(d).normalize();_v3.copy(n).addScaledVector(_v1,-n.dot(_v1)).normalize();_v2.crossVectors(_v3,_v1);if(fl){_v2.negate();_v3.negate()}_m1.makeBasis(_v1,_v2,_v3);return o.setFromRotationMatrix(_m1)};
