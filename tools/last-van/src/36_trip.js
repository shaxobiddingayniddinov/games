// ================= THE JOURNEY: six lands, five roads in each, then the road goes on =================
// mu dr = grip and drag of the floors (gravel, sand, steppe, mud), fk = how much faster the fire dies, pool = pieces of road, ev = what can happen
const LANDS_=[
 {id:'gold',n:'Golden Hills',mu:[1.05,.78,.95,.5],dr:[0,.10,.03,.26],fk:1,a:'pass',pool:['foot','steppe','wash','ford','steppe','gap','climb','gorge'],ev:['goat','rock','tree'],or:['crate','crate','crate','pot','rug','melon','melon','chili'],mk:['melon','pot','rug','chili','hay'],tw:['Oltinsoy','Tutzor','Chinorli','Sarbon','Kuhna Darvoza']},
 {id:'sand',n:'Red Sands',mu:[1.05,.74,.92,.5],dr:[0,.12,.05,.26],fk:.92,hot:1.35,a:'dunes',pool:['dunes','wash','mesa','dunes','serp','gap','gorge','oasis'],ev:['gust','crow','rock','goat'],or:['ice','ice','rug','tea','pot','melon','salt','crate'],mk:['ice','tea','rug','melon','rocket'],tw:['Uch Quduq','Shamolli','Tuya Bozor','Qumli','Qizil Qala']},
 {id:'rain',n:'Green Valley',mu:[.92,.7,.82,.44],dr:[0,.1,.05,.30],fk:1.30,wet:1,a:'wood',pool:['wood','ford','mud','wood','climb','gap','mud','ford'],ev:['tree','tree','goat','crow','rock'],or:['tea','tea','crate','silk','oil','melon','pot'],mk:['tea','silk','oil','crate','hay'],tw:['Arpasoy','Kukbel','Suvli','Archazor','Yashil Shahar']},
 {id:'snow',n:'White Pass',mu:[.86,.60,.84,.27],dr:[0,.17,.05,0],fk:1.42,a:'climb',pool:['drift','ice','gorge','serp','climb','ice','gap','ridge'],ev:['rock','tree','gust','crow'],or:['oil','oil','crate','lamp','rug','tea','lamp'],mk:['oil','lamp','rug','tea','hay'],tw:['Qorli','Muzdara','Burgut Uya','Ayozkent','Oq Darvoza']},
 {id:'salt',n:'Moon Salt',mu:[1.05,.8,.95,.42],dr:[0,.1,.02,.16],fk:1.05,night:1,bolt:1,a:'flat',pool:['flat','brine','flat','serp','mesa','flat','gap','wash'],ev:['crow','bolt','goat','gust','bolt'],or:['salt','salt','lamp','statue','silk','oil','lamp'],mk:['salt','statue','lamp','silk','rocket'],tw:['Tuzkon','Yulduzli','Oy Qala','Shurkul','Kumush Shahar']},
 {id:'sea',n:'Sea Road',mu:[1.0,.76,.92,.46],dr:[0,.10,.04,.24],fk:1.1,sea:1,bolt:1,a:'coast',pool:['coast','beach','coast','serp','coast','gap','beach','climb'],ev:['gust','rock','crow','tree','bolt','goat'],or:['statue','silk','lamp','pot','tea','rug','rocket'],mk:['silk','statue','lamp','pot','rocket'],tw:['Qoyali','Chayka','Mayoq','Yelkanli','Katta Port']}];
