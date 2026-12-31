// ---- データの圧縮と展開。同じ手順で両方向に動く(詰めるときは値を渡し、戻すときは値が返る)
const TB=(N,b)=>({t:new Uint16Array((N<<b)*2).fill(32768),b}),TI=N=>({t:new Uint16Array(N*384).fill(32768),u:new Uint16Array(1024).fill(32768)});
function RD(s){let i=5,r=1073741823,c=(s[1]<<24|s[2]<<16|s[3]<<8|s[4])>>>2;
 const bit=(t,k)=>{k*=2;let a=t[k],b=t[k+1],p=a+b>>>5;p=p<16?16:p>4079?4079:p;const m=(r>>>12)*p;let v=0;if(c<m){r=m;t[k]=a+(65535-a>>4);t[k+1]=b+(65535-b>>7)}else{c-=m;r-=m;v=1;t[k]=a-(a>>4);t[k+1]=b-(b>>7)}while(r<4194304){r<<=8;c=c<<8|(s[i-1]<<6|s[i]>>2)&255;i++}return v};
 return{D:1,bit,sym(T,c,v){const o=c<<T.b,t=T.t;let k=1;for(let i=T.b;i>0;i--)k=k*2+bit(t,o+k);return k-(1<<T.b)},
  // 正負のある整数。桁数、符号、上の3桁、残りの順
  int(T,c,v){const t=T.t,o=c*192;let k=1;for(let i=0;i<5;i++)k=k*2+bit(t,o+k);const n=k-32;if(!n)return 0;const g=bit(t,o+32+n);let m=1,i=n-2,q=1;for(;i>=0&&q<8;i--){const b=bit(t,o+(n>12?160:48+n*8)+q);m=m*2+b;q=q*2+b}for(;i>=0;i--)m=m*2+bit(T.u,n*16+i);return g?-m:m}}}
