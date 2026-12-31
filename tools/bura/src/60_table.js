// ================= THE GAME ON THE SCREEN =================
const E=window.BURAE,U={};['hud','plates','stat','tbar','acts','coin','bemo','emo','pick','pop','feed','cnt','spl','pausep','bmenu'].forEach(i=>U[i]=$(i));
// my = cards in my hand, tr = the sets on the table, won = the piles of won cards, sel = my picked cards
const G={on:false,v:null,me:0,n:0,H:3,T:null,net:false,Q:[],hold:0,P:[],hands:[],my:[],deck:[],tc:null,tr:[],best:-1,won:[],show:[],turn:-1,lead:0,trump:0,stake:1,left:0,full:15,sel:[],use:new Set,ask:'',combo:'',open:0,kn:{v:0,m:0},paused:false,clock:0,cfg:null,ph:'',over:null,dn:0,les:null};
const dsp=i=>(i-(G.me<0?0:G.me)+G.n)%G.n,isMe=i=>i===G.me,man=i=>G.P[i]&&G.P[i].man,HP=new T3.Vector3(),V3=()=>new T3.Vector3(),kozel=()=>G.v&&G.v.o.mode==='kozel';
const side=i=>G.v&&G.v.o.team?i%2:i,friend=i=>G.me>=0&&side(i)===side(G.me);
// a point near a player: his head, or my place at the bottom of the screen
function headOf(i,o){const m=man(i);if(m)return m.head(o||V3());o=o||V3();return o.set(0,.25,TB+.35)}
const chestOf=(i,o)=>{const m=man(i);if(m)return m.g.localToWorld((o||V3()).set(0,.35,.25));return (o||V3()).set(0,.2,TB+.25)};
const EUL=(x,y,z)=>new T3.Quaternion().setFromEuler(new T3.Euler(x,y,z)),FUP=r=>EUL(-PI/2,0,r||0),FDN=r=>EUL(PI/2,0,PI+(r||0));
function clearTable(){for(const p of G.P)if(p.man)p.man.kill();CARDS=[];FX.length=0;for(const f of FLY)SC.remove(f.m);FLY.length=0;JOB.length=0;Object.assign(G,{P:[],hands:[],my:[],deck:[],tc:null,tr:[],best:-1,won:[],show:[],Q:[],hold:0,turn:-1,over:null,sel:[],ask:'',combo:'',open:0,les:null,drag:null,cur:null,sum:null});G.use.clear();U.plates.innerHTML='';U.spl.innerHTML='';hidePick();U.pop.innerHTML='';U.feed.innerHTML='';U.cnt.className=''}
// v = the first view of the table
function openTable(v,o){clearTable();G.v=v;G.me=v.me;G.n=v.n;G.H=v.H;G.on=true;G.net=!!o.net;G.cfg=o;G.paused=false;G.full=v.o.turn;G.trump=v.trump;G.stake=v.stake;G.ph=v.ph;setPlace(o.place,o.cloth);layoutTable(G.n);const B=G.me<0?0:G.me;
 v.P.forEach((p,i)=>{const d=dsp(i),q={i,nm:p.nm,h:p.h,b:bkCell(p.b),man:null,g:p.g,sc:p.sc};if(d>0){const s=SEATS[d-1];q.man=new Person(HERO[p.h]?p.h:'goat');q.man.g.position.copy(s.p);q.man.g.quaternion.copy(s.q);q.man.g.scale.setScalar(s.s);q.s=s.s}G.P[i]=q;G.hands[i]=[];G.won[i]=[];
  if(d>0){const e=document.createElement('div');e.className='pl';e.innerHTML=`<i class="rg"></i><b></b><u></u>`;e.onclick=()=>tapMan(i);U.plates.appendChild(e);q.el=e;q.sb=e.querySelector('u');q.rg=e.querySelector('.rg')}namePl(i)});
 G.myBack=G.P[B].b;syncAll(v);U.hud.classList.add('on');U.plates.className=G.n>4?'many':'';hudFit();SHD=2;
 // the cards wait (3 s at most) until everybody sits at the table, then everything is drawn once: nothing stops later
 const k=G.ldk=(G.ldk||0)+1,ok=()=>{if(G.ldk===k)G.ld=0};G.ld=1;warm3D(null,ok)}
