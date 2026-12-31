// ================= START =================
cool_();QUAL=DEBUG?+(QS.get('q')||1):save.gq===1?0:save.gq===2?3:1;layout();
const ldb=k=>{$('ldb').style.transform=`translateX(${(k-1)*100}%)`};
requestAnimationFrame(()=>Promise.all([document.fonts.load('900 40px Tektur'),document.fonts.load('800 40px ZNum','12')]).catch(()=>{}).then(()=>{ldb(.3);return new Promise(r=>buildSheet(r))}).then(()=>{ldb(.8);menuScene();for(let i=0;i<10;i++)step(.04);renderFrame();ldb(1);mainMenu();if(BACKC){sv();P.add(BACKC);P.toast('🪙 +'+BACKC,L('A hero has left the game: here are your coins back'));BACKC=0}$('load').className='off';setTimeout(()=>$('load').remove(),700);requestAnimationFrame(frame);net.boot();window.READY=1}));
if(DEBUG)window.DBG={Person,cardAt,cardsDraw,newCard:a=>new Card(cellOf(a),0),G,E,FX,M,U,RD,CAM,SUN,CB,net,save,TR,L,step,renderFrame,onEmo,EV,hud,doAct,playCard,setQ:setQ_,startRoad,startQuick,startDaily,startLocal,roadPage,quickPage,dailyPage,shopPage,howPage,setPage,pauseOn,toMenu,mainMenu,resPanel,HERO,get C(){return CARDS},
 tab(t,s){TB_=t;SEL=s==null?null:s;if(s)SHOP[t].pv(s);shopPage()},
 // fast forward n seconds; auto = the bot brain plays my hand too
 run(s,dt){dt=dt||.033;for(let t=0;t<s;t+=dt){rt+=dt;step(dt)}renderFrame()},auto(v,l){G.T.P[0].bot=v?1:0;G.T.P[0].lv=l==null?1:l},ev(k,o){push([Object.assign({k},o)],E.view(G.T,0))},
 test(n,m,x){startLocal(Object.assign({place:QS.get('p')||'tom',title:'TEST',o:Object.assign({mode:m||'chaos',turn:15},x),seats:Array.from({length:n},(_,i)=>({id:i,name:i?HERO[HKEY[(i*5+2)%HKEY.length]].n:'Me',hero:HKEY[(i*5+2)%HKEY.length],back:i?BKN[i%BKN.length]:'ikat',bot:i?1:0,lv:1}))}))}};

})();</script></body></html>