// ================= CONTROLS: two sticks that never move, or keyboard and mouse =================
// shooting on a phone, two ways (Settings: Shooting). save.sht 0 = the right stick has two steps: a small push only aims,
// a push over the ring shoots. save.sht 1 = the right stick only aims, the big button shoots (and turns the aim when it is dragged)
const JL={x:0,y:0,r:60,id:null,dx:0,dy:0,d:0},JR={x:0,y:0,r:60,id:null,dx:0,dy:0,d:0},FB={x:0,y:0,r:46,id:null,dx:0,dy:0,d:0},F2={id:null},RING=.74,AIMT={t:null,k:0,on:0},NB_={id:null},MS_={x:0,y:0,b:0,r:0},KEY={};
const stick=(J,e)=>{let dx=(e.clientX-J.x)/J.r,dy=(e.clientY-J.y)/J.r;const d=J.d=hyp(dx,dy);if(d>1){dx/=d;dy/=d}J.dx=dx;J.dy=dy;knob(J)},knob=J=>{const k=J.r*(J===FB?.45:RING)*(J===JR&&!save.sht?clamp(J.d,1,1.2):1);$(J===JL?'jL':J===JR?'jR':'bFr').firstElementChild.style.transform=`translate(${(J.dx*k).toFixed(1)}px,${(J.dy*k).toFixed(1)}px)`},drop=J=>{J.id=null;J.dx=J.dy=J.d=0;knob(J)};
const inPlay=()=>mode==='play'&&!paused;
CNV.addEventListener('pointerdown',e=>{if(!inPlay())return;if(PCM&&e.pointerType==='mouse'){MS_.x=e.clientX;MS_.y=e.clientY;if(e.button===0)MS_.b=1;if(e.button===2)MS_.r=1;return}if(PCM&&e.pointerType!=='mouse')setPCM(false);const near=J=>hyp(e.clientX-J.x,e.clientY-J.y)/J.r;if(JL.id===null&&near(JL)<2.6&&e.clientX<w*.46){JL.id=e.pointerId;stick(JL,e)}else if(JR.id===null&&near(JR)<2.1&&e.clientX>w*.54&&!isDrone()){JR.id=e.pointerId;stick(JR,e)}});
addEventListener('pointermove',e=>{if(JL.id===e.pointerId)stick(JL,e);else if(JR.id===e.pointerId)stick(JR,e);else if(FB.id===e.pointerId)stick(FB,e);else if(NB_.id===e.pointerId)nadeDrag(e);else if(e.pointerType==='mouse'){MS_.x=e.clientX;MS_.y=e.clientY}});
const jUp=e=>{for(const J of[JL,JR])if(J.id===e.pointerId)drop(J);if(FB.id===e.pointerId){drop(FB);$('bFr').classList.remove('p')}if(F2.id===e.pointerId){F2.id=null;$('bF2').classList.remove('p')}if(NB_.id===e.pointerId){NB_.id=null;$('bNd').classList.remove('p');nadeThrow(e.type==='pointercancel')}if(e.pointerType==='mouse'){if(e.button===0||e.type==='pointercancel')MS_.b=0;if(e.button===2||e.type==='pointercancel')MS_.r=0}};addEventListener('pointerup',jUp);addEventListener('pointercancel',jUp);
function setPCM(v){PCM=v;document.body.classList.toggle('pc',v);if(mode==='play')hudLayout()}
// buttons
const btn=(id,dn,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ac();if(!inPlay())return;b.classList.add('p');try{b.setPointerCapture(e.pointerId)}catch(x){}dn(e)});const u=e=>{b.classList.remove('p');up&&up(e)};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u)};
btn('bRl',()=>{IN.rl=1;hap()});btn('bCr',()=>{IN.c^=1;hap();sfx('cloth',null,null,.3)});btn('bGd',()=>{IN.gad=1;hap()});btn('bAc',()=>{IN.act=1;hap()},()=>{IN.act=0});
btn('bNd',e=>{const p=VW.S.p[VW.me];if(!(p.nade[p.nk]>0)||VW.S.ph!=='act')return;NB_.id=e.pointerId;NB_.x=e.clientX;NB_.y=e.clientY;NB_.t=rt;IN.ng={a:IN.a,d:6.5};hint('nd','Hold and pull to throw a grenade')});
// the shoot buttons: the big one is a stick too, its middle is where the finger came down
const shB=(id,J)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ac();if(!inPlay()||J.id!==null)return;J.id=e.pointerId;$(id).classList.add('p');if(J===FB){FB.x=e.clientX;FB.y=e.clientY;FB.dx=FB.dy=FB.d=0}if(!AIMT.on&&JR.id===null){const a=nearFoe();if(a!=null)AIMT.t=a}});shB('bFr',FB);shB('bF2',F2);
// shooting without aiming: turn to the nearest foe that I can see before me
function nearFoe(){if(!save.aid)return null;const S=VW.S,p=S.p[VW.me];let b=null,bd=1e9;for(const q of S.p){if(q.sd===p.sd||!q.al||S.t-S.vis[p.sd][q.i]>.2)continue;const a=Math.atan2(q.y-p.y,q.x-p.x),f=abs(wrap(a-IN.a)),d=hyp(q.x-p.x,q.y-p.y)+f*4;if(f<1.4&&d<bd){bd=d;b=a}}return b}
function nadeDrag(e){const dx=e.clientX-NB_.x,dy=e.clientY-NB_.y,d=hyp(dx,dy);if(d<9||!IN.ng)return;IN.ng.a=Math.atan2(dy,dx);IN.ng.d=clamp(1.5+(d-9)*.105,1.5,13)}
function nadeThrow(no){const g=IN.ng;IN.ng=null;if(!g||no||!VW.S)return;const p=VW.S.p[VW.me];if(!p||!p.al)return;IN.a=g.a;IN.nade={k:p.nk,x:p.x+cos(g.a)*g.d,y:p.y+sin(g.a)*g.d}}
$('nk').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||!inPlay())return;e.preventDefault();const p=VW.S.p[VW.me];if(p.nade[b.dataset.n]>0){IN.nk=b.dataset.n;p.nk=b.dataset.n;$('bNd')._k=0;nadeRow();sfx('ui')}});
$('gn').addEventListener('pointerdown',e=>{e.preventDefault();if(!inPlay())return;const p=VW.S.p[VW.me];if(p&&p.al)IN.wp=p.w^1});$('bPz').innerHTML=ico('pause');$('bPz').onclick=()=>pause();
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.code;if(/^(Arrow|Space|Tab|ControlLeft)/.test(k))e.preventDefault();if(e.repeat||KEY[k])return;KEY[k]=1;ac();if(!PCM&&/^Key[WASD]$/.test(k))setPCM(true);if(!inPlay())return;const S=VW.S,p=S.p[VW.me];if(!p)return;if(!p.al&&VW.dead){if(k==='Space'||k==='KeyE')nextSpec();return}
 if(k==='KeyR')IN.rl=1;else if(k==='KeyE')IN.act=1;else if(k==='KeyF')IN.gad=1;else if(k==='KeyC'||k==='ControlLeft')IN.c^=1;else if(k==='Digit1')IN.wp=0;else if(k==='Digit2')IN.wp=1;else if(k==='KeyQ'){const L_=['flash','smoke','frag'].filter(n=>p.nade[n]>0);if(L_.length){const n=L_[(L_.indexOf(p.nk)+1)%L_.length];IN.nk=n;p.nk=n;sfx('ui')}}else if(k==='KeyG'){if(p.nade[p.nk]>0&&S.ph==='act')IN.ng={a:IN.a,d:6,m:1}}});
