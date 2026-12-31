// ================= FINGERS, KEYS, MOUSE =================
const IN={x:0,y:0},KY={};let JID=null,LID=null,lkx=0,lky=0,isPC=0;
const canIn=()=>mode==='play'&&!paused;
const joyC=()=>{const r=$('joy').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width/2]};
function stk(u,v){$('knob').style.transform=u||v?`translate(${(u*44).toFixed(1)}px,${(v*44).toFixed(1)}px)`:''}
function joyTo(x,y){const[a,b,r]=joyC();let u=(x-a)/(r*.74),v=(y-b)/(r*.74);const l=hyp(u,v);if(l>1){u/=l;v/=l}stk(u,v);const m=Math.min(1,l),d=m<.12?0:(m-.12)/.88/(m||1);IN.x=u*(l>1?1:d);IN.y=-v*(l>1?1:d)}
function joyOff(){JID=null;IN.x=IN.y=0;stk(0,0)}
function setPC(v){if(isPC===v)return;isPC=v;document.body.classList.toggle('pc',!!v)}
function inputInit(){const c=$('c');$('bA').onclick=()=>canIn()&&act();$('bT').onclick=()=>canIn()&&(ME.car?SFX.horn():taxi());$('bB').onclick=()=>canIn()&&second();
 // every button answers when the finger leaves it; the late click of the phone is thrown away (it could hit what opens under the finger, and some phones lose it)
 {let nc=0,q=null;const bt=e=>e.target.closest&&e.target.closest('button,[data-a]'),en=()=>{if(q){q.b.classList.remove('dn');q=null}};
  addEventListener('click',e=>{if(e.isTrusted&&performance.now()<nc){e.stopPropagation();e.preventDefault()}},true);
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const b=bt(e);en();if(b&&!b.disabled){q={b,id:e.pointerId,x:e.clientX,y:e.clientY};b.classList.add('dn')}},true);addEventListener('pointercancel',en,true);
  addEventListener('pointerup',e=>{const g=q;en();if(!g||g.id!==e.pointerId||hyp(e.clientX-g.x,e.clientY-g.y)>26||!g.b.isConnected)return;nc=performance.now()+450;g.b.click()},true)}
 $('bPz').onclick=()=>{ac();SFX.click();paused?resume():pause()};
 c.addEventListener('pointerdown',e=>{ac();if(!canIn())return;const M=e.pointerType==='mouse';if(M)setPC(1);else setPC(0);try{c.setPointerCapture(e.pointerId)}catch(_){}if(!ACT&&!M){const[a,b,r]=joyC();if(JID==null&&hyp(e.clientX-a,e.clientY-b)<r*2.6){JID=e.pointerId;joyTo(e.clientX,e.clientY);return}}if(LID==null){LID=e.pointerId;lkx=e.clientX;lky=e.clientY;ACT&&ACT.down&&ACT.down(lkx,lky)}});
 c.addEventListener('pointermove',e=>{if(e.pointerId===JID)joyTo(e.clientX,e.clientY);else if(e.pointerId===LID){const dx=e.clientX-lkx,dy=e.clientY-lky;lkx=e.clientX;lky=e.clientY;if(ACT)ACT.move&&ACT.move(lkx,lky,dx,dy);else{const k=e.pointerType==='mouse'?.005:.0085;CM.look(dx*k,dy*k*.7)}}});
 const up=e=>{if(e.pointerId===JID)joyOff();if(e.pointerId===LID){LID=null;ACT&&ACT.up&&ACT.up(e.clientX,e.clientY)}};for(const k of['pointerup','pointercancel'])c.addEventListener(k,up);
 addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey)return;const k=e.code;ac();if(!e.repeat)setPC(1);if(k==='Escape'||k==='KeyP'){if(window.PR_back(true))e.preventDefault();return}if(mode==='menu'){if(!e.repeat&&(k==='Enter'||k==='Space')&&$('pg').classList.contains('hidden')){e.preventDefault();play()}return}if(/Arrow|Space/.test(k))e.preventDefault();if(e.repeat)return;KY[k]=1;if(mode==='eve'&&(k==='Enter'||k==='Space')){const b=$('pg').querySelector('[data-a="next"]');b&&b.click();return}if(!canIn())return;
  if(ACT){if((k==='Space'||k==='Enter'||k==='KeyE')&&ACT.key&&!$('sh').querySelector('.big.go')){ACT.key(1);return}if(k==='Space'||k==='Enter'){if(ACT.k==='tune'&&(ACT.ft||ACT.dn||ACT.sc)){ACT.press(1);return}const b=$('sh').querySelector('#shake')||$('sh').querySelector('.big.go')||(ACT.k==='own'?$('sh').querySelector('.big'):null);if(ACT.sc)ACT.sc.hold(1);else if(b)b.click()}return}
  if(k==='KeyE'||k==='Enter')act();else if(k==='KeyT')!ME.car&&taxi();else if(k==='KeyH')SFX.horn();else if(k==='KeyF'||k==='KeyQ'||k==='KeyC')second()});
 addEventListener('keyup',e=>{KY[e.code]=0;if(ACT&&ACT.k==='tune'&&(e.code==='Space'||e.code==='Enter'))ACT.press(0);else if(ACT&&ACT.sc&&(e.code==='Space'||e.code==='Enter'))ACT.sc.hold(0)});const off=()=>{for(const k in KY)KY[k]=0;joyOff();if(LID!=null){LID=null;ACT&&ACT.up&&ACT.up(-9,-9)}};addEventListener('blur',off);document.addEventListener('visibilitychange',()=>{if(document.hidden){off();if(mode==='play'&&!paused&&!DEBUG)pause()}});
 document.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('resize',()=>{layout();if(SH.on)SH.off();CM.snap()});if(matchMedia('(hover:hover) and (pointer:fine)').matches)setPC(1)}
function feed(){const k=(a,b)=>(KY[a]||KY[b]?1:0);let x=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),y=k('KeyW','ArrowUp')-k('KeyS','ArrowDown');if(x||y){KY._=1;const l=hyp(x,y)||1;if(!ME.car){x/=l;y/=l}IN.x=x;IN.y=y}else if(KY._){KY._=0;if(JID==null)IN.x=IN.y=0}}
