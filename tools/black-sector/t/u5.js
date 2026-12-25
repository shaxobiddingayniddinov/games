await p.mouse.click(5,5);await p.waitForTimeout(1500);console.log(JSON.stringify(await p.evaluate(()=>DBG.snd())));
await p.evaluate(async()=>{DBG.save.lv=0;await DBG.play()});await p.waitForTimeout(700);console.log('real run',JSON.stringify(await p.evaluate(()=>[DBG.snd(),DBG.S.t.toFixed(1),DBG.fps()])));
// a person plays with keys/touch
await p.evaluate(()=>{DBG_MAN=1;DBG.run(20)});await shot('_go');
const bad=await p.evaluate(()=>{const E=DBG.ev,r=[];const SF=E('SFR');for(const k in SF){try{SF[k](.5,0,0,{own:1,s:'c'},3)}catch(e){r.push(k+e.message)}}const SP=E('SPR');const src=Object.values(SF).map(f=>f.toString()).join();return[r,Object.keys(SF).length]});console.log(JSON.stringify(bad));
