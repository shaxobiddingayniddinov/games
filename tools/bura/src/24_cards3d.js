// ================= CARDS IN 3D: all of them in one draw call =================
const CW=.44,CH_=.66,CT=.007,CR=.045,CMAX=420;
let SHEET=null,cardM=null,cardI3=null,shadI=null;
const sheetReady={ok:false};
// draws the sheet in small steps, so the page never freezes
function buildSheet(done){const cells=[...Array(36).keys()].concat(BKN),cw=TIER[QUAL].sh<1000?256:320,ch=cw*1.5,cols=8,rows=Math.ceil(cells.length/cols),A=document.createElement('canvas'),B=document.createElement('canvas');A.width=cols*cw;A.height=rows*ch;B.width=A.width>>1;B.height=A.height>>1;const a=A.getContext('2d'),b=B.getContext('2d');b.fillStyle='#000';b.fillRect(0,0,B.width,B.height);let i=0;
 const step=()=>{const t0=performance.now();while(i<cells.length&&performance.now()-t0<14){const c=cells[i],x=i%cols*cw,y=(i/cols|0)*ch;for(const[g,k]of[[a,1],[b,.5]]){g.save();g.setTransform(k*cw/256,0,0,k*ch/384,x*k,y*k);g.beginPath();g.rect(0,0,256,384);g.clip()}if(c>=0)drawFace(a,b,c);else drawBack(a,b,c);a.restore();b.restore();i++}if(i<cells.length)return setTimeout(step,0);
  const T=(c,srgb)=>{const t=new T3.CanvasTexture(c);t.flipY=false;if(srgb)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T3.LinearMipmapLinearFilter;return t};SHEET={A,B,cols,rows,cw,ch,t:T(A,1),m:T(B)};cardMat.uniforms.t.value=SHEET.t;cardMat.uniforms.m.value=SHEET.m;cardMat.uniforms.gr.value.set(cols,rows);RD.initTexture(SHEET.t);RD.initTexture(SHEET.m);sheetReady.ok=true;done&&done()};step()}
// a flat picture of one card for the HTML part (rules, shop)
function cardPic(cell,wd){const c=document.createElement('canvas');c.width=wd;c.height=wd*1.5;const g=c.getContext('2d'),r=wd*.1;g.beginPath();g.roundRect(0,0,wd,wd*1.5,r);g.clip();g.imageSmoothingQuality='high';if(SHEET)g.drawImage(SHEET.A,cell%SHEET.cols*SHEET.cw,(cell/SHEET.cols|0)*SHEET.ch,SHEET.cw,SHEET.ch,0,0,wd,wd*1.5);return c.toDataURL('image/png')}
const cardGeo=(()=>{const rows=[],W=CW/2,H=CH_/2;for(let i=0;i<=5;i++){const a=i/5*PI/2;rows.push([H-CR+cos(a)*CR,W-CR+sin(a)*CR])}rows.push([H*.5,W],[H*.17,W],[-H*.17,W],[-H*.5,W]);for(let i=5;i>=0;i--){const a=i/5*PI/2;rows.push([-(H-CR+cos(a)*CR),W-CR+sin(a)*CR])}
 const p=[],n=[],u=[],s=[],ix=[],n0=rows.length;for(const f of[1,-1]){const b=p.length/3;for(const[y,x]of rows)for(const k of[-1,1]){p.push(k*x*f,y,f*CT/2);n.push(0,0,f);u.push(.5+k*x/CW,.5-y/CH_);s.push(f>0?0:1)}for(let i=0;i<n0-1;i++){const q=b+i*2;ix.push(q,q+2,q+1,q+1,q+2,q+3)}}
 for(const k of[-1,1]){const b=p.length/3;rows.forEach(([y,x],i)=>{const a=i<6?i/5*PI/2:i>n0-7?(n0-1-i)/5*PI/2:PI/2,ny=(i<6?1:i>n0-7?-1:0)*cos(a);for(const f of[1,-1]){p.push(k*x,y,f*CT/2);n.push(k*sin(a),ny,0);u.push(.5,.5);s.push(2)}});for(let i=0;i<n0-1;i++){const q=b+i*2;if(k<0)ix.push(q,q+1,q+2,q+1,q+3,q+2);else ix.push(q,q+2,q+1,q+1,q+2,q+3)}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(u,2));g.setAttribute('sd',new T3.Float32BufferAttribute(s,1));g.setIndex(ix);return g})();
