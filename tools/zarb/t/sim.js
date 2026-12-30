// how long do rounds last and is everything right? node sim.js
const E=require('/home/user/games/server/zarb-engine.js');
function run(n,o,seed,lv=1){const T=E.create(Array.from({length:n},(_,i)=>({id:i,name:'b'+i,bot:1,lv})),o,seed);E.startRound(T);let t=0,bad='';while(T.ph!=='over'&&t<3.6e6){t+=100;E.tick(T,t);if(t%1000===0){const c=E.check(T);if(c){bad=c;break}}const v=E.view(T,0);T.ev=[]}return{t:t/1000,why:T.res&&T.res.why,bad,mv:T.moves}}
const q=(a,p)=>a.slice().sort((x,y)=>x-y)[a.length*p|0];
const d=E.makeDeck('classic',4);console.log('classic deck',d.length);
for(const mode of['classic','chaos','ko'])for(const n of[2,4,6,10])for(const gt of[0,300]){const R=[];for(let i=0;i<60;i++)R.push(run(n,{mode,gt},i*31+7));const t=R.map(r=>r.t);console.log(mode,n,'gt',gt,'median',q(t,.5),'90%',q(t,.9),'max',Math.max(...t),'time',R.filter(r=>r.why==='time').length,'bad',R.filter(r=>r.bad).length,'endless',R.filter(r=>!r.why).length)}