const nb_=v=>32-Math.clz32(v<0?-v:v);
// 形。三角形を隣へたどりながら、新しい点だけを予測との差で持つ
const MT=()=>({p:[0,1,2].map(()=>TI(500)),k:TB(16,4),q:TB(132,5),w3:TI(1),w:TI(84),n:new Uint16Array(6).fill(32768),x:TB(1,16),o:TB(180,3),N:TI(128),Z:TI(16)});
function mesh(c,M,B){const E=!c.D,n=M.n,nt=M.nt,P=new Int32Array(n*3),NM=new Int32Array(n*3),K=new Uint8Array(n),Qq=new Uint8Array(n*4),Ww=new Uint8Array(n*4),Tn=new Uint32Array(nt*3);
 let nv=0,m=0,po=0;const ou=[],inn=[],G=[],st=[];
 let mp,own,used,o2n,scan=0;if(E){mp=new Map();used=new Uint8Array(nt);o2n=new Int32Array(n).fill(-1);own=[];for(let t=0;t<nt;t++)for(let j=0;j<3;j++){const k=M.ix[t*3+j]*65536+M.ix[t*3+(j+1)%3];mp.has(k)?mp.get(k).push(t):mp.set(k,[t])}}
 const addG=(a,b,o)=>{const L=ou[b];for(let i=L.length-1;i>=0;i--){const g=G[L[i]];if(g[3]&&g[1]==a){g[3]=0;return}}G.push([a,b,o,1]);ou[a].push(G.length-1);inn[b].push(G.length-1);st.push(G.length-1)};
 const tri=(x,y,z)=>{Tn[m*3]=x;Tn[m*3+1]=y;Tn[m*3+2]=z;m++;addG(x,y,z);addG(y,z,x);addG(z,x,y)};
 const vert=(a,b,o,src)=>{const v=nv++;ou[v]=[];inn[v]=[];if(E){o2n[src]=v;own.push(src)}let ax=[0,0,0],lc=0;const pr=[0,0,0];
  if(b>=0){const e=[0,1,2].map(j=>P[b*3+j]-P[a*3+j]),f=[0,1,2].map(j=>P[o*3+j]-P[a*3+j]),N=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.sqrt(N[0]*N[0]+N[1]*N[1]+N[2]*N[2])||1;lc=Math.min(7,Math.max(0,nb_(Math.round(Math.sqrt(e[0]*e[0]+e[1]*e[1]+e[2]*e[2])))-2));const q=nb_(Math.round(Math.sqrt(f[0]*f[0]+f[1]*f[1]+f[2]*f[2])));lc=lc*3+(q>lc+2+1?2:q<lc+2?0:1);for(let j=0;j<3;j++){ax[j]=Math.min(3,Math.abs(N[j])/l*4|0);pr[j]=P[a*3+j]+P[b*3+j]-P[o*3+j]}}else if(a>=0){for(let j=0;j<3;j++)pr[j]=P[a*3+j];lc=24}
  let h=0;for(let j=0;j<3;j++){const d=c.int(B.p[j],(lc*4+ax[j])*5+(j?Math.min(4,h>>1):0),E?M.p[src*3+j]-pr[j]:0);P[v*3+j]=pr[j]+d;h=Math.max(h,nb_(d))}
  const kp=a>=0?K[a]:0;K[v]=c.sym(B.k,kp,E?M.k[src]:0);let sum=0;
  for(let j=0;j<4;j++){const q=c.sym(B.q,j*33+(a>=0?Qq[a*4+j]:32),E?M.q[src*4+j]:0);Qq[v*4+j]=q;
   if(j==3){Ww[v*4+3]=(255-sum+c.int(B.w3,0,E?(M.w[src*4+3]-(255-sum)<<24>>24):0))&255;break}
   let w=0,k=0;for(const u of[a,b])if(u>=0){let z=0;for(let i=0;i<4;i++)if(Qq[u*4+i]==q)z=Math.max(z,Ww[u*4+i]);w+=z;k++}w=k?Math.round(w/k):128;w=Math.min(w,255-sum);if(!j&&k==0)w=255;const cx=w==0?0:w>250?1:w>200?2:w>128?3:w>60?4:w>20?5:6,d=c.int(B.w,(j*7+cx)*3+Math.min(2,sum==255?2:sum>240?1:0),E?M.w[src*4+j]-w:0);Ww[v*4+j]=w+d;sum+=w+d}return v};
 let last=0;while(m<nt){let g=-1;while(st.length){const x=st.pop();if(G[x][3]){g=x;break}}
  if(g<0){let t=0;if(E){while(used[scan])scan++;t=scan;used[t]=1}const r=[];for(let j=0;j<3;j++){const s=E?M.ix[t*3+j]:0,kn=c.bit(B.n,j,E?+(o2n[s]>=0):0);r.push(kn?c.sym(B.x,0,E?o2n[s]:0):vert(j?r[j-1]:nv-1,-1,-1,s))}tri(...r);continue}
  const[a,b,o]=G[g];G[g][3]=0;let L=-1,R=-1;for(let i=inn[a].length-1;i>=0;i--){const q=G[inn[a][i]];if(q[3]&&q[0]!=b){L=q[0];break}}for(let i=ou[b].length-1;i>=0;i--){const q=G[ou[b][i]];if(q[3]&&q[1]!=a){R=q[1];break}}
  const near=x=>{if(x<0)return 0;let d=0,e=0;for(let j=0;j<3;j++){const y=P[a*3+j]+P[b*3+j]-P[o*3+j]-P[x*3+j],z=P[a*3+j]-P[b*3+j];d+=y*y;e+=z*z}const f=[0,1,2].map(j=>P[o*3+j]-P[a*3+j]);e=(e+f[0]*f[0]+f[1]*f[1]+f[2]*f[2])/2;return d<e*.18?1:d<e*.7?2:d<e*2?3:d<e*5?4:5};
  let op=0,tt=-1,xo=-1;if(E){const l=mp.get(own[b]*65536+own[a]);if(l)for(const t of l)if(!used[t]){tt=t;break}if(tt>=0){used[tt]=1;for(let j=0;j<3;j++)if(M.ix[tt*3+j]==own[b]&&M.ix[tt*3+(j+1)%3]==own[a])xo=M.ix[tt*3+(j+2)%3];const x=o2n[xo];op=x<0?1:x==L?2:x==R?3:4}}
  op=c.sym(B.o,(near(L)*6+near(R))*5+po,op);po=op;if(!op)continue;
  let x;if(op==1)x=vert(a,b,o,xo);else if(op==2)x=L;else if(op==3)x=R;else x=c.sym(B.x,0,E?o2n[xo]:0);
  Tn[m*3]=b;Tn[m*3+1]=a;Tn[m*3+2]=x;m++;addG(a,x,b);addG(x,b,a)}
 // 向き(法線)は形から計算し、差だけを持つ
 const S=new Float64Array(n*3);for(let t=0;t<nt;t++){const[a,b,d]=[Tn[t*3]*3,Tn[t*3+1]*3,Tn[t*3+2]*3],e0=P[b]-P[a],e1=P[b+1]-P[a+1],e2=P[b+2]-P[a+2],f0=P[d]-P[a],f1=P[d+1]-P[a+1],f2=P[d+2]-P[a+2],x=e1*f2-e2*f1,y=e2*f0-e0*f2,z=e0*f1-e1*f0;for(const i of[a,b,d]){S[i]+=x;S[i+1]+=y;S[i+2]+=z}}
 const er=new Uint8Array(n),pa=new Int32Array(n).fill(-1);for(let t=0;t<nt;t++)for(let j=0;j<3;j++){const a=Tn[t*3+j],b=Tn[t*3+(j+1)%3],hi=Math.max(a,b),lo=Math.min(a,b);if(lo>pa[hi])pa[hi]=lo}
 for(let v=0;v<n;v++){const i=v*3,l=Math.sqrt(S[i]*S[i]+S[i+1]*S[i+1]+S[i+2]*S[i+2])||1,q=[S[i]/l*127,S[i+1]/l*127,S[i+2]/l*127],ab=q.map(Math.abs),z=ab[0]>=ab[1]&&ab[0]>=ab[2]?0:ab[1]>=ab[2]?1:2,r=[0,1,2].filter(j=>j!=z),u=pa[v]>=0?er[pa[v]]:3,s=E?own[v]:0;let mx=0;
  for(const[k,j]of r.entries()){const pp=Math.round(q[j]),d=c.int(B.N,(k*8+Math.min(7,u))*8+(k?Math.min(7,mx):0),E?M.nm[s*3+j]-pp:0);NM[i+j]=pp+d;mx=Math.max(mx,nb_(d))}
  const pz=Math.round(Math.sqrt(Math.max(0,16129-NM[i+r[0]]*NM[i+r[0]]-NM[i+r[1]]*NM[i+r[1]])))*(q[z]<0?-1:1),d=c.int(B.Z,Math.min(7,mx)*2+(Math.abs(pz)<50?1:0),E?M.nm[s*3+z]-pz:0);NM[i+z]=pz+d;er[v]=mx}
 return{n,nt,p:P,nm:NM,k:K,q:Qq,w:Ww,ix:Tn,own}}
