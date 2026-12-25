// ================= FILES =================
function inflate(b){ // for phones without DecompressionStream
let p=10,bb=0,bn=0;const f=b[3];if(f&4)p+=2+b[p]+(b[p+1]<<8);if(f&8)while(b[p++]);if(f&16)while(b[p++]);
let o=new Uint8Array(b.length*4),n=0;const bits=k=>{while(bn<k){bb|=b[p++]<<bn;bn+=8}const v=bb&((1<<k)-1);bb>>>=k;bn-=k;return v},need=k=>{if(n+k>o.length){const q=new Uint8Array(Math.max(o.length*2,n+k));q.set(o);o=q}};
const huff=L=>{const c=new Uint16Array(16),s=new Uint16Array(L.length),q=new Uint16Array(16);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)q[i]=q[i-1]+c[i-1];L.forEach((l,i)=>{if(l)s[q[l]++]=i});return{c,s}};
const sym=h=>{let c=0,f=0,i=0;for(let l=1;l<16;l++){c|=bits(1);const k=h.c[l];if(c-k<f)return h.s[i+c-f];i+=k;f+=k;f<<=1;c<<=1}return 0};
const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
for(let fin=0;!fin;){fin=bits(1);const t=bits(2);if(!t){bb=bn=0;const l=b[p]|b[p+1]<<8;p+=4;need(l);o.set(b.subarray(p,p+l),n);n+=l;p+=l;continue}
let hl,hd;if(t==1){hl=huff([...Array(288)].map((_,i)=>i<144?8:i<256?9:i<280?7:8));hd=huff(Array(30).fill(5))}else{const a=bits(5)+257,d=bits(5)+1,c=bits(4)+4,L=Array(19).fill(0);for(let i=0;i<c;i++)L[OR[i]]=bits(3);const h=huff(L),R=[];while(R.length<a+d){const s=sym(h);if(s<16)R.push(s);else{const v=s==16?R[R.length-1]:0;let k=s==16?3+bits(2):s==17?3+bits(3):11+bits(7);while(k--)R.push(v)}}hl=huff(R.slice(0,a));hd=huff(R.slice(a))}
for(;;){const s=sym(hl);if(s==256)break;if(s<256){need(1);o[n++]=s;continue}const l=LB[s-257]+bits(LE[s-257]),q=sym(hd),d=DB[q]+bits(q<2?0:(q>>1)-1);need(l);for(let i=0;i<l;i++,n++)o[n]=o[n-d]}}
return o.slice(0,n)}
async function loadBin(u){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);let b=new Uint8Array(await r.arrayBuffer());
if(b[0]==31&&b[1]==139){let d=null;try{d=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch(e){}b=d||inflate(b)}
const n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),o=4+n,T={u2:Uint16Array,i2:Int16Array,u1:Uint8Array,i1:Int8Array,f4:Float32Array};
return{h,g:k=>{const a=h.a[k];return a&&new T[a[2]](b.buffer,b.byteOffset+o+a[0],a[1])}}}

// our own packed numbers: stored as differences, bytes sorted by place
async function loadPk(u){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);let b=new Uint8Array(await r.arrayBuffer());if(b[0]===31&&b[1]===139){let d=null;try{d=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch(e){}b=d||inflate(b)}
 const n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),o=4+n,T={i1:Int8Array,u1:Uint8Array,i2:Int16Array,u2:Uint16Array,i4:Int32Array},A={};
 for(const[k,t,c,len,off,del]of J._){const K=T[t],bs=K.BYTES_PER_ELEMENT,N=len*c,raw=new Uint8Array(N*bs),src=b.subarray(o+off,o+off+N*bs);for(let q=0;q<bs;q++)for(let i=0,p=q*N;i<N;i++)raw[i*bs+q]=src[p+i];const x=new K(raw.buffer),y=new K(N);for(let q=0;q<c;q++){let a=0;for(let i=0,p=q*len;i<len;i++){a=del?a+x[p+i]:x[p+i];y[i*c+q]=a}}A[k]=y}return{J,A}}
