// ================= WHAT THE SCREEN SAYS =================
const html=(id,s)=>{const e=typeof id==='string'?$(id):id;if(e._h!==s){e._h=s;e.innerHTML=s}},cls=(e,c,on)=>{if(!!on!==e.classList.contains(c))e.classList.toggle(c,!!on)};
const HD={mk:[],say:null,sayT:0,hT:0,hk:'',nt:[],
 init(){html('bPz',ic('pause'));$('goal').onclick=()=>{if(mode==='play'&&!ACT&&!paused&&!ME.car&&ST.gd>7){SFX.click();Office.open('goal')}};for(let i=0;i<8;i++){const d=document.createElement('div');d.className='mk';d.style.display='none';$('mks').appendChild(d);this.mk.push(d)}const s=this.say=document.createElement('div');s.className='sayb';$('mks').appendChild(s)},
 at(p){Y4.copy(p).project(CAM);const f=Y6.copy(p).sub(CAM.position).dot(CAM.getWorldDirection(Y5))>0;return[(Y4.x*.5+.5)*w,(-.5*Y4.y+.5)*h,f]},
 marks(L2){let n=0;for(const q of L2){if(n>=this.mk.length)break;const d=this.mk[n++];let[x,y,f]=this.at(q.p);if(!f){x=w-x;y=h}const t0=h>w?170:112,b0=h>w?250:70,ed=x<40||x>w-40||y<t0||y>h-b0;const c='mk '+(q.c||'')+(ed?' ed':''),H=ic(q.k)+(q.t||'');if(d._k!==H){d._k=H;d.innerHTML=H;d._w=0}if(d.className!==c)d.className=c;d.style.display='';if(!d._w)d._w=d.offsetWidth;const hw=d._w/2;x=clamp(x,hw+8,w-hw-8);y=clamp(y,t0,h-b0);d.style.transform=`translate(${(x-hw+18).toFixed(1)}px,${(y+Math.sin(rt*4.5+n)*3).toFixed(1)}px)`}for(;n<this.mk.length;n++)if(this.mk[n].style.display!=='none')this.mk[n].style.display='none'},
 speak(n,t,d,c){if(!n||ME.car&&!c)return;this.sm=n;this.sayT=d||2.4;this.say.textContent=L(t);this.say.style.opacity='0';cls(this.say,'on',1);SFX.say()},
 hint(t,d,al){const n=save.hn[t]||0;if(!al&&n>=2)return;if(this.hk===t&&this.hT>0){this.hT=Math.max(this.hT,.6);return}save.hn[t]=n+1;this.hk=t;this.hT=d||4.5;$('hint').innerHTML=L(t);this.hy=0;cls($('hint'),'on',1)},
 note(k,t){if(this.hT>1)return;this.hk='';this.hT=3.4;$('hint').innerHTML=t;cls($('hint'),'on',1)},
 hintOff(){this.hT=0;cls($('hint'),'on',0)},
 word(t,c){const e=$('word');e.className=c||'';e.textContent=t;void e.offsetWidth;e.classList.add('on')},
 cash(v){const e=$('cash');html(e,$m(ST.cash));if(v){e.classList.remove('up','dn');void e.offsetWidth;e.classList.add(v>0?'up':'dn')}},
 upd(dt){if(this.hT>0){this.hT-=dt;if(this.hT<=0)cls($('hint'),'on',0)}
  if(this.sayT>0){this.sayT-=dt;if(this.sayT<=0||this.sm.dead)cls(this.say,'on',0),this.sayT=0;else{Y1.set(this.sm.x,2.02,this.sm.z);const[x,y,f]=this.at(Y1);if(!this.hy||(this.hyT-=dt)<0){this.hyT=.3;const g=$(this.hT>0?'hint':'goal').getBoundingClientRect();this.hy=g.bottom||60}const r=this.say.offsetWidth/2+8,R=ACT&&w>h?w-$('sh').offsetWidth-16:w;this.say.style.opacity=f&&hyp(this.sm.x-ME.x,this.sm.z-ME.z)<26?'':'0';this.say.style.transform=`translate(-50%,-100%) translate(${clamp(x,r,Math.max(r,R-r)).toFixed(1)}px,${clamp(y,this.hy+this.say.offsetHeight+12,h-120).toFixed(1)}px)`}}
  if((this.ut=(this.ut||0)-dt)<0){this.ut=.25;const H=Math.floor(ST.h),M=Math.floor((ST.h%1)*6)*10;html('day',`${ic(ST.h>18?'moon':'sun').replace('<svg','<svg style="width:20px;height:20px;color:var(--ye)"')}${H}:${M<10?'0':''}${M}<small>${LF('Day %1',ST.day)}</small>`);const q=LVLS[ST.lv],n=LVLS[ST.lv+1];const g=$('goal');if(goalBar());else{html(g.firstElementChild,L(q.n)+(n?` · ${ST.x-q.x}/${n.x-q.x}`:''));g.querySelector('b').style.width=n?((ST.x-q.x)/(n.x-q.x)*100)+'%':'100%';}if(ME.car){html('kmh',Math.round(abs(ME.car.s)*3.6)+`<small>${L('km/h')} · <b>${ME.car.ev?ME.car.g<0?'R':'D':ME.car.g<0?'R':ME.car.g}</b></small>`)}cls($('kmh'),'hidden',!ME.car||!!ACT)}},
 btn(c){const b=$('bA');if(!c){cls(b,'off',1);this.bk='';return}const k=c.ic+c.t;if(this.bk!==k){this.bk=k;b.innerHTML=ic(c.ic)+`<span>${c.t}</span><span class="key">E</span>`}cls(b,'off',0);cls(b,'go',!!c.go)}};
// ---- the sheet at the side (or below)
const SH={on:0,f:{},
 show(H,f){const s=$('sh');this.f=f||{};s.innerHTML=H;cls(s,'off',0);this.on=1;cls($('ctl'),'hidden',1);cls(s,'mini',!s.querySelector('.ls,.bot'));cls(document.body,'sh',1);this.off()},
 hide(){cls($('sh'),'off',1);this.on=0;cls($('ctl'),'hidden',0);cls(document.body,'sh',0);HOF=VOF=0;vOff()},
 // the picture moves away from under the sheet
 off(){const s=$('sh');document.body.style.setProperty('--shw',(w>h?s.offsetWidth+10:0)+'px');if(w>h){HOF=(s.offsetWidth+10)/w*.5;VOF=0}else{HOF=0;VOF=Math.min(.27,(s.offsetHeight+8)/h*.5-.03)}vOff()},
 init(){$('sh').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[k,v]=b.dataset.a.split(':');ac();if(this.f[k]){this.f[k](v,b)}})}};
const xb=a=>`<button class="x" data-a="${a}">${ic('x')}</button>`;
const patH=(n,m)=>`<div class="pat">${Array.from({length:m},(_,i)=>`<span class="${n>i+.25?'on':''}">${ic('heart')}</span>`).join('')}</div>`;
