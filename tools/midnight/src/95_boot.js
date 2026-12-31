// ================= START =================
let last=0,fS=0,fN=0,slow2=0,fps=60,batLow=0,pzT=0;
function tick(dt){rt+=dt;if(mode==='play')GM.step(dt);else if(mode==='menu')GM.demoStep(dt);else if(mode==='over'&&GM.S.shots.length)GM.S.step(dt);VW.upd(dt)}
function frame(now){requestAnimationFrame(frame);const n=now/1000;let dt=n-last;const B=window.PR_battery;if(B)B.busy=mode==='play';if(!last){last=n;return}last=n;if(dt<=0||B&&B.hold)return;const real=dt;dt=Math.min(dt,.05);if(glOff||window.DBG_MAN||mode==='load')return;if(mode==='pause'){if((pzT+=dt)<.3)return;pzT=0;renderFrame(dt);return}
 // behind a full page nothing has to move quickly
 if(mode==='menu'&&UI.pg!=='main'&&(pzT+=dt)<.2)return;if(mode==='menu'&&UI.pg!=='main'){dt=Math.min(.05,pzT);pzT=0}
 tick(dt);renderFrame(dt);
 if(real<.5&&mode==='play'&&B){fS+=real;fN++;if(fS>1.6){fps=fN/fS;fS=0;fN=0;if(save.gq!==1&&B.slow(fps,50)){if(++slow2>=2){slow2=0;less()}}else slow2=0}}}
function less(){const d=dprOf();if(QUAL===0){setQ(1);save.qa=1}else if(d>1.16){DPS=Math.max(1.15,d*.80);save.dp=save.lo=DPS;layout()}else if(QUAL<3){setQ(3);save.qa=3}sv()}
// how fast is this graphics chip really? a few pictures at the full sharpness, each one waited for
function measure(){if(QS.has('q')||save.gq||glOff)return;try{const gl=RD.getContext(),px=new Uint8Array(4),one=()=>{const t=performance.now();renderFrame(.016);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t},run=()=>{one();let b=1e9;const t=performance.now();for(let i=0;i<9&&performance.now()-t<420;i++)b=Math.min(b,one());return b},want=9.5;DPS=9;layout();let m=run();if(QUAL===0&&m>want*1.15){if(m>want*1.9||window.devicePixelRatio<=1){setQ(1);save.qa=1}else{DPS=Math.max(1,dprOf()*Math.sqrt(want/m));layout()}m=run()}if(QUAL&&m>want*1.1){const top=dprOf();DPS=clamp(top*Math.sqrt(want/m),top>=1.6?1.6:1,3)}if(save.lo)DPS=Math.min(DPS,save.lo*1.2);layout();save.dp=DPS;sv()}catch(e){console.warn(e)}}
function gfxMode(){const B=window.PR_battery||{},g=save.gq|0;B.free=g===1;B.heavy=false;const s=g===2||(g===0&&batLow);B.half=!!s;B.onslow=()=>{slow2=0};const q=QS.get('q');DPS=q!=null||g===1?9:save.dp||9;QUAL=q!=null?+q:s?2:PHONE?(save.qa===3&&!g?3:1):g===1?0:save.qa|0;layout()}
let rzT=0;const reFit=()=>{if(mode==='load'||!GM.S)return;layout();if(UI.pg==='main')UI.mainFit();else if(mode!=='menu'){if(GM.k==='duel')GM.rivals();GM.fit()}SHD=1};
addEventListener('resize',()=>{reFit();clearTimeout(rzT);rzT=setTimeout(reFit,260)});
(async()=>{addEventListener('pointerdown',()=>{ac();muSet()},{capture:true,passive:true});addEventListener('keydown',()=>{ac();muSet()},{once:true});try{pickLang();VW.init();gfxMode();CTL.init();if(TG)try{TG.ready();TG.expand();TG.disableVerticalSwipes&&TG.disableVerticalSwipes();TG.setHeaderColor&&TG.setHeaderColor('#0b0a10')}catch(e){}
 if(!save.own[save.toy]||!TBY[save.toy])save.toy='tock';if(!save.os[save.set])save.set='glass';try{await Promise.race([document.fonts.load('16px Ye'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
 layout();const code=(QS.get('room')||(TG&&TG.initDataUnsafe&&/^mm_([A-Z0-9]{3,6})/i.exec(TG.initDataUnsafe.start_param||'')||[])[1]||'').toUpperCase();
 // somebody new plays at once
 if(!save.games&&!code&&!QS.has('menu'))await GM.start({k:'lv',n:0});else{await GM.menu();if(code)NET.join(code)}
 if(navigator.getBattery)navigator.getBattery().then(b=>{const f=()=>{const l=!b.charging&&b.level<.2;if(l!==!!batLow){batLow=l?1:0;gfxMode()}};f();b.onlevelchange=b.onchargingchange=f}).catch(()=>{});
 requestAnimationFrame(frame);window.OK=1}catch(e){console.error(e);if(DEBUG)document.title='ERR '+e.message;else try{const k=+(sessionStorage.mm_re||0);if(k<2){sessionStorage.mm_re=k+1;setTimeout(()=>location.reload(),1800)}}catch(_){}}})();
if(DEBUG)window.DBG={RD,GM,VW,UI,ACT,NET,CTL,HUD,SFX,SK,PF,Sim,Brain,save,sv,MISS,TR,L,lvInfo,trackOf,TRK,TOYS,SETS,WO,setQ,tick,rf:renderFrame,SC,CAM,SUN,HEMI,TU,BU,HST,toyMesh,Heap,TG_,P,get mode(){return mode},set mode(v){mode=v},get q(){return QUAL},info:()=>[RD.info.render.calls,RD.info.render.triangles,RD.info.programs.length,RD.info.memory.geometries,RD.info.memory.textures],lang(n){save.lang=n;pickLang();UI.re()},
 run(s,dt){dt=dt||1/60;for(let t=0;t<s;t+=dt)tick(dt);SHD=1;renderFrame(1/60)},auto(o){GM.auto=new Brain(GM.S,Object.assign({th:.5,er:.01,no:.05,k:120},o))}};
