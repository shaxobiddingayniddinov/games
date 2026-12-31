// the rules without pictures, for tests
const fs=require('fs'),d=__dirname+'/../src/';const src=['20_track','24_tracks','26_sim'].filter(f=>fs.existsSync(d+f+'.js')).map(f=>fs.readFileSync(d+f+'.js','utf8')).join('\n');
const pre=`const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),hyp=Math.hypot,abs=Math.abs,sgn=Math.sign,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};function rng(s){s=(s|0)||7;s=Math.abs(s)%2147483646+1;return()=>{s=(s*16807)%2147483647;return(s&0xfffffff)/0x10000000}}\n`;
const names=['TRK','courseOf','mkCourse','locate','groundAt','at','wrap','Race','KART','SPL','hazAt'];
module.exports=new Function(pre+src+';return{'+names.map(n=>`${n}:typeof ${n}==='undefined'?undefined:${n}`).join(',')+'}')();
