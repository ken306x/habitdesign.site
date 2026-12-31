// ---- 詰めたデータから、描画に使う並びを作る。画面とは別の処理(Worker)で動く
const PI=Math.PI,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),HL=140.871*PI/180,HB=38.2519*PI/180,NC=121,HC=3600;let ec;
const nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function gz(x,y){const u=clamp((x+HC)/(2*HC)*(NC-1),0,NC-1.001),v=clamp((y+HC)/(2*HC)*(NC-1),0,NC-1.001),i=u|0,j=v|0,a=u-i,b=v-j,e=(p,q)=>ec[q*NC+p]/10;return a+b<1?e(i,j)+(e(i+1,j)-e(i,j))*a+(e(i,j+1)-e(i,j))*b:e(i+1,j+1)+(e(i,j+1)-e(i+1,j+1))*(1-a)+(e(i+1,j)-e(i+1,j+1))*(1-b)}
const NB=33741,LN=[1509,2673,80,7,285];
// 読む順番。詰めるときも同じものを使う
function cityRaw(c,I){const r={};ec=r.ec=grid(c,121,121,I&&I.ec);r.er=grid(c,241,241,I&&I.er);r.t=towns(c,NB,gz,I&&I.t);r.L=LN.map((n,k)=>lines_(c,n,I&&I.L[k]));r.lm=bits(c,1440,720,I&&I.lm);return r}
function city(D){const{er,t,L,lm}=cityRaw(RD(D)),{n,h:hh,z:zz,r:rs}=t,C={ec,er,n},m=NB,tp=n.reduce((s,v)=>s+v,0);
 const pos=new Int16Array(tp*5*6),idx=new Uint32Array(tp*9),ed=new Int16Array(tp*8);let v=0,q=0,e=0;C.at=new Uint32Array(m);
 const nb=new Int8Array(pos.buffer),put=(x,y,z,nx,ny,nz,h)=>{const i=v*6;pos[i]=x;pos[i+1]=y;pos[i+2]=z;const j=v*12+6;nb[j]=nx;nb[j+1]=ny;nb[j+2]=nz;nb[j+3]=h;return v++};
 for(let i=0;i<m;i++){const r=rs[i],z0=zz[i]-25,z1=zz[i]+hh[i],c=r.length;
  for(let j=0;j<c;j++){const p=r[j],s=r[(j+1)%c],dx=s[0]-p[0],dy=s[1]-p[1],l=Math.hypot(dx,dy)||1,nx=dy/l*127,ny=-dx/l*127;const o=put(p[0],p[1],z0,nx,ny,0,0);put(s[0],s[1],z0,nx,ny,0,0);put(s[0],s[1],z1,nx,ny,0,127);put(p[0],p[1],z1,nx,ny,0,127);idx[q]=o;idx[q+1]=o+1;idx[q+2]=o+2;idx[q+3]=o;idx[q+4]=o+2;idx[q+5]=o+3;q+=6;if(hh[i]>140||Math.hypot(p[0],p[1])<1400){ed.set([p[0],p[1],z1,0,s[0],s[1],z1,0],e);e+=8}}
  const o=C.at[i]=v;for(const p of r)put(p[0],p[1],z1,0,0,127,127);const t=earcut(r.flat());for(const w of t)idx[q++]=o+w}
 C.pos=pos.slice(0,v*6);C.idx=idx.slice(0,q);C.ed=ed.slice(0,e);C.h=hh;
 // 地面
 const gp=new Float32Array(NC*NC*3),gn=new Int8Array(NC*NC*4),gi=[];for(let j=0;j<NC;j++)for(let i=0;i<NC;i++){const o=j*NC+i,E=(p,q)=>ec[clamp(q,0,NC-1)*NC+clamp(p,0,NC-1)]/10,s=2*HC/(NC-1);gp.set([-HC+i*s,-HC+j*s,E(i,j)],o*3);const N=nrm([E(i-1,j)-E(i+1,j),E(i,j-1)-E(i,j+1),2*s]);gn.set([N[0]*127,N[1]*127,N[2]*127,127],o*4);if(i<NC-1&&j<NC-1)gi.push(o,o+1,o+NC,o+1,o+NC+1,o+NC)}C.gp=gp;C.gn=gn;C.gi=new Uint16Array(gi);
 const NR=241,rp=new Float32Array(NR*NR*3),ri=[];for(let j=0;j<NR;j++)for(let i=0;i<NR;i++){const o=j*NR+i;rp.set([-9e4+i*750,-9e4+j*750,er[o]],o*3);if(i<NR-1&&j<NR-1)ri.push(o,o+1,o+NR,o+1,o+NR+1,o+NR)}C.rp=rp;const rn=new Int8Array(NR*NR*4);for(let j=0;j<NR;j++)for(let i=0;i<NR;i++){const E=(p,q)=>Math.max(0,er[clamp(q,0,NR-1)*NR+clamp(p,0,NR-1)]),N=nrm([(E(i-1,j)-E(i+1,j))*5,(E(i,j-1)-E(i,j+1))*5,1500]);rn.set(N.map(v=>v*127),(j*NR+i)*4)}C.rn=rn;C.ri=new Uint16Array(ri);
 const [mn,pd,rl,rv,co]=L,seg=(L,z)=>{const o=[];for(const l of L)for(let i=1;i<l.length;i++)for(const p of[l[i-1],l[i]])o.push(p[0]/4,p[1]/4,gz(p[0]/4,p[1]/4)+z);return new Float32Array(o)};C.mn=seg(mn,.6);C.pd=seg(pd,.5);C.rl=seg(rl,1);C.rv=rv;C.L0=mn;
 // 世界
 const uv=(lo,la)=>{const c=Math.cos(la),x=c*Math.sin(lo-HL),y=c*Math.cos(lo-HL),z=Math.sin(la);return[x,z*Math.cos(HB)-y*Math.sin(HB),z*Math.sin(HB)+y*Math.cos(HB)]};
 const dots=[],GN=52000,ga=PI*(3-Math.sqrt(5));for(let i=0;i<GN;i++){const z=1-2*(i+.5)/GN,la=Math.asin(z),lo=(i*ga)%(2*PI),px=Math.floor(lo/(2*PI)*1440),py=Math.min(719,Math.floor((90-la*180/PI)*4)),b=py*1440+px;if(lm[b])dots.push(...uv(lo-PI,la))}C.dots=new Float32Array(dots);C.lm=new Uint8Array(1440*720);for(let i=0;i<C.lm.length;i++)C.lm[i]=lm[i]*255;
 const cs=[];for(const l of co)for(let i=1;i<l.length;i++)cs.push(...uv(l[i-1][0]/180*PI/180,l[i-1][1]/180*PI/180),...uv(l[i][0]/180*PI/180,l[i][1]/180*PI/180));C.coast=new Float32Array(cs);
 return C}