// 街。建物の向きと四角の形、地面の高さから次の値を予測する
function grid(c,w,h,v){const o=new Int16Array(w*h),T=TI(14);let i=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++,i++){const A=x?o[i-1]:0,B=y?o[i-w]:0,C=x&&y?o[i-w-1]:0,p=!y?A:!x?B:A>=C&&B>=C||A<=C&&B<=C?(C>=Math.max(A,B)?Math.min(A,B):C<=Math.min(A,B)?Math.max(A,B):A+B-C):A+B-C,D=y&&x<w-1?o[i-w+1]:B,g=Math.abs(A-C)+Math.abs(B-C)+Math.abs(D-B);o[i]=p+c.int(T,nb_(g),v?v[i]-p:0)}return o}
function bits(c,w,h,v){const o=new Uint8Array(w*h),a=(x,y)=>y<0?0:o[y*w+(x+w)%w],t=new Uint16Array(4096).fill(32768);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(x?o[y*w+x-1]:0)|(x>1?o[y*w+x-2]:0)<<1|(x>2?o[y*w+x-3]:0)<<2|a(x-2,y-1)<<3|a(x-1,y-1)<<4|a(x,y-1)<<5|a(x+1,y-1)<<6|a(x+2,y-1)<<7|a(x-1,y-2)<<8|a(x,y-2)<<9|a(x+1,y-2)<<10;o[y*w+x]=c.bit(t,k,v?v[y*w+x]:0)}return o}
function towns(c,m,gz,I){const Tx=TI(14),Ty=TI(196),Tn=TI(9),Tz=TI(1),Ta=TI(40),Tb=TI(72),Th=TI(144),n=new Uint8Array(m),hh=new Uint16Array(m),zz=new Int16Array(m),X=new Int32Array(m),Y=new Int32Array(m),R=[];let ln=4,ux=1,uy=0,dx=0,dy=0,sx=5,sy=5,lh=6,l0=5,l1=5;
 for(let i=0;i<m;i++){const S=Math.min(13,sx+sy>>1);dx=c.int(Tx,S,I?I.X[i]-(i?X[i-1]:0):0);dy=c.int(Ty,S*14+Math.min(13,nb_(dx)),I?I.Y[i]-(i?Y[i-1]:0):0);X[i]=(i?X[i-1]:0)+dx;Y[i]=(i?Y[i-1]:0)+dy;sx=nb_(dx)+sx*3+2>>2;sy=nb_(dy)+sy*3+2>>2;
  ln=n[i]=c.int(Tn,Math.min(8,ln),I?I.n[i]:0);
  const g=Math.round(gz(X[i]/4,Y[i]/4)*10);zz[i]=g+c.int(Tz,0,I?I.z[i]-g:0);
  const r=[[X[i],Y[i]]];let sX=0,sY=0,ax=ux,ay=uy;const N=n[i];
  // e: 前の辺の長さ。向きは直角に曲がると見込む
  for(let j=1;j<N;j++){let px=0,py=0,kn=0;if(j>1){const t=ax;ax=-ay;ay=t}
   if(j==N-1&&j>1){const d=-(sX*ax+sY*ay);px=Math.round(ax*d);py=Math.round(ay*d);kn=1}
   const mj=Math.abs(ay)>Math.abs(ax)?1:0,q=j==1?0:kn?1:2,T=I?I.r[i][j]:0,ex=I?T[0]-r[j-1][0]:0,ey=I?T[1]-r[j-1][1]:0;let a,b;
   const cx=q==0?Math.min(9,l0):q==1?10+(N==4?0:N&1?1:2)*3:20+Math.min(9,j==2?l1:l0);a=c.int(Ta,cx,mj?ey-py:ex-px);const A=(mj?py:px)+a,sl=mj?ax/ay:ay/ax,bp=Math.round(A*sl);b=c.int(Tb,(q*12+Math.min(11,nb_(A)))*2+(N==4?0:1),mj?ex-bp:ey-bp);const B=bp+b,vx=mj?B:A,vy=mj?A:B;r.push([r[j-1][0]+vx,r[j-1][1]+vy]);sX+=vx;sY+=vy;if(j==1)l0=nb_(A);if(j==2)l1=nb_(A);
   const l=Math.sqrt(vx*vx+vy*vy);if(l>(j==1?0:12)){const o=ax*vx+ay*vy<0&&j>1?-1:1;ax=vx/l;ay=vy/l;if(j==1){ux=ax;uy=ay}}}
  R.push(r);
  const e=Math.min(11,Math.max(0,nb_(Math.round(area(r)))-6));const ph=lh;hh[i]=c.int(Th,e*12+Math.min(11,ph),I?I.h[i]:0);lh=nb_(hh[i])}
 return{n,h:hh,z:zz,X,Y,r:R}}
const area=r=>{let s=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];s+=(a[0]-r[0][0])*(b[1]-r[0][1])-(b[0]-r[0][0])*(a[1]-r[0][1])}return Math.abs(s)/2};
function lines_(c,m,I){const Tn=TI(10),Tx=TI(24),Ty=TI(336),o=[];let X=0,Y=0,ln=3,u=5;for(let i=0;i<m;i++){const n=c.int(Tn,Math.min(9,nb_(ln)),I?I[i].length:0),l=[];ln=n;let dx=0,dy=0;for(let j=0;j<n;j++){const f=j?1:0,qx=j>1?dx:0,qy=j>1?dy:0,s=Math.min(11,j>1?nb_(Math.abs(dx)+Math.abs(dy)):0),a=c.int(Tx,f*12+s,I?I[i][j][0]-X-0:0),b=c.int(Ty,(f*12+s)*14+Math.min(13,nb_(a)),I?I[i][j][1]-Y:0);dx=a;dy=b;X+=a;Y+=b;l.push([X,Y])}o.push(l)}return o}
