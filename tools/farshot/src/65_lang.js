const TR={};let LG=0;const MISS={};
const L=s=>{if(!LG)return s;const q=TR[s];if(!q){MISS[s]=1;return s}return q[LG-1]||s};
function pickLang(){if(save.lang>=0)LG=save.lang;else{const u=TG&&TG.initDataUnsafe&&TG.initDataUnsafe.user,c=((u&&u.language_code)||navigator.language||'en').slice(0,2);LG=c==='uz'?1:c==='ru'?2:0}document.documentElement.lang=['en','uz','ru'][LG]}
