// ================= START =================
const myName=()=>{let n='';try{n=TG.initDataUnsafe.user.first_name}catch(e){}return String(n||L('Player')).slice(0,14)};
function tick(dt){if(mode==='menu'||mode==='room'){menuTick(dt);renderFrame(dt);return}if(mode==='over'){drawAll(dt);renderFrame(dt);return}if(mode!=='play'||!VW.S)return;const idle=paused||!!window.HOLD||tall(),on=NET.on;if(on){NET.idle=idle;if(!idle)readIn(dt);netUpdate(dt);if((mode!=='play'&&mode!=='over')||!VW.S)return;if(!idle)amb(dt)}else if(!idle){readIn(dt);simUpdate(dt);if(mode!=='play'&&mode!=='over')return;amb(dt)}const d=paused&&!on?0:dt;drawAll(d);if(mode==='play')hudUpd(d);renderFrame(dt)}
const tall=()=>h>w*1.05&&w<=820;
// ---- an even picture. In a match every phone draws 60 frames a second. One that cannot do it gets first a little less
// sharpness, then simpler light; if even that is too slow, an even half (30 of 60, 45 of 90): better than a number that jumps
const STEPS=PHN?[[1,1],[1,.88],[1,.78],[2,.94],[2,.80]]:[[0,1],[0,.8],[1,1],[1,.8],[2,.9],[3,1]],FP={i:0,s:0,n:0,bad:0,w:0,h:[],cap:0,on:0,pk:0,li:0,l30:0},DAY=()=>Date.now()/864e5|0;
let last=0,fps=60,gfx30=false,batLow=false;for(const e of['pointerdown','pointermove','keydown'])addEventListener(e,()=>FP.li=rt,{capture:true,passive:true});
function pace(on){FP.on=on;const B2=window.PR_battery,g=save.gq|0;if(!B2)return;B2.busy=!!on;B2.half=gfx30||(!!on&&g===0&&!!FP.l30);B2.free=g===1||(!!on&&g===0&&!FP.l30)}
function stepTo(i){FP.i=i;setQ(...STEPS[i])}
function fpsWatch(real){if(real>.12)return;FP.s+=real;FP.n++;if(FP.s<2)return;const f=fps=FP.n/FP.s;FP.s=FP.n=0;if(save.gq|0||gfx30||FP.l30||FP.cap||QS.has('q'))return;if(FP.w>0){FP.w--;return}if(window.PR_battery&&PR_battery.gap()>0)return;if(f>=52){FP.bad=0;return}if(++FP.bad<2)return;FP.bad=0;FP.h.push(f);
 // twice simpler and still exactly 30: the phone itself holds the frames back (low power mode), so the best picture comes back
 if(FP.h.length>2&&FP.h.every(q=>q>27&&q<31.5)){FP.cap=1;stepTo(FP.i0);return}if(FP.h.length===1)FP.i0=FP.i;
 if(FP.i<STEPS.length-1){stepTo(FP.i+1);save.fs=FP.i;save.fsd=DAY();FP.w=1}else if(PHN){FP.l30=1;save.l30=DAY();stepTo(1);pace(FP.on)}sv()}
