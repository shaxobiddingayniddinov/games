const fs=require('fs'),D=''+__dirname+'/../src/';global.window={planck:require(__dirname+'/../../../shared/planck.min.js')};
let s=`const TAU=Math.PI*2,PI=Math.PI,rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot,sgn=Math.sign,abs=Math.abs;function rng(s){s=(s|0)||7;s=Math.abs(s)%2147483646+1;return()=>{s=(s*16807)%2147483647;return(s&0xfffffff)/0x10000000}}
`+fs.readFileSync(D+'20_sim.js','utf8')+(fs.existsSync(D+'24_levels.js')?fs.readFileSync(D+'24_levels.js','utf8'):'')+fs.readFileSync(process.argv[2],'utf8');
eval(s);
