// node t/career.js [careers] [days] [skill 0..1] : a whole career without pictures
const fs=require('fs'),vm=require('vm');const PRE=`const PI=Math.PI,abs=Math.abs,hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=u=>u*u*(3-2*u),rng=s=>{let a=s*2654435761>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},pick2=(a,r)=>a[Math.floor(r()*a.length)],rnd=Math.random,plateT=()=>'';`;
vm.runInThisContext(PRE+fs.readFileSync(__dirname+'/../src/36_biz.js','utf8')+'\nconst CARS=[];\n'+fs.readFileSync(__dirname+'/../src/37_tune.js','utf8')+';globalThis.X={TPA,TPK,partP,powP,styOf,tunPlus,mkLot,mkBuyer,offerOf,Deal,valOf,condOf,partCost,tyreCost,paintCost,LVLS,lvOf,SHOP,upC,upMax,places,seen,argV,worth,PRC,likes,TAG,MPK,HID,r5,mkCar,mkSeller}');
const B=X,N=+process.argv[2]||40,DAYS=+process.argv[3]||25,SK=+(process.argv[4]||.6);
function shake(D,n){for(let i=0;i<n&&!D.over;i++){if(D.past&&Math.random()<.6)break;const u=Math.random(),W=D.zw;const e=u<.16+.2*SK?0:u<.40+.45*SK?.6:u<.93?1.4:3;D.x=D.zc+W*e;D.tap()}return D}
const TN=process.env.TUN!=='0';let nT=0,tC=0,tG=0;const tune=(c,S,fit)=>{if(!TN||S.lv<2||c.tn||Math.random()>.7)return;const s=Math.random()*5|0,want=['f','s','b','w','h','a','y'].filter(()=>Math.random()<.8);let v0=B.valOf(c,1),k0=0;for(const k of want){const o=B.TPA[k].o.findIndex(q=>q&&q[1].includes(s));if(o<0)continue;const p=B.partP(c,k);if(S.cash<p*2)break;S.cash-=p;c.sp+=p;k0+=p;c.up[k]=o;fit(11)}if(k0){nT++;tC+=k0;tG+=B.valOf(c,1)-v0;c.tn=1}};
const days=[];for(let q=0;q<N;q++){const S={day:1,cash:2600,x:0,rep:50,lv:0,up:{},cars:[],sid:q*37+5};
 for(let d=1;d<=DAYS;d++){S.day=d;let T=430*1.25,sold=0,prof=0;let L=B.mkLot(d,S.lv,S.sid,'timur',Math.max(1500,S.cash));let bt=0;
  if(d===1){const c=B.mkCar(1,7,.6);L=[{c,s:{ask:1650,lim:1080,pat:6}},...L]}
  const fix=c=>{const R=[];if(c.dirt>.03){c.dirt=0;T-=S.up.jet?14:20}
    if(c.fil.length){c.dn.push(...c.fil.map(()=>({q:.5,f:5,h:1})));c.fil=[];T-=5}
    if(c.dn.length){T-=6+c.dn.length*3;c.dn=[]}
    if(c.ru.length){const k=B.r5(B.paintCost(c)*.25);if(S.cash>k){S.cash-=k;c.sp+=k;c.ru=[];T-=16}}
    for(const k of B.MPK)if(!c.mo[k]){const p=B.partCost(c,k);if(S.cash>p){S.cash-=p;c.sp+=p;c.mo[k]=1;T-=12}}
    for(let i=0;i<4;i++)if(c.wh[i]<.5){const p=B.tyreCost(c);if(S.cash>p){S.cash-=p;c.sp+=p;c.wh[i]=1;T-=4}}
    if(c.age>.4){const p=B.paintCost(c);if(S.cash>p){S.cash-=p;c.sp+=p;c.pd=1;c.age=0;T-=34}}
    const p=B.r5(B.paintCost(c)*.2);if(S.cash>p){S.cash-=p;c.sp+=p;c.sh=1;c.age*=.45;T-=16}};
  const sell=()=>{if(!S.cars.length)return 0;const b=B.mkBuyer(S,Math.random()*1e6|0,['timur']),c=S.cars.slice().sort((p,q)=>B.likes(b,q)-B.likes(b,p))[0];const f=B.offerOf(b,c,S);if(d===1&&!S.x){f.start=B.r5(B.valOf(c)*.86);f.max=B.r5(B.valOf(c)*1.1)}const D=shake(new B.Deal({buy:0,p:f.start,lim:f.max,pat:b.pat,seed:b.s+7,wide:1}),8);T-=28;if(D.over===1)return 0;const cost=c.bt+c.sp;if(D.p<cost*1.02&&S.cars.length<B.places(S))return 0;S.cash+=D.p;prof+=D.p-cost;sold++;S.x+=B.condOf(c)>.93?2:1;S.rep=Math.min(100,S.rep+1);S.lv=B.lvOf(S.x);S.cars.splice(S.cars.indexOf(c),1);return 1};
  while(T>60){let did=0;while(S.cars.length<B.places(S)&&T>120&&L.length){// best car I can pay
     const can=L.filter(q=>q.s.lim*1.08+60<S.cash).sort((p,q)=>(B.valOf(q.c,1)-q.s.lim)-(B.valOf(p.c,1)-p.s.lim)).slice(0,4);if(!can.length)break;const q=can[Math.random()*Math.min(2,can.length)|0];L.splice(L.indexOf(q),1);const D=new B.Deal({buy:1,p:q.s.ask,lim:Math.min(q.s.lim,q.s.ask),pat:q.s.pat,seed:q.c.s+1,wide:1});const sn=B.seen({s:3,eye:.6},q.c).slice(0,4);for(const k of sn)D.arg(k,B.argV(q.c,k));shake(D,8);T-=42;did=1;if(D.over===1||D.p>S.cash)continue;S.cash-=D.p;q.c.bt=D.p;q.c.sp=0;S.cars.push(q.c);T-=S.up.tow?8:35;fix(q.c);tune(q.c,S,t=>T-=t)}
   if(sell())did=1;T-=6;if(!did&&!S.cars.length)break}
  const rent=B.r5(15+S.lv*40+S.lv*S.lv*18);S.cash=Math.max(0,S.cash-rent);
  // buys the things of the office
  for(const k of ['yard','sign','jet','gun','tow','yard','diag'])if(!B.upMax(S,k)&&S.lv>=B.SHOP[k].lv&&B.upC(S,k)<S.cash*.25){S.cash-=B.upC(S,k);S.up[k]=(S.up[k]|0)+1}
  if(!S.cars.length&&S.cash<900)S.cash+=0,S.poor=(S.poor|0)+1,S.cars.push(Object.assign(B.mkCar(1,d*7+q,.8),{bt:0,sp:0}));
  (days[d]=days[d]||[]).push({cash:S.cash,lv:S.lv,sold,prof,x:S.x,poor:S.poor|0,cars:S.cars.length})}}
const med=a=>a.sort((p,q)=>p-q)[a.length>>1];for(let d=1;d<=DAYS;d+=d<8?1:3){const L=days[d];console.log('day',d,'lv',med(L.map(q=>q.lv)),'x',med(L.map(q=>q.x)),'sold',med(L.map(q=>q.sold)),'cash',med(L.map(q=>q.cash)),'profit',med(L.map(q=>q.prof)),'dearest I can meet',B.PRC?Math.max(...Object.values(B.PRC)):'' ,'poor',L.reduce((a,q)=>a+q.poor,0))}

console.log('tuned',nT,'cost',Math.round(tC/nT),'market gain',Math.round(tG/nT));
