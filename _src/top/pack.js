// 街と人の元データ(data.json, men.json, cat.json)を詰めて pack.json を作る。元データを変えたときだけ動かす: node _src/top/pack.js
const fs=require('fs'),z=require('zlib'),T=__dirname+'/',rd=f=>fs.readFileSync(T+f,'utf8'),J=f=>JSON.parse(rd(f)),inf=s=>{const b=z.inflateRawSync(Buffer.from(s,'base64'));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
// 詰める側。codec.js の RD と同じ手順
function RE(){let r=1073741823,lo=0,h=0,n=1;const o=[];const sh=()=>{if(lo<0x3FC00000||lo>=1073741824){const c=lo>=1073741824?1:0;let x=h;do{o.push(x+c&255);x=255}while(--n);h=lo>>>22&255}n++;lo=(lo&0x3FFFFF)*256};
 const bit=(t,k,v)=>{k*=2;const a=t[k],b=t[k+1],p=Math.min(4079,Math.max(16,a+b>>>5)),m=(r>>>12)*p;if(v){lo+=m;r-=m;t[k]=a-(a>>4);t[k+1]=b-(b>>7)}else{r=m;t[k]=a+(65535-a>>4);t[k+1]=b+(65535-b>>7)}while(r<4194304){r*=256;sh()}return v};
 return{D:0,bit,o,end(){for(let i=0;i<5;i++)sh();return Uint8Array.from(o)},sym(T,c,v){let k=1;for(let i=T.b-1;i>=0;i--)k=k*2+bit(T.t,(c<<T.b)+k,v>>i&1);return v},
  int(T,c,v){const t=T.t,o=c*192,a=Math.abs(v),n=32-Math.clz32(a);if(n>17)throw Error('大きすぎる値 '+v);let k=1;for(let i=4;i>=0;i--)k=k*2+bit(t,o+k,n>>i&1);if(!n)return 0;bit(t,o+32+n,v<0?1:0);let i=n-2,q=1;for(;i>=0&&q<8;i--)q=q*2+bit(t,o+(n>12?160:48+n*8)+q,a>>i&1);for(;i>=0;i--)bit(T.u,n*16+i,a>>i&1);return v}}}
const earcut=0;
eval(rd('p_codec.js')+rd('p_data.js')+';Object.assign(globalThis,{RD,MT,mesh,cityRaw,people})');
const cum=a=>{const o=new Int16Array(a.length);let s=0;for(let i=0;i<a.length;i++)o[i]=s=(s+a[i])<<16>>16;return o};
// 街
const D=J('data.json'),L=k=>{const n=new Uint16Array(inf(D[k][0])),d=new Int16Array(inf(D[k][1])),t=d.length/2,o=[];let i=0;for(const m of n){const l=[];let x=0,y=0;for(let j=0;j<m;j++,i++){x+=d[i];y+=d[i+t];l.push([x,y])}o.push(l)}return o};
const t={n:new Uint8Array(inf(D.bn)),h:new Uint16Array(inf(D.bh)),z:new Int16Array(inf(D.bz)),X:[],Y:[],r:[]},f=new Int16Array(inf(D.bf)),d=new Int16Array(inf(D.bd)),m=t.n.length;let X=0,Y=0,k=0;
for(let i=0;i<m;i++){t.X.push(X+=f[i]);t.Y.push(Y+=f[i+m]);let x=X,y=Y;const r=[[x,y]];for(let j=1;j<t.n[i];j++,k++)r.push([x+=d[k],y+=d[k+d.length/2]]);t.r.push(r)}
const lb=new Uint8Array(inf(D.land)),lm=new Uint8Array(1440*720);for(let i=0;i<lm.length;i++)lm[i]=lb[i>>3]>>(7-(i&7))&1;
const I={ec:cum(new Int16Array(inf(D.ec))),er:cum(new Int16Array(inf(D.er))),t,lm,L:['main','ped','rail','river','coast'].map(L)};
const c=RE();cityRaw(c,I);const cb=c.end(),q=cityRaw(RD(cb)),same=(a,b,n)=>{if(JSON.stringify(a)!=JSON.stringify(b))throw Error('元と違います: '+n)};
for(const n of['ec','er','lm'])same([...q[n]],[...I[n]],n);for(const n of['n','h','z','X','Y','r'])same([...q.t[n]],[...t[n]],n);same(q.L,I.L,'L');
// 人とネコ
const un=(b,ix)=>{const n=b.byteLength/20,s=new Int16Array(b),u=new Uint8Array(b),g=new Int8Array(b),M={n,nt:ix.length/3,p:new Int32Array(n*3),nm:new Int32Array(n*3),k:new Uint8Array(n),q:new Uint8Array(n*4),w:new Uint8Array(n*4),ix,b};for(let i=0;i<n;i++){for(let j=0;j<3;j++){M.p[i*3+j]=s[i*10+j];M.nm[i*3+j]=g[i*20+8+j]}M.k[i]=s[i*10+3];for(let j=0;j<4;j++){M.q[i*4+j]=u[i*20+12+j];M.w[i*4+j]=u[i*20+16+j]}}return M};
const E=J('men.json'),[v,nn,cc,qq,ww,ff]=E.slice(1).map(inf),A=new Int16Array(v),N=new Int8Array(nn),C=new Uint8Array(cc),Q=new Uint8Array(qq),W=new Uint8Array(ww),F=new Int16Array(ff);let o=0,fo=0;
const men=E[0].map(([k,nv,nf])=>{const b=new ArrayBuffer(nv*20),s=new Int16Array(b),u=new Uint8Array(b),z=new Int8Array(b);for(let j=0;j<3;j++){let t=0;for(let i=0;i<nv;i++){t=(t+A[o*3+j*nv+i])<<16>>16;s[i*10+j]=t;z[i*20+8+j]=N[o*3+j*nv+i]}}for(let i=0;i<nv;i++){s[i*10+3]=C[o+i];for(let j=0;j<4;j++){u[i*20+12+j]=Q[o*4+j*nv+i];u[i*20+16+j]=W[o*4+j*nv+i]}}const ix=new Uint32Array(nf);let t=0;for(let i=0;i<nf;i++){t+=F[fo+i];ix[i]=t&65535}o+=nv;fo+=nf;return un(b,ix)});
const cat=J('cat.json').map(([b,x])=>un(inf(b),Uint32Array.from(new Uint16Array(inf(x)))));
const e=RE(),B=MT(),G=MT(),fb=new Uint16Array(2).fill(32768);for(const M of men)mesh(e,M,B);for(const M of cat){const r=mesh(e,M,G),a=Math.floor(M.n*.13);for(const i of r.own)e.bit(fb,0,i<a?0:1)}
const pb=e.end(),H=[E[0],cat.map(M=>[M.n,M.nt])],R=people(RD?pb:0,H);
// 三角形を1つずつ、点の中身まで元と比べる
const keys=(b,ix)=>{const u=Buffer.from(b),V=i=>u.toString('latin1',i*20,i*20+20),o=[];for(let i=0;i<ix.length;i+=3){const a=[V(ix[i]),V(ix[i+1]),V(ix[i+2])],r=[a[0]+a[1]+a[2],a[1]+a[2]+a[0],a[2]+a[0]+a[1]];o.push(r.sort()[0])}return o.sort()};
[...men,...cat].forEach((M,i)=>{const r=[...R.men,...R.cat][i];same(keys(r.b,r.ix),keys(M.b,M.ix),'形 '+i)});
cat.forEach((M,i)=>{const n=Math.floor(M.n*.13),S=b=>Array.from({length:n},(_,i)=>Buffer.from(b).toString('latin1',i*20,i*20+20)).sort();same(S(R.cat[i].b),S(M.b),'ネコの点')});
fs.writeFileSync(T+'pack.json',JSON.stringify({city:Buffer.from(cb).toString('base64'),people:Buffer.from(pb).toString('base64'),head:H}));console.log('街',cb.length,'人とネコ',pb.length,'バイト。元のデータと同じ中身に戻ることを確かめました');
