// link only, the picture of the computer stands still: true delay of the link; both ways
const {start,URL,D,sleep}=require('./lib.js');const relay=process.argv[2]==='relay',mdns=process.argv[2]==='mdns';(async()=>{const S=await start({mdns}),{P,errs}=S;await P.goto(URL);await P.waitForFunction(()=>window.DBG&&DBG.mode==='menu'&&document.querySelector('#mW'),null,{timeout:40000});await P.evaluate(()=>{window.DBG_MAN=1});await sleep(800);
await P.click('#mW');await P.waitForFunction(()=>DBG.PW&&DBG.PW.code,null,{timeout:10000});const url=await P.evaluate(()=>DBG.PW.url());
const H=await S.phone(process.argv[3]?{width:+process.argv[3],height:+process.argv[4]}:null);if(relay)await H.addInitScript(()=>{delete window.RTCPeerConnection;window.RTCPeerConnection=undefined});await H.goto(url);await H.hold(0);await H.tap('#go');await H.waitForFunction(()=>DBG.N.st==='on'&&DBG.T.base!=null,null,{timeout:8000});await sleep(2500);
const st=()=>P.evaluate(()=>({st:DBG.PW.st,live:DBG.PW.live(),dir:DBG.PW.direct,u:+DBG.PW.u.toFixed(3),b:DBG.PW.b,rtt:DBG.PW.rtt}));console.log('pc',await st(),'ph',await H.evaluate(()=>({st:DBG.N.st,base:DBG.T.base,a:+DBG.T.a.toFixed(3),rtt:+DBG.rtt.toFixed(1),mode:DBG.mode,R:DBG.R})));
for(const a of[20,-20,45,-70,0]){await H.hold(a);await sleep(500);console.log('turn',a,JSON.stringify(await st()))}
await H.hold(30);await sleep(300);await P.screenshot({path:D+'/b_on.png'});
// arrival gaps
const g=await P.evaluate(async()=>{const PW=DBG.PW,t=[];let l=PW.seq,x=performance.now();const e=x+2500;await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{const n=performance.now();if(PW.seq!==l){l=PW.seq;t.push(n-x);x=n}n<e?c.port2.postMessage(0):r()};c.port2.postMessage(0)});t.shift();t.sort((a,b)=>a-b);return{n:t.length,med:t[t.length>>1],p95:t[t.length*.95|0],max:t[t.length-1]}});console.log('gaps ms',g);
console.log('errors',errs);await S.b.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