const LEGN=30;
// one road of the journey. w = wild road: shorter, harder, pays more
const LEGC={};
function legOf(n,w){const key=n+(w?'w':'');if(LEGC[key])return LEGC[key];const far=n>=LEGN,r0=rng(n*131+17),ri=far?Math.floor(r0()*6):n/5|0,R=LANDS_[ri],i=far?n%5:n%5,day=n>=1000,d=day?.75:Math.min(1.25,n/29);if(n===0&&!w)return LEGC[key]={n,w:0,ri,R,i,d:0,seed:5,plan:['pass','foot','steppe','wash','ford','steppe','gap','climb','town'],ev:[],storm:300,sk:1,rate:1};
 const r=rng(n*977+(w?541:0)+31),N=w?6:7,pl=[R.a];let last=R.a,gaps=0;const need=R.pool.slice();while(pl.length<N){let k=need.length&&r()<.75?need.splice(r()*need.length|0,1)[0]:pick2(R.pool,r);if(k===last||k==='gap'&&(gaps||pl.length<2))continue;if(k==='gap')gaps=1;pl.push(k);last=k}if((w||d>.3)&&!gaps&&R.pool.includes('gap'))pl[3+(r()*2|0)]='gap';pl.push('town');
 const ne=Math.round(1+Math.min(4,d*4.2)+(w?1.6:0)),ev=[],bag=[];for(let q=0;q<ne;q++){if(!bag.length)bag.push(...R.ev.slice(0,clamp(i+2+(far?3:0),2,9)));ev.push(bag.splice(r()*bag.length|0,1)[0])}
 return LEGC[key]={n,w:w?1:0,ri,R,i,d,seed:5+n*37+(w?500:0),plan:pl,ev,storm:Math.round(lerp(300,120,Math.min(1,d))*(w?.7:1)),sk:lerp(1,1.30,Math.min(1,d))*(w?1.07:1),day:day?1:0,rate:(1+(day?14:Math.min(n,44))*.045)*(w?1.45:1)}}
const pick2=(a,r)=>a[r()*a.length|0];
const dayN=()=>1000+Math.floor((Date.now()+5*36e5)/864e5)%5000,dailyLeg=()=>legOf(dayN());
// how many friends (or bots) ride along
const crewN=n=>2+(n>=10?1:0)+(n>=20?1:0);
const townOf=n=>n<0?'Bosh Bekat':n<LEGN?LANDS_[n/5|0].tw[n%5]:LANDS_[(n*7)%6].tw[(n*3)%5];
// ---- what people send with us, and what the market has
const PRC={crate:20,melon:8,rug:35,pot:30,chili:25,rocket:40,tea:24,silk:48,oil:42,statue:90,ice:60,lamp:55,salt:16,goat:45,hay:6};
function orderOf(l){if(l.n===0&&!l.w)return null;const r=rng(l.seed*7+3),o=[],want=255;let s=0;while((s<want||o.length<9)&&o.length<13){const k=pick2(l.R.or,r);if(k==='statue'&&o.filter(q=>q==='statue').length>1)continue;o.push(k);s+=PRC[k]}return o}
const vary=(a,b,k)=>{const r=rng(a*61+b*17+k*7+5);r();return r()};
// price of a thing: in the town where we stand (buy) and in the next one (sell)
function market(l){const K=l.R.mk,wt=vary(l.n,l.w,3)*K.length|0;return K.map((k,j)=>{const b=Math.max(2,Math.round(PRC[k]*l.rate/(l.w?1.45:1)*lerp(.55,.80,vary(l.n,j,1)))),s=Math.round(PRC[k]*l.rate*(j===wt?1.65:lerp(.95,1.30,vary(l.n,j,2))));return{k,b,s,hot:j===wt}})}
// ---- the workshop
const UPC=[90,220,460,850,1400],UPL=[
 {k:'boil',i:'van',n:'Boiler',t:'faster on a full fire'},{k:'stove',i:'flame',n:'Stove door',t:'the fire lives longer'},{k:'valve',i:'drop',n:'Safety valve',t:'does not blow up so soon'},{k:'wheel',i:'wheel',n:'Wheels',t:'better grip, nuts hold longer'},
 {k:'rail',i:'gate',n:'High rails',t:'less falls off the bed'},{k:'straw',i:'box',n:'Straw',t:'pots and lamps break less'},{k:'horn',i:'horn',n:'Horn',t:'goats and crows fear it more'},{k:'bed',i:'bed',n:'Bed space',t:'room for more own goods'}];
const upg=k=>save.up[k]|0,slots=()=>4+upg('bed')*2;
const PAINT=[{n:'Turquoise',a:'#17807f',b:'#0f5c60',c:0},{n:'Pomegranate',a:'#a62a2e',b:'#6f1a22',c:300},{n:'Saffron',a:'#d58a1c',b:'#8f5410',c:600},{n:'Night blue',a:'#24437e',b:'#162a55',c:900},{n:'Olive',a:'#5c7032',b:'#3b4a20',c:1200},{n:'Black gold',a:'#25262b',b:'#8a6420',c:2500}];
// what each friend is good at
const PERK={timur:'Fixes things faster',zoe:'Runs faster',marcus:'Strong: heavy goods do not slow him',aziza:'Careful: her goods never break in the hands'};
