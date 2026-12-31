// ================= SMALL PICTURES AND THE NUMBERS ON THE GLASS =================
const S24=p=>`<svg viewBox="0 0 24 24">${p}</svg>`,PI_=k=>S24(`<path fill-rule="evenodd" d="${PIC[k]}"/>`);
const STP='<path d="M12 1.8l3.1 6.6 7.2.9-5.3 4.9 1.4 7.100L12 17.800l-6.4 3.500L7 14.2 1.7 9.300l7.2-.9z"/>';
const IC={pause:S24('<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>'),back:S24('<path d="M15.5 3.5 7 12l8.5 8.5 2.2-2.2L11.4 12l6.3-6.3z"/>'),star:S24(STP),lock:S24('<path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm3 0h4V7a2 2 0 0 0-4 0z"/>'),
 gear:S24('<path d="M10 2h4l.6 3 1.9.8 2.6-1.7 2.8 2.8-1.7 2.6.8 1.9 3 .6v4l-3 .6-.8 1.9 1.7 2.6-2.8 2.8-2.6-1.7-1.9.8-.6 3h-4l-.6-3-1.9-.8-2.6 1.7-2.8-2.8 1.7-2.6-.8-1.9-3-.6v-4l3-.6.8-1.9L2.1 6.900l2.8-2.8 2.6 1.7 1.9-.8zm2 6.500a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/>'),coin:S24('<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4 6 6-6 6-6-6z"/>'),
 boss:S24('<path fill-rule="evenodd" d="M3 6l4-4 2 3h6l2-3 4 4v9l-4 7H7l-4-7zm4 3v3l4 1V11zm10 0-4 2v2l4-1zM8 16v2h8v-2z"/>'),sword:S24('<path d="M20 2v5L9.500 17.500l2 2-1.5 1.500-3-3L3.500 21.500 2 20l3.500-3.500-3-3L4 12l2 2L16.500 3.500z"/>'),
 clock:S24('<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.500 4h3v5.500l3.500 3.500-2 2-4.500-4.500z"/>'),moon:S24('<path d="M15 2a10 10 0 1 0 7 13A8.500 8.500 0 0 1 15 2zM18.500 5l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>'),
 toy:S24('<path fill-rule="evenodd" d="M5 2l3.500 3.300a9 9 0 0 1 7 0L19 2l1 7.500c.7 1.200 1 2.500 1 4C21 18.500 17 22 12 22s-9-3.500-9-8.500c0-1.500.3-2.800 1-4zM8.500 10a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zm7 0a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM12 16a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z"/>'),
 marb:S24('<path fill-rule="evenodd" d="M8.500 2a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zm-2 2.500c3 .5 5 2.500 5.500 5.500-2 1.500-4.500 1-6-.5s-1.500-3.500.5-5zM18 9a5 5 0 1 0 .01 0zM11 16a3.500 3.500 0 1 0 .01 0z"/>'),
 swap:S24('<path d="M7 3 2 8l5 5V9.500h9v-3H7zm10 8v3.500H8v3h9V21l5-5z"/>'),cand:S24('<path d="M12 1c2.500 3 3.500 4.500 3.500 6a3.500 3.500 0 0 1-7 0C8.500 5.500 9.500 4 12 1zM8 12h8v8h3v2H5v-2h3z"/>')};