const cardMat=new T3.ShaderMaterial({uniforms:{t:{value:null},m:{value:null},gA:{value:1},gr:{value:new T3.Vector2(8,6)},ld:{value:new T3.Vector3(.2,1,.4)},lc:{value:col('#fff2dc')},ac:{value:col('#91979d')},time:{value:0}},
 vertexShader:`attribute float sd;attribute vec4 ca;attribute vec4 cb;varying vec2 vU;varying vec3 vN,vV;varying vec4 vF;varying float vS;varying vec2 vC;uniform vec2 gr;
void main(){vec3 p=position;p.z*=1.-.98*cb.z;float bn=cb.x;p.z+=bn*(p.y*p.y*2.2-.09)*1.;vec3 n=normal;if(sd<1.5)n=normalize(vec3(0.,-bn*4.4*p.y*sign(n.z),n.z));
mat4 M=modelViewMatrix*instanceMatrix;vec4 q=M*vec4(p,1.);vN=normalize(mat3(M)*n);vV=-q.xyz;float c=sd<.5?ca.x:ca.y;vec2 g=vec2(mod(c,gr.x),floor(c/gr.x+.001));vC=g;vU=uv;vF=vec4(ca.z,ca.w,cb.y,cb.z);vS=sd;gl_Position=projectionMatrix*q;}`,
 fragmentShader:`uniform sampler2D t,m;uniform float gA;uniform vec2 gr;uniform vec3 ld,lc,ac;uniform float time;varying vec2 vU;varying vec3 vN,vV;varying vec4 vF;varying float vS;varying vec2 vC;
vec3 hue(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}
void main(){vec3 n=normalize(vN),v=normalize(vV);vec3 l=normalize((viewMatrix*vec4(ld,0.)).xyz);float d=max(dot(n,l),0.);vec3 h=normalize(l+v);float sp=pow(max(dot(n,h),0.),42.);vec3 c;float k=0.;
if(vS>1.5){c=vec3(.86,.82,.74)*(1.-vF.w*.35);}else{vec2 uv=(vC+clamp(vU,.004,.996))/gr;c=texture2D(t,uv,-.6).rgb;k=texture2D(m,uv).r;}
vec3 L=ac+lc*d*.86;float f=vF.w;if(vS<.5)L=mix(L,vec3(1.35),.45);// f = 1: a card in my own hand, always bright
L=mix(L,vec3(1.75),f*.9);vec3 r=reflect(-v,n);float w=dot(r,vec3(.6,1.1,.3))*2.2+dot(vU,vec2(1.1,.7))+time*.05;
vec3 o=c*L;o+=k*c*(pow(max(0.,sin(w*3.1)),6.)*.9+sp*2.)*mix(vec3(1.),hue(w*.6),.35);o+=k*hue(w*.45+vU.y*.4)*.07;o+=sp*.16*lc;
float band=(1.-smoothstep(0.,.09,abs(fract(vU.x*.7+vU.y*.5-vF.z)-.5)))*step(.001,vF.z);
o*=mix(1.,.42,vF.x);float g=dot(o,vec3(.3,.59,.11));o=mix(o,vec3(g)*vec3(.92,.94,1.05),vF.x*.62);
vec2 e=abs(vU-.5)*2.;float ed=max(e.x,e.y);vec2 rq=max(abs(vU-.5)*vec2(256.,384.)-vec2(100.,164.),0.);float rd=length(rq);float gk=min(1.,vF.y*1.7)*step(vS,1.5)*smoothstep(15.5,17.5,rd);o=mix(o,vec3(1.02,.6,.04),gk);o+=vF.y*vec3(1.,.8,.35)*step(1.5,vS)*1.2;
gl_FragColor=vec4(o,gA);// .5 = a card never glows (last pass)
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
cardI3=new T3.InstancedMesh(cardGeo,cardMat,CMAX);cardI3.frustumCulled=false;cardI3.instanceMatrix.setUsage(T3.DynamicDrawUsage);const cA=new T3.InstancedBufferAttribute(new Float32Array(CMAX*4),4),cB=new T3.InstancedBufferAttribute(new Float32Array(CMAX*4),4);cA.setUsage(T3.DynamicDrawUsage);cB.setUsage(T3.DynamicDrawUsage);cardGeo.setAttribute('ca',cA);cardGeo.setAttribute('cb',cB);cardI3.count=0;
// soft shadows under the cards that fly or lie on the table
shadI=new T3.InstancedMesh(new T3.PlaneGeometry(1,1).rotateX(-PI/2),new T3.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;varying float a;void main(){v=uv*2.-1.;a=instanceMatrix[1][1];mat4 m=instanceMatrix;m[1][1]=1.;gl_Position=projectionMatrix*modelViewMatrix*m*vec4(position,1.);}',fragmentShader:'varying vec2 v;varying float a;void main(){vec2 q=max(abs(v)-vec2(.45),0.)/.55;gl_FragColor=vec4(0.03,0.01,0.05,a*pow(max(0.,1.-length(q)),1.6));}'}),CMAX);shadI.frustumCulled=false;shadI.count=0;shadI.renderOrder=1;
SC.add(shadI,cardI3);
// ---- one card on the table. pos/quat move to a goal; a flight is a curve with a flip on the way
let CARDS=[];
class Card{constructor(face,back){this.f=face==null?-1:face;this.b=back;this.p=new T3.Vector3();this.q=new T3.Quaternion();this.s=1;this.fl=null;this.gp=new T3.Vector3();this.gq=new T3.Quaternion();this.gs=1;this.k=11;this.dim=0;this.dg=0;this.glow=0;this.gg=0;this.own=0;this.bend=0;this.gb=0;this.sh=0;this.hid=0;this.id=0;this.loc=0;CARDS.push(this)}
 // the hand lives in the space of the camera, the table in the world
 toLoc(){if(this.loc)return this;this.loc=1;const I=CAM.matrixWorldInverse.copy(CAM.matrixWorld).invert();Q4.copy(CAM.quaternion).invert();this.p.applyMatrix4(I);this.q.premultiply(Q4);this.gp.copy(this.p);this.gq.copy(this.q);this.fl=null;this.sh=0;return this}
 toWorld(){if(!this.loc)return this;this.loc=0;this.p.applyMatrix4(CAM.matrixWorld);this.q.premultiply(CAM.quaternion);this.gp.copy(this.p);this.gq.copy(this.q);this.fl=null;this.own=0;this.sh=1;return this}
 to(p,q,s){this.gp.copy(p);this.gq.copy(q);this.gs=s==null?1:s;return this}
 snap(){this.p.copy(this.gp);this.q.copy(this.gq);this.s=this.gs;return this}
 // o: {t: seconds, up: height, spin: turns, wait, done, hit, bend, side}
 fly(o){this.fl=Object.assign({t:.5,up:.5,e:0,spin:0,wait:0,bend:.25,a:this.p.clone(),qa:this.q.clone(),sa:this.s},o);return this}
 step(dt){const F=this.fl;if(F){if(F.wait>0){F.wait-=dt;if(F.wait>0)return;if(F.go)F.go(this);F.a.copy(this.p);F.qa.copy(this.q)}F.e+=dt;const t=clamp(F.e/F.t,0,1),k=F.ez?F.ez(t):ease(t);this.p.lerpVectors(F.a,this.gp,k);this.p.y+=sin(PI*k)*F.up;if(F.side)this.p.x+=sin(PI*k)*F.side;this.q.slerpQuaternions(F.qa,this.gq,k);if(F.spin){E3.set(0,F.ax==='x'?0:F.spin*TAU*(1-k),0);if(F.ax==='x')E3.set(F.spin*TAU*(1-k),0,0);if(F.ax==='z')E3.set(0,0,F.spin*TAU*(1-k));this.q.multiply(Q4.setFromEuler(E3))}this.s=lerp(F.sa,this.gs,k);this.bend=F.bend*sin(PI*k);if(t>=1){this.fl=null;this.bend=this.gb;const d=F.done;if(d)d(this)}}
 else{const k=1-Math.exp(-this.k*dt);this.p.lerp(this.gp,k);this.q.slerp(this.gq,k);this.s+=(this.gs-this.s)*k;this.bend+=(this.gb-this.bend)*k}
 this.dim+=(this.dg-this.dim)*(1-Math.exp(-10*dt));this.glow+=(this.gg-this.glow)*(1-Math.exp(-12*dt))}}
const dropCard=c=>{const i=CARDS.indexOf(c);if(i>=0)CARDS.splice(i,1)};
let bandT=0,cardMoving=0;
function cardsDraw(dt){let n=0,m=0;cardMoving=0;bandT+=dt;const a=cA.array,b=cB.array,sm=shadI.instanceMatrix.array;for(const c of CARDS){c.step(dt);if(c.fl||c.p.distanceToSquared(c.gp)>1e-5)cardMoving++;if(c.hid||n>=CMAX)continue;if(c.loc){V1.copy(c.p).applyMatrix4(CAM.matrixWorld);M4.compose(V1,Q4.copy(CAM.quaternion).multiply(c.q),VS.set(c.s,c.s,c.s))}else M4.compose(c.p,c.q,VS.set(c.s,c.s,c.s));cardI3.setMatrixAt(n,M4);a[n*4]=c.f<0?c.b:c.f;a[n*4+1]=c.b;a[n*4+2]=c.dim;a[n*4+3]=c.glow;b[n*4]=c.bend;b[n*4+1]=c.own&&!c.dim?(bandT*.45-c.p.x*1.6)%3.2:0;b[n*4+2]=c.own;n++;
  if(c.sh&&!c.own){const hh=Math.max(0,c.p.y),u=1+hh*.6,o=m*16;V1.set(0,1,0).applyQuaternion(c.q);const yaw=Math.atan2(V1.x,V1.z),fl=Math.max(.25,hyp(V1.x,V1.z)),X=CW*c.s*u*1.5,Z=CH_*c.s*u*1.4*fl,cy=cos(yaw),sy=sin(yaw);sm[o]=cy*X;sm[o+1]=0;sm[o+2]=-sy*X;sm[o+3]=0;sm[o+4]=0;sm[o+5]=.5/(1+hh*2.2);sm[o+6]=0;sm[o+7]=0;sm[o+8]=sy*Z;sm[o+9]=0;sm[o+10]=cy*Z;sm[o+11]=0;sm[o+12]=c.p.x+hh*.12;sm[o+13]=.004+m*.00002;sm[o+14]=c.p.z-hh*.1;sm[o+15]=1;m++}}
 cardI3.count=n;shadI.count=m;cardI3.instanceMatrix.needsUpdate=true;shadI.instanceMatrix.needsUpdate=true;cA.needsUpdate=true;cB.needsUpdate=true}