// 人とネコ。1点を20バイトに並べる(位置と色の番号、向き、骨、重み)
const pack20=r=>{const n=r.n,b=new ArrayBuffer(n*20),s=new Int16Array(b),u=new Uint8Array(b),z=new Int8Array(b);for(let i=0;i<n;i++){for(let j=0;j<3;j++){s[i*10+j]=r.p[i*3+j];z[i*20+8+j]=r.nm[i*3+j]}s[i*10+3]=r.k[i];for(let j=0;j<4;j++){u[i*20+12+j]=r.q[i*4+j];u[i*20+16+j]=r.w[i*4+j]}}return b};
function people(D,H){const c=RD(D),B=MT(),men=H[0].map(([k,n,nf,J])=>{const r=mesh(c,{n,nt:nf/3},B);let hem=9;for(let i=0;i<n;i++)if(r.k[i]==0&&Math.abs(r.p[i*3+1])<520)hem=Math.min(hem,r.p[i*3+2]*.00025);return{k,b:pack20(r),ix:Uint16Array.from(r.ix),nf,J,hem}});
 // ネコは、光の点に使う分を先頭に集める
 const C=MT(),F=new Uint16Array(2).fill(32768),cat=H[1].map(([n,nt])=>{const r=mesh(c,{n,nt},C),b=pack20(r),o=new ArrayBuffer(n*20),A=new Uint8Array(b),O=new Uint8Array(o),to=new Uint16Array(n),f=[];let a=0;for(let i=0;i<n;i++)a+=f[i]=1-c.bit(F,0);let d=a;a=0;for(let i=0;i<n;i++){const t=to[i]=f[i]?a++:d++;O.set(A.subarray(i*20,i*20+20),t*20)}return{b:o,ix:Uint16Array.from(r.ix,i=>to[i]),nf:nt*3}});return{men,cat}}
// 画面と別の処理なら送り返し、普通のスクリプトなら渡す
function give(n,r){if(typeof document=='undefined'){const T=new Set(),f=v=>{if(v instanceof ArrayBuffer)T.add(v);else if(ArrayBuffer.isView(v))T.add(v.buffer);else if(v&&typeof v=='object')Object.values(v).forEach(f)};f(r);postMessage(r,[...T])}else window['on_'+n](r)}
const B64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
