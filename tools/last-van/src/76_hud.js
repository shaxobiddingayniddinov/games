// ================= WHAT THE SCREEN SAYS =================
const html=(id,s)=>{const e=$(id);if(e._h!==s){e._h=s;e.innerHTML=s}},cls=(e,c,on)=>{if(!!on!==e.classList.contains(c))e.classList.toggle(c,!!on)};
const HD={mk:[],say:null,sayT:0,hT:0,hk:'',lb:'',gold:-1,wd:0,
 init(){html('rVan',ic('van'));html('rSt',ic('storm'));html('rTw',ic('town'));html('fIc',ic('flame'));html('bPz',ic('pause'));$('gold').firstElementChild.innerHTML=ic('box');for(let i=0;i<9;i++){const d=document.createElement('div');d.className='mk';d.innerHTML='<i></i><u></u>';d.style.display='none';$('mks').appendChild(d);this.mk.push(d)}const s=this.say=document.createElement('div');s.className='sayb';$('mks').appendChild(s);this.words()},
 words(){$('bA').innerHTML='<svg id="bAr" viewBox="0 0 118 118"><circle cx="59" cy="59" r="55" fill="none"/></svg><u id="bAi" style="text-decoration:none"></u><span id="bAt"></span><span class="key">E</span>';this.lb='';this.seat=null},
 // a place in the world -> a place on the screen. [x, y, in front]
 at(p){Y4.copy(p).project(CAM);const f=Y6.copy(p).sub(CAM.position).dot(CAM.getWorldDirection(Y5))>0;return[(Y4.x*.5+.5)*w,(-.5*Y4.y+.5)*h,f]},
 marks(L2){let n=0;for(const q of L2){if(n>=this.mk.length)break;const d=this.mk[n++];let[x,y,f]=this.at(q.p);if(!f){x=w-x;y=h}const mx=34,t0=h>w?150:86,b0=h>w?230:60,ed=x<mx||x>w-mx||y<t0||y>h-b0;x=clamp(x,mx,w-mx);y=clamp(y,t0,h-b0);const bo=Math.sin(rt*5+n)*3;d.style.display='';d.style.transform=`translate(${x.toFixed(1)}px,${(y+bo).toFixed(1)}px)`;const c='mk '+(q.c||'')+(ed?' edge':'');if(d.className!==c)d.className=c;if(d._k!==q.k){d._k=q.k;d.lastElementChild.innerHTML=ic(q.k)}}for(;n<this.mk.length;n++)if(this.mk[n].style.display!=='none')this.mk[n].style.display='none'},
 speak(m,t,d,f){if(!m||this.sayT>.5&&this.sm!==m&&!f)return;this.sm=m;this.sayT=d||2.4;this.say.textContent=L(t);cls(this.say,'on',1);SFX.say()},
 hint(t,d,o){const n=save.hn[t]||0;if(!(o&&o.al)&&n>=2)return;if(this.hk===t&&this.hT>0)return;save.hn[t]=n+1;this.hk=t;this.hT=d||4.2;$('hint').innerHTML=L(t);cls($('hint'),'on',1)},
 hintOff(t){if(!t||this.hk===t){this.hT=0;cls($('hint'),'on',0)}},
 word(t){this.hintOff();const e=$('word');e.classList.remove('on');e.textContent=L(t);void e.offsetWidth;e.classList.add('on')},
 upd(G,me,dt){const V=G.van,T=G.rd,len=T.len-44-G.z0,u=z=>clamp((z-G.z0)/len,0,1)*100;$('rVan').style.left=$('rDone').style.width=u(V.p.z).toFixed(2)+'%';cls($('rSt'),'hidden',!G.storm.on);if(G.storm.on)$('rSt').style.left=u(Math.max(G.z0,G.storm.z)).toFixed(2)+'%';
  const f=V.fire;$('fOff').style.width=(100-clamp(f/1.25,0,1)*100).toFixed(1)+'%';const F=$('fire');cls(F,'low',f<.2&&V.turbo<=0);cls(F,'hot',f>1||V.boil>.05);cls(F,'tb',V.turbo>0);
  // what the goods on the bed are worth now
  if((this.gt=(this.gt||0)-dt)<0){this.gt=.25;let s=0;for(const i of G.it)if(i.cargo&&(i.bed||i.hold&&i.hold.on))s+=i.val;if(s!==this.gold){const g=$('gold');if(this.gold>=0){g.className='';void g.offsetWidth;g.className=s>this.gold?'up':'dn'}this.gold=s;$('gN').textContent=s}}
  if(this.hT>0){this.hT-=dt;if(this.hT<=0)cls($('hint'),'on',0)}
  if(this.sayT>0){this.sayT-=dt;if(this.sayT<=0)cls(this.say,'on',0);else{const v=MV.find(q=>q.m===this.sm);if(v){Y1.copy(v.a.g.position).y+=v.m.seat?2.75:2.35;const[x,y]=this.at(Y1),r=this.say.offsetWidth/2+8;this.say.style.transform=`translate(-50%,-100%) translate(${clamp(x,r,w-r).toFixed(1)}px,${clamp(y,h>w?168:104,h-140).toFixed(1)}px)`}}}
  this.btn(G,me,dt)},
 btn(G,me,dt){const V=G.van,seat=!!me.seat;if(this.seat!==seat){this.seat=seat;$('bJ').innerHTML=ic(seat?'brake':'jump')+`<span>${L(seat?'Brake':'Jump')}</span><span class="key">␣</span>`;$('bW').innerHTML=ic(seat?'bed':'steer')+`<span>${L(seat?'To the bed':'Wheel')}</span><span class="key">F</span>`}
  let k='',t='',c='';const q=seat?{k:'horn'}:me.act&&me.act.k!=='fix'?me.act:G.ctx(me);this.cx=seat?null:q;if(q)[k,t,c]={horn:['horn','Horn','no2'],grab:['hand','Take',''],burn:['flame','Burn',''],throw:['thr','Throw',''],put:['put','Put',''],nut:['wrench','Fix','fix'],gate:['gate','Lift','fix'],puton:['wheel','Mount','fix'],bucket:['drop','Water','cool'],fill:['drop','Water','cool'],cool:['drop','Cool','cool'],splash:['drop','Splash','cool'],saw:['saw','Saw','fix'],shoo:['shoo','Shoo!','']}[q.k]||['hand','Take',''];
  const key=k+t+LG;if(key!==this.lb){this.lb=key;$('bAi').innerHTML=ic(k||'hand');$('bAt').textContent=t?L(t):''}const b=$('bA'),go=GD.go==='a'&&q&&(!GD.gk||GD.gk===q.k);const cn='act '+(k?c:'no')+(go?' go':'')+(IN.a?' dn':'');if(b.className!==cn)b.className=cn;cls($('bW'),'go',GD.go==='w');
  const a=me.act,u=a&&a.held?clamp(a.t/a.T,0,1):0;const r=$('bAr').firstElementChild,o=(346*(1-u)).toFixed(0);if(r._o!==o){r._o=o;r.style.strokeDashoffset=o}}};
