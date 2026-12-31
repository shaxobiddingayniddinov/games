// node pg.js <outdir> <WxH> <lang 0|1|2> <what,what>: opens the game and takes pictures. what = menu, road, bura, kozel, daily, shop, how, set, net, les, game:<n>:<mode>
const{chromium}=require('playwright');const[,,out,wh,lg,what]=process.argv,[W,H]=wh.split('x').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:+process.env.DS||1,hasTouch:W<1000,isMobile:W<1000});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push('PAGE '+(e.stack||e.message).slice(0,400)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text().slice(0,300))});
await p.route(/telegram\.org|adsgram/,r=>r.fulfill({body:'',contentType:'text/javascript'}));
await p.addInitScript(`if(!localStorage.getItem('x1')){localStorage.setItem('x1',1);window.__s=1}window.PR_NOLOAD=1`);if(process.env.IOS)await p.addInitScript(require('/home/user/games/tools/ios-gl.js'));
await p.goto(`http://localhost:8791/bura/?debug&q=${process.env.Q||1}${process.env.P?'&p='+process.env.P:''}`);await p.waitForFunction('window.READY',{timeout:40000}).catch(e=>er.push('NOT READY'));if(er.length){console.log(er.join('\n'));await b.close();return}
await p.evaluate(l=>{window.HOLD=1;DBG.save.lang=l;DBG.mainMenu()},+lg).catch(e=>er.push(e.message));
const shot=async n=>{await p.waitForTimeout(500);await p.screenshot({path:`${out}/${n}_${W}_${lg}.png`});L.push(`${out}/${n}_${W}_${lg}.png`)};const L=[];
for(const k of what.split(',')){const[a,n,m,x]=k.split(':');const t0=Date.now();
 if(a==='menu')await p.evaluate(()=>{DBG.run(1)});else if(a==='road')await p.evaluate(()=>{DBG.roadPage();DBG.run(1)});else if(a==='bura'||a==='kozel')await p.evaluate(a=>{document.querySelector(`[data-m=${a}]`).click();DBG.run(1)},a);else if(a==='daily'||a==='shop'||a==='how'||a==='set')await p.evaluate(a=>{DBG[a+'Page']();DBG.run(1)},a);else if(a==='net')await p.evaluate(()=>{DBG.net.page();DBG.run(1)});
 else if(a==='game'){await p.evaluate(([n,m,x])=>{DBG.test(+n,m||'bura',x==='t'?{team:1}:{});},[n,m,x]);await p.waitForTimeout(3500);await p.evaluate(()=>{DBG.G.ld=0;return DBG.mine(20)});}
 else if(a==='eval'){}
 await shot(k.replace(/:/g,'-'));await p.evaluate(()=>{const q=document.querySelector('#page [data-c=x]');if(q)q.click()});if(process.env.T)console.log(k,Date.now()-t0)}
console.log(er.length?[...new Set(er)].slice(0,12).join('\n'):'no errors',await p.evaluate(()=>[...(DBG.L.miss||[])].length));await b.close();require('child_process').execFileSync('python3',['-c',`import sys
from PIL import Image
f=sys.argv[2:];im=[Image.open(x).convert('RGB') for x in f];w,h=im[0].size;c=min(len(f),${W>H?3:5});r=-(-len(f)//c);o=Image.new('RGB',(c*(w+6),r*(h+6)))
for i,m in enumerate(im):o.paste(m,(i%c*(w+6),i//c*(h+6)))
o.save(sys.argv[1])`,`${out}/pages_${W}_${lg}.png`,...L])})();
