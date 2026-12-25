await p.waitForTimeout(1500);await shot('_menu');
await p.evaluate(async()=>{DBG_MAN=1;await DBG.play();DBG.run(1.2)});await shot('_prep');
await p.evaluate(()=>{const S=DBG.S;BSIM.setHum(S,{i:0,off:1});DBG.run(19.5)});
await p.evaluate(()=>{DBG.S.p[0].hum=0;DBG.run(9,1/30)});await shot('_act');
await p.evaluate(()=>{DBG.run(5,1/30)});await shot('_act2');console.log(JSON.stringify(await p.evaluate(()=>[DBG.S.ph,DBG.S.t,Object.keys(DBG.MISS),DBG.fps()])));
