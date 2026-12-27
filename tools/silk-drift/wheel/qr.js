const fs=require('fs'),jsQR=require('jsqr');global.window={};global.performance=require('perf_hooks').performance;eval(fs.readFileSync('/home/user/games/shared/wheel.js','utf8'));
let ok=0,bad=0;const ver={};for(let n=1;n<=210;n+=1){let t='https://x.io/?';while(t.length<n)t+=String.fromCharCode(33+(t.length*37+n)%90);t=t.slice(0,n);const q=window.PR_wheel.qr(t);if(!q){console.log('null',n);continue}
const s=5,N=(q.length+8)*s,d=new Uint8ClampedArray(N*N*4).fill(255);q.forEach((r,y)=>r.forEach((b,x)=>{if(b)for(let i=0;i<s;i++)for(let j=0;j<s;j++){const k=(((y+4)*s+i)*N+(x+4)*s+j)*4;d[k]=d[k+1]=d[k+2]=0}}));
const r=jsQR(d,N,N);const v=(q.length-17)/4;if(r&&r.data===t){ok++;ver[v]=(ver[v]||0)+1}else{bad++;console.log('BAD',n,v,r&&r.data)}}console.log({ok,bad,ver});
const u='https://shaxobiddingayniddinov.github.io/games/wheel/?ABCDEu';console.log(u.length,window.PR_wheel.qr(u).length)