function warm3D(wait,ok){if(!window.PR_prep){ok();return}const ms=THRW.map(n=>thing(n));for(const m of ms){m.scale.setScalar(.01);SC.add(m)}const l=new T3.Mesh(loserGeo(),PMAT);l.scale.setScalar(.01);SC.add(l);ms.push(l);SHD=2;PR_prep({wait,pre:THRW.map(n=>()=>thPic(n)),scene:SC,draw:()=>renderFrame(),small:()=>[POST&&POST.s],RD,lang:lang(),name:'BURA CLUB',color:'#e9bd5b',q:QUAL,setQ:setQ_,done(){for(const m of ms)SC.remove(m);SHD=2;ok()}})}
function namePl(i){const q=G.P[i];if(!q||!q.el)return;const p=G.v.P[i];q.el.querySelector('b').textContent=q.nm;q.el.classList.toggle('bot',!!p.bot);q.el.classList.toggle('fr',!!G.v.o.team&&friend(i));scorePl(i)}
// bura: a dot for every deal won; burkozel: penalty points of 12
const pips=(k,to)=>Array.from({length:to},(_,j)=>`<i class="${j<k?'on':''}"></i>`).join(''),scoreH=i=>{const o=G.v.o,s=G.P[i].sc|0;return o.mode==='kozel'?`<em>${s}/${o.to}</em>`:pips(s,o.to)};
function scorePl(i){const q=G.P[i];if(!q||!q.sb)return;const t=scoreH(i);if(q.sh!==t){q.sh=t;q.sb.innerHTML=t}q.el.classList.toggle('bad',kozel()&&(q.sc|0)>=G.v.o.to*.6)}
function swapHero(i,m){const q=G.P[i];if(!q)return;q.nm=m.name;q.h=m.hero;q.b=bkCell(m.back);if(q.man){const o=q.man,n=new Person(HERO[m.hero]?m.hero:'goat');n.g.position.copy(o.g.position);n.g.quaternion.copy(o.g.quaternion);n.g.scale.copy(o.g.scale);o.kill();q.man=n;n.do('wave')}namePl(i);SHD=2}
// ---- where cards lie
const TLA=.38,TLQ=new T3.Quaternion().setFromAxisAngle(new T3.Vector3(1,0,0),TLA),TUP=FUP().premultiply(TLQ),TDN=FDN().premultiply(TLQ);
// card i of k in the set of player p. The sets lean to me: easy to read from a low camera
function slot(c,p,i,k,dn){const d=dsp(p),s=RING.s;let x,z;if(G.n===2){const q=RING.sx||0;x=RING.x+(d?-q:q);z=RING.z+(d?-1:1)*RING.b}else{const a=d?SEATS[d-1].a:PI/2;x=RING.x+cos(a)*RING.a;z=RING.z+sin(a)*RING.b}const g=k>1?Math.min(RING.gap,(RING.mw||.62)/(k-1)):0;x+=(i-(k-1)/2)*g;const cr=c.crk==null?(c.crk=(rnd()-.5)*.09):c.crk;return c.to(V1.set(x,.014+i*.013+sin(TLA)*CH_*s*.5,z+i*.004),EUL(0,cr,0).multiply(dn?TDN:TUP),s)}
const pileN=n=>Math.min(12,Math.ceil(n/3));
function deckLook(n){G.dn=n;const k=n>1?pileN(n-1):0;while(G.deck.length<k){const c=new Card(null,G.myBack);c.sh=G.deck.length<1?1:0;const j=G.deck.length;c.to(V1.set(DECK.x+(rnd()-.5)*.012,.018+j*.0125,DECK.z+(rnd()-.5)*.012).clone(),FDN((rnd()-.5)*.05),CSC).snap();G.deck.push(c)}while(G.deck.length>k)dropCard(G.deck.pop());if(n<1&&G.tc){dropCard(G.tc);G.tc=null}}
const deckTop=o=>(o||V3()).set(DECK.x,.03+G.deck.length*.0125,DECK.z);
// the open trump lies half under the deck
function tcGoal(c){const f=HAND.port&&G.n>2;return f?c.to(V1.set(DECK.x,.006,DECK.z+CH_*CSC*.44),FUP(),CSC):c.to(V1.set(DECK.x+CH_*CSC*.42,.006,DECK.z),FUP(-PI/2),CSC)}
function setTc(v,snap){if(v.dn>0&&v.tc>=0){if(!G.tc){G.tc=new Card(v.tc,G.myBack);G.tc.sh=1}G.tc.f=v.tc;tcGoal(G.tc);if(snap)G.tc.snap()}else if(G.tc){dropCard(G.tc);G.tc=null}}
function wonPos(p,j,o){const d=dsp(p),a=d?SEATS[d-1].a:PI/2,f=d?G.n===2?.52:(a>PI*1.5?.36:-.36):HAND.port?-.72:-.62;seP(a+(d&&!HAND.port&&G.n===2?.95:f),TA*.80,TB*.80,o);o.y=.008+j*.011;return o}
function wonGoal(c,p,j){wonPos(p,j,V1);if(c.crk==null)c.crk=(rnd()-.5)*.5;return c.to(V1,FDN(c.crk+(dsp(p)?SEATS[dsp(p)-1].a+PI/2:0)),CSC*.62)}
function wonLook(p,n){const h=G.won[p],k=Math.min(8,Math.ceil(n/2));while(h.length>k)dropCard(h.shift());h.forEach((c,j)=>wonGoal(c,p,j));while(h.length<k){const c=new Card(null,G.myBack);c.sh=1;wonGoal(c,p,h.length).snap();h.push(c)}}
function newBack(i){const c=new Card(null,G.myBack);deckTop(c.p);c.q.copy(FDN());c.s=CSC;c.sh=1;return c}
// put everything as the view says, without animation
function syncAll(v){for(const l of[G.my,G.deck,G.show,...G.hands,...G.won,...G.tr.map(t=>t.cs)])for(const c of l)dropCard(c);if(G.tc)dropCard(G.tc);G.tc=null;G.my=[];G.deck=[];G.show=[];G.tr=[];G.hands=G.P.map(()=>[]);G.won=G.P.map(()=>[]);deckLook(v.dn);setTc(v,1);v.P.forEach((p,i)=>{if(!isMe(i))for(let k=0;k<p.n;k++)G.hands[i].push(newBack(i));wonLook(i,p.g)});for(const a of v.hand)addMine(a,true);for(const t of v.tr)layTrick(t,1);applyV(v)}
function layTrick(t,snap){const o={p:t.p,d:t.d,c:t.c.slice(),cs:[]};t.c.forEach((a,i)=>{const hid=t.d&&G.v.o.dark||a<0,c=new Card(hid?null:a,G.myBack);c.sh=1;c.dg=t.d?.45:0;slot(c,t.p,i,t.c.length,hid);if(snap)c.snap();o.cs.push(c)});G.tr.push(o);return o}
function addMine(a,snap){const c=new Card(a,G.myBack);c.id=c.a=a;c.own=1;if(!snap){deckTop(c.p);c.q.copy(FDN());c.s=CSC;c.toLoc()}else{c.loc=1;c.p.set(0,-HAND.hh*1.6,-1);c.s=HAND.s}G.my.push(c);sortMine();return c}
function sortMine(){const k=a=>(E.S(a)===G.trump?9:E.S(a))*10+E.R(a);G.my.sort((x,y)=>k(x.a)-k(y.a))}
// ---- what may I do with my cards (the same rules as in the engine)
const FT=()=>({H:G.H,trump:G.trump,o:G.v.o}),handIds=()=>G.my.map(c=>c.a),selIds=()=>G.sel.map(c=>c.a),need=()=>G.tr.length?G.tr[0].cs.length:0,bestIds=()=>G.best>=0&&G.tr[G.best]?G.tr[G.best].c:null;
const myTurn=()=>G.on&&G.turn===G.me&&G.ph==='play'&&!G.over&&!G.show.length;
const selOK=()=>{const s=selIds(),k=need();if(!s.length)return'';if(!k)return E.canLead(FT(),handIds(),s)?'lead':'';if(s.length!==k)return'';return E.beats(s,bestIds(),G.trump)?'beat':'drop'};
// cards that can help to beat the best set: they glow
function useful(){G.use.clear();if(!myTurn())return;const k=need(),B=bestIds();if(G.les&&G.les.only){for(const a of G.les.only)G.use.add(a);return}if(!k||!B)return;for(const a of E.choose(handIds(),k))if(E.beats(a,B,G.trump))for(const c of a)G.use.add(c)}
// ---- my cards, in the space of the camera
const HQ=new T3.Quaternion(),HE=new T3.Euler();
function layHand(){const n=G.my.length;if(!n)return;const s0=HAND.s,W=HAND.hw*2*(HAND.port?.95:.52),s=s0,cw=CW*s,ch=CH_*s,mine=myTurn(),el=HAND.port?.62:.36,sp=n>1?Math.min(cw*(HAND.port?.94:.96),(W-cw)/(n-1)):0,ls=!need()&&G.sel.length?E.S(G.sel[0].a):-1;
 G.my.forEach((c,k)=>{c.ix=k;if(c.fl&&c.fl.keep)return;const x=k-(n-1)/2,sel=G.sel.includes(c),us=G.use.has(c.a),cu=G.cur===c&&!TOUCH;let px=x*sp,y=-HAND.hh+ch*el-x*x*sp*sp*(HAND.port?.16:.2)*(1/s0)*.2+(sel?ch*.24:us?ch*.07:0)+(cu?ch*.04:0),z=-1+k*.0032+(sel?.05:0);HE.set(-.06,0,-x*sp*(HAND.port?.20:.13)/(s0*2));if(sel)HE.z*=.4;HQ.setFromEuler(HE);if(G.drag&&sel){const j=G.sel.indexOf(c)-(G.sel.length-1)/2;px=G.drag.x+j*cw*.6;y=G.drag.y;z=-.93+j*.004}c.gp.set(px,y,z);c.gq.copy(HQ);c.gs=s*(sel?1.05:1);c.k=sel?22:13;c.dg=mine&&!sel&&(ls>=0&&E.S(c.a)!==ls&&!G.sel.includes(c)||G.les&&G.les.only&&!us)?.55:0;c.gg=sel?1:mine&&us?.42+.2*sin(rt*4.5):0})}
// ---- fans of the others
const AX_=new T3.Vector3(1,0,0);function fanIt(m,h,open){const n=h.length,sc=m.g.scale.x,vis=Math.min(n,13);if(!n)return;m.grip(HP);const sp=Math.min(.23,1.35/vis),wd=Math.min(.085,.46/vis);for(let i=0;i<n;i++){const c=h[i];if(c.fl&&c.fl.keep)continue;c.hid=i>=vis&&!c.fl;const k=Math.min(i,vis-1)-(vis-1)/2;HE.set(-.28,open?PI:0,-k*sp*(open?-1:1));c.gq.setFromEuler(HE).premultiply(m.g.quaternion);c.gp.copy(V1.set(k*wd*(open?-1:1),-abs(k*k)*.0035*(13/Math.max(vis,6)),i*.0058).applyAxisAngle(AX_,-.28).add(V2.set(0,.12,.03+(open?.08:0))).multiplyScalar(sc).applyQuaternion(m.g.quaternion)).add(HP);c.gs=.46*sc*(open?1.15:1);c.k=20}}
function layMen(){for(const q of G.P)if(q.man)fanIt(q.man,G.hands[q.i],!!G.over)}
