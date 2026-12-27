cd /tmp/claude-0/s/174674653635/scratchpad/lv
{ echo "const T3=THREE,V1=new T3.Vector3(),UP=new T3.Vector3(0,1,0),_a=new T3.Quaternion();"; cat src/10_base.js src/40_road.js src/42_phys.js src/44_crew.js src/46_dress.js; echo "window.LV={Game,Man,Road,get JO(){return JO}};physInit().then(()=>window.ok=1).catch(e=>console.log('ERR',e))"; } > t/sim_b.js
node --check t/sim_b.js
