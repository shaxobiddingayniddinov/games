// node test.mjs <patched worker.mjs> <post.json> : nothing is sent, Telegram is a stand-in
import fs from 'fs';import {pathToFileURL} from 'url';
const w=(await import(pathToFileURL(process.argv[2]))).default,a=JSON.parse(fs.readFileSync(process.argv[3]));let calls=[],kv={'cp:last-van':'7','cp:black-sector':'8'},sec='';
globalThis.fetch=async(u,i)=>{u=String(u);if(u.includes('/announce/'))return Response.json(a);const b=i&&i.body?JSON.parse(i.body):{};const m=u.split('/').pop();calls.push([m,b]);if(m==='setWebhook')sec=b.secret_token;return Response.json({ok:true,result:{message_id:5}})};
const env={BOT_TOKEN:'1:x',ANNOUNCE_KEY:'k',ADMIN_ID:'9',CHANNEL:'PlayRushGames',STATS:{get:async k=>kv[k]??null,put:async(k,v)=>{kv[k]=v},delete:async()=>{},getWithMetadata:async()=>({value:null,metadata:null}),list:async()=>({keys:[],list_complete:true})}},ctx={waitUntil(p){return p}};
let r=await w.fetch(new Request('https://x/announce',{method:'POST',headers:{'x-announce-key':'k'},body:JSON.stringify(a)}),env,ctx);
console.log('POST',await r.text(),calls.map(c=>[c[0],c[1].chat_id,c[1].reply_markup,(c[1].caption||'').replace(/<[^>]+>/g,'').length]));console.log(calls[0][1].caption.slice(-230));
await w.fetch(new Request('https://x/setup'),env,ctx);
for(const[id,t]of[[9,'/tuzat ch-x'],[9,'/kanal ch-x'],[3,'/tuzat ch-x']]){calls=[];const p=[];await w.fetch(new Request('https://x/tg',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':sec},body:JSON.stringify({message:{message_id:1,chat:{id,type:'private'},from:{id,first_name:'A',language_code:'uz'},text:t}})}),env,{waitUntil(x){p.push(x)}});await Promise.all(p);
console.log(id,t,calls.map(c=>[c[0],c[1].chat_id,c[1].message_id,!!c[1].caption,c[1].reply_markup?'kb':'-',(c[1].text||'').slice(0,60)]))}