addEventListener('keyup',e=>{KEY[e.code]=0;if(e.code==='KeyE')IN.act=0;if(e.code==='KeyG')nadeThrow()});addEventListener('wheel',()=>{if(inPlay()&&PCM){const p=VW.S.p[VW.me];if(p&&p.al&&rt-(MS_.w||0)>.35){MS_.w=rt;IN.wp=p.w^1}}},{passive:true});
addEventListener('blur',()=>{for(const k in KEY)KEY[k]=0;IN.act=0;MS_.b=MS_.r=0;for(const J of[JL,JR,FB])drop(J);F2.id=null;for(const k of['bFr','bF2'])$(k).classList.remove('p');NB_.id=null;IN.ng=null});
// a gentle help for thumbs: the line bends a little to a foe that is seen near it
function aimHelp(S,p,a){if(!save.aid)return a;let b=null,bd=.17;for(const q of S.p){if(q.sd===p.sd||!q.al||S.t-S.vis[p.sd][q.i]>.12)continue;const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);if(d>17)continue;const f=wrap(Math.atan2(dy+q.vy*.05,dx+q.vx*.05)-a),l=abs(f)-Math.min(.12,.25/d);if(l<bd){bd=l;b=f}}if(b==null)return a;return a+b*(1-sst(.05,.17,bd))*.72}
function readIn(dt){const S=VW.S,p=S.p[VW.me];if(!p)return;let x=JL.dx,y=JL.dy;const kx=(KEY.KeyD||KEY.ArrowRight?1:0)-(KEY.KeyA||KEY.ArrowLeft?1:0),ky=(KEY.KeyS||KEY.ArrowDown?1:0)-(KEY.KeyW||KEY.ArrowUp?1:0);if(kx||ky){const d=hyp(kx,ky);x=kx/d;y=ky/d}const l=hyp(x,y);IN.qt=KEY.ShiftLeft||KEY.ShiftRight?1:0;
 // the further the left stick, the faster the steps: from a quiet walk to a run, without a jump between them
 if(!PCM){const k=clamp((l-.13)/.77,0,1);if(k<=0)x=y=0;else{const v=(.38+.62*Math.pow(k,1.3))/l;x*=v;y*=v}if(k>0&&k<.35&&S.ph==='act'&&p.spd>.5)hint('qt','Slow steps make no noise')}IN.mx=x;IN.my=y;
 if(PCM){const s=fOf(VW.me).s,m=toMap(MS_.x,MS_.y,1.15);IN.a=Math.atan2(m[1]-s.y,m[0]-s.x);IN.aim=MS_.r?1:0;IN.md=3.4;IN.fire=MS_.b&&!IN.ng?1:0;if(IN.ng){IN.ng.a=IN.a;IN.ng.d=clamp(hyp(m[0]-s.x,m[1]-s.y),1.5,13)}
  const f=MS_.r?.42:.22;IN.lk=[(MS_.x/w-.5)*22*f*1.6,(MS_.y/h-.5)*11*f*1.8]}
 else{IN.lk=null;const d=JR.d,A=AIMT,fb=FB.id!==null||F2.id!==null,f0=IN.fire;let turn=0;
  if(FB.id!==null&&FB.d>.34){A.t=aimHelp(S,p,Math.atan2(FB.dy,FB.dx));turn=1}else if(JR.id!==null&&d>.2){A.t=aimHelp(S,p,Math.atan2(JR.dy,JR.dx));turn=1}
  // over the ring = shoot, and it goes on until the thumb is clearly back inside: no stutter on the line
  IN.fire=save.sht?(fb?1:0):JR.id!==null&&d>(f0?.86:1.02)?1:0;if(IN.fire&&!f0)hap();
  if(turn||IN.fire){A.on=save.sht?1:.5;IN.md=lerp(IN.md||1.6,JR.id!==null?lerp(1.6,3.6,Math.min(1,d)):3,1-Math.exp(-8*dt))}else A.on=Math.max(0,A.on-dt);IN.aim=A.on>0?1:0;
  // the aim glides to the thumb: quick for a big turn, calm for a small one
  if(A.on>0){if(A.t!=null)IN.a+=clamp(wrap(A.t-IN.a)*(1-Math.exp(-15*dt)),-9.5*dt,9.5*dt)}else{A.t=null;if(l>.15)IN.a+=clamp(wrap(Math.atan2(y,x)-IN.a)*(1-Math.exp(-7*dt)),-6.5*dt,6.5*dt)}
  if(A.f!==IN.fire){A.f=IN.fire;$('jR').classList.toggle('f',!!IN.fire&&!save.sht)}}
 if(p.act&&p.act.k!=='defuse')IN.fire=IN.fire&&p.act.k!=='vault'?IN.fire:0}
