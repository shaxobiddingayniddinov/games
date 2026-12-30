D=$(cd "$(dirname "$0")" && pwd); S=$D/../src
{ echo "const T3=THREE,V1=new T3.Vector3(),UP=new T3.Vector3(0,1,0),_a=new T3.Quaternion();"; cat $S/10_base.js $S/36_trip.js $S/40_road.js $S/42_phys.js $S/44_crew.js $S/45_event.js $S/46_dress.js; echo "window.LV={Game,Man,Road,legOf,orderOf,market,pack,get JO(){return JO}};physInit().then(()=>window.ok=1).catch(e=>console.log('ERR',e))"; } > $D/sim_b.js
node --check $D/sim_b.js
