// ================= JOURNEY: 6 worlds x 10 levels =================
// world: the material, what is new there, the guardian
const WRL=[{m:'wood',n:'Old Workshop',b:'Grumbark'},{m:'crystal',n:'Crystal Cave',b:'Prisma'},{m:'stone',n:'Black Temple',b:'Obsidian King'},{m:'ice',n:'Frozen Gate',b:'Frostmaw'},{m:'marble',n:'Marble Hall',b:'Titan'},{m:'lava',n:'Heart of Fire',b:'Magmar'}];
// goals: lines n | gems n (all of them) | dig n rows of old stone | iron n | hold n seconds while the floor rises | empty (every old stone) | boss life
// o: s speed level, fill = rows of old stone at the start, gem/iron/bomb = how many of them, rise = seconds between two rows from below, dark = only the light of your stone, ex = our own extra shapes, tm = seconds
const JL=[
 [['lines',8,{}],['gems',3,{fill:3}],['lines',12,{s:2}],['dig',8,{s:2,bomb:.04}],['gems',5,{fill:5,s:2}],['iron',4,{fill:3,s:2}],['hold',60,{rise:14,s:2}],['empty',0,{fill:6,s:2,bomb:.05}],['gems',7,{fill:7,s:3}],['boss',18,{s:3}]],
 [['lines',14,{s:3,ex:[7,8]}],['gems',6,{fill:5,s:3,bomb:.07}],['dig',12,{s:3,bomb:.05}],['iron',7,{fill:5,s:3}],['lines',16,{s:4,ex:[9,10]}],['hold',75,{rise:12,s:3}],['gems',9,{fill:8,s:3}],['empty',0,{fill:8,s:4,bomb:.07}],['iron',10,{fill:6,s:4,ex:[8]}],['boss',26,{s:4}]],
 [['lines',14,{s:4,dark:1}],['gems',7,{fill:6,s:4,dark:1}],['iron',11,{fill:7,s:4}],['dig',16,{s:4,bomb:.05,iron:.03}],['lines',18,{s:5,fill:4}],['hold',80,{rise:11,s:4,dark:1}],['gems',10,{fill:8,s:5,bomb:.04}],['empty',0,{fill:8,s:5,iron:.05}],['iron',13,{fill:7,s:5,dark:1}],['boss',32,{s:5}]],
 [['lines',18,{s:5,rise:16}],['gems',9,{fill:7,s:5,rise:22}],['dig',14,{s:5,bomb:.06,rise:26}],['hold',90,{rise:9.5,s:5}],['iron',13,{fill:7,s:5,rise:26}],['lines',20,{s:6,rise:15,ex:[7,8]}],['empty',0,{fill:9,s:5,bomb:.06}],['gems',12,{fill:9,s:6,rise:24}],['hold',100,{rise:9,s:6}],['boss',38,{s:6}]],
 [['lines',18,{s:6,ex:[11,13]}],['gems',11,{fill:8,s:6}],['iron',14,{fill:8,s:6}],['lines',22,{s:7,fill:5,ex:[10,12]}],['dig',16,{s:6,iron:.05,bomb:.04}],['hold',100,{rise:9,s:6,dark:1}],['empty',0,{fill:9,s:6,iron:.03,bomb:.05}],['gems',14,{fill:10,s:7}],['iron',18,{fill:10,s:7,ex:[8,9]}],['boss',44,{s:7}]],
 [['lines',22,{s:7,rise:14}],['gems',13,{fill:9,s:7,bomb:.07,rise:24}],['dig',20,{s:7,bomb:.08}],['hold',110,{rise:8,s:7}],['iron',16,{fill:8,s:7,bomb:.05}],['lines',25,{s:8,dark:1,rise:18}],['empty',0,{fill:11,s:7,bomb:.07}],['gems',14,{fill:9,s:8,ex:[9,10]}],['hold',120,{rise:7.5,s:8,bomb:.05}],['boss',54,{s:8}]]];
