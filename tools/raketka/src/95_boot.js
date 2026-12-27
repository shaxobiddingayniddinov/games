// ================= START =================
let last=0,fS=0,fN=0,slow2=0,fps=60,batLow=0,paused=0;
function tick(dt){rt+=dt;GU.uT.value=rt;HD.upd(dt);LNK.upd(dt);const A=GM.asp();
 if(mode==='play'){GM.step(dt);if(VW.rep)VW.repCam(dt,w/h,CAM);else{VW.eye(0,dt,A,CAM);if(VW.split)VW.eye(1,dt,A,CAM2);introCam(A)}VW.bodies();sunAt(0,0,0)}
 else if(mode==='menu'){VW.menuUpd(dt,w/h,UI.pg);sunAt(0,0,(VW.P[0]?VW.P[0].mz:3)*.8)}
 else if(mode==='over'){if(GM.M&&!(GM.R&&GM.R.tr))VW.upd(dt);else VW.world(dt);VW.bodies();VW.overCam(dt,w/h);sunAt(0,0,0)}
 SKY.position.copy(CAM.position);PF.upd(dt);SK.upd(dt);MK.upd();lampsUpd();bedUp(dt)}
// the first look: from high and far to my place behind the player
function introCam(A){const u=GM.intro>0?sst(0,1,GM.intro):0;if(!u)return;const q=VW.K==='tt'?1:VW.K==='tn'?3.6:2.4;CAM.position.x+=u*2.4*q;CAM.position.y+=u*1.1*q;CAM.position.z*=1-u*.22;CAM.up.set(0,1,0);CAM.lookAt(0,VW.K==='tt'?.75:1,-u*.8*q);CAM.updateMatrixWorld();CAM.matrixWorldInverse.copy(CAM.matrixWorld).invert()}
let bdT=0;function bedUp(dt){if((bdT-=dt)>0)return;bdT=.3;if(mode==='play'&&GM.o&&GM.o.k!=='train')bed((WORLD&&(WORLD.id==='tea'||WORLD.id==='roof')?.07:.14)+VW.cr*.30)}
function frame(now){requestAnimationFrame(frame);const n=now/1000;let dt=n-last;const B=window.PR_battery;if(B)B.busy=mode==='play'&&!paused;if(!last){last=n;FT=performance.now();return}last=n;if(dt<=0||B&&B.hold){FT=performance.now();return}const real=dt;dt=Math.min(dt,.05);if(glOff||window.DBG_MAN||mode==='load')return;if(mode==='pause'){pzT+=dt;if(pzT<.25)return;pzT=0;renderFrame(dt);return}tick(dt);FT=performance.now();renderFrame(dt);
 if(real<.5&&mode==='play'&&B){fS+=real;fN++;if(fS>1.6){fps=fN/fS;fS=0;fN=0;fpsShow();
  // too slow: a little less sharp at once, before the phone has to go down to 30 pictures a second
  if(save.gq!==1&&B.slow(fps,50)){if(++slow2>=2){slow2=0;less()}}else slow2=0}}}