// ---- ring around the thing the button would take
let RNG=null;function ringInit(){const g=new T3.RingGeometry(.80,1,36).rotateX(-PI/2);RNG=new T3.Mesh(g,new T3.MeshBasicMaterial({color:'#ffe9a8',transparent:true,opacity:.9,depthWrite:false,fog:false,side:T3.DoubleSide,blending:T3.CustomBlending,blendSrc:T3.SrcAlphaFactor,blendDst:T3.OneMinusSrcAlphaFactor,blendSrcAlpha:T3.ZeroFactor,blendDstAlpha:T3.OneFactor}));RNG.renderOrder=5;RNG.frustumCulled=false;SC.add(RNG)}
function ringUpd(G,k){const c=HD.cx;let s=0;if(c&&c.k==='grab'){const i=c.i;RNG.position.lerpVectors(i.p0,i.p,k);RNG.position.y-=(i.K.s==='c'||i.K.s==='w'?i.K.d[1]:i.K.d[1]||i.K.d[0])*.75;s=(i.K.s==='b'?hyp(i.K.d[0],i.K.d[2]):i.K.d[0])*1.12+.05}else if(c&&(c.k==='nut'||c.k==='puton')){VV.pt(c.w.x*1.12,.05,c.w.z,RNG.position);s=.5}RNG.visible=s>0;if(s){s*=1+.06*Math.sin(rt*7);RNG.scale.set(s,1,s);RNG.quaternion.copy(VV.g.quaternion)}}
// what has to be done now -> signs over the things
const PL=Array.from({length:16},()=>new T3.Vector3());
function jobs(G,me){const V=G.van,o=[],seat=me.seat,add=(k,x,y,z,c)=>{const p=PL[o.length];if(!p)return;VV.pt(x,y,z,p);o.push({k,p,c})};if(G.phz!=='go')return o;const near=!me.on||!seat;
 for(const q of V.W){if(!q.on){if(me.hold&&me.hold.k==='wheel')add('wheel',q.x*1.1,1.15,q.z,'t')}else if(q.nut<.32)add('wrench',q.x*1.1,1.45,q.z,'g')}
 if(V.off)for(const i of G.it)if(i.k==='wheel'&&!i.hold){const p=PL[o.length];if(p){p.copy(i.p).y+=.9;o.push({k:'wheel',p,c:''})}}
 for(const t of G.trk)if(!t.done&&t.z>V.p.z&&t.z-V.p.z<45){const p=PL[o.length];if(p){p.set(t.x,t.y+1.5,t.z);o.push({k:'saw',p,c:'g'})}}
 {let n=0;for(const i of G.it)if(i.bf&&n<2){n++;const p=PL[o.length];if(p){p.copy(i.p).y+=.8;o.push({k:'drop',p,c:'t'})}}}for(const c of G.cr)if(c.k==='crow'&&(c.st==='dive'||c.st==='lift')){const p=PL[o.length];if(p){p.copy(c.p).y+=.5;o.push({k:'shoo',p,c:''})}break}
 if(!V.gate)add('gate',0,1.75,-2.95,'g');if(V.fire>1.0&&!(me.hold&&me.hold.k==='bucket'))add('drop',.80,2.25,.24,'t');
 if(!seat&&me.hold&&me.hold.K.fu>0&&(V.fire<.75||GD.s<4))add('flame',0,2.35,-.1,'');if(!seat&&me.hold&&me.hold.k==='bucket'&&me.hold.full&&V.fire>.8)add('flame',0,2.35,-.1,'t');
 if(!seat&&!me.hold&&V.fire<.42){let b=null,d=1e9;for(const i of G.it)if(i.k==='log'&&!i.hold&&(i.bed||V.sp<2)){const q=i.p.distanceTo(me.w);if(q<d&&q<14){d=q;b=i}}if(b){const p=PL[o.length];p.copy(b.p).y+=.6;o.push({k:'log',p,c:''})}}
 return o}
