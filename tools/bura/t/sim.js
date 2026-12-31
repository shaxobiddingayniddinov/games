// node sim.js [matches]: rules hold (no card lost), how strong the bots are, how long a match is
const E=require('../../../server/bura-engine.js');const N=+process.argv[2]||150;
function match(n,o,lv,seed){const T=E.create([...Array(n)].map((_,i)=>({id:i,name:''+i,bot:1,lv:lv[i%lv.length]})),o,seed);T.fast=1;E.startRound(T);let t=0,err='',tr=0,why={};for(let k=0;k<200000;k++){t+=60;E.tick(T,t);if(k%7===0||T.ph==='over'){const c=E.check(T);if(c)err=c}T.ev=[];if(T.ph==='over'){why[T.res.why]=(why[T.res.why]||0)+1;tr+=T.moves/n;if(T.res.last)return{T,err,tr,why};E.startRound(T)}}return{T,err:'never ends',tr,why}}
const t0=Date.now();
for(const[n,o,lv]of[[2,{mode:'bura'},[2,0]],[2,{mode:'bura'},[2,1]],[2,{mode:'bura'},[1,0]],[3,{mode:'bura'},[2,1,0]],[6,{mode:'bura'},[1]],[5,{mode:'bura'},[1]],[4,{mode:'bura',team:1},[2,0]],[2,{mode:'kozel'},[2,0]],[2,{mode:'kozel'},[2,1]],[2,{mode:'kozel'},[1,0]],[3,{mode:'kozel'},[2,1,0]],[4,{mode:'kozel'},[1]],[4,{mode:'kozel',team:1},[2,0]]]){
 const w=Array(n).fill(0);let e='',r=0,tr=0;const why={};for(let s=0;s<N;s++){const q=match(n,o,lv,s*7919+n);if(q.err)e=q.err;for(const p of q.T.P)if(E.side(q.T,p.i)===q.T.res.champ)w[p.i]++;r+=q.T.round;tr+=q.tr;for(const k in q.why)why[k]=(why[k]||0)+q.why[k]}
 console.log(o.mode+(o.team?' 2x2':''),n,'lv',lv.join(''),'wins %',w.map(v=>Math.round(v/N*100)).join(' '),'deals',(r/N).toFixed(1),'tricks per deal',(tr/r).toFixed(1),JSON.stringify(why),e||'ok')}
console.log((Date.now()-t0)+' ms');
