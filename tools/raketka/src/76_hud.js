// ================= THE SCREEN DURING A MATCH =================
const IC={
 pause:'<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="M15.5 4.5 8 12l7.500 7.500-2 2L4 12l9.500-9.500z"/></svg>',
 phone:'<svg viewBox="0 0 24 24"><path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4c0-1.100.9-2 2-2zm0 3v12h8V5zm3 13.500v1.500h2v-1.500z"/></svg>',
 gear:'<svg viewBox="0 0 24 24"><path d="M10 2h4l.6 2.700 1.700.8 2.500-1.300 2.500 3.100-1.700 2.100.4 1.900L22.500 12v3l-2.700.8-.8 1.700 1 2.500-3 2-2-1.800-1.800.4L12 23H9.500l-.7-2.600-1.700-.8-2.500 1.200-2.400-3.200 1.700-2-.4-1.900L1.500 13v-3.500l2.600-.6.9-1.700L3.800 4.800l3-2.200 2 1.700zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z"/></svg>',
 star:'<svg viewBox="0 0 24 24"><path d="m12 2 3 6.600 7.200.8-5.400 4.800 1.500 7.100L12 17.700l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z"/></svg>',
 shirt:'<svg viewBox="0 0 24 24"><path d="M8 3c.8 1.800 2.200 2.600 4 2.600S15.200 4.800 16 3l6 3.500-2.300 5L17 10.300V21H7V10.300l-2.700 1.200L2 6.500z"/></svg>',
 aim:'<svg viewBox="0 0 24 24"><path d="M11 1h2v3.100A8 8 0 0 1 19.900 11H23v2h-3.100a8 8 0 0 1-6.900 6.900V23h-2v-3.100A8 8 0 0 1 4.100 13H1v-2h3.100A8 8 0 0 1 11 4.100zm1 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 3.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z"/></svg>',
 two:'<svg viewBox="0 0 24 24"><path d="M8 4a3.600 3.600 0 1 1 0 7.200A3.600 3.600 0 0 1 8 4zm8.600 1.200a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM1 20c0-4 3-6.800 7-6.800s7 2.800 7 6.800zm15.800 0c0-2.400-.7-4.500-2.100-6.100.6-.2 1.200-.3 1.900-.3 3.500 0 6.200 2.400 6.200 6.400z"/></svg>',
 quick:'<svg viewBox="0 0 24 24"><path d="M13.500 1 4 14h6l-1.500 9L19 9.500h-6.300z"/></svg>',cup:'<svg viewBox="0 0 24 24"><path d="M6 2h12v2h4v3c0 3-1.900 5-4.600 5.300A6 6 0 0 1 13 15.800V19h4v3H7v-3h4v-3.200a6 6 0 0 1-4.400-3.500C3.900 12 2 10 2 7V4h4zm0 4H4v1c0 1.500.7 2.600 2 3.100zm12 0v4.100c1.300-.5 2-1.600 2-3.100V6z"/></svg>',
 day:'<svg viewBox="0 0 24 24"><path d="M7 1h2v3h6V1h2v3h4v18H3V4h4zM5.500 10v9.500h13V10zm6 1.500h4v4h-4z"/></svg>',lock:'<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h2v12H5V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z"/></svg>',ok:'<svg viewBox="0 0 24 24"><path d="m9.500 19.500-7-7 2.500-2.500 4.500 4.500L19 5l2.500 2.500z"/></svg>',no:'<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 2.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13z"/></svg>',
 tt:'<svg viewBox="0 0 32 32"><path d="M13 3c6 0 10 4 10 9.500 0 3-1.200 5.300-3 7l-9.500 1C6 19 3 16 3 12 3 7 7 3 13 3zm-1 19.500 6.500-.8L21 27.500a2.200 2.200 0 0 1-4 2zM26 20a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/></svg>',
 tn:'<svg viewBox="0 0 32 32"><path fill-rule="evenodd" d="M20 1.500c6 0 9.500 3.600 9.500 9 0 6.500-5.500 11.500-11.700 11.500-1 0-2-.1-2.800-.4L6.300 30.300 2.600 26.700l7.600-8.500c-.4-1-.6-2-.6-3.100C9.600 8 14 1.500 20 1.500zm0 2.700c-4.300 0-7.700 5-7.700 10.700 0 3 2 4.600 5.300 4.600 4.700 0 9.200-3.800 9.200-9 0-4-2.600-6.300-6.800-6.300zM16 7l9 9-1.500 1.500-9-9zm4.500-1.500 6 6L25 13l-6-6z"/><circle cx="27" cy="26.500" r="3.300"/></svg>',
 bd:'<svg viewBox="0 0 32 32"><path d="M10.500 20.500 21.500 31c-3.700 1.700-8 .9-10.600-1.700C8 26.600 7.700 23.400 10.500 20.500zM11.500 19 16 1.500l3.500 1-3 13.200L22 3.400l3.300 1.700-6.200 12 8.300-9.500 2.500 2.700-9.200 8.700 9.300-4.700 1.200 3.500L22.500 29z"/></svg>',
 coin:'',snd:'<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5.500v17L7 15H3zm12.500-2.300a6 6 0 0 1 0 10.600zm0-3.700A9.500 9.500 0 0 1 21.500 12a9.500 9.500 0 0 1-6 9v-2.200a7.500 7.500 0 0 0 0-13.600z"/></svg>'};
