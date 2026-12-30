(async()=>{const D=DBG,sl=ms=>new Promise(r=>setTimeout(r,ms));window.DBG_MAN=1;D.run(.3);const S=D.ST;S.cash=24500;S.gd=9;S.lv=2;S.x=9;S.ord=[{id:'leo',nm:'Tom',till:5,k:.5,m:3,pay:1.3},{id:'zoe',nm:'Lola',till:4,k:.9,w:'work',col:'#c31f1a',pay:1.24}];
D.Office.open();await sl(400);await shot('1');for(const[k,n]of[['t:ord','2'],['t:book','3'],['end','4']]){const b=document.querySelector(`#pg [data-a="${k}"]`);if(b)b.click();await sl(700);D.run(.2);await shot(n)}
return document.querySelector('#pg').innerText.slice(0,200)})()
