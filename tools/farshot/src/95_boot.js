let last=0;
(async()=>{layout();const n=+(QS.get('lv')||0);const W=mkLevel(n,{wp:QS.get('wp')||'bow',dm:1,sp:1,dr:1,hp:100,ld:[0,1],hid:QS.get('hid')||'band'},0);VW_.set(W,0);window.T_={W,VW_};window.OK=1})();
window.DBG={W:()=>VW_.W,VW_,RD,LAND,CP,BX,PT,CAM,MISS:{},step(n){for(let i=0;i<n;i++){VW_.W.step();judge(VW_.W);VW_.W.ev.length=0}},rf(dt,snap){rt+=dt||0;U.t.value=rt;VW_.cam(dt||0,snap);VW_.draw(1,dt||0);renderFrame()}};
