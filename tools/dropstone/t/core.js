const fs=require('fs'),S=__dirname+'/../src/';global.rnd=Math.random;global.clamp=(v,a,b)=>v<a?a:v>b?b:v;
global.rng=s=>{s=(s|0)||7;s=Math.abs(s)%2147483646+1;return()=>{s=(s*16807)%2147483647;return(s&0xfffffff)/0x10000000}};
const src=fs.readFileSync(S+'20_core.js','utf8')+(fs.existsSync(S+'24_levels.js')?fs.readFileSync(S+'24_levels.js','utf8'):'')+'\nmodule.exports={Well,Brain,SHP,BW,BH,BT'+(fs.existsSync(S+'24_levels.js')?',lvInfo,Trip':'')+'}';
const m={exports:{}};new Function('module','rnd','clamp','rng',src)(m,rnd,clamp,rng);module.exports=m.exports;
if(require.main===module){const{Well,Brain}=m.exports;
 const ok=W=>{for(let y=0;y<W.g.length;y++)for(let x=0;x<10;x++){const c=W.g[y][x];if(!c)continue;for(const[b,dx,dy,o]of[[1,1,0,4],[2,0,1,8],[4,-1,0,1],[8,0,-1,2]])if(c.m&b){const n=W.g[y+dy]&&W.g[y+dy][x+dx];if(!n||!(n.m&o))return`bad join ${x},${y}`}}return''};
 for(const[nm,o,a,lim]of[['careful',{mode:'classic'},{sp:.05},900],['middle',{},{sp:.16,no:1.6,mis:.02},900],['weak',{},{sp:.3,no:4,mis:.06,nh:1},900],['quads',{},{sp:.05,greed:1},600],['powers0',{pow:0},{sp:.1,no:2},400],['powers1',{pow:1},{sp:.1,no:2},400],['powers2',{pow:2},{sp:.1,no:2},400],['powers3',{pow:3},{sp:.1,no:2},400],['extra',{extra:[7,8,9,10,11,12,13]},{sp:.1},400]]){
  const r=[];let bad='';const t0=Date.now();for(let k=0;k<5;k++){const W=new Well({seed:k*31+5,...o}),B=new Brain(W,a);for(let t=0;t<lim&&!W.dead;t+=1/60){B.step(1/60);W.step(1/60);for(const e of W.ev)if(e.k==='clear'||e.k==='lock')bad=bad||ok(W);W.ev.length=0}r.push([W.t|0,W.lines,W.lv,W.score,W.quads,W.sent,W.used||0].join('/'))}
  console.log(nm,'sec/lines/level/score/quads/sent/powers:',r.join('  '),bad||'ok',Date.now()-t0+'ms')}}
