// node run.js <out prefix> <w>x<h>[x dpr] "<query>" file.js|"code"   -> code runs in the page; shot(name) saves a picture
const {chromium}=require('playwright');const fs=require('fs');const [,,out,size,q,code]=process.argv;
(async()=>{const[w,h,d]=size.split('x').map(Number);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d||1,hasTouch:d>1,isMobile:d>1});const p=await c.newPage();let er=0;
p.on('pageerror',e=>{er++;setTimeout(()=>process.exit(1),4000);console.log('PAGEERR',(e.stack||e.message).slice(0,600))});p.on('console',m=>{if(m.type()==='error'||m.type()==='log'||/THREE|shader/i.test(m.text()))console.log(m.type(),m.text().slice(0,900))});
await p.route(/telegram\.org|adsgram/,r=>r.fulfill({body:'',contentType:'text/javascript'}));await p.route(/workers\.dev/,r=>r.abort());if(process.env.IOS)await p.addInitScript(require(__dirname+'/../../ios-gl.js'));
await p.exposeFunction('shot',async n=>{await p.screenshot({path:out+n+'.jpg',type:'jpeg',quality:82})});
const t=Date.now();await p.goto('http://127.0.0.1:8791/bazaar-motors/?debug'+(q||''));await p.waitForFunction('window.OK',null,{timeout:70000}).catch(e=>console.log('NOT READY'));console.log('ready',Date.now()-t);
await p.evaluate(fs.readFileSync(__dirname+'/home.js','utf8'));const r=await p.evaluate(fs.existsSync(code)?fs.readFileSync(code,'utf8'):code).catch(e=>'ERR '+e.message);console.log(typeof r==='string'?r:JSON.stringify(r));await b.close()})();