for(const k in PIC)IC[k]=PI_(k);
const PWIC=['fire','joker','frost','paint'],PWN=['Fireball','Joker','Frost','Paint'],PWT=['Burns a hole through everything on its way','Three marbles that fit every colour','The chain stands still for 6 seconds','Paints 7 marbles in your colour'];
const stars=(n,k)=>Array.from({length:k||3},(_,i)=>S24(STP).replace('<svg','<svg class="'+(i<n?'on':'o')+'"')).join('');
const HUD={c:{},
 set(id,k,v){if(this.c[k]===v)return false;this.c[k]=v;$(id).innerHTML=v;return true},
 build(){this.c={};const k=GM.k,S=GM.S,g=$('goal'),s=$('sco');g.innerHTML=(k==='duel'?IC.sword:S.boss?IC.boss:k==='day'?IC.clock:k==='night'?IC.moon:IC.clock)+`<div class="in"><div class="g2" id="gT"></div><div class="bar${S.boss?' hp':''}"><i id="gB"></i></div></div>`;s.innerHTML=`<div class="nb" id="sN">0</div>`+(k==='lv'&&!S.boss?'<div class="sr" id="sS"></div>':k==='night'?'<div id="lf"></div>':'');cls($('bPw'),'hidden',S.o.pow<0);if(S.o.pow>=0)$('bPw').querySelector('.ic').innerHTML=IC[PWIC[S.o.pow]];$('bSw').innerHTML=IC.swap;$('mb').innerHTML='';$('fl').innerHTML='';this.unhint()},
 upd(){const S=GM.S,k=GM.k;if(!S)return;const t=(id,v)=>{const e=$(id);if(e&&this.c[id]!==v){this.c[id]=v;e.textContent=v;return true}},b=v=>{const e=$('gB');v=Math.round(v*200)/200;if(e&&this.c.gB!==v){this.c.gB=v;e.style.transform=`scaleX(${v})`}};
  if(t('sN',fmt(S.score+(GM.base||0)))){const e=$('sco');if(!this.pt||rt-this.pt>.2){this.pt=rt;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}
  if(k==='duel'){t('gT',L('Survive the others'));b(1-S.danger())}
  else if(S.boss){t('gT',GM.bn);b(S.boss.hp/S.boss.hpm)}
  else if(k==='day'){const l=Math.max(0,DAYT-S.t);t('gT',mmss(Math.ceil(l)));b(l/DAYT)}
  else{t('gT',k==='night'?L('Hour {n}',ROM[GM.hour]):S.sup?L('Level')+' '+lvN(GM.o.n):L('Clear the rest!'));b(S.fill)}
  if(k==='lv'&&!S.boss){const n=GM.starOf(S.score);if(this.c.st!==n){this.c.st=n;$('sS').innerHTML=stars(n)}}if(k==='night'){if(this.c.lf!==GM.lives){this.c.lf=GM.lives;$('lf').innerHTML=[0,1,2].map(i=>IC.cand.replace('<svg',`<svg class="${i<GM.lives?'':'o'}"`)).join('')}}
  if(S.o.pow>=0){const v=Math.round(S.ch*189);if(this.c.pw!==v){this.c.pw=v;$('pwr').setAttribute('stroke-dasharray',v+' 189');cls($('bPw'),'rdy',S.ch>=1)}}},
 // small words that rise from the place where it happened
 fly(x,y,a,b){if($('fl').children.length>4)$('fl').firstChild.remove();const[X,Y]=VW.px(x,y),d=document.createElement('div');d.innerHTML=(a?`<b>${a}</b>`:'')+(b||'');const x_=clamp(X,60,innerWidth-60);let y_=clamp(Y,70,innerHeight-60);for(let k=0;k<4;k++)for(const o of $('fl').children)if(Math.abs(o.x_-x_)<96&&Math.abs(o.y_-y_)<(a?38:26))y_=y_>innerHeight/2?o.y_-(a?40:27):o.y_+(a?40:27);d.x_=x_;d.y_=y_;d.style.left=x_+'px';d.style.top=y_+'px';$('fl').appendChild(d);setTimeout(()=>d.remove(),960)},
 hint(id,t,s,force){if(!force&&(save.hn[id]|0)>=2)return;if(!force)save.hn[id]=(save.hn[id]|0)+1;const e=$('hint');e.firstChild.textContent=t;e.classList.add('on');clearTimeout(this.ht);this.ht=setTimeout(()=>this.unhint(),(s||3.6)*1000)},unhint(){$('hint').classList.remove('on')}};
const ROM=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
