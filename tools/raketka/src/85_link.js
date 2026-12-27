// ================= THE PHONE IN THE HAND =================
const WS_URL=DEBUG&&QS.get('ws')||'wss://playrush-rooms.shaxobiddingayniddinov1234.workers.dev/gota';
const LNK={used:0,w:[null,null],m:[new Motion('tt',1),new Motion('tt',1)],cal:[0,0],was:[0,0],mt:0,
 url(){return location.href.replace(/[?#].*$/,'').replace(/raketka\/(index\.html)?$/,'racket/')},
 mk(i){if(this.w[i])return this.w[i];if(!window.PR_racket)return null;const W=PR_racket.make({url:this.url(),lang:LG<0?'e':'ur'[LG],ws:WS_URL,n:i,more:DEBUG&&QS.get('ws')?'&debug&ws='+encodeURIComponent(QS.get('ws')):''}),M=this.m[i];M.live=()=>W.live();M.onSwing=q=>this.swung(i,q);W.read=s=>M.feed(s);W.on=k=>this.ev(i,k);return this.w[i]=W},
 open(i){const W=this.mk(i);if(!W)return;W.o.lang=LG<0?'e':'ur'[LG];W.start();return W},
 on(i){const W=this.w[i||0];return!!(W&&W.live())},
 // nobody needs the waiting rooms while a match with mouse or finger runs
 rest(){this.w.forEach((W,i)=>{if(W&&W.st==='wait')W.rest()})},
 seat(i){return GM.o&&GM.o.k==='two'?i:0},
 ev(i,k){const W=this.w[i];if(k==='state'){const on=W.live()||W.st==='on'&&!W.off;if(on&&!this.was[i]){this.was[i]=1;this.used=1;this.cal[i]=0;SFX.link();P.hap('success');if(VW.P[0]&&i===0)VW.P[0].mot=this.m[0]}if(!on&&W.st!=='on')this.was[i]=0;HD.link();UI.link()}
  else if(k==='lost'){this.was[i]=0;HD.link();if(mode==='play'&&GM.byPhone(i)&&!paused)GM.pause('lost');UI.link()}
  else if(k==='tap')this.tap(i);else this.key(i,W.key)},
 tap(i){if(UI.pg==='calib'){UI.calTap(i);return}if(mode==='pause'&&GM.lost){GM.resume();return}if(mode!=='play'||paused){return}if(VW.rep){GM.skip();return}const M=GM.M,s=this.seat(i);if(M&&M.can(s)&&M.K!=='bd')GM.toss(s)},
 key(i,k){if(k==='straight'){this.m[i].straight();return}if(k==='pause'){if(mode==='play'&&!paused)GM.pause();else if(mode==='pause')GM.resume();return}if(mode==='play'&&!paused){if(VW.rep)GM.skip();return}UI.nav(k)},
 swung(i,q){const M=this.m[i];setTimeout(()=>M.done(q),170);if(UI.pg==='calib'){UI.calSwing(i,q);return}if(mode==='menu'){SFX.whoosh(.25,0);UI.swung(q);return}if(mode!=='play'||paused)return;const s=this.seat(i);if(!GM.byPhone(i))return;CTL.swing(s,q.sh,(q.tc-FT)/1000,'p'+i)},
 tell(s,o){const i=GM.o&&GM.o.k==='two'?s:0,W=this.w[i];if(W&&W.live()&&(s===0||GM.o.k==='two'))W.tell(o)},
 // what the phone shows now
 upd(dt){if((this.mt-=dt)>0)return;this.mt=.2;const M=GM.M;this.w.forEach((W,i)=>{if(!W||!W.live())return;const s=this.seat(i);let m=0,a=0,b=0,hh=0;const sp=['tt','tn','bd'].indexOf(M?M.K:save.sp);if(UI.pg==='calib')m=1;else if(mode==='play'&&!paused&&M){m=1;const t=scoreTxt(M);a=t[s];b=t[1-s];if(M.sc.srv===s){if(M.phase==='ready')hh=M.K==='bd'?2:1;else if(M.phase==='toss')hh=2}else if(M.hits<4&&GM.cnt.hit<4)hh=3}else if(mode==='pause')m=2;else if(mode==='load')m=4;W.mode({m,sp,a:String(a),b:String(b),h:hh})})}};
