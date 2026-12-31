// ================= THE SCENE BEHIND THE MENU =================
const M={P:[],fan:[],orb:[],on:false,pl:'',k:0,kt:0,A:null,B:null,t:0,ev:2};
const coinN=()=>P.coins||0,LVX=n=>40*n*(n+1),lvl=()=>{let n=0;while(LVX(n+1)<=save.xp)n++;return n+1},own=(k,id,c)=>!c||!!save[k][id];
const menuPl=()=>{const r=roadNext();return PKEY[r/6|0]};
function menuCam(){const s=SEATS[1],z=s.p.z,p=HAND.port,q=s.s;if(p){M.A={p:V3().set(0,1.12*q+.25,z+3.15),t:V3().set(0,.2*q,z+.2),f:46};M.B={p:V3().set(0,.95*q+.25,z+3.3),t:V3().set(0,-.42*q,z+.2),f:46}}else{const a=clamp((w/h-1)*.62,.2,1.05);M.A={p:V3().set(-a*.92,1.0,z+2.9),t:V3().set(-a,.36*q,z+.1),f:34};M.B={p:V3().set(-a*.92,.9,z+2.6),t:V3().set(-a,.4*q,z+.1),f:34}}}
function menuScene(pl){U.hud.classList.remove('on');G.on=false;menuOff();clearTable();M.on=true;M.pl=pl||menuPl();setPlace(M.pl,save.cloth);layoutTable(4);menuCam();CK.ft=0;CK.fk=0;const oth=HKEY.filter(k=>k!==save.hero),bs=BOSS[PKEY.indexOf(M.pl)];const a=bs&&bs!==save.hero?bs:oth[0],b=pick(oth.filter(k=>k!==a));[a,save.hero,b].forEach((id,i)=>menuMan(i,id));menuFan();M.k=M.kt;SHD=2;menuCB()}
function menuMan(i,id){if(M.P[i])M.P[i].kill();const m=new Person(id),s=SEATS[i];m.g.position.copy(s.p);m.g.quaternion.copy(s.q);m.g.scale.setScalar(s.s);if(i===1)m.base='happy';M.P[i]=m;SHD=2}
function menuFan(){for(const c of M.fan)dropCard(c);M.fan=[];M.P.forEach((m,i)=>{for(let k=0;k<(i===1?6:5);k++){const c=new Card(null,bkCell(i===1?(M.prevB||save.back):BKN[(i*4+2)%BKN.length]));c.sh=1;c.m=i;M.fan.push(c)}});for(const c of M.orb)c.b=bkCell(M.prevB||save.back)}
function menuOff(){for(const m of M.P)if(m)m.kill();M.P=[];for(const c of M.fan.concat(M.orb))dropCard(c);M.fan=[];M.orb=[];M.on=false}
function menuCB(){const k=ease(M.k);CB.p.lerpVectors(M.A.p,M.B.p,k);CB.t.lerpVectors(M.A.t,M.B.t,k);CB.fov=lerp(M.A.f,M.B.f,k);if(abs(CAM.fov-CB.fov)>.01){CAM.fov=CB.fov;CAM.updateProjectionMatrix()}}
function menuStep(dt){if(!M.on)return;M.t+=dt;M.k=damp(M.k,M.kt,6,dt);menuCB();const me=M.P[1],z=SEATS[1].p.z,R=HAND.port?.82:1;
 M.P.forEach((m,i)=>{const t=i===1?HP.copy(CB.p):sin(M.t*.4+i)>0?headM(me,HP):HP.set(0,.5,z+1);m.g.worldToLocal(t);m.look.copy(t);m.step(dt)});
 if((M.ev-=dt)<0){M.ev=2.6+rnd()*2.4;const m=pick(M.P),d=pick(['wave','laugh','cheer','think','point',...DNK]);m.do(d);m.set(d==='think'?'think':'laugh',1.6)}
 for(let i=0;i<3;i++)fanIt(M.P[i],M.fan.filter(c=>c.m===i));
 M.orb.forEach((c,i)=>{const a=M.t*.42+i/M.orb.length*TAU,f=cos(a);c.gp.set(sin(a)*R,.6-f*.5+sin(M.t*1.3+i*2)*.03,z+.1+f*.55);HE.set(-.1+sin(M.t+i)*.1,sin(M.t*.7+i*1.7)*.4,sin(M.t*.9+i)*.16);c.gq.setFromEuler(HE);c.gs=.5;c.k=9})}
const headM=(m,o)=>m.head(o);
// pictures of the heroes
const heroPic=id=>'h/'+(HERO[id]?id:'goat')+'p.webp?v=1';