const cls=(e,c,v)=>e.classList.toggle(c,!!v);
const HD={k:'',sT:0,hT:0,cT:0,
 init(){$('fir').firstChild.textContent=L('Fire')},
 names(a,b){this.nm=[a,b];this.k=''},
 // the plate with the score
 score(M){const s=M.sc,t=scoreTxt(M),K=M.K,k=[t,s.g,s.s,s.srv,this.nm].join();if(k===this.k)return;const was=this.t0||['',''];this.k=k;let r='';for(let i=0;i<2;i++){r+=`<div class="r${s.srv===i?' sv':''}${i?' o':''}"><i></i><b>${esc(this.nm[i])}</b>${M.cfg.sets>1?`<u>${s.s[i]}</u>`:''}${K==='tn'?`<u>${s.g[i]}</u>`:''}<u class="p x${was[i]!==''&&was[i]!==t[i]&&t[i]!=='0'?' up':''}">${t[i]}</u></div>`}$('sb').innerHTML=r;this.t0=t;screenDraw(VW.names[0],VW.names[1],t,VW.ttl)},
 // short words over the court
 call(t,c,l){const e=$('cal'),d=document.createElement('div');d.className=c||'';d.textContent=t;if(l)d.style.animationDuration=l+'s';while(e.children.length>1)e.firstChild.remove();e.appendChild(d);d.onanimationend=()=>d.remove()},
 speed(v){const e=$('spd');e.innerHTML=Math.round(v)+'<small>'+L('km/h')+'</small>';cls(e,'top',v>this.top);this.top=Math.max(this.top||0,v);cls(e,'on',1);this.sT=1.4},
 fire(k){const e=$('fir');if(this.fk===k)return;this.fk=k;e.lastChild.firstChild.style.width=Math.round(k*100)+'%';const on=k>=1;if(on!==this.fo){this.fo=on;cls(e,'on',on);e.firstChild.textContent=on?L('Strong shot = fire'):L('Fire');if(on)SFX.star(1)}},
 // one thin line at the bottom; every hint at most twice in a life
 hint(id,t,s,force){if(!force){const n=save.hn[id]|0;if(n>=2||this.hT>0)return false;save.hn[id]=n+1;sv()}const e=$('hint');e.textContent=t;cls(e,'on',1);this.hT=s||4;this.hi=id;return true},
 unhint(id){if(!id||this.hi===id){this.hT=0;cls($('hint'),'on',0)}},
 link(){const e=$('lnk'),on=LNK.on();cls(e,'hidden',!LNK.used);if(LNK.used){cls(e,'off',!on);e.innerHTML=IC.phone+(LNK.w[0]&&LNK.w[0].direct?'':'')}},
 upd(dt){if(this.sT>0&&(this.sT-=dt)<=0)cls($('spd'),'on',0);if(this.hT>0&&(this.hT-=dt)<=0)cls($('hint'),'on',0)},
 clear(){$('cal').innerHTML='';cls($('spd'),'on',0);cls($('hint'),'on',0);this.sT=this.hT=0;this.top=0;this.k='';this.t0=null;this.fk=-1;this.fo=null;cls($('rep'),'hidden',1);$('emo').textContent=''}};
