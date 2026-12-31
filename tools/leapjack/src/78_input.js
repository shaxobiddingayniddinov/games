// ================= HANDS: two arrows at the left, jump, roll and slam at the right; keys on a computer =================
const CTL={h:{l:0,r:0,j:0,b:0,d:0},p:{j:0,b:0,d:0},k:{},ids:new Map(),
 init(){for(const[i,n]of[['kL','left'],['kR','right'],['kJ','jump'],['kB','roll'],['kD','down']])$(i).innerHTML=IC[n];
  const BT={kL:'l',kR:'r',kJ:'j',kB:'b',kD:'d'},hud=$('hud'),find=(x,y)=>{let b=null,bd=1e9;for(const i in BT){const r=$(i).getBoundingClientRect();if(!r.width)continue;const R=r.width/2,d=hyp(x-r.left-R,y-r.top-R)-R;if(d<(i==='kL'||i==='kR'?46:16)&&d<bd){bd=d;b=i}}return b};
  // a finger may slide from one button to the next; every touch in the lower corners counts for the nearest button
  const set=(id,b)=>{const o=this.ids.get(id);if(o===b)return;if(o)this.off(BT[o],o,id);this.ids.set(id,b);if(b)this.on(BT[b],b)};
  const dn=e=>{if(mode!=='play'||e.target.closest&&e.target.closest('#bPz,#kI,#ui'))return;ac();const b=find(e.clientX,e.clientY);if(b){e.preventDefault();set(e.pointerId,b)}},mv=e=>{if(!this.ids.has(e.pointerId))return;const o=this.ids.get(e.pointerId),b=find(e.clientX,e.clientY);if(b&&b!==o)set(e.pointerId,b);else if(!b&&o&&(o==='kL'||o==='kR')){}},up=e=>{if(this.ids.has(e.pointerId)){set(e.pointerId,null);this.ids.delete(e.pointerId)}};
  addEventListener('pointerdown',dn,{passive:false});addEventListener('pointermove',mv,{passive:true});addEventListener('pointerup',up);addEventListener('pointercancel',up);
  $('bPz').innerHTML=IC.pause;$('bPz').addEventListener('click',()=>{SFX.click();GM.pause()});$('kI').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();GM.use()});
  const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'j',KeyW:'j',Space:'j',KeyZ:'j',ArrowDown:'d',KeyS:'d',ShiftLeft:'b',ShiftRight:'b',KeyX:'b',KeyJ:'b',KeyK:'b'};
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const c=e.code;if(/Arrow|Space/.test(c))e.preventDefault();if(e.repeat)return;if(mode==='play'){if(KM[c]){this.k[c]=1;this.on(KM[c])}else if(c==='KeyE'||c==='Enter')GM.use();else if(c==='KeyP')GM.pause()}else if(c==='Enter'||c==='Space'){const b=$('ui').querySelector('.bt.p:not(.off),.tl.w');if(b){e.preventDefault();b.click()}}});
  addEventListener('keyup',e=>{const c=e.code;if(this.k[c]){this.k[c]=0;const f=KM[c];if(!Object.keys(this.k).some(q=>this.k[q]&&KM[q]===f))this.off(f)}});addEventListener('blur',()=>this.reset());addEventListener('contextmenu',e=>e.preventDefault())},
 on(f,b){if(f==='l'||f==='r')this.lst=f;this.h[f]=1;if(this.p[f]!=null)this.p[f]=1;if(b){$(b).classList.add('dn');if(f==='j')P_.hap('light')}},off(f,b,id){if(b){for(const[i,o]of this.ids)if(i!==id&&o===b)return;$(b).classList.remove('dn')}this.h[f]=0},
 reset(){for(const k in this.h)this.h[k]=0;for(const k in this.p)this.p[k]=0;this.k={};this.ids.clear();for(const b of document.querySelectorAll('.kb.dn'))b.classList.remove('dn')},
 // the wishes of one step. Presses are kept until a step has seen them
 q(){const h=this.h,p=this.p,both=h.l&&h.r,q={l:both?this.lst==='l'?1:0:h.l,r:both?this.lst==='r'?1:0:h.r,j:h.j||p.j,jp:p.j,b:h.b,bp:p.b,d:h.d,dp:p.d,dr:h.d};p.j=p.b=p.d=0;return q}};