function frame(now){requestAnimationFrame(frame);const n=now/1000;let dt=n-last;if(gfx30&&dt<.0303)return;last=n;if(dt<=0)return;const real=dt;dt=Math.min(dt,.05);if(glOff||window.DBG_MAN)return;rt+=dt;if(FP.on){if(JL.id!==null||JR.id!==null)FP.li=rt;if(rt>FP.pk&&rt-FP.li<40){FP.pk=rt+1;const B2=window.PR_battery;B2&&B2.poke&&B2.poke()}}tick(dt);if(FP.on)fpsWatch(real)}
function gfxMode(){const g=save.gq|0,s=g===2||(g===0&&batLow),weak=PHN&&((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3)&&!/iPhone|iPad/.test(navigator.userAgent);gfx30=s;FP.l30=g===0&&save.l30&&DAY()-save.l30<3?1:0;FP.h=[];FP.bad=0;FP.cap=0;if(save.fs!=null&&DAY()-(save.fsd||0)>6)save.fs=null;
 if(QS.has('q'))setQ(+QS.get('q'));else if(s)setQ(PHN?2:3,PHN?.86:1);else if(g===1)setQ(0);else stepTo(clamp(save.fs!=null?save.fs:weak?3:0,0,STEPS.length-1));CM.D=PHN?17.5:19;pace(FP.on)}
if(navigator.getBattery)navigator.getBattery().then(b=>{const f=()=>{const l=!b.charging&&b.level<=.2;if(l!==batLow){batLow=l;gfxMode()}};f();b.onlevelchange=b.onchargingchange=f}).catch(()=>{});
let rsz=0;const onSize=()=>{clearTimeout(rsz);rsz=setTimeout(()=>{layout();if(mode==='play')hudLayout();else ovSize()},60)};addEventListener('resize',onSize);addEventListener('orientationchange',onSize);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'&&!paused)pause()}else last=0});
addEventListener('pointerdown',ac,{passive:true});document.addEventListener('contextmenu',e=>e.preventDefault());for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,()=>ac(),{capture:true,passive:true});
try{if(TG){TG.ready();TG.expand();TG.disableVerticalSwipes&&TG.disableVerticalSwipes();TG.enableClosingConfirmation&&TG.enableClosingConfirmation();TG.setHeaderColor&&TG.setHeaderColor('#07090c')}}catch(e){}
window.PR_back=key=>{ac();if(!$('page').classList.contains('hidden')){const b=['sB','pR','oM','wB','rQ'].map($).find(Boolean);if(b){b.click();return true}}if(mode==='play'){if(tall())return false;pause();return true}return mode==='load'};
// a computer: not "turn the phone" but "open full screen"
let rotF_=0;const rotText=()=>{$('rot').querySelector('span').textContent=L(PCM?(rotF_?'Full screen did not open. Update Telegram to the newest version.':'This game needs a wide window'):'Turn your phone sideways');$('rotF').textContent=L('Full screen')};
$('rotF').onclick=()=>{const F=window.PR_full,D=document.documentElement;if(F&&F.ok)F.go();else if(D.requestFullscreen)D.requestFullscreen().catch(()=>{});setTimeout(()=>{if(tall()){rotF_=1;rotText()}},1500)};
addEventListener('prfull',()=>{rotF_=0;rotText();window.onprfull_&&onprfull_()});
async function boot(){langInit();save.hs=save.hs||[0,0];save.gs=save.gs||[0,0];if(save.aid==null)save.aid=1;CM.fov0=CAM.fov;rotText();document.body.classList.toggle('pc',PCM);layout();gfxMode();const l=$('ldg'),p=l.querySelector('i'),k=v=>p.style.transform=`scaleX(${v})`;l.querySelector('p').textContent=L(pick(['Slow steps make no noise','Crouch behind low things: you are hidden','Only dark places are dangerous: look with your team']));k(.12);
 try{await loadMap('bank');k(.55);await loadTeam();k(.95);await menuStage();k(.98);await new Promise(r=>setTimeout(r,30));warmAll();if(!(DEBUG&&QS.has('raw')))toMenu();k(1)}catch(e){console.error(e.stack||e);l.querySelector('p').innerHTML=L('Could not load the game. Check your internet.')+'<br><br><button class="go s" style="margin:auto" onclick="location.reload()">↻</button>';return}
 requestAnimationFrame(t=>{last=t/1000;requestAnimationFrame(frame)});setTimeout(()=>{l.style.opacity=0;l.style.pointerEvents='none';setTimeout(()=>l.remove(),450)},160);window.OK=1;const c=cap(QS.get('room'));if(c.length===5){history.replaceState(null,'',location.pathname+(DEBUG?location.search.replace(/[?&]room=[^&]*/,m=>m[0]):''));if(noTg()&&!save.un)linkPage(c);else netJoin(c)}}
if(DEBUG)window.DBG={NET,RM,friends,netJoin,netLeave,lobby,L,TR,MISS,save,VW,CM,IN,JL,JR,HD,RD,MT,get S(){return VW.S},get mode(){return mode},get Q(){return QUAL},setQ,play,toMenu,menu,settings,pause,resume,setPCM,tick,renderFrame,startMatch,hudLayout,matchOver,snd:()=>[AC&&AC.state,!!SPB,!!MUB,NS],fps:()=>[fps|0,QUAL,RD.info.render.calls,RD.info.render.triangles],ev:s=>eval(s),
 // time passes: s seconds, only the last picture is drawn; me is driven by f(S,p) if given
 run(s,dt,f){dt=dt||1/30;const n=Math.ceil(s/dt);window.DBG_MAN=1;for(let i=0;i<n;i++){window.NOR=i<n-1;rt+=dt;if(f)f(VW.S,VW.S&&VW.S.p[VW.me]);tick(dt)}window.NOR=false}};
boot().catch(e=>console.error(e.stack||e));
