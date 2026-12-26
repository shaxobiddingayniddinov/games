// ================= THE MATCH ON THE SCREEN =================
const VW={S:null,me:0,side:0,cam:0,F:{},ac:0,al:0,pv:[],op:[],bd:[],thr:[],slow:1,slT:0,spec:0,dead:0,near:0},CM={x:29,y:27,lx:0,ly:0,D:19,z:1,p:63*PI/180,tr:0,kx:0,ky:0,fx:29,fy:27};
const IN={mx:0,my:0,a:0,aim:0,fire:0,c:0,act:0,gad:0,rl:0,wp:-1,qt:0,nade:null,nk:null,ng:null};
const RIMS={me:[1.15,1.0,.55],ally:[.35,.85,1.0],foe:[1.35,.36,.18]};
// rings on the floor: who is mine, who is not
const RGM=[];function ringMesh(){const g=new T3.PlaneGeometry(1.24,1.24);g.rotateX(-PI/2);const m=new T3.ShaderMaterial({uniforms:{uC:{value:new T3.Vector3()},uO:{value:1}},transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 uC;uniform float uO;void main(){float r=length(v),w=fwidth(r)*1.2,a=smoothstep(.60-w,.60,r)*(1.-smoothstep(.645,.645+w,r))*.5;a+=(1.-smoothstep(.0,.62,r))*.12;vec2 q=v;float t=step(.70,-q.y)*step(abs(q.x),(.92+q.y)*.62);a=max(a,t*.9);if(a<.01)discard;gl_FragColor=vec4(uC,a*uO);}'});const q=new T3.Mesh(g,m);q.renderOrder=2;q.position.y=.02;SC.add(q);return q}
async function loadTeam(){const L=[...BSIM.TEAM[0],...BSIM.TEAM[1]];await Promise.all(L.map(async id=>{if(!VW.F[id]){const f=await mkFighter(id,{near:0});f.vis(0);f.ring=ringMesh();f.ring.visible=false;f.id=id;VW.F[id]=f}}));return VW.F}
const fOf=i=>VW.F[VW.S.p[i].hero];
// everything that can come into view in a match is drawn once behind the loading screen (see PR_warm in shared/battery.js):
// before, the picture stopped for a moment when an enemy was seen for the first time or the first shot was fired
let WARM='',WX=[];function warmAll(on){const q=QUAL+'|'+(POST?1:0);if(WARM!==q){WARM=q;bitInit();markInit();fogInit();DY.ndm=DY.ndm||gunMat();const X=['charge','device','shieldp','drone','slat'].map(n=>dyn(n)).concat([new T3.Mesh(geoOf('slat'),wddM())]).concat(['flash','smoke','frag'].filter(n=>GN[n]).map(n=>{const m=new T3.Mesh(GN[n],DY.ndm);SC.add(m);return m}));SC.add(X[5]);WX.push(...X);const f=Object.values(VW.F);f.forEach((v,i)=>{for(const k in GN)if(k!=='t'&&(!i||GP[k]))v.gun(k)})}return warmNow(on)}
function warmNow(on){const dn=()=>{WX.forEach(m=>m.removeFromParent());WX=[]};if(!window.PR_prep||glOff||window.NOR){dn();return Promise.resolve()}const q=QUAL,k=RS;return PR_prep({scene:[SC,SHS],draw:()=>renderFrame(.016),small:()=>[POST&&POST.s,SHT],RD,lang:LG,name:'Black Sector',color:'#ff9d2e',q,setQ:x=>setQ(x,x===q?k:1),on,done:dn})}
function startMatch(o){document.body.classList.remove('dd');VW.S=BSIM.create(o);VW.me=o.hum&&o.hum.length?o.hum[0].i:-1;const S=VW.S;VW.ac=0;VW.pv=S.p.map(p=>({x:p.x,y:p.y,a:p.a}));VW.thr=S.p.map(()=>9);VW.op=S.p.map(()=>0);VW.bd=S.p.map(()=>0);DY.side=VW.side=VW.me>=0?S.p[VW.me].sd:0;dynInit(S);newRound();S.ev.length=0}
function newRound(){const S=VW.S,m=VW.me>=0?S.p[VW.me]:null;DY.side=VW.side=m?m.sd:0;VW.cam=VW.me>=0?VW.me:0;VW.dead=0;VW.slow=1;VW.slT=0;VW.spec=0;IN.c=0;IN.a=m?m.a:0;IN.nade=null;IN.ng=null;
 S.p.forEach((p,i)=>{const f=fOf(i),r=i===VW.me?RIMS.me:p.sd===VW.side?RIMS.ally:RIMS.foe;f.back();f.rim(...r);f.ring.material.uniforms.uC.value.set(...(i===VW.me?[1,.86,.42]:p.sd===VW.side?[.30,.85,1]:[1,.30,.16]));f.p=p;VW.op[i]=p.sd===VW.side?1:0;VW.bd[i]=0;f.vis(VW.op[i]);Object.assign(f.s,{x:p.x,y:p.y,a:p.a,ma:p.a,v:0,h:0,gun:p.gun,rl:0,shot:9,act:null,nd:0,thr:9,fl:0});f.ft.forEach(q=>q.k=0);VW.pv[i]={x:p.x,y:p.y,a:p.a};VW.thr[i]=9;f.jump()});
 dynRound(S);VW.dv=S.dr.map(d=>({x:d.x,y:d.y,a:d.a}));for(const f of Object.values(VW.F))f.onS=footSnd;const c=focus();CM.x=CM.fx=c.x;CM.y=CM.fy=c.y;for(const k of['lx','ly','fx','fy','kx','ky'])CM[k+'_']=0;if(VS.g)VS.f=1}
// where the camera looks: me, my little car, or a friend when I am out
function focus(){const S=VW.S,p=S.p[VW.cam]||S.p[0];if(S.ph==='prep'&&VW.me>=0&&p.sd===0){const j=S.dr.findIndex(d=>d.i===VW.me);if(j>=0)return drAt(j)}const v=VW.pv[p.i],a=VW.al;const o=NET.on&&VW.cam===VW.me?1:0;return{x:lerp(v.x,p.x,a)+(o&&VW.ox),y:lerp(v.y,p.y,a)+(o&&VW.oy),a:p.a}}
// my little car between two steps of the match
const drAt=j=>{const d=VW.S.dr[j],v=(VW.dv||[])[j]||d,a=VW.al;return{x:lerp(v.x,d.x,a),y:lerp(v.y,d.y,a),a:v.a+wrap(d.a-v.a)*a}};
const isDrone=()=>{const S=VW.S;return S&&S.ph==='prep'&&VW.me>=0&&S.p[VW.me].sd===0};
function camUpdate(dt){const S=VW.S,f=focus(),p=S.p[VW.cam],mine=VW.cam===VW.me&&p&&p.al;let L=0,a=0;if(mine&&!isDrone()){a=IN.a;L=IN.aim?(IN.md||3.4):hyp(IN.mx,IN.my)>.2?1.3:.9;if(!IN.aim&&hyp(IN.mx,IN.my)>.2&&!PCM)a=Math.atan2(IN.my,IN.mx)}else if(p&&p.al){a=p.a;L=2}
 let tx=cos(a)*L,ty=sin(a)*L*.72;if(mine&&IN.lk&&!isDrone()){tx=IN.lk[0];ty=IN.lk[1]}{const q=mine&&IN.lk?7:IN.aim?5:3.6,z=VW.spec?4.5:15;soft(CM,'lx',tx,q,dt);soft(CM,'ly',ty,q,dt);soft(CM,'fx',f.x,z,dt);soft(CM,'fy',f.y,z,dt)}CM.x=CM.fx+CM.lx;CM.y=CM.fy+CM.ly;
 CM.tr=Math.max(0,CM.tr-dt*1.5);soft(CM,'kx',0,13,dt);soft(CM,'ky',0,13,dt);CM.z=damp(CM.z,CM.zt||1,3,dt);const D=CM.D*CM.z,s=CM.tr*CM.tr*.42,sx=noise(rt*13,1)*s+CM.kx,sy=noise(rt*13,9)*s+CM.ky,vh=2*D*Math.tan(CAM.fov*PI/360),vw=vh*CAM.aspect,mx=Math.max(3,vw/2-3.5),my=Math.max(3,vh/2-1.5);
 const X=clamp(CM.x,Math.min(mx,MAP.W/2),Math.max(MAP.W-mx,MAP.W/2))+sx,Y=clamp(CM.y,my,MAP.H-my+1)+sy;CM.X=X;CM.Y=Y;CAM.position.set(X,sin(CM.p)*D,Y+cos(CM.p)*D);CAM.lookAt(X,0,Y);CAM.updateMatrixWorld();FX.cam.x=X;FX.cam.y=Y}
// a soft follower: starts slowly and arrives slowly, never swings over (a spring at its calmest)
const soft=(o,k,t,q,dt)=>{const V=o[k+'_']||0,x=o[k]-t,e=Math.exp(-q*dt),b=V+q*x;o[k]=t+(x+b*dt)*e;o[k+'_']=(V-q*b*dt)*e};
const shake=(k,x,y)=>{const d=x==null?0:hyp(x-CM.fx,y-CM.fy);CM.tr=Math.min(1,CM.tr+k*Math.max(0,1-d/18))};
// world point -> screen
const toScr=(x,y,z)=>{V1.set(x,z||0,y).project(CAM);return[(V1.x*.5+.5)*w,(-V1.y*.5+.5)*h,V1.z<1]};
// screen point -> the floor at height z
const toMap=(sx,sy,z)=>{V1.set(sx/w*2-1,-(sy/h*2-1),.5).unproject(CAM).sub(CAM.position);const t=((z||0)-CAM.position.y)/V1.y;return[CAM.position.x+V1.x*t,CAM.position.z+V1.z*t]};
function vision3D(S,dt){VS.n=0;const E=BSIM.HT.eye,al=VW.al;WU.uVk.value=damp(WU.uVk.value,S.ph==='over'?0:1,3,dt);let any=0;S.p.forEach((p,i)=>{if(p.sd!==VW.side||!p.al)return;if(isDrone())return;any=1;const v=VW.pv[i],x=lerp(v.x,p.x,al),y=lerp(v.y,p.y,al),e=lerp(E[0],E[1],p.h),b=p.fl>.5?Math.max(.12,1-p.fl):1,a=fOf(i).s.a;visFan(S,x,y,a,BSIM.VIEW.cone/2,18*b,e,i===VW.me?1:.86);visFan(S,x,y,0,PI,3.1*b,e,i===VW.me?.9:.72)});
 S.dr.forEach((d,j)=>{if(d.on===1&&VW.side===0){const q=drAt(j);visFan(S,q.x,q.y,q.a,1.05,8.5,.55,d.i===VW.me?1:.8);visFan(S,q.x,q.y,0,PI,1.5,.55,.8)}});if(S.ph==='end'&&VW.slT<=0)VW.lit=1;visEnd(dt)}
// ---- what the match says -> pictures and sounds
const seenAt=(x,y)=>{const S=VW.S;for(const p of S.p)if(p.sd===VW.side&&p.al){const d=hyp(p.x-x,p.y-y);if(d<3.4||(d<18&&abs(wrap(Math.atan2(y-p.y,x-p.x)-p.a))<.97&&BSIM.clear(S,p.x,p.y,1.5,x,y,1)))return 1}return 0};
// is it near enough for the person I follow?
const heard=(x,y,r)=>{const c=VW.S.p[VW.cam];return!!c&&hyp(c.x-x,c.y-y)<=r};
function onEv(S,e){const p=e.i!=null?S.p[e.i]:null,G=S.G,me=VW.me,mine=e.i===me;switch(e.k){
 case'round':newRound();hudRound(e);break;
 case'go':sfx('go');hudGo();break;
 case'shot':{const f=fOf(e.i);f.muz(V1);let x=V1.x,y=V1.z,z=V1.y;if(VW.op[e.i]<.05||hyp(x-e.x,y-e.y)>1.6){x=e.x+cos(e.a)*.5;y=e.y+sin(e.a)*.5;z=e.z}f.kick(e.g==='shot'?22:e.g==='rifle'?10:e.g==='pist'?12:7);
   fxMuz(x,y,z,e.a,e.g,mine);const vis=p.sd===VW.side||VW.op[e.i]>.05;let n=0;for(const q of e.h){if(q[3]>=0){fxTrace(x,y,z,q[0],q[1],q[2],e.g);fxBody(q[0],q[1],q[2],e.a,q[4])}else{fxTrace(x,y,z,q[0],q[1],q[2],e.g);if(q[4]&&(e.g!=='shot'||n++<5))fxHit(S,q[0],q[1],q[2],q[4],q[6]!=null&&q[6]>=0?G.bx[q[6]]:null,e.a)}}
   if(e.g!=='shot'||1){const s=e.a+PI/2;f.cas=(f.cas||0)+1;const c=e.g==='shot'?[.6,.08,.05]:CLR.brass,k=e.g==='shot'?1.5:e.g==='pist'?.8:1;(e.g==='shot'?later:run0)(.24,()=>bit({x:x-cos(e.a)*.35,y:y-sin(e.a)*.35,z:z+.03,vx:cos(s)*rr(1.2,2.2)-cos(e.a)*.5,vy:sin(s)*rr(1.2,2.2)-sin(e.a)*.5,vz:rr(1.6,2.6),sx:.014*k,sy:.014*k,sz:.042*k,c,gl:.9,w:rr(14,34),cl:o=>sfx('case',o.x,o.y,.22)}))}
   sfx('sh_'+e.g,x,y,mine?.95:.9,{own:mine});if(mine){const k=e.g==='shot'?3.2:e.g==='rifle'?1.3:1;CM.kx_=(CM.kx_||0)-cos(e.a)*k;CM.ky_=(CM.ky_||0)-sin(e.a)*k*.8;CM.tr=Math.min(1,CM.tr+(e.g==='shot'?.16:.03));if(e.g==='shot')hap('medium')}else if(p.sd!==VW.side&&!vis&&heard(e.x,e.y,30))hudNoise(e.x,e.y,'shot');for(const q of e.h)if(q[3]<0&&q[4])sfx('im_'+q[4],q[0],q[1],.34);break}
 case'hit':{const f=fOf(e.i);f.hitBy(e.a==null?0:e.a,clamp(e.d*.12,2.5,9));f.hf=1;if(e.by===me&&!mine){hudMark(e.hd,0,e.d);sfx(e.hd?'headm':'hitm',null,null,.7)}sfx(e.ar?'armor':'flesh',p.x,p.y,.5);if(mine){hudHurt(e);shake(.18);hap('medium');sfx('hurt',null,null,.6)}break}
 case'kill':{const f=fOf(e.i);f.die(e.a||0);sfx('fall',p.x,p.y,.6,{d:.45});VW.bd[e.i]=VW.op[e.i]>.05||p.sd===VW.side||(e.by>=0&&S.p[e.by].sd===VW.side)?1:0;if(e.by===me&&!mine){hudMark(e.hd,1);sfx('kill',null,null,.85);hap('success');shake(.06);myKill(e)}hudKill(e);if(mine)iDied(e);else if(VW.cam===e.i)later(1.1,nextSpec);break}
 case'glass':fxGlass(S,e.o,e.x,e.y,e.a);sfx('glass',e.x,e.y,.9);break;
 case'door':{const g=G.op[e.o],d=DY.op[e.o];d.kk=e.s===2?1:0;if(e.s===2){d.v+=(S.op[e.o].dir||1)*16;shake(.22,g.x,g.y);smokeP(g.x,g.y,.5,5,.3,{a:.35,v:1.2});for(let i=0;i<7;i++)bit({x:g.x,y:g.y,z:1,vx:g.nx*S.op[e.o].dir*rr(1,4)+rr(-1,1),vy:g.ny*S.op[e.o].dir*rr(1,4)+rr(-1,1),vz:rr(0,2),sx:rr(.03,.09),sy:.012,sz:rr(.01,.03),c:CLR.wood})}sfx(e.s===2?'kick':e.s?'open':'close',g.x,g.y,e.s===2?1:.6);break}
 case'box':{const b=G.pwr[e.b];sfx('tick',b.x,b.y,.5);break}
 case'power':{VW.gf=.7;if(!e.on){sfx('power',e.x,e.y,1);sparks(e.x,e.y,1.1,16,0,TAU,5);lite(e.x,e.y,1.2,6,[6,7,9],.25);line(L('Lights out for 20 seconds'),2.6,'o')}else{sfx('powon',null,null,.5);line(L('The lights are back'),1.8)}break}
 case'gate':sfx('gate',G.op[e.o].x,G.op[e.o].y,.8);break;
 case'dbr':{const g=G.op[e.o],d=DY.op[e.o],s=sgn(g.nx*cos(e.a)+g.ny*sin(e.a))||1;d.off={t:0,s,r:rr(-.3,.3)};doorBits(g,s,12);sfx('wood',g.x,g.y,1);shake(.2,g.x,g.y);break}
 case'barhit':{const d=DY.op[e.o],g=G.op[e.o];d.sh=Math.min(1,d.sh+.5);sfx(S.op[e.o].hv?'im_metal':'im_wood',g.x,g.y,.5);break}
 case'barbr':{const g=G.op[e.o];doorBits(g,1,9);doorBits(g,-1,9);sfx('wood',g.x,g.y,1);shake(.2,g.x,g.y);break}
 case'kick2':{const g=G.op[e.o],d=DY.op[e.o];d.sh=1;shake(.2,g.x,g.y);sfx(e.hv?'clang':'kick',g.x,g.y,.9);const s=sgn(g.nx*(g.x-p.x)+g.ny*(g.y-p.y))||1;if(!e.hv)doorBits(g,s,5);else sparks(g.x,g.y,.7,8,0,TAU,4);break}
 case'kick':sfx('swish',p.x,p.y,.5);break;
 case'hand':break;
 case'work':sfx(e.w==='defuse'?'tick':e.w==='charge'?'tape':'hammer',p.x,p.y,.5,{who:e.i});break;
 case'bar':sfx(e.hv?'clang':'nail',G.op[e.o].x,G.op[e.o].y,.8);break;
 case'unbar':sfx('wood',G.op[e.o].x,G.op[e.o].y,.5);break;
 case'charge':sfx('tape',G.op[e.o].x,G.op[e.o].y,.7);break;
 case'beep':sfx('beep',G.op[e.o].x,G.op[e.o].y,.9);break;
 case'breach':{const g=G.op[e.o],d=DY.op[e.o],s=e.s;if(d.w)wallBreak(S,d,s);else if(d.L&&d.k==='door'){d.off={t:0,s:-s,r:rr(-.3,.3)};doorBits(g,-s,16)}else if(d.k==='gate')doorBits(g,-s,14,CLR.steel);fxBoom(S,g.x-g.nx*s*.35,g.y-g.ny*s*.35,.82);smokeP(g.x-g.nx*s,g.y-g.ny*s,.7,QUAL>1?8:14,.9,{c:[.60,.57,.52],vx:-g.nx*s*3.2,vy:-g.ny*s*3.2,v:1.7,a:.62,T:2.6,d:1.9,vz:.35});sfx('breach',g.x,g.y,1.1);shake(.7,g.x,g.y);if(hyp(g.x-CM.fx,g.y-CM.fy)<9)hap('heavy');break}
 case'throw':VW.thr[e.i]=0;sfx('throw',p.x,p.y,.6);if(p.sd===VW.side)hudSay(e.i,e.n);break;
 case'nb':sfx('bounce',e.x,e.y,clamp(e.v*.12,.1,.6));break;
 case'flash':fxFlash(e.x,e.y,e.z);sfx('flash',e.x,e.y,1);shake(.35,e.x,e.y);break;
 case'blind':if(mine)hudBlind(e.v);else if(p.sd!==VW.side&&S.p[me]&&VW.op[e.i]>.2)hudTag(e.i,'blind');break;
 case'boom':fxBoom(S,e.x,e.y,1);sfx('boom',e.x,e.y,1.2);shake(.85,e.x,e.y);if(hyp(e.x-CM.fx,e.y-CM.fy)<9)hap('heavy');break;
 case'smoke':sfx('hiss',e.x,e.y,.9);smokeP(e.x,e.y,.2,8,.5,{c:[.8,.82,.84],v:1.6,T:1.2,a:.5});break;
 case'shield':sfx('clang',e.x,e.y,.7);break;
 case'drone':{fxBody(e.x,e.y,.2,0,0);sparks(e.x,e.y,.2,12,0,TAU,5);for(let i=0;i<7;i++)bit({x:e.x,y:e.y,z:.2,vx:rr(-2,2),vy:rr(-2,2),vz:rr(1,3),sx:rr(.03,.08),sy:.02,sz:rr(.02,.05),c:CLR.steel,gl:.5});sfx('drone0',e.x,e.y,.8);break}
 case'found':if(VW.side===0){sfx('found',null,null,.8);hudFound(e)}break;
 case'dfs':hudDef(e,1);sfx('tick',S.dev.x,S.dev.y,.8);break;
 case'dfx':hudDef(e,0);break;
 case'defused':sfx('defused',null,null,.9);break;
 case'end':hudEnd(e);break;
 case'over':matchOver(e);break;
 case'vault':sfx('cloth',p.x,p.y,.6);break;
 case'land':sfx('land',p.x,p.y,.5);break;
 case'step':{/* people on the screen sound when their foot really comes down (footSnd) */if(!fOf(e.i).on)footSnd.call(fOf(e.i),e.v);if(p.sd!==VW.side&&VW.op[e.i]<.1&&(NET.on||heard(p.x,p.y,e.v>2.75?11.5:e.v<1.8||p.h>.5?3.2:7)))hudNoise(p.x,p.y,'step');break}
 case'swap':sfx('swap',p.x,p.y,.45);break;
 case'rl':sfx('rl_'+e.g,p.x,p.y,mine?.7:.5);break;
 case'rl2':break;
 case'shell':sfx('shell',p.x,p.y,.5);break;
 case'dry':if(mine)sfx('dry',null,null,.6);break;
}}
const LAT=[],stV=v=>clamp((v||2)/3.25,.15,1);function footSnd(v){const p=this.p;if(!p||!p.al||!VW.S||VW.S.ph==='over')return;const i=p.i;sfx('st',p.x,p.y,(i===VW.me?.30:p.sd===VW.side?.22:.62)*stV(v),{s:stepOf(p)})}
const later=(t,f)=>{LAT.push([t,f])},run0=(t,f)=>f();
function doorBits(g,s,n,c){for(let i=0;i<n;i++){const u=rr(g.a+.1,g.b-.1);bit({S:VW.S,x:g.v?g.x+g.nx*s*.15:u,y:g.v?u:g.y+g.ny*s*.15,z:rr(.3,1.5),vx:g.nx*s*rr(1,5)+rr(-1,1),vy:g.ny*s*rr(1,5)+rr(-1,1),vz:rr(0,2.6),sx:rr(.12,.55),sy:.03,sz:rr(.05,.13),c:c||[CLR.wood[0]*rr(.7,1.2),CLR.wood[1]*rr(.7,1.2),CLR.wood[2]*rr(.7,1.2)],w:rr(3,14)})}smokeP(g.x,g.y,.7,6,.35,{a:.35,vx:g.nx*s*1.5,vy:g.ny*s*1.5})}
const FLK=['m','c','c','c','c','m','m','m','p','t','k'],stepOf=p=>{const r=BSIM.roomOf(VW.S.G.M,p.x,p.y);return r<0?'o':FLK[r]||'m'};
function nextSpec(){const S=VW.S;const L=S.p.filter(p=>p.al&&p.sd===VW.side);if(!L.length)return;const c=S.p[VW.cam],n=L.find(p=>p.i>VW.cam)||L[0];VW.cam=n.i;VW.spec=1;hudSpec(n)}
function feed(S){const p=S.p[VW.me];if(!p||!p.hum)return;const I=p.in;I.mx=IN.mx;I.my=IN.my;I.a=IN.a;I.aim=IN.aim?1:0;I.fire=IN.fire?1:0;I.c=IN.c;I.act=IN.act;I.qt=IN.qt;if(IN.gad){I.gad=1;IN.gad=0}if(IN.rl){I.rl=1;IN.rl=0}if(IN.wp>=0){I.wp=IN.wp;IN.wp=-1}if(IN.nade){I.nade=IN.nade;IN.nade=null}if(IN.nk){I.nk=IN.nk;IN.nk=null}}
function simUpdate(dt){const S=VW.S;if(VW.slT>0){VW.slT-=dt;VW.slow=damp(VW.slow,.28,14,dt);if(VW.slT<=0)VW.slow=1}VW.ac+=dt*VW.slow;let n=0;while(VW.ac>=BSIM.DT&&n++<6){VW.ac-=BSIM.DT;S.p.forEach((p,i)=>{const v=VW.pv[i];v.x=p.x;v.y=p.y;v.a=p.a});VW.dv=S.dr.map((d,j)=>{const v=(VW.dv&&VW.dv[j])||{};v.x=d.x;v.y=d.y;v.a=d.a;return v});for(const n of S.nd){n.px=n.x;n.py=n.y;n.pz=n.z}feed(S);BSIM.step(S);const E=S.ev.splice(0);for(const e of E)onEv(S,e);if(S!==VW.S)return}if(n>=6)VW.ac=0;VW.al=clamp(VW.ac/BSIM.DT,0,1)}
function drawAll(dt){const S=VW.S;if(!S)return;const d2=dt*VW.slow;for(let i=LAT.length-1;i>=0;i--){LAT[i][0]-=d2;if(LAT[i][0]<=0){const f=LAT[i][1];LAT.splice(i,1);f()}}
 if(MAP&&MAP.G){const on=S.lit[0]||S.ph==='end'||S.ph==='over'?1:0;VW.gl=damp(VW.gl==null?1:VW.gl,on,on?7:11,dt);VW.gf=Math.max(0,(VW.gf||0)-dt);const fl=VW.gf>0?(Math.sin(rt*61)*Math.sin(rt*37)>.05?.55:1.25):1,k=lerp(.085,1,VW.gl)*fl;WU.uG.value.set(k,k);WU.uCut.value=1}
 const al=VW.al;S.p.forEach((p,i)=>{const f=fOf(i),s=f.s,v=VW.pv[i];VW.thr[i]+=d2;const far=hyp(p.x-v.x,p.y-v.y)>1.5;if(hyp(p.x-s.x,p.y-s.y)>2.2)f.jump();s.x=far?p.x:lerp(v.x,p.x,al);s.y=far?p.y:lerp(v.y,p.y,al);if(NET.on&&i===VW.me){s.x+=VW.ox;s.y+=VW.oy}if(p.al){let a=v.a+wrap(p.a-v.a)*al;if(i===VW.me&&!p.act&&!isDrone()&&S.ph!=='end'){const d=wrap(IN.a-s.a);a=s.a+clamp(d*(1-Math.exp(-(PCM?26:20)*dt)),-13*dt,13*dt)}s.a=a;s.v=p.spd;if(p.spd>.25)s.ma=Math.atan2(p.vy,p.vx);if(p.act&&p.act.k==='vault')s.ma=p.a;s.h=p.h;s.gun=p.gun;s.rl=p.rl;s.rlT=BSIM.GUN[p.gun].rl;s.shot=S.t-p.lf+al*BSIM.DT;const A=p.act;s.act=A?A.k:null;s.ak=A?clamp((A.t+al*BSIM.DT)/(A.T||1),0,1):0;s.kick=A&&A.kick;s.nd=i===VW.me&&IN.ng?1:0;s.thr=VW.thr[i];s.fl=p.fl;s.aim=i===VW.me?IN.aim:p.in.aim}
  let o=p.sd===VW.side?1:p.al?(S.t-S.vis[VW.side][i]<.16||S.ph==='over'||(S.ph==='end'&&S.pt<4.6)?1:0):VW.bd[i];if(!p.al&&!VW.bd[i]&&S.tk%12===i&&seenAt(p.x,p.y))VW.bd[i]=1;const k=o>VW.op[i]?8:3.6;VW.op[i]=o>VW.op[i]?Math.min(o,VW.op[i]+dt*k):Math.max(o,VW.op[i]-dt*k);f.hf=Math.max(0,(f.hf||0)-dt*7);f.tint(f.hf*f.hf*2.2);const on=VW.op[i]>.02,scr=abs(s.x-CM.X)<26&&abs(s.y-CM.Y)<16;if(abs(f.op-VW.op[i])>.004)f.vis(VW.op[i]);f.ring.visible=on&&!!p.al;if(on||i===VW.me){f.ring.position.x=s.x;f.ring.position.z=s.y;f.ring.rotation.y=-(s.a+PI/2)+PI;f.ring.material.uniforms.uO.value=VW.op[i]*(i===VW.me?1:.8);f.on=scr||i===VW.me;if(f.on)f.step(d2)}else{f.on=false;if(!p.al)f.dd+=d2;f.place()}});
 dynStep(S,d2,al);fxStep(d2);if(FOG.on||S.smN)fogUpd(S);if(FOG.uMe){const c=focus();FOG.uMe.value.set(c.x,c.y,S.p[VW.cam]&&S.p[VW.cam].al?2.1:.01)}WU.uT.value=rt;camUpdate(dt);vision3D(S,dt)}