// one step down: first the sharpness, then the simpler way of drawing
function less(){const d=dprOf();if(QUAL===0){setQ(1);save.qa=1}else if(d>1.16){DPS=Math.max(1.15,d*.80);save.dp=save.lo=DPS;layout()}else if(QUAL<3){setQ(3);save.qa=3}sv()}
function fpsShow(){const e=$('fps');cls(e,'hidden',!save.fp);if(save.fp)e.textContent=Math.round(fps)+' FPS · '+CNV.width+'×'+CNV.height}
// how fast is this graphics chip really? some pictures at the full sharpness, each one waited for; then the sharpness that fits
function measure(){if(QS.has('q')||save.gq||glOff)return;try{const gl=RD.getContext(),px=new Uint8Array(4),one=()=>{const t=performance.now();renderFrame(.016);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t},run=()=>{one();let b=1e9,a=0;const t=performance.now();for(let i=0;i<9&&performance.now()-t<420;i++){a=one();b=Math.min(b,a)}return b};
  const want=9.5;DPS=9;layout();let m=run();if(QUAL===0&&m>want*1.15){if(m>want*1.9||window.devicePixelRatio<=1){setQ(1);save.qa=1}else{DPS=Math.max(1,dprOf()*Math.sqrt(want/m));layout()}m=run()}if(QUAL&&m>want*1.1){const top=dprOf();DPS=clamp(top*Math.sqrt(want/m),top>=1.6?1.6:1,3)}
  // a cold chip looks slower than it is: this test never goes under 1.6 (blurry), only a real slow match does (less); next time a little sharper is tried again
  if(save.lo)DPS=Math.min(DPS,save.lo*1.2);layout();save.dp=DPS;save.ms=Math.round(m*10)/10;sv()}catch(e){console.warn(e)}}
let pzT=0;
function gfxMode(){const B=window.PR_battery||{},g=save.gq|0;B.free=g===1;B.heavy=false;const s=g===2||(g===0&&batLow);B.half=!!s;B.onslow=()=>{slow2=0};const ph=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent),q=QS.get('q');DPS=q!=null||g===1?9:save.dp||9;setQ(q!=null?+q:s?2:ph?(save.qa===3&&!g?3:1):g===1?0:save.qa|0);FXV.mb=0}
(async()=>{addEventListener('pointerdown',()=>ac(),{capture:true,passive:true});try{pickLang();gfxMode();CTL.init();HD.init();NET.emi();$('bPz').onclick=()=>{SFX.click();if(online){NET.ask();return}GM.pause()};addEventListener('keydown',()=>ac(),{once:true});if(TG)try{TG.ready();TG.expand();TG.disableVerticalSwipes&&TG.disableVerticalSwipes();TG.setHeaderColor&&TG.setHeaderColor('#0a1020')}catch(e){}
 fxInit();VW.init();await loadMoves();const code=(QS.get('room')||(TG&&TG.initDataUnsafe&&/^rk_([A-Z0-9]{3,6})/i.exec(TG.initDataUnsafe.start_param||'')||[])[1]||'').toUpperCase();
 const nw=!save.games&&!code;if(nw&&touchy){mode='menu';tourGo('tt',0,1);while(GM.busy)await wait(60);if(mode==='menu')UI.show('main')}
 else{await menuScene();mode='menu';cut(0);if(code)NET.join(code);else UI.show(nw?'how':'main');muSet('men')}
 if(navigator.getBattery)navigator.getBattery().then(b=>{const f=()=>{const l=!b.charging&&b.level<.2;if(l!==!!batLow){batLow=l?1:0;gfxMode()}};f();b.onlevelchange=b.onchargingchange=f}).catch(()=>{});
 requestAnimationFrame(frame);window.RK_ok=1}catch(e){console.error(e);if(DEBUG)document.title='ERR '+e.message;else try{const k=+(sessionStorage.rk_re||0);if(k<2){sessionStorage.rk_re=k+1;setTimeout(()=>location.reload(),1800)}}catch(_){}}})();
if(DEBUG)window.DBG={RD,GM,VW,LNK,CTL,UI,ACT,NET,TOUR,save,sv,MISS,HD,TR:TR_,setQ,tick:d=>{FT=performance.now();tick(d)},rf:renderFrame,SC,CAM,mkAI,get mode(){return mode},get q(){return QUAL},get fps(){return fps},info:()=>[RD.info.render.calls,RD.info.render.triangles],
 run(s,dt,f){dt=dt||1/60;for(let t=0;t<s;t+=dt){FT=performance.now();if(mode==='pause')break;tick(dt);if(f&&f(t))break}SHD=1;renderFrame(1/60)},
 // a stand-in for the person at the court: sk 0..1
 auto(sk){const M=GM.M;M.pl[0].ai=mkAI(sk==null?.5:sk)}};
