let LG=-1;const MISS={};const TR={};
function pickLang(){let c=save.lang;if(c==null||c<0){let l='';try{l=(TG&&TG.initDataUnsafe&&TG.initDataUnsafe.user&&TG.initDataUnsafe.user.language_code)||navigator.language||''}catch(e){}c=/^uz/i.test(l)?1:/^(ru|be|kk|ky|tg|uk)/i.test(l)?2:0}LG=c-1;document.documentElement.lang=['en','uz','ru'][c]}
const L=(t,v)=>{let s=t;if(LG>=0){const r=TR[t];if(r)s=r[LG];else MISS[t]=1}return v==null?s:s.replace('{n}',v)};
