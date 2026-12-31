// node tune.js <bura|kozel> <seconds> [seed]: looks for better numbers W of the bots, two players, same deals with changed seats
const E=require('../../../server/bura-engine.js');const mode=process.argv[2]||'bura',SEC=+process.argv[3]||50;const R=E.rng(+process.argv[4]||5);
function deal(a,b,seed){const T=E.create([{id:0,bot:1,lv:2,w:a},{id:1,bot:1,lv:2,w:b}],{mode,to:mode==='bura'?1:4},seed);T.fast=1;T.f0=seed&1;E.startRound(T);let t=0;while(T.ph!=='over'&&t<4e6){t+=60;E.tick(T,t);T.ev=[]}const r=T.res;return mode==='bura'?(r.win===0?1:r.win===1?-1:0):(r.add[1]-r.add[0])/2}
// the same cards twice, seats changed
function duel(a,b,n,s0){let v=0;for(let i=0;i<n;i++){v+=deal(a,b,s0+i)-deal(b,a,s0+i)}return v/(2*n)}
module.exports={duel};
if(require.main===module){let best=E.W[mode].slice(),base=best.slice(),g=0,t0=Date.now(),sd=.35;while(Date.now()-t0<SEC*1000){const c=best.map(v=>R()<.45?v*(1+(R()-.5)*2*sd)+(R()-.5)*.3:v);const s=Math.floor(R()*1e8);if(duel(c,best,40,s)>.05&&duel(c,best,120,s+9999)>.045){best=c;g++}}
console.log(mode,'steps',g,'against the old numbers',duel(best,base,400,777).toFixed(3),JSON.stringify(best.map(v=>+v.toFixed(2))))}
