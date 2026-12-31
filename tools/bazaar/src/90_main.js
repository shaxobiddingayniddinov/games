// ================= THE GAME =================
const cur=on=>new Promise(r=>{cls($('cur'),'on',on);setTimeout(r,on?270:30)});
// what stands near: the big button says what it does
const boxD=(v,x,z)=>{const p=v.root.position,a=v.root.rotation.y,dx=x-p.x,dz=z-p.z,c=Math.cos(a),s=Math.sin(a),lx=dx*c-dz*s,lz=dx*s+dz*c;return hyp(Math.max(0,abs(lx)-v.sp.W),Math.max(0,lz-v.zf,v.zr-lz))};
function ctx(){const x=ME.x,z=ME.z,d=ME.car;if(d){if(tunOn()&&abs(d.s)<6&&inTun(x,z))return{ic:'tune',t:L('Tuning'),f:()=>openTune(d.c),go:1};if(inYard(x,z)&&abs(d.s)<5)return{ic:'home',t:L('Park'),f:parkCar,go:1};{let r=null;lifeCtx(q=>r=q,x,z,d);if(r)return r}if(abs(d.s)<2)return{ic:'exit',t:L('Get out'),f:leaveCar};return null}
 let b=null,bd=1.7;const T=(q,dd)=>{if(dd<bd){bd=dd;b=q}};
 for(const o of WD.buy)if(o.k===1)T({ic:'shake',t:L('Sell'),go:1,f:()=>startTalk(o)},hyp(o.n.x-x,o.n.z-z)-1.1);
 if(ME.far!==0)for(const q of WD.lot){const e=boxD(q.v,x,z);if(e<bd)T(q.shut>ST.h?{ic:'lock',t:L('Later'),f(){SFX.no();HD.speak(q.n,'Come back later!',1.6)}}:{ic:'eye',t:L('Look'),go:ST.gd<2,f:()=>{ME.n.on=0;if(ST.gd<2)ST.gd=1;SFX.click();ACT=new Check(q)}},e)}
 for(const c of ST.cars){const v=WD.car(c);T(c.xy?{ic:'key',t:L('Drive'),f:()=>sit(c)}:{ic:'ham',t:L('Repair'),go:ST.gd===4,f:()=>openShop(c)},boxD(v,x,z)+.05)}
 if(hyp(x-OFFICE[0],z-OFFICE[1])<2.6)T({ic:'list',t:L('Office'),f:()=>{SFX.door();Office.open()}},.4);
 lifeCtx(T,x,z,null);
 if(ST.gar){const g=GAR[ST.gar.i];if(g&&hyp(x-g[0]-.6,z-g[1])<2.4)T({ic:'gar',t:L('Garage'),f:garAsk},.4)}
 return b}
const inTun=(x,z)=>x>TUN.x0-11&&x<TUN.x1&&z>TUN.z0&&z<TUN.z1;
let CX=null;function act(){if(ACT)return;const c=CX=ctx();if(c){P.hap&&P.hap('light');c.f()}}
function camNext(){save.cv=((save.cv|0)+1)%4;SFX.click();CM.snap();CM.y=ME.y;CM.x=.20;HD.word(L(['Far','Near','Hood','Driver'][save.cv]),'');nowSave()}
function second(){if(ME.car&&!ACT)return camNext();if(!ACT&&!ME.car&&!atLot())Office.open()}
// signs over the things that matter now
const MKP=Array.from({length:10},()=>new T3.Vector3());
function marks(){const o=[],A=(k,x,y,z,c,t)=>{const p=MKP[o.length];if(p&&o.length<8){p.set(x,y,z);o.push({k,p,c,t})}},g=ST.gd,x=ME.x,z=ME.z;if(ACT)return o;
 if(ME.car){const G=goalOf();if(G)A(NAV.t?'flag':'home',G[0],2.6,G[1],'g');return o}
 if(g<2){const q=WD.lot.find(q=>q.i===0);if(q){const p=q.v.root.position;A('eye',p.x,q.v.hh+.5,p.z,'')}return o}
 for(const b of WD.buy)if(b.k===1)A('shake',b.n.x,2.15,b.n.z,'g');
 if(g===4){const c=ST.cars[0];if(c){const p=WD.car(c).root.position;A('ham',p.x,2,p.z,'')}}
 if(atLot())for(const q of WD.lot){const p=q.v.root.position,d=hyp(p.x-x,p.z-z);if(d<26&&d>1.2)A('car',p.x,q.v.hh+.35,p.z,'b',$m(q.s.ask))}
 lifeMarks(A);if(ST.gar&&g>6){const G=GAR[ST.gar.i];if(hyp(G[0]-x,G[1]-z)<70||ST.d.sold)A('gar',G[0]+.4,3.2,G[1],'')}
 return o}
