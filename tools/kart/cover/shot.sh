# cover picture from the game. shot.sh -> scratchpad/tk/cv_a.jpg
cd $(dirname $0)/..
bash q.sh cv_a 1280x720x1.5 "&menu&q=0" "const G=DBG.GM,V=DBG.VW_;await G.start({k:'quick',mode:'race',trk:${TRK:-0},laps:3,n:8,dif:1});document.getElementById('hud').style.display='none';document.body.classList.remove('play');const W=G.W,C=W.C,m=C.m;W.t=5;W.S=[];const I=${I0:-60};
const put=(k,i,d,y,a,o)=>{W.put(k,0,I+i,d);const q=DBG.at(m,I+i,d);k.x=q[0];k.y=q[1]+(y||0);k.z=q[2];k.a=k.h=q[3]+(a||0);k.px=k.x;k.py=k.y;k.pz=k.z;k.pa=k.a;k.ph=k.h;k.v=24;k.gr=y?0:1;k.vis={};k.iv=0;k.out=0;k.bo=0;k.sts=0;Object.assign(k,o||{})};
const L=[['brick',0,'cap',0,'#2478e8'],['jaw',1,'helm',2,'#ffc21f'],['rod',4,'cow',1,'#fff3e0'],['tub',6,'vik',0,'#15a8a0'],['wasp',2,'prop',3,'#e8432b'],['disc',5,'ant',4,'#8a3df0'],['mule',3,'cone',0,'#ff7a1f'],['toast',7,'chef',1,'#fff3e0']];W.K.forEach((k,i)=>{const l=L[i];k.lk={k:l[0],p:l[1],h:l[2],s:l[3],sh:l[4],t:1}});
const K=W.K;put(K[0],.6,-1.3,.85,-.34,{pi:.20,ro:.14,bo:1,bp:1,sts:-.6});put(K[1],-3.6,2.7,0,.10);put(K[2],-6.5,-5.2,0,-.05);put(K[3],-8.5,5.6,0,.1);put(K[4],-10,-.2,0,.05);put(K[5],-15,2.4,0,.1);put(K[6],-13,-4.4,0,-.1);put(K[7],-19,-1.6,0,0);0
const e=(i,d,y)=>{const q=DBG.at(m,I+i,d);return[q[0],q[1]+y,q[2]]};const c=e(${CI:-6.4},${CD:-.7},${CY:-.75}),t=e(${TI:--4},${TD:-.35},${TY:-1.75});V.mode='free';V.free=[...c,...t,${FOV:-46}];DBG.set1=1;
const b=e(-9,-1.2,2.6);DBG.FX.boom(b[0],b[1],b[2],1);V.cam(.01,1,null);for(let i=0;i<${N:-4};i++){for(const k of K){k.px=k.x;k.py=k.y;k.pz=k.z}V.draw(1,.03)}DBG.rf()"
