// special moments: menu, storm, boom, bridge, me at the wheel with the helper working
module.exports=async(p,shoot)=>{const N=process.env.P||'m';await p.evaluate(()=>{window.DBG_MAN=1;DBG.save.hn.gd=1;DBG.GD.s=9;DBG.HD.hintOff()});const E=s=>p.evaluate(s);
 for(const k of (process.env.W||'menu').split(',')){
 if(k==='menu'){await E(()=>DBG.toMenu());await p.waitForTimeout(2500);await E(()=>DBG.run(3));await shoot(N+'menu')}
 if(k==='storm'){await E(()=>{DBG.auto(1);DBG.run(200,1/60,()=>DBG.G.van.p.z>420);DBG.G.storm.z=DBG.G.van.p.z-60;DBG.CM.look(2.4,0);DBG.CM.hold=9;DBG.run(1.2)});await shoot(N+'st1');await E(()=>{DBG.CM.ox=0;DBG.G.storm.z=DBG.G.van.p.z-4;DBG.run(3,1/60,()=>{DBG.G.storm.z=DBG.G.van.p.z-4})});await shoot(N+'st2')}
 if(k==='boom'){await E(()=>{DBG.auto(1);DBG.run(8);DBG.auto(0);const G=DBG.G;G.takeWheel(DBG.me);DBG.run(1);G.van.fire=1.28;G.van.boil=.6;DBG.run(.3)});await shoot(N+'b1');await E(()=>{DBG.G.boom();DBG.run(.12)});await shoot(N+'b2');await E(()=>DBG.run(1.2));await shoot(N+'b3')}
 if(k==='bridge'){await E(()=>{DBG.auto(1);DBG.run(260,1/60,()=>DBG.G.van.p.z>803);DBG.run(9,1/60,()=>DBG.G.van.air>.15)});await shoot(N+'j1');await E(()=>DBG.run(.35));await shoot(N+'j2')}
 if(k==='off'){await E(()=>{DBG.auto(1);DBG.run(200,1/60,()=>DBG.G.van.p.z>300&&DBG.G.van.sp<.3);DBG.auto(0);const m=DBG.me;DBG.G.takeWheel(m)});await E(()=>DBG.run(2));await shoot(N+'o1');}
 console.log(k,await p.evaluate(()=>JSON.stringify({z:DBG.G.van.p.z|0,i:DBG.info()})))}}