function guide(dt){const g=ST.gd;if(ACT)return;if(g<2)HD.hint('Go to the <em>yellow car</em>. It is your first deal',1.5,1);else if(g===3&&ME.car)HD.hint('Drive to <em>your yard</em>',1.5,1);else if(g===3){const c=ST.cars[0];if(c&&c.xy)HD.hint('Sit in your car',1.5,1)}else if(g===4)HD.hint('Go to your car and <em>repair</em> it',1.5,1);else if(g===5&&WD.buy.length)HD.hint(WD.buy[0].k?'<em>Sell</em> the car to the buyer':'A buyer is coming!',1.5,1);else if(g===7){HD.hint('Now go to the <em>car market</em> for the next car',1.5,1);if(atLot())ST.gd=8}else if(g>=8&&ST.cars.some(c=>!c.xy)&&atYard())HD.hint('Repair your cars and wait for buyers. The <em>office</em> is the white house',5)}
let skyT=0;
function step3D(dt){if(mode==='menu')menuCam(dt);else CM.upd(dt);if(!(ME.car&&CM.in&&mode!=='menu'))CAB.off();if((skyT-=dt)<0){skyT=.4;if(ST)sky(mode==='menu'?17.4:ST.h)}WD.see();townSee();liftSee(ACT&&ACT.k==='shop');const f=ME.car||ACT&&CM.m==='orb'?CM.o.p:null;if(ME.car)sunAt(ME.x+Math.sin(ME.y)*7,0,ME.z+Math.cos(ME.y)*7);else if(ACT&&CM.m==='orb')sunAt(f.x,0,f.z);else sunAt(CAM.position.x-Math.sin(CM.y)*-8,0,CAM.position.z+Math.cos(CM.y)*8);cellUpd();
 for(const n of[...NPS])n.upd(dt);SHK.upd(dt);GU.uT.value+=dt;WX.upd(dt);PF.upd(dt);SK.upd(dt);BITS.upd&&BITS.upd(dt);MK.upd();UND.upd();GLW.upd();FL.beg();FL2.upd(dt);FL.end()}
