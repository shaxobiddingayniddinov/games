await p.waitForTimeout(2500);await shot('_m');await p.evaluate(async()=>{DBG_MAN=1;DBG.save.lv=1;await DBG.play();DBG.run(26)});await p.waitForTimeout(500);await shot('_g');