// stones used by a calm player (measured with stand-ins, tools/dropstone/t/road.js): three stars at 1.0, two at 1.5
const PAR=[27,2,36,40,13,9,30,26,20,37,48,15,36,21,50,39,20,26,24,54,41,26,53,109,45,41,53,56,44,66,53,27,109,52,65,64,62,36,57,81,56,27,96,59,180,53,82,29,96,85,62,44,214,65,150,73,73,27,78,99];/*PAR*/
function lvInfo(n){n=clamp(n,0,59);const w=n/10|0,i=n%10,[g,k,o]=JL[w][i];return Object.assign({n,w,i,g,k,par:PAR[n]||60,boss:g==='boss'},o)}
// what the guardians do: every `ev` stones one of these
const BOS=[{ev:9,a:['row','row','iron']},{ev:8,a:['row','odd','iron','row']},{ev:8,a:['dark','row','iron','row2']},{ev:7,a:['row','iron','row2','odd']},{ev:7,a:['row2','iron','dark','odd']},{ev:7,a:['row2','iron','odd','row2','dark']}];
const HIT=[0,1,3,5,8];
class Trip{
 constructor(I,o){this.I=I;o=o||{};this.ease=o.ease||0;/* kinder after losses */const W=this.W=new Well({mode:'trip',seed:o.seed||(1+rnd()*1e9|0),lv:I.s||1,spd:0,extra:I.ex,pow:o.pow==null?-1:o.pow,step:10});this.won=0;this.dug=0;this.rt=(I.rise||0)*1.1;this.time=0;this.dark=I.dark?1:0;const e=Math.pow(.86,this.ease);
  if(this.ease)W.o.g0=grav(I.s||1)*(1+.12*this.ease);
  if(I.g==='dig'){this.rows=Math.max(5,Math.round(I.k*e));this.need=this.rows;this.push(Math.min(this.rows,I.w<2?9:I.w<3?8:6))}
  else if(I.fill)this.push(Math.max(2,Math.round(I.fill*(this.ease?e:1))));
  if(I.g==='gems')this.need=this.sow(1,Math.max(2,Math.round(I.k*e)));else if(I.g==='iron')this.need=this.sow(2,Math.max(2,Math.round(I.k*e)));else if(I.g==='empty')this.need=this.olds();else if(I.g==='lines')this.need=Math.max(5,Math.round(I.k*e));else if(I.g==='hold')this.need=Math.round(I.k*(this.ease?.9:1));
  if(I.boss){const B=BOS[I.w];this.hpm=this.hp=this.need=Math.round(I.k*e);this.ev=B.ev+this.ease;this.cd=this.ev+2;this.ba=B.a;this.bi=0;this.next=B.a[0]}}
 olds(){let n=0;for(const r of this.W.g)for(const c of r)if(c&&c.old)n++;return n}
 push(n){const W=this.W,I=this.I;const b=W.g.map(r=>r);W.rise(n,-1,{iron:I.iron,bomb:I.bomb});for(let y=0;y<n;y++)for(const c of W.g[y])if(c)c.old=1;/* never two holes in one row at the start, but the upper rows are looser */if(!this.time&&n>3)for(let y=n-2;y<n;y++)for(let k=0;k<2;k++){const x=W.Rg()*BW|0,c=W.g[y][x];if(c&&!c.t){W.g[y][x]=null;W.cut([{x,y}])}}}
 sow(t,n){const W=this.W,L=[];W.g.forEach((r,y)=>r.forEach((c,x)=>{if(c&&!c.t)L.push([x,y,c])}));let k=0;while(k<n&&L.length){const[x,y,c]=L.splice(W.Rg()*L.length|0,1)[0];if(L.length>n*2&&W.g[y].filter(q=>q&&q.t===t).length>=(n>12?3:2))continue;c.t=t;c.m=0;W.cut([{x,y}]);k++}return k}
 // how far: 0..1 and the number to show
 get left(){const I=this.I,W=this.W;return I.g==='lines'?this.need-W.lines:I.g==='gems'?W.left(1):I.g==='iron'?W.left(2):I.g==='empty'?this.olds():I.g==='dig'?this.need-this.dug:I.g==='hold'?Math.ceil(this.need-this.time):this.hp}
 on(e){const W=this.W,I=this.I;if(e.k==='clear'){if(I.g==='dig'){for(const y of e.F)if(e.c.concat(e.iron).some(q=>q.y===y&&q.c.old))this.dug++}if(I.boss&&this.hp>0){const d=(HIT[Math.min(e.n,4)]+(e.tw?2:0)+(e.combo>0?1:0)+(e.boom.length?1:0)+(e.cas?1:0));this.hit(d)}}
  if(e.k==='smash'&&I.boss&&e.c.length>2)this.hit(2);if(e.k==='fall'&&I.g==='dig'){const o=W.g.filter(r=>r.some(c=>c&&c.old)).length,rest=this.need-this.dug-o,n=Math.min(rest,(I.w<2?8:I.w<3?7:5)-o);if(n>0){this.push(n);W.em('rise',{n})}}
  if((e.k==='lock'||e.k==='sand')&&I.boss&&this.hp>0&&--this.cd<=0){this.cd=this.ev;this.cast(this.next);this.bi++;this.next=this.ba[this.bi%this.ba.length]}}
 hit(d){this.hp=Math.max(0,this.hp-d);this.W.em('hurt',{d,hp:this.hp})}
 cast(a){const W=this.W;W.em('cast',{a});if(a==='row'||a==='row2')W.in.push({n:a==='row'?1:2,hole:-1});else if(a==='odd'){W.q.splice(1,0,{s:[11,12,13][W.Rg()*3|0],sd:W.Rg(),sp:-1})}else if(a==='dark')this.dt=9;else if(a==='iron'){const L=[];for(let x=0;x<BW;x++)for(let y=BT-1;y>=0;y--)if(W.g[y][x]){if(!W.g[y][x].t)L.push([x,y]);break}for(let k=0;k<2&&L.length;k++){const[x,y]=L.splice(W.Rg()*L.length|0,1)[0],c=W.g[y][x];c.t=2;c.m=0;W.cut([{x,y}]);W.em('petrify',{x,y})}}}
 step(dt){const W=this.W,I=this.I;if(this.won||W.dead)return;this.time+=dt*(W.slow>0?.35:1);if(this.dt>0)this.dt-=dt;if(I.rise&&!W.clr&&this.time>1){this.rt-=dt*(W.slow>0?.3:1);if(this.rt<=0&&!W.p){}if(this.rt<=0){this.rt=I.rise*(1+.12*this.ease);W.rise(1,-1,{bomb:I.bomb});W.em('rise',{n:1})}}
  if(this.left<=0&&!W.clr){this.won=1;W.won=1;const n=W.n,p=this.I.par;this.stars=I.g==='hold'?(W.lines>=p?3:W.lines>=p*.6?2:1):n<=p?3:n<=p*1.5?2:1;W.em('won',{stars:this.stars})}}
}