function carFx(d,dt){const v=d.v,mo=d.c.mo,V=abs(d.s);if(d.hit){const k=clamp(d.hit/9,.15,1);SFX.crash(k);CM.shake(.3+k*.6);P.hap&&P.hap(k>.4?'heavy':'medium');v.at(d.hn[0]*v.sp.W,.55,d.hn[3],Y1);SK.burst(Y1.x,Y1.y,Y1.z,d.hn[0],0,6+k*14|0,2+k*3);if(d.hit>5.5&&d.c.dn.length<7){d.c.dn.push({q:rnd(),w:'b',f:2.5+k*4,h:1,x:d.hn[0]*v.sp.W*.96,y:.58,z:clamp(d.hn[3],v.zr+.1,v.zf-.1),nx:d.hn[0]||.01,ny:0,nz:abs(d.hn[0])<.5?sgn(d.hn[3]):0});v.dents();HD.word(L('A new dent!'),'r')}d.hit=0}
 const ev=TAG[d.c.m].includes('eco'),gr=(V%8.5)/8.5;const xh=!ev&&d.c.up&&d.c.up.x;if(xh&&d.g0>.5&&d.gas<.2&&V>7&&rnd()<.75)flameAt(v,.6);d.g0=d.gas;engSet(ev?V/v.sp.R/90:.08+(V<.4?0:.14+.42*gr)+d.gas*.10,d.gas*(xh?1.35:1),xh?1.5:1,{ev,xh,bad:!mo.plg&&d.jerk<0});loop('road',Math.min(.12,V*.007),130+V*16);if(!mo.blt&&d.gas&&rnd()<dt*2)tone(1900,2300,.18,.03,'sawtooth');
 if((!mo.flt||mo.flt<.5)&&rnd()<dt*(6+d.gas*30)){v.at(.4,.3,v.zr,Y1);PF.add(Y1.x,Y1.y,Y1.z,(rnd()-.5)*.5,.5,(rnd()-.5)*.5,1.6,.12,1,.45,.10,.10,.10,{})}if(d.heat>.45&&rnd()<dt*26){v.at((rnd()-.5)*.8,v.hh*.6,v.zf-.6,Y1);PF.add(Y1.x,Y1.y,Y1.z,0,1.2,0,1.2,.12,1.1,.35,.95,.97,1,{});if(d.heat>.6)HD.hint('The motor is <em>too hot</em>: let it cool down',3)}
 // rubber on the road, smoke, dust from the grass
 const sl=clamp((d.slip-.7)/3.2,0,1),bk=d.br&&V>8?.45:0,k2=V>1.5?Math.max(sl,bk,KY.Space?.7:0):0,cs=Math.cos(d.a),sn=Math.sin(d.a);for(let i=0;i<4;i++){const s=i%2?-1:1,f=i<2;v.at(s*v.sp.tw,.02,v.sp.ax[f?0:1],Y1);MK.put('m'+i,Y1.x,gndH(Y1.x,Y1.z)+.016,Y1.z,cs,-sn,d.gs?0:k2*(f?.5:.8),.085);if(!f&&!d.gs&&k2>.2&&rnd()<dt*(14+40*k2))PF.add(Y1.x,.10,Y1.z,(rnd()-.5)*.8,.5+rnd()*.5,(rnd()-.5)*.8,1+k2*.6,.18,1.3,.10+.22*k2,.86,.85,.84,{});if(!f&&d.gs&&V>4&&rnd()<dt*V*1.6)PF.add(Y1.x,.08,Y1.z,(rnd()-.5)*1.2,.8,(rnd()-.5)*1.2,1.1,.14,1.2,.26,.56,.48,.34,{})}
 loop('skd',!d.gs&&V>2?k2*.085:0,760+V*14+60*Math.sin(rt*23));if(d.krb){sp('bump',.2+.5*d.krb,.8);P.hap&&P.hap('light');d.krb=0}}
function tick(dt){rt+=dt;if(mode==='load')return;if(mode==='wait'){step3D(dt);return}
 if(mode==='play'){feed();if(ACT){ACT.step&&ACT.step(dt);ACT&&ACT.still&&ACT.still(dt)}else if(ME.car){ME.car.step(dt,IN.x,IN.y);carFx(ME.car,dt)}else walk(dt);if(!ACT||ACT.k==='shop'||ACT.k==='tune'||ACT.k==='check')if(ST.gd>6||ST.h<13)ST.h+=dt*11.8/DAYL*(ACT?.55:1);if(ST.h>=20){ST.h=20;if(!ACT){evening()}}}
 if(mode==='menu')ME.n&&(ME.n.v=0);if(mode==='play'||mode==='menu'){WD.step(dt);streetStep(dt);awayStep(dt)}step3D(dt);if(mode==='play'){if(!ACT)guide(dt);HD.upd(dt);if((HD.ct=(HD.ct||0)-dt)<0||ME.car){HD.ct=.12;CX=ACT?null:ctx();HD.btn(CX);const t=ACT||ST.gd<7?null:ME.car?null:ST.gd>7?'Map':atLot()?'Home':'Market';if(!ME.car)html('bT',ic(t==='Home'?'home':t==='Map'?'map':'taxi')+`<span>${t?L(t):''}</span><span class="key">T</span>`);cls($('bT'),'hidden',!t&&!ME.car);cls($('bT'),'go',ST.gd===7);html('bB',ic(ME.car?'cam':'list'));cls($('bB'),'hidden',!ME.car&&(atLot()||ST.gd<7))}HD.marks(marks())}MINI.step(dt);if(mode==='play')lifeStep(dt);CF.step(dt)
 if(PICQ.length)picStep();if((ST.svT=(ST.svT||0)+dt)>20){ST.svT=0;nowSave()}if((muT-=dt)<0){muT=.7;muSet()}}
