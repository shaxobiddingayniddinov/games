// pictures of a roulette game: node rpic.js <WxH> <n> <lang> <out> [extra query]; the clock is moved by hand
const {chromium}=require('playwright');const[W,H]=(process.argv[2]||'390x844').split('x').map(Number),n=+process.argv[3]||4,lg=+process.argv[4]||0,O=process.argv[5]||'/tmp/rl_',Q=process.argv[6]||'&q=1';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:W<1000});await c.route(/telegram\.org|adsgram/,r=>r.fulfill({contentType:'text/javascript',body:''}));const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));p.on('console',m=>{if(m.type()==='error')console.log('C',m.text().slice(0,300))});
if(process.env.IOS)await p.addInitScript(require('/home/user/games/tools/ios-gl.js'));
await p.goto('http://localhost:8791/zarb/index.html?debug'+Q);await p.waitForFunction(()=>window.READY,null,{timeout:60000});await p.evaluate(l=>{DBG.save.lang=l;DBG.save.hn={};window.HOLD=1},lg);
await p.evaluate(n=>{DBG.test(n,'roul',{gt:300,hp:2})},n);await p.waitForFunction(()=>!DBG.G.ld,null,{timeout:60000});
const shot=async k=>{await p.evaluate(()=>DBG.renderFrame());await p.screenshot({path:O+k+'.jpg',type:'jpeg',quality:88})};
const till=async(f,m,x)=>p.evaluate(([f,m,x])=>{const F=new Function('G','DBG','return '+f);window.BLIND=1;let t=0;while(t<m&&!F(DBG.G,DBG)){DBG.step(1/30);t+=1/30}for(let i=0;i<(x||0)*30;i++)DBG.step(1/30);window.BLIND=0;return[+t.toFixed(1),DBG.G.ph,DBG.G.turn]},[f,m,x]);
const steps=(process.argv[7]||'spin,deal,mine,put,show,flip,press,bang,miss,over').split(',');for(const s of steps){let r;
if(s==='spin')r=await till('G.pile.length>=0',.1,1.2);if(s==='deal')r=await till('G.my.length>=5',9,.8);
if(s==='mine')r=await till('G.turn===0&&G.ph==="play"&&!G.Q.length',90,.8);
if(s==='sel'){r=await p.evaluate(()=>{const G=DBG.G;G.my.slice(0,2).forEach(c=>DBG.playCard(c));return[G.rs.size,G.suit]});await till('0',.4)}
if(s==='put'){r=await p.evaluate(()=>{DBG.G.rs.clear();DBG.playCard(DBG.G.my[0]);DBG.playCard(DBG.G.my[1]);DBG.rDo('put');return DBG.G.ph});await till('G.last&&G.last.by===0',3,.6)}
if(s==='show')r=await till('G.shw',60,.8);if(s==='flip')r=await till('G.shw',60,.9);if(s==='press')r=await till('G.ph==="press"',60,.6);
if(s==='minep'){r=await till('G.ph==="press"&&G.turn===0',200,.5)}
if(s==='bang')r=await till('DBG.RM.gl>0',200,.13);if(s==='miss')r=await till('DBG.RM.rec>.2&&DBG.RM.gl===0',60,.2);if(s==='ko')r=await till('G.flm.length',300,.3);if(s==='over')r=await till('G.over',600,3.5);
console.log(s,JSON.stringify(r));await shot(s)}console.log('miss',await p.evaluate(()=>[...(DBG.L.miss||[])]));await b.close()})().catch(e=>{console.log('X',e.message.slice(0,500));process.exit(1)});
