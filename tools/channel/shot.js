// node shot.js  -> out/*.jpg|png
const {chromium}=require('playwright'),fs=require('fs');(async()=>{process.chdir(__dirname);const b=await chromium.launch({args:['--allow-file-access-from-files']});
let p=await b.newPage({viewport:{width:1280,height:1000}});p.on('pageerror',e=>console.log(e.message));await p.goto('file://'+__dirname+'/post.html');
for(const o of JSON.parse(fs.readFileSync('posts.json'))){await p.evaluate(o=>go(o),o);await p.screenshot({path:`out/${o.f}.jpg`,type:'jpeg',quality:88})}
p=await b.newPage({viewport:{width:3072,height:1744}});await p.goto('file://'+__dirname+'/brand.html');await p.waitForTimeout(500);
for(const[n,x,y,w,h]of[['avatar-1',0,0,1024,1024],['avatar-2',1024,0,1024,1024],['avatar-3',2048,0,1024,1024],['banner',0,1024,1280,720]])await p.screenshot({path:`out/${n}.png`,clip:{x,y,width:w,height:h}});
await b.close()})()