let muT=0,mnA=0;
function menuCam(dt){mnA+=dt;const P2=h>w,a=.5+Math.sin(mnA*.12)*.22,D=P2?8.8:6.2,n=ME.n;const c=MNC;Y1.set(c.x,1.05+(P2?.15:0),c.z);const y=c.a+a;Y2.set(c.x+Math.sin(y)*D,1.5+.15*Math.sin(mnA*.2),c.z+Math.cos(y)*D);CAM.position.copy(Y2);if(!P2){Y1.x-=Math.cos(y)*1.25;Y1.z+=Math.sin(y)*1.25}CAM.lookAt(Y1);if(CAM.fov!==46){CAM.fov=46;CAM.updateProjectionMatrix()}CAM.updateMatrixWorld();CAM.matrixWorldInverse.copy(CAM.matrixWorld).invert()}
const MNC={x:-20,z:-14,a:-.35};
function setMe(){if(ME.n&&ME.n.id===save.me)return;const o=ME.n;if(o)o.kill();const n=ME.n=new Npc(save.me);n.me=1;n.mood={smile:.5};if(mode==='menu')menuSet();else n.at(ME.x,ME.z,ME.y)}
function menuSet(){const c=MNC;ME.x=c.x+Math.sin(c.a)*.8+Math.cos(c.a)*1.42;ME.z=c.z+Math.cos(c.a)*.8-Math.sin(c.a)*1.42;ME.y=c.a+.35;ME.n.at(ME.x,ME.z,ME.y);ME.n.fy=null;ME.n.on=1}
let MCAR=null;
async function showMenu(){mode='menu';if(ST)hallCars(2);WD.clearPeople();WD.lotPeople(0);WD.far=null;if(!MCAR){const c=mkCar(12,31,.1,{dirt:0,col:'#c31f1a',ru:[],dn:[],sh:1,age:.05,fil:[],wh:[1,1,1,1]});MCAR=new CarV(c)}MCAR.put(MNC.x,MNC.z,MNC.a);MCAR.hide=0;MCAR.ghost=1;setMe();menuSet();HOF=VOF=0;vOff();menu()}
async function toMenu(){if(mode==='wait')return;SFX.click();paused=false;await cur(1);pageOff();if(ACT){if(ACT&&ACT.leave)ACT.leave();if(ACT.k==='deal')SHK.off();if(ACT.c&&(ACT.k==='shop'||ACT.k==='tune'))WD.park(ACT.c);closeAct()}if(ME.car)leaveCar(1);nowSave();await showMenu();step3D(.016);await cur(0)}
async function play(){if(mode!=='menu')return;mode='wait';ac();SFX.click();await cur(1);cls($('menu'),'hidden',1);pageOff();MCAR.hide=1;if(!save.st){ST=save.st=newState();await WD.makeLot()}await begin();mode='play';await cur(0)}
// a day goes on (or begins)
async function begin(){ST=save.st;lifeSync();WD.far=null;for(const n of WD.lv||[])n.kill();WD.lv=[];WD.syncYard();setMe();ME.car=null;ME.n.on=1;ME.n.shk=0;ME.n.ride=ME.n.ridP=null;CM.m='walk';if(ST.gd<3){const q=WD.lot.find(q=>q.i===0)||WD.lot[0],p=q.v.root.position,a=q.v.root.rotation.y;ME.x=p.x+Math.sin(a)*6.5-2.4;ME.z=p.z+Math.cos(a)*6.5;ME.y=Math.atan2(p.x-ME.x,p.z-ME.z);CM.y=ME.y;CM.x=.12;CM.snap()}else{const c=ST.cars.find(c=>c.xy);if(c){ME.x=c.xy[0]+2;ME.z=c.xy[1]+2;pushOut(ME,.4);CM.y=ME.y=PI;CM.snap()}else home()}ME.vx=ME.vz=0;ACT=null;cls($('hud'),'hidden',0);cls($('ctl'),'hidden',0);HD.cash();HD.ut=0;WD.step(.001);step3D(.016)}
