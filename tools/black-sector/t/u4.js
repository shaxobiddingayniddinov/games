await p.waitForTimeout(1500);await shot('');await p.evaluate(()=>{DBG.save.side=1;DBG.menu();return DBG.ev('menuStage()')});await p.waitForTimeout(900);await shot('b');
