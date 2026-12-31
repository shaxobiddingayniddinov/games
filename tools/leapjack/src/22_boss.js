// ================= SIX BIG ONES: each has one trick that lays it open, then a jump on the head =================
const BS=[0,{w:1.35,h:2.1,hp:3},{w:.8,h:3.3,hp:3},{w:1.7,h:1.9,hp:4},{w:1.15,h:1.9,hp:4},{w:1,h:2.3,hp:4},{w:.95,h:2.4,hp:5}];
class Boss{constructor(S,n){const q=BS[n];Object.assign(this,{S,n,w:q.w,h:q.h,H:q.h,hp:q.hp,mx:q.hp,x:20,y:5,FL:5,vx:0,vy:0,f:-1,s:'in',t:0,vul:0,iv:0,c:0,up:0,cx:0,cs:0,oh:1});if(n===2)this.y=5,this.up=0;if(n===4){this.y=11}if(n===6)this.y=9;S.lx0=.4;S.lx1=26.6;S.lock=1}
 go(s,o){this.s=s;this.t=0;this.vul=0;if(o)Object.assign(this,o)}
 get ph(){return 1-this.hp/this.mx}
 wave(x){for(const d of[-1,1])this.S.S.push({k:'wave',x:x+d*(this.w*.6),y:this.FL,vx:d*(7.5+this.ph*2.5),w:.32,t:0});this.S.em('bslam',{x,y:this.FL})}
 lob(vx,vy,k,g){this.S.S.push({k:k||'rock',x:this.x+sgn(vx)*this.w*.5,y:this.y+this.h*.8,vx,vy,w:.3,t:0,g})}
 hit(d){const S=this.S,p=S.p;if(this.iv>0||this.s==='die')return;this.hp-=d;S.em('bhit',{x:this.x,y:this.y+this.h,hp:this.hp});if(this.hp<=.01){this.hp=0;this.go('die');S.fin=1;S.ft=S.t;S.S.length=0;for(const e of S.E)if(!e.die)S.kill(e,'bump');S.cn+=50;S.em('bdie',{x:this.x,y:this.y+1});p.iv=0;return}if(d>=1){this.iv=70;this.go('ow')}}
 slam(p){if(this.vul&&abs(p.x-this.x)<this.w+1.4)this.hit(1)}
 fire(s){if(this.s==='die'||this.s==='in'||!this.oh)return 0;if(abs(s.x-this.x)>this.w+.2||s.y<this.y-.2||s.y>this.y+this.h+.1)return 0;if(this.vul&&this.iv<=0)this.hit(.34);else this.S.em('clank',{x:s.x,y:s.y});return 1}
 ice(s){if(this.n!==4||this.s!=='fly'&&this.s!=='aim')return 0;if(abs(s.x-this.x)<this.w+.3&&s.y<this.y+this.h&&s.y>this.y){this.S.em('icb',{x:s.x,y:s.y});this.S.em('bdaze',{x:this.x,y:this.y});this.go('drop',{vy:0});return 1}return 0}
 daze(n){this.go('daze',{dz:n,vx:0});this.vul=1;this.S.em('bdaze',{x:this.x,y:this.y+this.h})}
 step(){const S=this.S,p=S.p,FL=this.FL,ph=this.ph,e=S.eas>1?.82:1;this.t++;if(this.iv>0)this.iv--;const t=this.t,dx=p.x-this.x;
  if(this.s==='die'){if(t===150)S.em('fin',{x:this.x,y:FL,u:1,c:0,boss:1});if(t%9===0&&t<120)S.em('bpop',{x:this.x+(S.rnd()-.5)*this.w*2,y:this.y+S.rnd()*this.h});this.vy-=18*ST;this.y=Math.max(FL,this.y+this.vy*ST);return}
  if(p.dead)return;const dn=(k)=>{this.vy-=k*ST;this.y+=this.vy*ST;if(this.y<=FL){this.y=FL;this.vy=0;return 1}return 0};
  if(this.s==='in'){if(this.n===4||this.n===6)this.y=damp(this.y,FL+(this.n===4?4.4:1.2),2,ST);if(t===20)S.em('roar',{x:this.x,n:this.n});if(t>80)this.go(this.n===2?'under':this.n===4?'fly':this.n===6?'cast':'idle')}
  else if(this.s==='ow'){this.h=this.H;if(this.n===2)this.up=Math.max(0,this.up-.05);dn(40);if(t>44){this.c=0;this.go(this.n===2?'under':this.n===4?'rise':this.n===6?'gone':'idle')}}
  else if(this.s==='daze'){this.vul=1;dn(60);if(t>this.dz){this.h=this.H;this.go(this.n===2?'down':this.n===4?'rise':this.n===6?'gone':'idle')}}
  else this['b'+this.n](t,dx,ph,e,p,S,FL,dn);
  this.h=this.n===2?(this.vul?1.35:this.H*this.up):this.vul?this.H*.72:this.H;
  // touching
  if(!this.oh||p.dead||p.bub||S.fin)return;const L=p.lo?PH.lo:PH.h;if(this.h>.35&&abs(p.x-this.x)<this.w*.9+PH.w*.7&&p.y<this.y+this.h&&p.y+L>this.y+.1){const top=p.vy<-.5&&p.y>this.y+this.h*.45;
   if(top&&this.vul&&this.iv<=0){S.stomp(p,{x:this.x,y:this.y+this.h,k:'boss'},1);p.vx=-this.f*3;this.hit(1)}
   else if(this.iv>0){}
   else if(top&&this.n!==1&&this.n!==6){p.vy=14;p.gr=0;p.pd=0;p.vx=(sgn(p.x-this.x)||1)*6;p.wj=10;S.em('clank',{x:p.x,y:p.y})}
   else if(!this.vul)S.hurt(p,this.x)}}
 // 1: runs into the wall and sees stars; every second time it leaps
 b1(t,dx,ph,e,p,S,FL,dn){if(this.s==='idle'){this.vx=0;this.f=sgn(dx)||1;if(t>46-ph*16){this.c++;this.go(this.c%2===0?'hop':'tell');if(this.s==='tell')S.em('roar',{x:this.x,n:1,s:1})}}
  else if(this.s==='tell'){this.f=sgn(dx)||this.f;if(t>34)this.go('run')}
  else if(this.s==='run'){this.vx=this.f*(8.6+ph*3.4)*e;this.x+=this.vx*ST;if(t%7===0)S.em('stp',{x:this.x,y:FL});if(this.x<1.95||this.x>25.05){this.x=clamp(this.x,1.95,25.05);S.em('bslam',{x:this.x+this.f*1.3,y:FL+1});this.daze(125-ph*30)}}
  else if(this.s==='hop'){if(t===22){this.vy=17;this.vx=clamp(dx/.78,-9,9)}if(t>22){this.x=clamp(this.x+this.vx*ST,2,25);if(dn(42)){this.wave(this.x);this.vx=0;this.n2=(this.n2|0)+1;if(this.n2<(ph>.5?3:2))this.go('hop');else{this.n2=0;this.go('idle')}}}}}
 // 2: under the sand, then up where you stand; after the bites it is tired
 b2(t,dx,ph,e,p,S,FL){if(this.s==='under'){this.up=0;const T=(this.c?40:78)-ph*16;if(t<T){this.x=damp(this.x,clamp(p.x,2,25),4.2,ST);if(t%7===0)S.em('dig',{x:this.x,y:FL})}else if(t%4===0)S.em('dig',{x:this.x,y:FL,b:1});if(t>T+30){this.f=sgn(dx)||1;this.go('up');S.em('bite',{x:this.x,y:FL})}}
  else if(this.s==='up'){this.up=Math.min(1,this.up+.11);if(t===16&&ph>0||t===16&&this.c===0)for(const v of ph>.5?[-7,-3.5,3.5,7]:[-5,5])this.lob(v,9+abs(v)*.3,'rock',22);if(t>44){this.c++;if(this.c<(ph>.3?3:2))this.go('down');else{this.c=0;this.daze(115-ph*25)}}}
  else if(this.s==='down'){this.up-=.08;if(this.up<=0){this.up=0;this.go('under')}}}
 // 3: big claw comes down where you stand and stays in the ground
 b3(t,dx,ph,e,p,S,FL){if(this.s==='idle'){this.cs=0;this.f=sgn(dx)||1;const want=abs(dx)<6?-this.f:this.f;this.x=clamp(this.x+want*(1.7+ph*1.6)*ST,2.4,24.6);if(t>70-ph*24){this.c++;this.go(this.c%3===1?'blow':'aim')}}
  else if(this.s==='blow'){if(t%16===8&&t<16*(3+ph*3|0))for(const d of[1])this.lob(this.f*(3+S.rnd()*6),7+S.rnd()*3,'ball',11);if(t>64)this.go('aim')}
  else if(this.s==='aim'){this.cs=Math.min(1,t/16);if(t<34-ph*6)this.cx=damp(this.cx||this.x,clamp(p.x,1.6,25.4),9,ST);if(t>52-ph*8){this.go('claw');S.em('bslam',{x:this.cx,y:FL})}else if(t===1)S.em('tell',{x:p.x})}
  else if(this.s==='claw'){if(t<5&&!p.dead&&!p.bub&&abs(p.x-this.cx)<1.35&&p.y<FL+2)S.hurt(p,this.cx);if(ph>.45&&this.c%2&&this.two!==1){if(t>14){this.two=1;this.go('aim');this.cs=1;this.t=16}}else if(t>8){this.two=0;this.daze(112-ph*24)}}}
 // 4: icicles fall where you stand: be under the owl, then run
 b4(t,dx,ph,e,p,S,FL,dn){if(this.s==='fly'){this.f=sgn(dx)||1;this.x=damp(this.x,clamp(p.x,2,25),2.1+ph,ST);this.y=damp(this.y,FL+4.5+Math.sin(S.t*.06)*.35,3,ST);if(t%((74-ph*22)|0)===30){S.S.push({k:'ice',x:clamp(p.x,1,26),y:FL+9.6,vx:0,vy:0,w:.34,t:0,w8:44});if(ph>.45)S.S.push({k:'ice',x:clamp(p.x+(S.rnd()<.5?-4:4),1,26),y:FL+9.6,vx:0,vy:0,w:.34,t:0,w8:56});S.em('ice0',{x:p.x,y:FL+9})}if(t>250-ph*60){this.go('aim')}}
  else if(this.s==='aim'){this.x=damp(this.x,p.x<13.5?22.5:4.5,3.4,ST);this.y=damp(this.y,FL+5,3,ST);this.f=sgn(dx)||1;if(t===36)S.em('roar',{x:this.x,n:4,s:1});if(t>62){this.go('dive',{sx:this.x,tx:p.x<13.5?4:23})}}
  else if(this.s==='dive'){const T=62-ph*10,k=t/T;this.f=sgn(this.tx-this.sx);this.x=lerp(this.sx,this.tx,k);this.y=FL+5-Math.sin(k*PI)*4.75;if(k>=1)this.go('fly')}
  else if(this.s==='drop'){if(dn(50)){S.em('bslam',{x:this.x,y:FL,q:1});this.daze(130-ph*30)}}
  else if(this.s==='rise'){this.y=damp(this.y,FL+4.5,3,ST);if(t>50)this.go('fly')}}
 // 5: throws tin beetles; kick one back at him
 b5(t,dx,ph,e,p,S,FL){for(const q of S.E)if(q.k==='b'&&!q.die&&q.st===2&&S.t-(q.kt||0)>4&&abs(q.x-this.x)<this.w+.4&&this.s!=='in'){S.kill(q,'roll',-sgn(q.vx));this.daze(135-ph*30);return}
  if(this.s==='idle'){this.f=sgn(dx)||1;const l=abs(dx);if(l>3)this.x=clamp(this.x+this.f*(1.5+ph*1.7)*ST,1.6,25.4);if(t>64-ph*20){this.c++;const n=S.E.filter(q=>q.k==='b'&&!q.die).length;this.go(n<(ph>.4?2:1)?'toss':'ham')}}
  else if(this.s==='toss'){if(t===26){const x=clamp(this.x+this.f*1.4,1.5,25.5);S.spawn('b',x,this.y+2.1,{f:this.f,on:1,vy:9});S.em('gun',{x,y:this.y+2,f:this.f})}if(t>50)this.go('idle')}
  else if(this.s==='ham'){if(t===38){this.wave(this.x+this.f*1.6);if(!p.dead&&!p.bub&&abs(p.x-this.x-this.f*1.7)<1.3&&p.y<FL+1.4)S.hurt(p,this.x)}if(t>66)this.go(ph>.5&&this.c%2?'toss':'idle')}}
 // 6: fire from the air, gone, and down where you stand
 b6(t,dx,ph,e,p,S,FL,dn){if(this.s==='cast'){this.oh=1;this.f=sgn(dx)||1;this.y=damp(this.y,FL+1.5+Math.sin(t*.07)*.4,3,ST);const N=ph>.55?3:2;if(t>=30&&(t-30)%34===0&&(t-30)/34<N){const n=ph>.3?5:3;for(let i=0;i<n;i++)this.lob(this.f*(3.2+i*(ph>.3?2.3:3.2)),7.5+(i&1)*2,'ball',14);S.em('fire',{x:this.x})}if(t>44+N*34){if(ph>=.4&&S.E.filter(q=>!q.die).length<2){S.spawn('f',this.x<13?3:24,FL+2.4,{f:this.x<13?1:-1,on:1,x0:this.x<13?6:20,y0:FL+2.2})}this.go('gone')}}
  else if(this.s==='gone'){this.oh=t<8?1:0;if(t===8)S.em('puff',{x:this.x,y:this.y+1,b:1});if(t>34){this.x=clamp(p.x,2,25);this.y=FL+6;this.oh=0;this.go('tell');S.em('tell',{x:this.x})}}
  else if(this.s==='tell'){this.oh=t>10?1:0;if(t<26)this.x=damp(this.x,clamp(p.x,2,25),6,ST);this.vy=-4;if(t>40-ph*8)this.go('slam')}
  else if(this.s==='slam'){this.oh=1;if(dn(120)){this.wave(this.x);this.n2=(this.n2|0)+1;if(this.n2>=(ph>.55?3:ph>.2?2:1)){this.n2=0;this.daze(105-ph*25)}else this.go('gone')}}}
}
const mkBoss=(S,n)=>new Boss(S,n);
