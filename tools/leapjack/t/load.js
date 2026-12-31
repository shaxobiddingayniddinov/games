// the sim without pictures: const M=require('./load.js')
const fs=require('fs'),d=__dirname+'/../src/',pre=fs.readFileSync(__dirname+'/pre.js','utf8').replace('function mkBoss(){return null}',fs.existsSync(d+'22_boss.js')?'':'function mkBoss(){return null}');
const code=pre+fs.readFileSync(d+'20_sim.js','utf8')+(fs.existsSync(d+'22_boss.js')?fs.readFileSync(d+'22_boss.js','utf8'):'')+fs.readFileSync(d+'24_levels.js','utf8')+';return{Sim,getLevel,LV,CKR,mkLevel,runDef,lvDef,fill,PH,TL,SOL,EK,LANDS}';
module.exports=new Function(code)();
