const $=s=>document.querySelector(s),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,M=$('main'),CV=$('#c'),PI=Math.PI;
const HL=DATA.home[0]*PI/180,HB=DATA.home[1]*PI/180;
// ---- 行列
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const view=(R,U,F,e)=>new Float32Array([R[0],U[0],-F[0],0,R[1],U[1],-F[1],0,R[2],U[2],-F[2],0,-dot(R,e),-dot(U,e),dot(F,e),1]);
// ---- 色。白、灰青、青1色
const COM=`precision highp float;
#define BG vec3(.933,.945,.965)
`;
const VC=COM+`attribute vec3 a;attribute vec4 n;uniform mat4 V,S1,S2;uniform vec3 K,off;uniform float cut;varying vec3 w,N;varying float h;varying vec4 s1,s2;void main(){w=a*K+off;if(cut<900.)w.z=mix(w.z,min(w.z,cut),1.-smoothstep(32.,48.,length(w.xy)));N=n.xyz;h=n.w;s1=S1*vec4(w,1.);s2=S2*vec4(w,1.);gl_Position=V*vec4(w,1.);}`;
const FC=`#extension GL_OES_standard_derivatives:enable
`+COM+`varying vec3 w,N;varying float h;varying vec4 s1,s2;uniform sampler2D d1,d2,riv;uniform vec3 E,L;uniform float D,veil,mode,al,near,sz,fr,iso;uniform vec3 an,tint,bgc,lt,shc;
float dp(sampler2D t,vec2 u){return dot(texture2D(t,u),vec4(1.,1./255.,1./65025.,0.));}
float sh(sampler2D t,vec3 p,float b,float px){float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(p.z-b,dp(t,p.xy+vec2(i,j)*px));return s/9.;}
void main(){vec3 nn=normalize(N);float l=max(dot(nn,L),0.);vec3 p=s1.xyz*.5+.5,q=s2.xyz*.5+.5;float s=1.;vec2 lot=abs(w.xy-an.xy);float il=near*(1.-smoothstep(7.5,9.5,max(lot.x,lot.y)))*step(an.z-2.,w.z);float a1=1.;
 if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.)a1=sh(d1,p,.0011,sz);s=a1;if(il>0.){float a2=sh(d2,q,.0012,.0009);s=mix(a1,a2,il);}
 vec3 c;float up=step(.9,nn.z);float lit=s*mix(clamp(l*1.5,0.,1.),1.,up*step(mode,.5));
 if(mode<.5){vec3 side=mix(vec3(.655,.715,.805),vec3(.80,.845,.905),h);side=mix(side,vec3(.955,.965,.98),l*s*.75);vec3 top=mix(vec3(.80,.85,.92),vec3(1.),s);c=mix(side,top,up);}
 else{c=mix(vec3(.765,.815,.890),vec3(.957,.966,.982),s*clamp(l*1.5,0.,1.));
  vec2 u=w.xy/7200.+.5;float r=texture2D(riv,u).r;c=mix(c,mix(vec3(.62,.72,.88),vec3(.76,.835,.945),s),smoothstep(.35,.65,r));
  float z=w.z/5.,f=abs(fract(z-.5)-.5)/max(fwidth(z),1e-4);c=mix(c,vec3(.55,.62,.72),(1.-smoothstep(.4,1.2,f))*.30*(1.-smoothstep(.35,.65,r))*step(150.,D)*(1.-smoothstep(.1,.5,fwidth(z))));}
 if(mode>1.5){c=mix(vec3(.69,.75,.845),vec3(1.),s*(.35+.65*l));c*=mix(vec3(1.),vec3(.925,.942,.972),step(w.z,an.z+.2)*near*up);if(h<-.004){float m=floor(-h*127.+.5);vec3 t=m<1.5?vec3(1.):m<2.5?vec3(.86,.915,.935):m<3.5?vec3(.85,.89,.945):m<4.5?vec3(.925,.945,.98):m<5.5?vec3(.83,.88,.95):m<6.5?vec3(.90,.925,.96):m<7.5?vec3(.965,.975,.99):m<8.5?vec3(1.):m<9.5?vec3(.80,.87,.905):m<10.5?vec3(.90,.93,.97):vec3(.95,.97,1.);c=mix(vec3(.60,.66,.78),vec3(1.05),s*(.30+.40*l)+.30*(.5+.5*dot(nn,normalize(vec3(-.55,-.35,.75)))))*t;if(m>7.5&&m<8.5)c=vec3(1.,.985,.94);if(m>10.5)c=vec3(.93,.965,1.);}}if(mode>2.5){float k=.5+.5*dot(nn,normalize(vec3(-.55,-.35,.75)));c=tint*mix(vec3(.60,.66,.80),vec3(1.06),k);c+=pow(1.-max(dot(nn,normalize(E-w)),0.),3.)*.16;}if(mode>3.5)c=vec3(.70,.765,.862);
 c*=mode>3.5?shc:mix(shc,lt,mode>2.5?.62:lit);
 float dist=length(w-E),f=1.-exp(-pow(dist/fr,3.));f=max(f,smoothstep(2150.,2650.,length(w.xy-vec2(0.,700.))));f=max(f,veil);
 if(mode<1.5)f=max(f,iso*.62*smoothstep(7.,10.,max(abs(w.x),abs(w.y))));
 gl_FragColor=vec4(mix(c,bgc,clamp(f,0.,1.)),al);}`;
const VH=COM+`attribute vec3 a;attribute vec4 n;uniform mat4 V;uniform vec3 p0,p1,sd,L;uniform vec4 rr;uniform float fz;varying vec3 w,N;varying float h;varying vec4 s1,s2;void main(){vec3 ax=normalize(p1-p0),s=normalize(sd-ax*dot(sd,ax)),f=cross(s,ax);vec2 r=mix(abs(rr.xy),rr.zw,n.w);float e=min(r.x,r.y)*(rr.x<0.?.04:1.);w=mix(p0,p1,n.w)+s*a.x*r.x+f*a.y*r.y+ax*a.z*e;N=normalize(s*a.x/r.x+f*a.y/r.y+ax*a.z/e);h=1.;s1=vec4(9.);s2=vec4(9.);if(fz>-900.){w.xy-=L.xy/L.z*(w.z-fz);w.z=fz+.012;}gl_Position=V*vec4(w,1.);}`;
const VD=COM+`attribute vec3 a;uniform mat4 V;uniform vec3 K,off;varying float z;void main(){gl_Position=V*vec4(a*K+off,1.);z=gl_Position.z*.5+.5;}`,FD=COM+`varying float z;void main(){vec3 e=fract(z*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);gl_FragColor=vec4(e,1.);}`;
const VL=COM+`attribute vec4 a;uniform mat4 V;uniform vec3 K,off,E;uniform float D,ps,gl,fr,bi,cut;varying float f,fa;void main(){vec3 w=a.xyz*K+off;if(cut<900.)w.z=mix(w.z,min(w.z,cut),1.-smoothstep(32.,48.,length(w.xy)));fa=a.w;gl_Position=V*vec4(w,1.);gl_PointSize=ps*(.45+.55*fa);gl_Position.z-=bi*gl_Position.w*(1.-gl);
 if(gl>.5){vec3 n=normalize(w-off);f=1.-smoothstep(.06,.30,dot(n,normalize(E-w)));}else{f=1.-exp(-pow(length(w-E)/fr,3.));f=max(f,smoothstep(2150.,2650.,length(w.xy-vec2(0.,700.))));}}`,FL=COM+`varying float f,fa;uniform vec4 col;uniform float veil,pt;void main(){float k=pt>.5?smoothstep(.5,.36,length(gl_PointCoord-.5)):1.;gl_FragColor=vec4(col.rgb,col.a*k*fa*(1.-f)*(1.-veil));}`;
const VR=COM+`attribute vec3 a;attribute vec4 n;uniform mat4 V;varying vec3 w,N;void main(){w=a;N=n.xyz;gl_Position=V*vec4(a.xy,a.z*1.7,1.);}`,FR=`#extension GL_OES_standard_derivatives:enable
`+COM+`varying vec3 w,N;uniform vec3 E;uniform float D,veil;void main(){vec3 W=vec3(w.xy,w.z*1.7),n=normalize(N);float l=dot(n,normalize(vec3(-.72,.25,.55)));float sea=1.-smoothstep(-.2,1.2,w.z);vec3 c=mix(vec3(.50,.60,.76),vec3(1.),smoothstep(-.15,.60,l));float z=w.z/100.,f=abs(fract(z-.5)-.5)/max(fwidth(z),1e-4);c=mix(c,vec3(.52,.60,.72),(1.-smoothstep(.3,1.1,f))*.35*(1.-smoothstep(.15,.6,fwidth(z)))*step(8.,w.z));c=mix(c,vec3(.80,.86,.945),sea);
 float d=length(W-E),k=1.-exp(-pow(d/(D*2.4),3.));k=max(k,smoothstep(62000.,88000.,length(w.xy)));gl_FragColor=vec4(mix(c,BG,clamp(max(k,veil),0.,1.)),1.);}`;
// 地球。画面の1点ごとに球との交点を求める
const VG='attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,.9999,1.);}',FG=COM+`varying vec2 p;uniform vec3 E,R,U,F;uniform vec2 T,o;uniform float veil,px;uniform sampler2D lm;uniform vec4 hm;const float G=6371.;void main(){vec3 d=normalize(F+R*(p.x-o.x)*T.x+U*(p.y-o.y)*T.y);vec3 m=E+vec3(0.,0.,G);float b=dot(m,d),q=length(m-b*d);float aa=length(m)*px;vec3 c=BG;c=mix(c,vec3(.80,.86,.95),exp(-max(q-G,0.)/220.)*.55);
 float h=G*G-q*q;if(h>0.){vec3 n=(m+d*(-b-sqrt(h)))/G;float v=-dot(n,d),l=dot(n,normalize(-R*.55+U*.62-F*.6));vec3 s=mix(vec3(.73,.79,.885),vec3(.985,.99,1.),smoothstep(-.25,.85,l));float z=n.z*hm.y+n.y*hm.x,y=n.z*hm.x-n.y*hm.y,la=asin(clamp(z,-1.,1.)),lo=atan(n.x,y)+hm.z;float k=texture2D(lm,vec2(fract(lo/6.2831853+.5),.5-la/3.14159265)).r;s*=mix(vec3(.905,.935,.985),vec3(1.),k);s=mix(vec3(.80,.86,.95),s,smoothstep(0.,.42,v));c=mix(c,s,smoothstep(G,G-aa*1.5,q));}
 gl_FragColor=vec4(mix(c,BG,veil),1.);}`;
let g=null,P={},B={},tx={},ready=0,lost=0;
function prog(vs,fs){const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x)+s.slice(0,80));return x},p=g.createProgram();g.attachShader(p,sh(35633,vs));g.attachShader(p,sh(35632,fs));g.bindAttribLocation(p,0,'a');g.bindAttribLocation(p,1,'n');g.bindAttribLocation(p,2,'bi');g.bindAttribLocation(p,3,'bw');g.linkProgram(p);const u={},n=g.getProgramParameter(p,35718);for(let i=0;i<n;i++){const k=g.getActiveUniform(p,i).name;u[k]=g.getUniformLocation(p,k)}return{p,u}}
const buf=(d,t=34962)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,35044);return b};
// ---- データを元に戻す
async function inf(s){const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()}
const cum=a=>{const o=new Int32Array(a.length);let s=0;for(let i=0;i<a.length;i++){s=(s+a[i])<<16>>16;o[i]=s}return o};
async function lines(k){const n=new Uint16Array(await inf(DATA[k][0])),d=new Int16Array(await inf(DATA[k][1])),t=d.length/2,o=[];let i=0;for(const m of n){const l=[];let x=0,y=0;for(let j=0;j<m;j++,i++){x+=d[i];y+=d[i+t];l.push([x,y])}o.push(l)}return o}
let ec,flow=[],DY;const NC=121,HC=3600;
function gz(x,y){const u=clamp((x+HC)/(2*HC)*(NC-1),0,NC-1.001),v=clamp((y+HC)/(2*HC)*(NC-1),0,NC-1.001),i=u|0,j=v|0,a=u-i,b=v-j,e=(p,q)=>ec[q*NC+p]/10;return a+b<1?e(i,j)+(e(i+1,j)-e(i,j))*a+(e(i,j+1)-e(i,j))*b:e(i+1,j+1)+(e(i,j+1)-e(i+1,j+1))*(1-a)+(e(i+1,j)-e(i+1,j+1))*(1-b)}
let CPU=null;
async function decode(){const [a,b,bn,bh,bz,bf,bd]=await Promise.all(['ec','er','bn','bh','bz','bf','bd'].map(k=>inf(DATA[k])));ec=cum(new Int16Array(a));const er=cum(new Int16Array(b));const C={er,tops:[]};
 const n=new Uint8Array(bn),hh=new Uint16Array(bh),zz=new Int16Array(bz),f=new Int16Array(bf),d=new Int16Array(bd),m=n.length,tp=n.reduce((s,v)=>s+v,0);
 const pos=new Int16Array(tp*5*6),idx=new Uint32Array(tp*9),ed=new Int16Array(tp*8);let v=0,q=0,e=0,k=0,X=0,Y=0;const dt=d.length/2;
 const nb=new Int8Array(pos.buffer),put=(x,y,z,nx,ny,nz,h)=>{const i=v*6;pos[i]=x;pos[i+1]=y;pos[i+2]=z;const j=v*12+6;nb[j]=nx;nb[j+1]=ny;nb[j+2]=nz;nb[j+3]=h;return v++};
 for(let i=0;i<m;i++){X+=f[i];Y+=f[i+m];let x=X,y=Y;const r=[[x,y]];for(let j=1;j<n[i];j++,k++){x+=d[k];y+=d[k+dt];r.push([x,y])}const z0=zz[i]-25,z1=zz[i]+hh[i],c=r.length;const low=Math.max(0,127-hh[i]*.9);
  for(let j=0;j<c;j++){const p=r[j],s=r[(j+1)%c],dx=s[0]-p[0],dy=s[1]-p[1],l=Math.hypot(dx,dy)||1,nx=dy/l*127,ny=-dx/l*127;const o=put(...p,z0,nx,ny,0,0);put(...s,z0,nx,ny,0,0);put(...s,z1,nx,ny,0,127);put(...p,z1,nx,ny,0,127);idx.set([o,o+1,o+2,o,o+2,o+3],q);q+=6;if(hh[i]>140||Math.hypot(p[0],p[1])<1400){ed.set([p[0],p[1],z1,0,s[0],s[1],z1,0],e);e+=8}}
  for(const S of SC)if(S.roof&&Math.abs(X/4-S.o[0])<150&&Math.abs(Y/4-S.o[1])<150){let c=false;const px=S.o[0]*4,py=S.o[1]*4;for(let a=0,b=r.length-1;a<r.length;b=a++)if((r[a][1]>py)!=(r[b][1]>py)&&px<(r[b][0]-r[a][0])*(py-r[a][1])/(r[b][1]-r[a][1])+r[a][0])c=!c;if(c)S.rz=Math.max(S.rz||0,z1/10)}
  if(i%31==0&&hh[i]>60&&Math.hypot(X/4-170,Y/4-330)<1100)C.tops.push([X/4,Y/4,z1/10+1]);const o=v;for(const p of r)put(...p,z1,0,0,127,127);const t=earcut(r.flat());for(const w of t)idx[q++]=o+w}
 C.pos=pos.subarray(0,v*6);C.idx=idx.subarray(0,q);C.ed=ed.subarray(0,e);
 // 地面
 const gp=new Float32Array(NC*NC*3),gn=new Int8Array(NC*NC*4),gi=[];for(let j=0;j<NC;j++)for(let i=0;i<NC;i++){const o=j*NC+i,E=(p,q)=>ec[clamp(q,0,NC-1)*NC+clamp(p,0,NC-1)]/10,s=2*HC/(NC-1);gp.set([-HC+i*s,-HC+j*s,E(i,j)],o*3);const N=nrm([E(i-1,j)-E(i+1,j),E(i,j-1)-E(i,j+1),2*s]);gn.set([N[0]*127,N[1]*127,N[2]*127,127],o*4);if(i<NC-1&&j<NC-1)gi.push(o,o+1,o+NC,o+1,o+NC+1,o+NC)}C.gp=gp;C.gn=gn;C.gi=new Uint16Array(gi);
 const NR=241,rp=new Float32Array(NR*NR*3),ri=[];for(let j=0;j<NR;j++)for(let i=0;i<NR;i++){const o=j*NR+i;rp.set([-9e4+i*750,-9e4+j*750,er[o]],o*3);if(i<NR-1&&j<NR-1)ri.push(o,o+1,o+NR,o+1,o+NR+1,o+NR)}C.rp=rp;const rn=new Int8Array(NR*NR*4);for(let j=0;j<NR;j++)for(let i=0;i<NR;i++){const E=(p,q)=>Math.max(0,er[clamp(q,0,NR-1)*NR+clamp(p,0,NR-1)]),N=nrm([(E(i-1,j)-E(i+1,j))*5,(E(i,j-1)-E(i,j+1))*5,1500]);rn.set(N.map(v=>v*127),(j*NR+i)*4)}C.rn=rn;C.ri=new Uint16Array(ri);
 const [mn,pd,rl,rv,co]=await Promise.all(['main','ped','rail','river','coast'].map(lines)),seg=(L,z)=>{const o=[];for(const l of L)for(let i=1;i<l.length;i++)for(const p of[l[i-1],l[i]])o.push(p[0]/4,p[1]/4,gz(p[0]/4,p[1]/4)+z);return new Float32Array(o)};C.mn=seg(mn,.6);C.pd=seg(pd,.5);C.rl=seg(rl,1);C.rv=rv;
 // 人の流れ。実際の道の上に、点を並べて歩かせる(人数や場所は想像)
 const rs=L=>{for(const l of L){const s=[];let t=0;for(let i=0;i<l.length;i++){const p=[l[i][0]/4,l[i][1]/4];if(i)t+=Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1]);s.push([p[0],p[1],gz(p[0],p[1])+1.2,t])}if(t>25&&Math.hypot(s[0][0],s[0][1])<1900)flow.push({s,t,j:Math.random(),d:Math.random()<.5?1:-1})}};rs(mn);
 // 世界
 const uv=(lo,la)=>{const c=Math.cos(la),x=c*Math.sin(lo-HL),y=c*Math.cos(lo-HL),z=Math.sin(la);return[x,z*Math.cos(HB)-y*Math.sin(HB),z*Math.sin(HB)+y*Math.cos(HB)]};C.uv=uv;
 const lm=new Uint8Array(await inf(DATA.land)),dots=[],GN=52000,ga=PI*(3-Math.sqrt(5));for(let i=0;i<GN;i++){const z=1-2*(i+.5)/GN,la=Math.asin(z),lo=(i*ga)%(2*PI),px=Math.floor(lo/(2*PI)*1440),py=Math.min(719,Math.floor((90-la*180/PI)*4)),b=py*1440+px;if(lm[b>>3]>>(7-(b&7))&1)dots.push(...uv(lo-PI,la))}C.dots=new Float32Array(dots);C.lm=new Uint8Array(1440*720);for(let i=0;i<C.lm.length;i++)C.lm[i]=(lm[i>>3]>>(7-(i&7))&1)*255;
 const cs=[];for(const l of co)for(let i=1;i<l.length;i++)cs.push(...uv(l[i-1][0]/180*PI/180,l[i-1][1]/180*PI/180),...uv(l[i][0]/180*PI/180,l[i][1]/180*PI/180));C.coast=new Float32Array(cs);
 CPU=C}
// ---- 人。MakeHuman の人体(CC0)を加工した10人。骨を動かして姿勢を作る。体は 前x 左y 上z、単位はm
const BN=['H','S','S1','S2','N','D','lC','lU','lF','lW','lT','lK','lA','lB','rC','rU','rF','rW','rT','rK','rA','rB'],EX=['top','lf','li','lp','rf','ri','rp','eye','mou'],MEN={};
const VM=COM+`attribute vec4 a,n,bi,bw;uniform mat4 V;uniform vec4 b[66];uniform vec3 L,o,tc[8],td[8];uniform vec2 yw;uniform float fz,scl,rv,scan,pz,dq;varying vec3 w,N,tint;varying float h;varying vec4 s1,s2,rp;varying vec3 tin2;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec4 p=vec4(a.xyz*.00025,1.),x=vec4(0.),y=vec4(0.),z=vec4(0.);vec3 q=vec3(0.),m;for(int i=0;i<4;i++){int k=int(bi[i]+.5)*3;vec4 X=b[k],Y=b[k+1];x+=X*bw[i];y+=Y*bw[i];z+=b[k+2]*bw[i];if(dq>.5)q+=bw[i]*(qr(X,p.xyz)+2.*(X.w*Y.xyz-Y.w*X.xyz+cross(X.xyz,Y.xyz)));}if(dq>.5){float l=1./length(x);x*=l;y*=l;q=mix(q,qr(x,p.xyz)+2.*(x.w*y.xyz-y.w*x.xyz+cross(x.xyz,y.xyz)),.55);m=qr(x,n.xyz);}else{q=vec3(dot(x,p),dot(y,p),dot(z,p));m=vec3(dot(x.xyz,n.xyz),dot(y.xyz,n.xyz),dot(z.xyz,n.xyz));}
float r=fract(sin(dot(a.xyz,vec3(.0129,.0782,.0377)))*437.58);h=1.;if(rv<1.){h=smoothstep(r*.7,r*.7+.3,rv);q+=(1.-h)*vec3((r-.5)*.5,(fract(r*7.3)-.5)*.5,.5+r*.9);}q*=scl;w=vec3(q.x*yw.x-q.y*yw.y,q.x*yw.y+q.y*yw.x,q.z)+o;if(scan>-90.){h=exp(-pow((q.z-scan)/.07,2.));if(abs(a.w-3.)<.5)h*=r<.72?0.:.8;}gl_PointSize=pz;N=normalize(vec3(m.x*yw.x-m.y*yw.y,m.x*yw.y+m.y*yw.x,m.z));{int ci=int(min(a.w,7.)+.5);tint=tc[ci];tin2=td[ci];if(a.w>7.5)tint=td[6];}rp=vec4(p.xyz,a.w);s1=vec4(9.);s2=vec4(9.);if(fz>-900.){w.xy-=L.xy/L.z*(w.z-fz);w.z=fz+.012;}gl_Position=V*vec4(w,1.);}`;
// 顔と服の描き込み。形は増やさず、立った姿の座標 rp をもとに面の上へ描く
const PAINT=`varying vec3 tin2;varying vec4 rp;uniform vec3 eye,mou,aS,aW;uniform vec4 lz,pat;uniform float cs,wm;uniform vec4 fa;uniform vec3 e7,sk2;
#define E7 e7
#define SS smoothstep
float li(float d,float w){float p=pat.w;return (1.-SS(w,w+p+.0003,abs(d)))*min(1.,(w*2.2+.0006)/p);}
float bx(vec2 p,vec2 b,float w){vec2 q=abs(p)-b;float d=max(q.x,q.y);return li(d,w);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float ga(float x,float s){return exp(-x*x/(s*s));}
// 顔。fa: x 笑顔 y 目を閉じる z 口を開ける w 目の向き、wm: 女性1 男性0
void face(inout vec3 c,inout float fl,vec3 p,float ay){vec3 sk=c;float u_=eye.y,q=pat.w/u_,sg=sign(p.y),J=fa.x,K=fa.y,O=fa.z;vec2 e=vec2((ay-u_)/u_,(p.z-eye.z)/u_);float f=step(eye.x-.050,p.x)*step(eye.z-.14,p.z);if(f<.5)return;float a=.012+q;
 // 肌の明るさをそろえる
 vec2 m=vec2(p.y,p.z-mou.z)/u_;fl=max(fl,.88*(1.-SS(1.7,3.1,length(vec2(p.y,p.z-mix(eye.z,mou.z,.45))/u_*vec2(1.,.80)))));
 // 頬
 c=mix(c,mix(c,vec3(1.,.50,.45),.55+.45*cs),ga(length((e-vec2(.30,-.72+.05*J))*vec2(.75,1.3)),.36)*(.05+.10*wm+.13*max(J,0.)));
 // まゆ
 float P_=max(J,0.),bx_=(e.x-.02)/.74,bt=mix(.080,.054,wm)*(1.-.60*SS(-.1,1.,bx_))*SS(-.98,-.5,bx_),by=mix(.80,.88,wm)+.07*P_+.12*max(-J,0.)*(.35-bx_)+.12*bx_-.19*bx_*bx_;c=mix(c,mix(tin2,c,.10+.10*wm),(1.-SS(bt-a*.7,bt+a+.012,abs(e.y-by)))*SS(-.95,-.75,bx_)*(1.-SS(.92,1.02,bx_)));
 // 目。黒目を大きく、縦に長くする
 float W=mix(.55,.60,wm),x=(e.x-.03)/W,x2=min(x*x,1.),ti=mix(.05,.045,wm)*x,oh=mix(.36,.47,wm)*(1.-K)*(1.-.10*P_),ar=(.20*K*P_+.02)*(1.-x2),up=oh*pow(1.-x2,.50)+ti+ar,lo=-mix(.29,.35,wm)*(1.-K)*(1.-.32*P_)*pow(1.-x2,.62)+ti*.6+ar,ins=SS(-a,a,up-e.y)*SS(-a,a,e.y-lo)*(1.-SS(1.-a*2.,1.,abs(x)));
 vec2 g=e-vec2(fa.w*sg*.10,.035+.03*P_);float R=mix(.33,.38,wm),r=length(g*vec2(1.,mix(.86,.80,wm)));vec3 ey=mix(vec3(1.),vec3(.80,.83,.92),SS(up-.05,up-.20,e.y)*0.+SS(up-.22,up-.10,e.y));vec3 ir=mix(E7*2.5+vec3(.16,.10,.06),E7*.75,SS(-.30,.14,g.y));ir=mix(ir,E7*.38,SS(R*.80,R*.92,r));ir=mix(ir,vec3(.06,.04,.05),1.-SS(.12,.15+q,length(g*vec2(1.,.8))));ir+=vec3(.22,.15,.10)*(1.-SS(.02,.10+a,abs(length((g+vec2(0.,.02))*vec2(1.,.9))-R*.72)))*SS(-.05,-.20,g.y);ey=mix(ey,ir,1.-SS(R-a,R+a,r));
 ey=mix(ey,vec3(1.),1.-SS(.088,.088+a,length((g-vec2(-.13*sg,.17))*vec2(1.,.85))));ey=mix(ey,vec3(1.),.9*(1.-SS(.042,.042+a,length(g-vec2(.13*sg,-.15)))));c=mix(c,ey,ins);
 float lw=mix(.040,.055,wm)*(.45+.55*SS(-1.,.4,x)),ex=1.-SS(1.,1.05+.05*wm,abs(x)),wg=e.y-up;vec3 lc=mix(vec3(.12,.08,.09),tin2,.25);c=mix(c,lc,(1.-SS(lw,lw+a*1.3,abs(wg-lw*.4)))*ex*step(-1.03,x));
 c=mix(c,lc,mix(.5,1.,wm)*(1.-SS(.026,.03+a,abs(e.y-ti-.05-(e.x-W)*.70)))*SS(W-.08,W-.02,e.x)*(1.-SS(W+.05+.05*wm,W+.09+.05*wm,e.x)));
 c=mix(c,sk*vec3(.72,.52,.48),.75*(1.-K)*(1.-SS(.010,.016+a,abs(e.y-up-mix(.105,.125,wm)+.03*x)))*(1.-SS(.60,.80,abs(x))));c=mix(c,mix(lc,sk,.35),.75*(1.-SS(.010,.014+a,abs(e.y-lo+.010)))*(1.-SS(.85,1.,abs(x)))*SS(-.35,.35,x)*(1.-K));
 // 鼻は小さな影だけ
 c=mix(c,sk*vec3(.80,.58,.53),.75*ga(length((m-vec2(.03,.66))*vec2(1.,1.7)),.062));
 // 口
 float mw=.41+.17*P_+.10*O,mx=m.x/mw,m2=min(mx*mx,1.),cy=(.20*J+.02)*(m2-.35)+.06,e1=1.-m2,op=O*.46*e1,tu=cy+.02*O*e1,tl=cy-op,in_=1.-SS(1.-a,1.,abs(mx)),cl=mix(.05,.10,wm);vec3 lip=mix(sk,vec3(.93,.52,.50),mix(.20,.60,wm)*(.35+.65*cs)*(1.-.45*O)*mix(1.-O,1.,wm));
 c=mix(c,lip,(SS(-a,a,m.y-tl+cl*pow(e1,.7))*SS(-a,a,tl-m.y)+wm*SS(-a,a,tu+.055*e1-m.y)*SS(-a,a,m.y-tu))*in_);
 float mo=SS(-a,a,tu-m.y)*SS(-a,a,m.y-tl)*in_*SS(.02,.10,O);vec3 im=mix(vec3(.70,.30,.28),vec3(.97,.62,.58),SS(.42,.10,(m.y-tl)/max(op,.01)));im=mix(im,vec3(1.,.99,.98),SS(-a,a,m.y-(tu-min(op*.34,.10))));c=mix(c,im,mo);
 c=mix(c,sk*vec3(.50,.23,.21),(1.-SS(.013,.018+a,abs(m.y-tu)))*(1.-SS(1.,1.06,abs(mx)))*.9);}
void paint(inout vec3 c,inout float b,inout float gl,inout float fl){vec3 p=rp.xyz;float k=rp.w,ay=abs(p.y),fr=step(eye.x-.17,p.x);float px=pat.w,hem=lz.x,wa=lz.y,cr=lz.z,kn=lz.w;
 vec3 S=vec3(aS.x,aS.y,aS.z),A=aW-aS;float AL=length(A);vec3 q=vec3(p.x,ay,p.z)-S;float t=dot(q,A)/(AL*AL),ar=SS(.125,.135,t)*SS(S.y+.018,S.y+.024,ay)*step(length(q-A*t),.165);float an=atan(p.y,p.x-S.x+.02),fd=1./(1.+px*260.);
 if(k>4.5&&k<5.5&&(ay>aS.y-.045||ay>.085&&p.z>aS.z-.13||p.x<aS.x-.055&&p.z<aS.z+.05))discard;
 if(k<.5||(k>4.5&&k<5.5)){float ty=k<1.?pat.x:0.;float z=ar>.5?-t*AL:p.z,e=t-.50;
  // しわ
  b+=ar*.0042*sin(e*62.+2.*sin(p.x*60.))*ga(e,.13)+ar*.0025*sin(t*85.+p.x*50.)*ga(t-.93,.08);b+=(1.-ar)*(.0036*sin(p.z*74.+ay*46.+2.*sin(p.y*17.))*ga(p.z-wa+.01,.075)+.0040*sin((p.z*.8+ay*1.1)*66.)*ga(ay-S.y+.03,.05)*ga(p.z-S.z+.16,.09)+.0022*sin(p.z*21.+p.y*34.+sin(p.y*11.)*2.));
  float cuff=SS(.915,.93,t)*ar,hm=(1.-ar)*(1.-SS(hem+.045,hem+.052,p.z));
  if(ty>.5&&ty<1.5){float u=fract(z/.036);float m=SS(.5-px*20.-.02,.5+px*20.+.02,abs(u-.5)*2.);c=mix(c,mix(tin2,c,.42),px*60.>1.?1.:0.);vec3 c0=c;c=mix(tin2,c,m);c=mix(c,mix(tin2,c0,.5),.85*ga(length(vec2(ay-S.y+.012,p.z-S.z+.105)),.058));}
  if(ty>1.5&&ty<2.5){float x=mix(p.x>S.x?p.y:p.y+.03,q.x,ar);float u=fract(z/.066),v=fract(x/.066);float a=SS(.52,.58,u),d=SS(.52,.58,v);c=mix(c,tin2,(a+d)*.42);c=mix(c,vec3(.95,.94,.90),max(li(u-.27,.03),li(v-.27,.03))*.55);}
  if(ty>2.5&&ty<3.5){float x=mix(p.y,atan(q.x,q.z)*.05,ar),r=sin(x*520.);b+=.0010*r*fd;float cb=ga(ay-.055,.020)*(1.-ar)*step(S.x-.02,p.x);b+=cb*.0045*sin(z*150.+sign(p.y-.055*sign(p.y))*1.57);c*=1.-.10*cb*(.5+.5*sin(z*150.));}
  if(ty>3.5&&ty<4.5){float x=mix(p.y,atan(q.x,q.z)*.05,ar);b+=.0012*sin(x*420.)*fd;c*=1.-.35*(li(p.z-wa-.0,.002)*step(.06,ay)*step(ay,.135)+bx(vec2(ay-.098,p.z-wa+.055),vec2(.036,.055),.0016))*(1.-ar)*fr;}
  if(ty>4.5&&ty<5.5){float f=(1.-ar)*fr;c*=1.-.45*f*bx(vec2(ay-.095,p.z-hem-.095),vec2(.042,.011),.0016);c*=1.-.40*f*step(0.,p.y)*bx(vec2(p.y-.085,p.z-S.z+.115),vec2(.026,.006),.0016);c=mix(c,tin2,f*(1.-SS(.0065,.0065+px,length(vec2(p.y-.022,p.z-wa-.035)))));c=mix(c,tin2,ar*step(.0,-q.x)*(1.-SS(.004,.004+px,abs(fract(t*AL/.018)-.5)*.018))*step(.90,t)*step(t,.965)*li(q.x+.02,.004));}
  if(ty>5.5&&ty<6.5){float d=p.z-S.z+.115+ay*.35-(p.x<S.x?.02:0.);float m=max(SS(-.001,.001+px,d),ar);c=mix(c,tin2,m);c=mix(c,vec3(.97),li(d,.006)*(1.-ar));c=mix(c,vec3(.97),li(p.y-.075,.012)*0.+bx(vec2(p.y-.078,p.z-S.z+.150),vec2(.014,.003),.0022)*fr*(1.-ar));}
  if(ty>6.5&&ty<7.5){float f=(1.-ar)*fr;float st=li(p.z-S.z+.075,.0016)*(1.-ar)+f*(bx(vec2(ay-.088,p.z-S.z+.115),vec2(.036,.030),.0014)+li(ay-.050,.0013));c=mix(c,tin2,min(1.,st)*.8);b+=.0004*sin((p.y+p.z)*900.)*fd;}
  if(ty>7.5&&ty<8.5){float f=(1.-ar)*fr;c*=1.-.35*(f*bx(vec2(ay-.105,p.z-hem-.10),vec2(.012,.062),.0018)+li(p.z-S.z+.10-.02*step(p.x,S.x),.0018)*(1.-ar));c=mix(c,tin2,ar*li(t-.86,.03)*.7);}
  if(ty<4.5&&ty!=2.||ty>6.5&&ty<7.5){float rb=max(cuff,hm);b+=rb*.0012*sin((ar>.5?atan(q.x,q.z)*.05:p.y+p.x)*700.)*fd;c*=1.-.10*rb;}
  c*=1.-.20*(1.-ar)*(1.-SS(0.,.014,p.z-hem))*step(k,.5);}
 else if(k<1.5&&pat.y>3.5){float a=atan(p.y,p.x-S.x+.02),dn=SS(wa,cr-.12,p.z);if(pat.y<4.5){b+=.0052*dn*sin(a*22.)*fd;c*=1.-.10*dn*(.5+.5*sin(a*22.+1.2));}else b+=.0034*dn*sin(a*7.+sin(p.z*9.)*.7)+.0014*sin(p.z*26.+a*3.);}
 else if(k<1.5){float ty=pat.y,sd=SS(cr+.05,cr-.02,p.z);float z=p.z;b+=.0040*sin(z*88.+p.x*46.+3.*sin(p.x*30.))*ga(z-kn,.075)+.0042*sin((z-ay*.9-abs(p.x)*.5)*80.)*ga(z-cr-.01,.065)+.0036*sin(z*115.+p.x*60.)*ga(z-.13,.055)+.0015*sin(z*30.+p.x*40.);
  float yc=ay-aS.y*.62;c*=1.-.30*li(p.x-S.x-.005,.0014)*step(p.z,wa);
  if(ty<.5||ty>2.5)b+=.0030*ga(ay-lz.w*0.-.105,.010)*step(S.x,p.x)*step(z,cr+.03);
  if(ty<2.)c*=1.-.40*li((ay-.120)+(z-cr-.11)*.35,.0018)*step(cr+.045,z)*step(z,cr+.16)*fr;
  if(ty>.5&&ty<1.5){float fa=ga(p.x-S.x-.06,.055)*(ga(z-cr+.17,.14)+.7*ga(z-kn,.05));c=mix(c,vec3(.80,.87,.94),fa*.32);c*=.95+.10*hs(floor(p.zy*420.))*fd;c=mix(c,tin2,(li(p.x-S.x-.013,.0011)+li(z-.105,.0014)+li(ay-.012,.0012)*step(cr,z)*fr)*.75);}
  if(ty>1.5&&ty<2.5){c=mix(c,tin2,li(p.x-S.x-.0,.014)*step(z,wa));c=mix(c,tin2,li(z-lz.x*0.-kn-.115,.004)*0.);}}
 else if(k<2.5)face(c,fl,p,ay);
 else if(k<3.5){float a=atan(p.y,p.x+.01);float st=sin(a*46.+sin(p.z*30.)*1.5)+.4*sin(a*97.+p.z*40.);b+=.0005*st*fd;c*=1.+.07*st*fd;c*=1.+.42*ga(p.z-eye.z-.092-.010*sin(a*23.),.020)*cs;gl=1.;}
 else if(k<4.5){float so=1.-SS(.020,.0215+px,p.z);c=mix(c,vec3(.97,.97,.96),so);c*=1.-.3*li(p.z-.021,.0012);float la=step(S.x+.055,p.x)*step(p.x,S.x+.125)*step(.055,p.z);c=mix(c,vec3(.98),la*li(fract((p.x)/.016)*.016-.008,.0022));c=mix(c,tin2,li(p.x-S.x-.045+(p.z-.05)*.5,.009)*step(.024,p.z)*.9);}
 else if(k>7.5){gl=.6;}
 else if(k>5.5&&k<6.5){gl=.35;}
 else if(k>6.5){c=sk2;face(c,fl,p,ay);}
}
`;
const FM=FC.replace('uniform vec3 an,tint,bgc,lt,shc;','uniform vec3 an,bgc,lt,shc;varying vec3 tint;\n'+PAINT).replace('void main(){','void main(){if(mode>4.5){vec2 d=gl_PointCoord-.5;if(mode<5.5&&dot(d,d)>.25)discard;float q=1.;if(mode>5.5){q=1.-abs(dot(normalize(N),normalize(E-w)));q=.10+.90*q*q;}gl_FragColor=vec4(tint,al*h*q);return;}')
 .replace(',3.)*.16;}',',3.)*.16*(1.-fl);}').replace('c=tint*mix(vec3(.60,.66,.80),vec3(1.06),k);','vec3 tc_=tint;float bh=0.,gl=0.,fl=0.;if(mode<3.5&&pat.w<.02){paint(tc_,bh,gl,fl);vec3 X=dFdx(w),Y=dFdy(w),r1=cross(Y,nn),r2=cross(nn,X);float dt=dot(X,r1);vec3 gd=sign(dt)*(dFdx(bh)*r1+dFdy(bh)*r2);nn=normalize(abs(dt)*nn-gd*clamp(1.5-pat.w*260.,0.,1.));}float kk=.5+.5*dot(nn,normalize(vec3(-.55,-.35,.75)));k=mix(k,kk,.9);k=mix(k,.72,fl);float isk=(abs(rp.w-2.)<.5||rp.w>6.5&&rp.w<7.5)?1.:0.;c=tc_*mix(mix(mix(vec3(.60,.66,.80),vec3(.75,.70,.75),cs),vec3(.86,.74,.72),isk*cs),vec3(1.10-.03*isk),mix(SS(.05,.95-.15*isk,k),SS(.36,.50,k),isk*.75+step(2.5,rp.w)*step(rp.w,3.5)*.35));if(gl>.5){vec3 H=normalize(normalize(E-w)+normalize(vec3(-.55,-.35,.75)));c+=tc_*.9*pow(max(dot(nn,H),0.),14.)+.05*pow(max(dot(nn,H),0.),30.);}if(pat.z>.5){float L=clamp(dot(c,vec3(.299,.587,.114)),0.,1.);c=mix(mix(vec3(.455,.535,.670),vec3(.705,.768,.862),SS(.05,.50,L)),vec3(.972,.978,.988),SS(.42,.96,L));}');
// 服の色。t上 p下 s肌 h髪 k靴 i中 a小物 e目。2つ目は柄や縫い目の色
const HX=v=>[1,3,5].map(i=>Math.pow(parseInt(v.slice(i,i+2),16)/255,1)),LOOK={
 homeM:[4,0,'#7f9488 #cdbd9d #ecc9ae #4a4644 #8a5a3c #f8f7f3 #3b3634 #ffffff','#6d8276 #b8a684 #4a4240 #000000 #6d4329 #dddddd #222222 #3a2a22'],
 homeF:[3,3,'#ecd092 #4b5a72 #f0d0b8 #4a352b #f3f1ec #ffffff #7f9fc0 #ffffff','#d9b871 #3f4c61 #5a4035 #000000 #c9c2b4 #dddddd #5f7f9f #3d2a20'],
 stuF1:[3,5,'#f1e6d2 #587aa3 #f3d6c0 #33272a #f5f4f1 #fbfbfa #262a33 #ffffff','#e2d3b8 #d9b27c #4a3532 #000000 #7fa3c8 #dddddd #ea6a4c #35221c'],
 stuF2:[8,4,'#c79d6b #41536f #f2d3bc #4a3129 #f4f2ee #f7f6f2 #7c3f35 #ffffff','#a97f50 #242b38 #4a3330 #000000 #d8d2c6 #dddddd #5c2c25 #35221c'],
 stuM1:[2,1,'#7fa0b8 #3b4f70 #eec9ae #2e2624 #efece6 #f9f8f5 #333333 #ffffff','#3d5f7f #c79a63 #3a2c28 #000000 #3b4f70 #dddddd #222222 #2e1f1a'],
 stuM2:[3,0,'#6f8fa0 #b9ad98 #edc8ac #3b2c26 #3e4a5c #ffffff #333333 #ffffff','#5e7c8c #a39781 #382b27 #000000 #ffffff #dddddd #222222 #2e1f1a'],
 offF:[5,5,'#8fa6c4 #39455b #f1d1ba #4b352c #39455b #fbfaf7 #839bbb #ffffff','#33415c #2e394c #46322e #000000 #28324a #dddddd #5f7899 #35221c'],
 offM:[5,3,'#3f5677 #a79f92 #ebc6aa #2d2726 #6d4a35 #f5f2ea #384d6b #ffffff','#d6b27a #8f877a #3a2e2a #000000 #54372a #dddddd #22324a #2e1f1a'],
 jogM:[6,2,'#f2f5f7 #2c3a50 #e6bd9c #2a2321 #e87354 #ffffff #2b2f36 #ffffff','#2f8fa6 #e87354 #372925 #000000 #ffffff #dddddd #111111 #2e1f1a'],
 jogF:[6,2,'#f5dfd8 #4c5870 #efcdb4 #573c30 #5aa6b5 #ffffff #dddddd #ffffff','#d97f74 #f5dfd8 #4a3430 #000000 #ffffff #dddddd #111111 #35221c']};
const PALE={t:[.80,.85,.925],p:[.63,.70,.82],s:[.90,.92,.955],h:[.52,.59,.72],k:[.93,.95,.985],i:[.93,.95,.98],a:[.62,.70,.83],e:[.9,.92,.96]};
for(const k in LOOK){const l=LOOK[k],a=l[2].split(' ').map(HX),b=l[3].split(' ').map(HX),K='tpshkiae'.split(''),mk=(f,g)=>new Float32Array(K.flatMap((q,i)=>{const c=(g?b:a)[i],y=.3*c[0]+.59*c[1]+.11*c[2],e=PALE[q];return c.map((v,j)=>mix(f?v:q=='h'||q=='e'?v:mix(mix(v,y,.10),1,.07),g?e[j]*(.55+.45*y):e[j]*(.86+.20*y),f))}));l.C=[mk(0,0),mk(0,1),mk(.80,0),mk(.80,1),mk(.42,0),mk(.42,1)]}
const ad=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len=a=>Math.hypot(a[0],a[1],a[2]),lp3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
// 3×3 の行列は [列0,列1,列2]
const ap=(R,v)=>[R[0][0]*v[0]+R[1][0]*v[1]+R[2][0]*v[2],R[0][1]*v[0]+R[1][1]*v[1]+R[2][1]*v[2],R[0][2]*v[0]+R[1][2]*v[1]+R[2][2]*v[2]],mm=(A,B)=>B.map(c=>ap(A,c)),tr=A=>[0,1,2].map(i=>[A[0][i],A[1][i],A[2][i]]);
const eul=(y,p,r)=>{const cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r);return[[cy*cp,sy*cp,-sp],[cy*sp*sr-sy*cr,sy*sp*sr+cy*cr,cp*sr],[cy*sp*cr+sy*sr,sy*sp*cr-cy*sr,cp*cr]]};
const frm=(d,r)=>{const x=nrm(d),z=nrm(cross(x,r));return[x,cross(z,x),z]},axr=(a,t)=>{const c=Math.cos(t),s=Math.sin(t),k=1-c,[x,y,z]=a;return[[c+x*x*k,y*x*k+z*s,z*x*k-y*s],[x*y*k-z*s,c+y*y*k,z*y*k+x*s],[x*z*k+y*s,y*z*k-x*s,c+z*z*k]]};
async function men(){const D=DATA.men,[v,n,c,q,w,f]=await Promise.all(D.slice(1).map(inf));let o=0,fo=0;const A=new Int16Array(v),N=new Int8Array(n),C=new Uint8Array(c),Q=new Uint8Array(q),W=new Uint8Array(w),F=new Int16Array(f);
 for(const[k,nv,nf,J]of D[0]){const b=new ArrayBuffer(nv*20),s=new Int16Array(b),u=new Uint8Array(b),z=new Int8Array(b);for(let j=0;j<3;j++){let t=0;for(let i=0;i<nv;i++){t=(t+A[o*3+j*nv+i])<<16>>16;s[i*10+j]=t;z[i*20+8+j]=N[o*3+j*nv+i]}}for(let i=0;i<nv;i++){s[i*10+3]=C[o+i];for(let j=0;j<4;j++){u[i*20+12+j]=Q[o*4+j*nv+i];u[i*20+16+j]=W[o*4+j*nv+i]}}
  const ix=new Uint16Array(nf);let t=0;for(let i=0;i<nf;i++){t+=F[fo+i];ix[i]=t}const R={};[...BN,...EX].forEach((b,i)=>R[b]=[J[i*3]/1000,J[i*3+1]/1000,J[i*3+2]/1000]);
  let hem=9;for(let i=0;i<nv;i++)if(C[o+i]==0&&Math.abs(s[i*10+1])<520)hem=Math.min(hem,s[i*10+2]*.00025);const m={k,b,ix,nf,R,hem,tl:len(sub(R.lK,R.lT)),sl:len(sub(R.lA,R.lK)),ul:len(sub(R.lF,R.lU)),fl:len(sub(R.lW,R.lF)),h0:R.lA[2],bx:R.lB[0]-R.lA[0],bz:R.lB[2],F0:{}};m.L=m.tl+m.sl;m.s=m.L/.83;
  const Y=[0,1,0];for(const s of'lr'){const g=s=='l'?1:-1,u=sub(R[s+'F'],R[s+'U']),e=sub(R[s+'W'],R[s+'F']),n=nrm(cross(u,e)),hd=sub(R[s+'f'],R[s+'W']),ac=sub(R[s+'i'],R[s+'p']);m.F0[s]={T:tr(frm(sub(R[s+'K'],R[s+'T']),Y)),K:tr(frm(sub(R[s+'A'],R[s+'K']),Y)),U:tr(frm(u,n)),F:tr(frm(e,n)),W:tr(frm(hd,ac)),ac,n}}
  MEN[k]=m;o+=nv;fo+=nf}}
// 姿勢の数: 0腰xyz 3腰の向き(回,前,横) 6胸 9頭 12左足首xyz,かかと,向き,つま先 18右足 24左手首xyz,ひじxyz,手先xyz,てのひらxyz 36右手
const NP=48;
function pose(m,P){const R=m.R,Rh=eul(P[3],P[4],P[5]),Rc=eul(P[6],P[7],P[8]),Rd=eul(P[9],P[10],P[11]),im=(a,b,k)=>eul(mix(P[a],P[b],k),mix(P[a+1],P[b+1],k),mix(P[a+2],P[b+2],k)),G={},T={};let H=[P[0],P[1],P[2]];
 // 脚が届かないときは、腰を下げる
 for(let i=0;i<2;i++)for(const[s,a]of[['l',12],['r',18]]){const h=ad(H,ap(Rh,sub(R[s+'T'],R.H))),dx=P[a]-h[0],dy=P[a+1]-h[1],q=(m.L*.996)**2-dx*dx-dy*dy,z=P[a+2]+Math.sqrt(Math.max(q,.01));if(h[2]>z)H=[H[0],H[1],H[2]-(h[2]-z)]}
 G.H=H;T.H=Rh;const ch=(b,p,r)=>{G[b]=ad(G[p],ap(T[p],sub(R[b],R[p])));T[b]=r};ch('S','H',im(3,6,.35));ch('S1','S',im(3,6,.7));ch('S2','S1',Rc);ch('N','S2',im(6,9,.5));ch('D','N',Rd);
 for(const[s,g,a,b]of[['l',1,12,24],['r',-1,18,36]]){const F=m.F0[s],h=ad(H,ap(Rh,sub(R[s+'T'],R.H))),A=[P[a],P[a+1],P[a+2]],d=sub(A,h),l=clamp(len(d),.1,m.L*.999),u=nrm(d),yw=mix(P[3],P[a+4],.6),Y=[-Math.sin(yw),Math.cos(yw),0],f=nrm(cross(u,Y)),c=clamp((m.tl**2+l*l-m.sl**2)/(2*m.tl*l),-1,1),K=ad(ad(h,u,c*m.tl),f,Math.sqrt(1-c*c)*m.tl);
  G[s+'T']=h;G[s+'K']=K;G[s+'A']=ad(h,u,l);T[s+'T']=mm(frm(sub(K,h),Y),F.T);T[s+'K']=mm(frm(sub(G[s+'A'],K),Y),F.K);T[s+'A']=eul(P[a+4],P[a+3],0);G[s+'B']=ad(G[s+'A'],ap(T[s+'A'],sub(R[s+'B'],R[s+'A'])));T[s+'B']=eul(P[a+4],P[a+5],0);
  // 腕
  const W=[P[b],P[b+1],P[b+2]],C0=ad(G.S2,ap(Rc,sub(R[s+'C'],R.S2))),up=clamp((W[2]-C0[2])/.5,-.15,1),ou=clamp((W[1]-C0[1])*g/.5,-.3,1),RC=mm(Rc,eul(clamp((W[0]-C0[0])/.6,-.5,.8)*-.22*g,0,g*(-.10+.42*Math.max(0,up)+.05*ou+.38*sm(.32,.62,W[2]-C0[2]))));T[s+'C']=RC;G[s+'C']=C0;const S=ad(C0,ap(RC,sub(R[s+'U'],R[s+'C'])));
  let e=sub(W,S),q=clamp(len(e),.12,(m.ul+m.fl)*.992),v=nrm(e),Q=sub([P[b+3],P[b+4],P[b+5]],S),o=sub(Q,v.map(x=>x*dot(Q,v)));o=len(o)<.005?[0,g*.7,-.7]:nrm(o);const cc=clamp((m.ul**2+q*q-m.fl**2)/(2*m.ul*q),-1,1),E=ad(ad(S,v,cc*m.ul),o,Math.sqrt(1-cc*cc)*m.ul),X=ad(S,v,q),ue=sub(E,S),fe=sub(X,E),n=nrm(cross(ue,fe));
  G[s+'U']=S;G[s+'F']=E;G[s+'W']=X;T[s+'U']=mm(frm(ue,n),F.U);{const r0=nrm(ap(RC,sub(R[s+'F'],R[s+'U']))),u1=nrm(ue),cx=cross(r0,u1),sw=Math.atan2(len(cx),dot(r0,u1));if(sw>1.0){const RS=mm(axr(nrm(cx),sw),RC),t2=quat(mm(T[s+'U'],tr(RS))),an=2*Math.atan2(t2[0]*u1[0]+t2[1]*u1[1]+t2[2]*u1[2],t2[3]),a2=Math.atan2(Math.sin(an),Math.cos(an));m.tw=a2;T[s+'U']=mm(axr(u1,a2*mix(1,.5,sm(1.0,1.9,sw))),RS)}}let RF=mm(frm(fe,n),F.F);const hd=nrm([P[b+6],P[b+7],P[b+8]]),pn=[P[b+9],P[b+10],P[b+11]],ac=nrm(cross(pn,hd).map(x=>x*g)),ax=nrm(fe),pr=x=>nrm(sub(x,ax.map(y=>y*dot(x,ax)))),a0=pr(ap(RF,F.ac)),a1=pr(ac),tw=Math.atan2(dot(cross(a0,a1),ax),dot(a0,a1));
  T[s+'F']=mm(axr(ax,tw*.62),RF);T[s+'U']=mm(axr(nrm(ue),clamp(tw,-1.2,1.2)*.12),T[s+'U']);T[s+'W']=mm(frm(hd,ac),F.W);G[s+'f']=ad(X,ap(T[s+'W'],sub(R[s+'f'],R[s+'W'])))}
 G.top=ad(G.D,ap(Rd,sub(R.top,R.D)));return{G,T,m}}
// 回転行列から四元数へ。PB は親の骨。親と符号をそろえると、大きく回しても裏返らない
const PB={S:'H',S1:'S',S2:'S1',N:'S2',D:'N'};for(const s of'lr')Object.assign(PB,{[s+'C']:'S2',[s+'U']:s+'C',[s+'F']:s+'U',[s+'W']:s+'F',[s+'T']:'H',[s+'K']:s+'T',[s+'A']:s+'K',[s+'B']:s+'A'});
const quat=R=>{const[a,b,c]=R,t=a[0]+b[1]+c[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}else if(a[0]>b[1]&&a[0]>c[2]){const s=Math.sqrt(1+a[0]-b[1]-c[2])*2;q=[s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=Math.sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=Math.sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s]}const l=Math.hypot(...q);return q.map(v=>v/l)};
// 置き場所と向きを決める。J は重ねる線のための関節の位置
function place(m,P,x,y,z,hd){const q=pose(m,P),c=Math.cos(hd),s=Math.sin(hd),W=v=>[v[0]*c-v[1]*s+x,v[0]*s+v[1]*c+y,v[2]+z],d=v=>[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]],G=q.G,M=new Float32Array(264),Qs={};BN.forEach((b,i)=>{const R=q.T[b],r=m.R[b],t=sub(G[b],ap(R,r)),u=quat(R),v=Qs[PB[b]];if(v&&u[0]*v[0]+u[1]*v[1]+u[2]*v[2]+u[3]*v[3]<0)for(let k=0;k<4;k++)u[k]=-u[k];Qs[b]=u;const[X,Y,Z,w]=u;M.set([X,Y,Z,w,.5*(t[0]*w+t[1]*Z-t[2]*Y),.5*(t[1]*w+t[2]*X-t[0]*Z),.5*(t[2]*w+t[0]*Y-t[1]*X),-.5*(t[0]*X+t[1]*Y+t[2]*Z)],i*12)});
 const L=s=>[W(G[s+'T']),W(G[s+'K']),W(G[s+'A']),W(G[s+'B'])],A=s=>[W(G[s+'U']),W(G[s+'F']),W(G[s+'W']),W(G[s+'f'])],ln=sub(G.N,G.H);
 return{m,M,x,y,z,c,s,Qs,scl:1,H:W(G.H),C:W(G.S2),N:W(G.N),hd:W(lp3(G.D,G.top,.48)),a:L('l'),b:L('r'),c:c,A:A('l'),B:A('r'),f:d([1,0,0]),l:d([0,1,0]),lean:Math.atan2(ln[0],ln[2]),G}}
// ---- 姿勢を作る道具
const Z=()=>new Array(NP).fill(0),set=(P,i,v)=>{for(let k=0;k<v.length;k++)P[i+k]=v[k];return P};
const tors=(m,P)=>pose(m,P).G,HD=(P,b,w,e,h,p)=>set(P,b,[...w,...e,...h,...p]);
// 腕を角度で決める: q前後 b開き e曲げ i内向き
function armA(m,P,s,q,b,e,i,G,tw=0){const g=s=='l'?1:-1,y=P[6]*.8,D=v=>{const c=Math.cos(y),k=Math.sin(y);return[v[0]*c-v[1]*k,v[0]*k+v[1]*c,v[2]]},S=G[s+'U'],w=q+e,u=D([Math.sin(q)*Math.cos(b),g*Math.sin(b),-Math.cos(q)*Math.cos(b)]),f=D(nrm([Math.sin(w),-g*i+g*Math.sin(b)*.5,-Math.cos(w)])),E=ad(S,u,m.ul),W=ad(E,f,m.fl*.99),hd=nrm(ad(f,D([0,-g*.10,-.05]))),pn=D(nrm([Math.sin(w)*tw,-g,-.1-.3*tw]));return HD(P,s=='l'?24:36,W,E,hd,pn)}
// 足の動き。p は1周期の中の位置、かかとが着いた時が0。立っている間、足は地面に対して止まる
function footW(m,p,st){const S=.62,h0=m.h0,d=m.bx,bz=m.bz,k=m.s,x0=st*.255,at=p=>{let f=p<.09?-.36*(1-sm(0,.09,p)):p<.31?0:1.02*Math.pow((p-.31)/.31,1.9);const gx=x0-st*p;return f>=0?[gx+d-d*Math.cos(f)+(h0-bz)*Math.sin(f),bz+d*Math.sin(f)+(h0-bz)*Math.cos(f),f]:[gx-.055+.055*Math.cos(f)+h0*Math.sin(f)*.5,-.055*Math.sin(f)+h0*Math.cos(f),f]};
 if(p<S){const a=at(p);return[...a,a[2]>.05?.0:a[2]]}const u=(p-S)/(1-S),A=at(S),B=at(0),e=u*u*(3-2*u)*.8+u*.2,f=u<.18?mix(A[2],1.12,sm(0,.18,u)):mix(1.12,B[2],sm(.12,.9,u));return[mix(A[0],B[0]+.02*k*Math.sin(PI*u),e),mix(A[1],B[1],sm(0,.75,u))+.055*k*Math.sin(PI*Math.pow(u,.8)),f,f*sm(0,.25,u)]}
const RK=[[0],[.19,-.53,.40,1.62,1.5],[.40,-.29,.53,1.72,1.6],[.60,.10,.47,.95,.9],[.78,.41,.33,.22,.2],[.91,.44,.205,-.12,-.1],[1]];
// ゆっくり走るとき。ももとかかとの上がりを低くする
const RJ=[[0],[.19,-.45,.30,1.28,1.2],[.40,-.27,.385,1.32,1.2],[.60,.03,.325,.70,.65],[.78,.27,.225,.14,.12],[.91,.33,.160,-.10,-.08],[1]];
function footR(m,p,st,j){const S=.34,h0=m.h0,d=m.bx,bz=m.bz,k=m.s,x0=(j?.20:.235)*k,at=p=>{const f=p<.02?-.06:p<.13?-.06+.06*sm(.02,.07,p):1.12*Math.pow((p-.13)/.21,1.7),gx=x0-st*p;return f>0?[gx+d-d*Math.cos(f)+(h0-bz)*Math.sin(f),bz+d*Math.sin(f)+(h0-bz)*Math.cos(f),f]:[gx,h0+.004,f]};if(p<S){const a=at(p);return[...a,Math.min(0,a[2])]}
 const u=(p-S)/(1-S),A=at(S),B=at(0),K=(j?RJ:RK).map((r,i)=>i==0?[0,A[0],A[1],A[2],.2]:i==6?[1,B[0],B[1],B[2],B[2]]:[r[0],r[1]*k,r[2]*k,r[3],r[4]]);let i=0;while(i<5&&u>K[i+1][0])i++;const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],e=K[Math.min(6,i+2)],t=(u-b[0])/(c[0]-b[0]),D=c[0]-b[0],o=[];for(let j=1;j<5;j++){let m0=i?(c[j]-a[j])/(c[0]-a[0])*D:(j==1?-st/(1-S)*.75*D:(c[j]-b[j])*1.1),m1=i<5?(e[j]-b[j])/(e[0]-b[0])*D:(j==1?-st/(1-S)*.55*D:(c[j]-b[j])*.8);const t2=t*t,t3=t2*t;o.push((2*t3-3*t2+1)*b[j]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*c[j]+(t3-t2)*m1)}return o}
const VW=1.28,TW=1.05,VR_=2.75,TR=.71; // 歩きと走りの速さ(m/s)と1周期(秒)
function gait(m,p,k,o={}){const w=o.slow||1,k0=m.s,F=2*PI,c=(a,s=0)=>Math.cos(F*(a*p-s)),mk=run=>{const P=Z(),st=(run?VR_*TR*(o.j?.8:1):VW*TW*w)*k0,ft=run?footR:footW,A=ft(m,p%1,st,o.j),B=ft(m,(p+.5)%1,st,o.j),yy=run?.045:.075,h=m.R.H[2];
  set(P,0,run?[.0,.012*c(1,.17),h-.075*k0-(o.j?.028:.040)*c(2,.34)]:[-.0,.020*c(1,.31),h-.028*k0+.017*c(2,.62)]);
  set(P,3,run?[-.13*c(1,.02),.10,-.05*c(1,.17)]:[-.085*c(1),.03+(o.lean||0)*.4,-.045*c(1,.27)]);set(P,6,run?[.20*c(1,.02),.17+.02*c(2,.3),.02*c(1,.17)]:[.085*c(1,.03),.045+(o.lean||0),.012*c(1,.27)]);set(P,9,run?[.03*c(1),.06,0]:[.015*c(1),.05+(o.lean||0)*.3,0]);
  set(P,12,[A[0],yy*k0,A[1],A[2],.06,A[3]]);set(P,18,[B[0],-yy*k0,B[1],B[2],-.06,B[3]]);const G=tors(m,P);
  for(const[s,g]of[['l',1],['r',-1]]){const a=-g*c(1,.04);if(run)armA(m,P,s,-.34+.62*a,.16,1.50+.10*a-.22*Math.max(0,-a),.34+.22*a,G,.25);else armA(m,P,s,-.02+.36*a*w,.11,.22+.17*Math.max(0,a),.0,G,.1)}return P};
 if(k<=0)return mk(0);if(k>=1)return mk(1);const a=mk(0),b=mk(1);return a.map((v,i)=>mix(v,b[i],k))}
// 座る。sz 座面の高さ、px 腰の前後、ft 足の位置
function sitP(m,sz,o={}){const P=Z(),k=m.s,z=sz+.135;set(P,0,[o.px||0,0,z]);set(P,3,[0,o.pp||0,0]);set(P,6,[o.cy||0,o.cp||0,o.cr||0]);set(P,9,[o.hy||0,o.hp||0,o.hr||0]);const fx=o.fx===undefined?.40*k:o.fx;set(P,12,[fx+(o.fl||0),.12*k,m.h0,0,.10,0]);set(P,18,[fx+(o.fr||0),-.12*k,m.h0,0,-.10,0]);return P}
function standP(m,o={}){const P=Z(),k=m.s,x=o.x||0;set(P,0,[x+(o.dx||0),o.dy||0,m.R.H[2]-.012]);set(P,3,[o.py||0,.02+(o.pp||0),o.pr||0]);set(P,6,[o.cy||0,.03+(o.cp||0),o.cr||0]);set(P,9,[o.hy||0,.06+(o.hp||0),o.hr||0]);set(P,12,[x+.02+(o.fl||0),.10*k,m.h0,0,.12,0]);set(P,18,[x-.02+(o.fr||0),-.10*k,m.h0,0,-.14,0]);return P}
const DN=[0,0,-1];
// ---- 場面ごとの体の動き。pt 0 は「続けていたが、つまずく」、1 は「変えた働きかけで、また動き出す」
const HERO=[null,'homeM','stuF1','offF','jogM','offM','homeF','stuF2','stuM2','homeF'],DZ=.695;
function sitTV(m,t,k,u){const br=.012*Math.sin(t*1.5),P=sitP(m,.415,{px:-.02,pp:mix(-.30,-.10,u),cp:.10+br,cy:.05+.16*k,hp:mix(mix(.10,.34,k),.06,u),hy:mix(.26,.80,k)+.03*Math.sin(t*.6),fx:.44*m.s,fl:.05});HD(P,24,[.30,.15,.665+br*.3],[.02,.33,.76],[.92,-.22,-.22],[.05,-.12,-1]);return HD(P,36,[.31,-.13,.665+br*.3],[.02,-.33,.76],[.92,.22,-.22],[.05,.12,-1])}
function rise(m){const P=sitP(m,.415,{px:.17,pp:.55,cp:.86,hp:.25,fx:.42*m.s});P[2]+=.15;HD(P,24,[.50,.15,.56],[.22,.33,.72],[.55,.05,-.7],[-.5,-.1,-.85]);return HD(P,36,[.50,-.15,.56],[.22,-.33,.72],[.55,-.05,-.7],[-.5,.1,-.85])}
// 家の女性: 電子レンジを待つ間のヨガ。片足を軸足の内側にそえ、胸の前で手を合わせる。左右を1回ずつ
const YB=[[.35,1.35,3.5,4.3],[4.5,5.5,7.3,8.1]];
function yoga(m,u){const k=m.s,h=m.R.H[2]-.012,[a,b]=YB.map(q=>sm(q[0],q[1],u)*(1-sm(q[2],q[3],u))),pre=[sm(0,.5,u)*(1-sm(3.7,4.3,u)),sm(4.1,4.7,u)*(1-sm(7.6,8.2,u))],L=a+b,br=Math.sin(u*1.7);
 const P=standP(m,{dy:.095*k*(pre[0]-pre[1])+.004*Math.sin(u*2.6)*L,pr:0,hp:-.03+.03*L,cp:-.05*L+.012*br,hy:.05*Math.sin(u*.9),hr:.03*(b-a)});P[2]=h+.004*L;
 // 上げる足: 右、左の順
 for(const[i,g,w]of[[18,-1,a],[12,1,b]]){const o=Math.sin(PI*w)*.06;P[i]=mix(P[i],.02,w)+o;P[i+1]=mix(P[i+1],g*-.005*k,w)+g*o;P[i+2]=mix(P[i+2],.47*k,sm(0,1,w));P[i+3]=1.15*sm(0,.8,w);P[i+4]=mix(P[i+4],g*1.75,w)}
 const G=tors(m,P),A=P.slice(),pr=sm(.3,1.3,u)*(1-sm(7.4,8.2,u)),op=.22*sm(3.6,4.1,u)*(1-sm(4.6,5.3,u));
 armA(m,A,'l',.04,.12+op,.22,.10,G);armA(m,A,'r',.04,.12+op,.22,.10,G);
 const c=G.S2,B=P.slice(),dy=P[1];for(const[i,g]of[[24,1],[36,-1]])HD(B,i,[c[0]+.215*k,dy+g*.047,1.13*k+.006*br],[c[0]-.02,dy+g*.36,1.03*k],[.22,-g*.02,1],[-.05,-g,.05]);
 const e=pr*(1-op*2.2);for(let j=24;j<48;j++)P[j]=mix(A[j],B[j],e);return P}
function stretch(m,t,x=0){const k=m.s,c=.5-.5*Math.cos(t*2.3),d=c*c*(3-2*c),P=standP(m,{x,dx:-.21*k*d,pp:.50*d,cp:.36*d,hp:-.20*d}),h=m.R.H[2]-.012;P[2]=h-.27*k*d;for(const[i,g]of[[12,1],[18,-1]]){P[i]=x+.02;P[i+1]=g*.135*k;P[i+4]=g*.22}
 // 腕は、しゃがむのに合わせて体の前へ上げる
 const G=tors(m,P),q=mix(.10,1.50,sm(.0,.85,d));for(const g of['l','r'])armA(m,P,g,q,mix(.10,.03,d),mix(.22,.06,d),mix(.10,.04,d),G);const w=sm(.25,.8,d);for(const[b,n]of[[24,1],[36,-1]]){const H=[1,-n*.06,-.04],Q=[-.05,-n*.30,-1];for(let i=0;i<3;i++){P[b+6+i]=mix(P[b+6+i],H[i],w);P[b+9+i]=mix(P[b+9+i],Q[i],w)}}return P}
function stuck(m,t){const br=.012*Math.sin(t*1.5),P=sitP(m,.45,{px:-.03,pp:.12,cp:.42+br,cr:.05,hp:.72,hy:-.05,hr:.10,fl:-.10,fr:.06}),G=tors(m,P);HD(P,24,[G.D[0]+.10,G.D[1]+.055,G.D[2]+.045],[.42,.20,DZ+.03],[-.25,-.35,.8],[-.75,-.45,-.1]);return HD(P,36,[.385,-.17,DZ+.055],[.20,-.30,.70],[.9,.35,-.22],[.1,.75,-.65])}
// 机に伏せる
function slump(m,t){const br=.012*Math.sin(t*1.3),P=sitP(m,.45,{px:-.12,pp:.75,cp:1.02+br,cr:.03,hp:.55,hy:.35,hr:-.25,fl:-.08,fr:.08});HD(P,24,[.50,-.14,DZ+.045],[.36,.30,DZ+.05],[.35,-.95,0],[0,-.05,-1]);return HD(P,36,[.47,.12,DZ+.085],[.34,-.30,DZ+.05],[.35,.95,.02],[0,.05,-1])}
// 向かい合って話す。w=1 は退屈して頬づえをつく
function talkSit(m,t,w,u=0){const S=Math.sin,g=.5+.5*S(t*1.9+u),g2=.5+.5*S(t*1.9+u+1.6),sp=sm(-.2,.3,S(t*1.15+u)),P=sitP(m,.45,{px:-.03,pp:mix(.02,.10,w),cp:mix(.04,.30,w)+.012*S(t*1.5),cr:mix(0,-.06,w),hp:mix(.02+.07*S(t*3.1+u)*(1-sp),.16,w),hy:mix(.07*S(t*.8+u),.62+.05*S(t*.7),w),hr:mix(.04*S(t*.9+u),-.12,w)});const G=tors(m,P),A=[.38,.16,DZ+.045],Bz=[.36,.24-.04*g,DZ+.12+.14*g];HD(P,24,lp3(lp3(A,Bz,sp),A,w),[.13,.33,.73],[.85,-.4,mix(.05+.35*sp,-.1,w)],[-.1,-.5*sp-.1,-1+.7*sp]);const C=[.36,-.24+.05*g2,DZ+.10+.17*g2],D=[.38,-.17,DZ+.045],Q=lp3(D,C,sp),K=[G.D[0]+.045,G.D[1]-.055,G.D[2]-.065];HD(P,36,lp3(Q,K,w),[mix(.13,.36,w),mix(-.33,-.20,w),mix(.73,DZ+.03,w)],[mix(.85,.10,w),mix(.4,.35,w),mix(.05+.35*sp,.85,w)],lp3([-.1,.5*sp+.1,-1+.7*sp],[-.85,.35,.1],w));return P}
function writing(m,t){const S=Math.sin,wx=(t*.32)%1,wr=.022*S(t*9),P=sitP(m,.45,{px:-.03,pp:.10,cp:.22+.012*S(t*1.5),cy:.05,hp:.50,hy:-.04+.03*S(t*.4),fl:.04,fr:-.10});HD(P,24,[.40,.15,DZ+.04],[.18,.34,.70],[.75,-.62,-.12],[0,-.1,-1]);return HD(P,36,[.375+wr*.5,-.135+.09*(wx<.9?wx/.9:(1-wx)*10),DZ+.055+.005*S(t*18)],[.18,-.33,.71],[.85,.45,-.28+wr],[.05,.72,-.68])}
function lookup(m,t,up){const P=sitP(m,.45,{px:-.05,pp:-.04,cp:.02,hp:.25-.2*up,hy:-.10});HD(P,24,[.36,.17,DZ+.045],[.14,.30,.72],[.9,-.3,-.1],[0,-.2,-1]);return HD(P,36,[.37,-.17,DZ+.045],[.14,-.32,.72],[.9,.3,-.1],[0,.2,-1])}
function chin(m,t){const P=sitP(m,.45,{px:-.04,pp:.02,cp:.26+.012*Math.sin(t*1.5),cr:-.05,hp:.24,hr:-.09,hy:.06,fl:-.12,fr:.05}),G=tors(m,P);HD(P,24,[.40,.12,DZ+.045],[.16,.33,.71],[.85,-.45,-.06],[0,-.1,-1]);return HD(P,36,[G.D[0]+.075,G.D[1]-.05,G.D[2]-.055],[.40,-.20,DZ+.03],[.12,.42,.75],[-.85,.35,.1])}
function typing(m,t){const S=Math.sin,a=S(t*15),b=S(t*17+2.2),P=sitP(m,.45,{px:-.04,pp:.05,cp:.09+.012*S(t*1.5),hp:.18+.05*S(t*.5),hy:.05*S(t*.37),fl:.03,fr:-.09});HD(P,24,[.375,.125+.006*S(t*3),DZ+.075+.004*a],[.10,.29,.70],[.95,-.22,-.16+.05*a],[.05,-.15,-1]);return HD(P,36,[.375,-.125+.006*S(t*3.4),DZ+.075+.004*b],[.10,-.29,.70],[.95,.22,-.16+.05*b],[.05,.15,-1])}
// つまずく、1回目の声かけ、手元での分析、eコーチが働きかける、また動き出す (秒)
// 家: 番組の途中の声かけは届かない。CMに変わったら立ち、番組に戻るまでにスクワットを2回する
const CM0=5.9,SQ0=8.3,CM1=SQ0+4*PI/2.3,MW0=3.9,MW1=5.2+8.2;
const T0=2.6,T1=3.5,T2=4.5,T3=6.3,T4=7.7;
function target(i,s,t){const m=MEN[HERO[i]],X=.50*m.s,up=s>6.9&&s<8.3;
 if(i==1)return s<T4?sitTV(m,t,sm(3.55,3.85,s)*(1-sm(4.35,4.7,s)),sm(6.5,7.0,s)):s<SQ0?rise(m):s<CM1?stretch(m,s-SQ0,X):s<CM1+.5?rise(m):sitTV(m,t,0,0);
 if(i==2)return up?lookup(m,t,1):s<1.7||s>=T4?writing(m,t):slump(m,t);
 if(i==3)return workAt(s,t)[0];
 if(i==5)return s<T0||s>=T4+.1?talkSit(m,t,0):cafePhone(m,t);
 if(i==6)return shopP(m,s,t);if(i==7)return tripP(m,s,t);if(i==8)return stairAt(s,t)[0];if(i==9)return walkAt(s,t,m)[0];
 const Gt=gait(m,rp,rg,{lean:.10*(1-rg)});if(rq<=0)return Gt;const Q=pant(m,t,sm(6.9,7.5,s));return Gt.map((v,j)=>mix(v,Q[j],rq))}
// カフェ: コーヒーを飲んでくつろぐ、スマホに見入る
const sipK=s=>{const c=s<T0?s+.2:s-T4-.5;return sm(0,.7,c%3.4)*(1-sm(1.3,2.0,c%3.4))*(c>0?1:0)};
function cafeP(m,t,k,hy=0){const P=sitP(m,.45,{px:-.03,pp:-.10-.05*k,cp:.02+.012*Math.sin(t*1.5),hp:.10-.12*k,hy:hy*(1-k)}),G=tors(m,P),a=[.40,-.17,DZ+.05],b=[G.D[0]+.175,G.D[1]-.085,G.D[2]-.015],w=lp3(a,b,k);w[2]+=.05*Math.sin(PI*k);HD(P,36,w,[mix(.18,.16,k),-.34,mix(.72,.93,k)],[mix(.8,-.15,k),.6,mix(-.05,.35,k)],[-.2,.75,-.3+.3*k]);return HD(P,24,[.36,.17,DZ+.045],[.14,.33,.72],[.85,-.5,-.1],[0,-.1,-1])}
function cafePhone(m,t){const br=.012*Math.sin(t*1.5),P=sitP(m,.45,{px:-.02,pp:.08,cp:.24+br,hp:.58});HD(P,24,[.31,.065,.86+br],[.14,.34,.72],[.75,-.30,.35],[-.35,-.55,.6]);return HD(P,36,[.30,-.075+.004*Math.sin(t*6),.86+br],[.14,-.34,.72],[.75,.30,.35],[-.35,.55,.6])}
// 買い物: 棚から取ってかごに入れる、迷う
const pickK=s=>s>=T4?((s-T4)/1.45)%1:-1;
function shopP(m,s,t){const q=pickK(s),S=Math.sin,z=m.s,sn_=s<T4,gr=sm(.5,1.2,s)*(1-sm(1.5,2.1,s))+sm(T3+.35,T3+.8,s)*(1-sm(T3+1.0,T3+1.4,s)),go=sn_?gr:sm(0,.32,q)*(1-sm(.42,.85,q)),P=standP(m,{hp:sn_?mix(.42,.32,go)+.04*S(t):.34,hy:sn_?mix(.12,-.10,go)+.05*S(t*1.2):.05-.35*(1-go)*sm(.4,.7,q),cp:sn_?.05+.10*go:.10+.12*go,dx:.02*go});HD(P,36,[.10*z,-.27*z,.80*z],[-.10,-.34,1.02*z],[.9,0,-.25],[0,1,-.1]);
 if(sn_){const g=pickAt(-1),a=[g[0]-.04,g[1]+1.5,.93],b=[.36,.02,1.16*z],lo=[.20,.26,.90*z],h=s<.5?0:s<1.3?1:s<T3+.95?1:0,w0=lp3(s<1.2||s>T3+.95?lo:b,a,go);return HD(P,24,w0,[.12,.32,.95*z],[mix(.6,.85,go),mix(-.45,0,go),mix(.35,-.4,go)],[-.2,-.8,-.4])}
 const j=Math.floor((s-T4)/1.45),g=pickAt(j),a=[g[0]+.02-.06,g[1]+1.5,.92],b=[.16,-.17,.86*z],w=lp3(b,a,go);w[2]+=.10*S(PI*go);return HD(P,24,w,[.12,.28,.95],[mix(.5,.85,go),-.25*(1-go),-.55],[mix(.2,-.3,go),-.6,-.6])}
// 夕食の献立に使う トマト、にんじん、キャベツ。-1 はお菓子
const pickAt=j=>GOODS.length?GOODS.filter(g=>g[3]==(j<0?1:[2,3,4][j%3]))[1]:[.6,-1.5,.9];
// ジョギング: 息が切れて、ひざに手をつく。u=1 で体を起こす
function pant(m,t,u){const k=m.s,h=m.R.H[2]-.012,b=Math.sin(t*8.2),P=standP(m,{dx:-.19*k,pp:.62,cp:.80+.040*b,hp:.62+.05*b});P[2]=h-.085*k+.006*b;P[12]=.07;P[18]=-.02;P[13]=.145*k;P[19]=-.145*k;const G=tors(m,P);for(const[s,b_,g]of[['l',24,1],['r',36,-1]]){const K=G[s+'K'];HD(P,b_,[K[0]+.015,K[1]+g*.015,K[2]+.115],[K[0]-.16,K[1]+g*.26,K[2]+.36],[.50,-g*.25,-.83],[-.75,-g*.1,-.55])}if(u<=0)return P;const Q=standP(m,{hp:-.02,cp:.03+.02*b,hy:-.75,cy:-.15}),F=tors(m,Q);armA(m,Q,'l',.05,.14,.35,.15,F);armA(m,Q,'r',.05,.14,.35,.15,F);return P.map((v,j)=>mix(v,Q[j],u))}
// 旅行: 荷物を引いて歩いてくる。地図を回しても道が分からない。行き先が決まり、2人で歩き出す
const TA0=-.92,TB0=-.36,TR0=2.0,TR1=9.7,MP0=2.35,MP1=8.1;
const tripR=(dx,dy,o=0)=>[[-.6+o,TR0+o,[.10+dx,2.45+dy],[.10+dx,1.0+dy],[.10+dx,-.25+dy],-PI/2,TA0],[TR1+o,13.6+o,[.10+dx,-.25+dy],[.16+dx,-1.6+dy],[.16+dx,-3.75+dy*.3],TB0,-PI/2]];
const pull=S=>1-sm(TR0,TR0+.35,S)+sm(9.25,TR1,S),mapK=S=>sm(MP0,MP0+.4,S)*(1-sm(MP1,MP1+.4,S));
let TRC=[];function tripAt(S,t){S=S>90?0:S;if(TRC[0]===S&&TRC[1]===t)return TRC[2];const m=MEN.homeF,N=m.R.N[2],sn=Math.sin,mp=mapK(S),lk=sm(3.0,3.3,S)*(1-sm(3.5,3.8,S))+sm(4.7,5.0,S)*(1-sm(5.5,5.8,S)),up=sm(6.7,7.2,S),pt=sm(8.3,8.8,S)*(1-sm(9.1,9.5,S)),P=standP(m,{hp:mix(0,mix(.50,-.02,Math.max(lk,up)),Math.max(mp,up*.01)),hy:lk*(.10+.30*sn(t*2.2))+(1-lk)*(1-up)*mp*.08*sn(t*1.7),hr:.10*mp*(1-up)*sn(t*1.1),cp:.05*mp*(1-up),dy:.015*sn(t*.8)});P[2]+=.06;const G=tors(m,P);armA(m,P,'l',.06,.10,.28,.1,G);armA(m,P,'r',.06,.12,.35,.1,G);
 if(mp>0){const Q=P.slice(),z=N*mix(.80,.70,up);for(const[b,g]of[[24,1],[36,-1]])HD(Q,b,[.31,g*.235,z],[.10,g*.31,z-.20],[.62,-g*.10,.45],[-.45,-g*.85,.1]);for(let j=24;j<48;j++)P[j]=mix(P[j],Q[j],mp)}
 if(pt>0){const Q=P.slice();armA(m,Q,'l',1.42,.06,.08,.04,G);for(let j=24;j<36;j++)P[j]=mix(P[j],Q[j],pt)}
 const r=route(m,tripR(0,0),S,P),q=pull(S);if(q>0){const Q=r[0].slice();HD(Q,36,[-.20,-.24*m.s,.845*m.s],[-.10,-.34*m.s,1.06*m.s],[-.35,0,-.94],[.2,1,0]);for(let j=36;j<48;j++)r[0][j]=mix(r[0][j],Q[j],q)}
 if(S>TR0+.5&&S<TR1-.4)r[2]=mix(TA0,TB0,sm(6.9,7.6,S));TRC=[S,t,r];return r}
function tripP(m,s,t){return tripAt(s,t)[0]}
// 仕事場: 長く座って肩がこわばる。ネコの合図で立ち、同僚の立っているテーブルまで歩いて、一緒に話す
const WU0=7.8,WU1=8.7,WK0=9.3,WK1=11.7,WKR=[[WK0,WK1,[-.14,-1.6],[-.46,-.2],[-.46,1.50],0,PI]];
function talkP(m,t,u,o,z0=.955){const S=Math.sin,g=Math.pow(.5+.5*S(t*.55+u),2),e=.5+.5*S(t*2.1+u),P=standP(m,{pp:.05,cp:.07+.03*g,hp:.08+.10*(1-g)+.03*S(t*1.6+u)*(1-g),hy:.12*S(t*.5+u),dy:.02*S(t*.6+u),fr:-.06}),q=o?24:36,s=o?1:-1;HD(P,o?36:24,[.36,-s*.16,z0+.02],[.10,-s*.36,1.02],[.9,s*.3,-.12],[0,s*.2,-1]);HD(P,q,[mix(.34,.36,g),s*mix(.17,.20,g),mix(z0+.02,z0+.20+.07*e,g)],[.10,s*.35,1.0],[.85,-s*mix(.3,.05,g),mix(-.12,.45,g)],[0,-s*mix(.2,.7,g),mix(-1,.5,g)]);return P}
// 肩に手を当てて、首をゆっくり回す
function sore(m,t){const S=Math.sin,P=sitP(m,.45,{px:-.05,pp:.10,cp:.20+.012*S(t*1.5),cr:-.04,hp:.20+.08*S(t*1.6),hr:-.20-.07*S(t*1.6+1.2),hy:-.10,fl:.03,fr:-.09}),G=tors(m,P),U=G.lU,r=.018*S(t*5);HD(P,24,[.37,.17,DZ+.045],[.12,.32,.71],[.9,-.3,-.1],[0,-.2,-1]);return HD(P,36,[U[0]+.095,U[1]-.105+r*.4,U[2]+.045+r],[U[0]+.27,U[1]-.30,U[2]-.15],[-.62,.75,.12],[-.35,-.25,-.9])}
let WKC=[];function workAt(S,t){S=S>90?0:S;if(WKC[0]===S&&WKC[1]===t)return WKC[2];const m=MEN.offF,sn=Math.sin,sh=P=>{P=P.slice();for(const j of[0,12,18,24,27,36,39])P[j]-=.12;return P},bl_=(a,b,w)=>w<=0?a:w>=1?b:a.map((v,j)=>mix(v,b[j],w));let P;
 if(S<WU1){const ti=sm(.4,2.6,S),A=typing(m,t);A[4]+=.07*ti;A[7]+=.16*ti;A[10]+=.10*ti;P=bl_(A,sore(m,t),sm(2.5,3.1,S)*(1-sm(6.3,6.8,S)));P=sh(bl_(P,lookup(m,t,0),sm(6.3,6.8,S)));
  if(S>WU0-.4){const r=sitP(m,.45,{px:.06,pp:.48,cp:.50,hp:.05});r[2]+=.10;HD(r,24,[.36,.18,DZ+.045],[.12,.33,.78],[.9,-.2,-.2],[0,-.1,-1]);HD(r,36,[.36,-.18,DZ+.045],[.12,-.33,.78],[.9,.2,-.2],[0,.1,-1]);P=bl_(P,sh(r),sm(WU0-.4,WU0+.25,S))}}
 const o=sm(WU1-.1,WU1+.25,S)*(1-sm(WK0-.35,WK0,S)),I=standP(m,{pp:-.03*o,cp:.02-.16*o,hp:.02-.10*o}),G=tors(m,I);armA(m,I,'l',.05-.28*o,.10+.16*o,.25,.1,G);armA(m,I,'r',.05-.28*o,.10+.16*o,.25,.1,G);
 P=P?bl_(P,I,sm(WU0+.15,WU1,S)):I;const r=route(m,WKR,S,S<WK0?P:bl_(I,talkP(m,t,.9,0),sm(WK1-.1,WK1+.6,S)));WKC=[S,t,r];return r}

// 階段: エレベーターを待つ列に並ぶが、隣の階段に気づいて自分の足で上る。XS から RUN ずつ進み、RIS ずつ上がる
const XS=-.35,RUN=.28,RIS=.17,NS=11,YS=.68,CL0=7.1,CL1=12.5,kx=n=>XS+RUN*(n-.5),kz=k=>RIS*clamp(k,0,NS),bz=n=>RIS*(clamp(n+.45,0,NS+.0)+clamp(n-.55,0,NS))/2;
function climbP(m,n){const k0=m.s,P=standP(m,{pp:.06,cp:.10,hp:-.02,dy:.02*Math.cos(PI*n)}),X=[],b=bz(n),on_=sm(-1.6,-.6,n)*(1-sm(NS,NS+1,n));P[2]=m.R.H[2]-mix(.03,.085,on_)*k0+.014*Math.cos(2*PI*n);
 for(const f of[0,1]){const u=(n-f+.6)/2,j=Math.floor(u),fr=u-j,k=2*j+f,w=fr<.6?0:(fr-.6)/.4,x=RUN*(k-n)+2*RUN*sm(.12,1,w),z=mix(kz(k),kz(k+2),sm(0,.62,w))-b+.075*Math.sin(PI*w),i=f?18:12,g=f?-1:1;X.push(x);P[i]=x;P[i+1]=g*.075*k0;P[i+2]=m.h0+z;P[i+3]=.60*sm(.46,.62,fr)*(1-sm(.72,.95,fr));P[i+4]=g*.05;P[i+5]=0}
 const a=(X[0]-X[1])/.34,G=tors(m,P);armA(m,P,'l',-.02-.46*a,.10,.50+.18*Math.max(0,-a),.12,G,.1);armA(m,P,'r',-.02+.46*a,.10,.50+.18*Math.max(0,a),.12,G,.1);return P}
const climbN=(S,a,b,n1)=>{const k=clamp((S-a)/(b-a),0,1),e=.12;return-1.6+(n1+1.6)*(k<e?k*k/(2*e*(1-e)):k>1-e?1-(1-k)*(1-k)/(2*e*(1-e)):(k-e/2)/(1-e))};
// 待つ位置 A から階段の前へ歩き、上って n1 段の先まで行く。返す値は [姿勢, 位置, 向き, 高さ, 段]
function upAt(m,S,R,P,a,b,n1,E){if(S<a){const r=route(m,R,S,P);return[...r,0,-1.6]}const n=climbN(S,a,b,n1),C=climbP(m,n),I=standP(m),k=sm(a,a+.3,S),e=sm(b-.35,b+.25,S),Q=C.map((v,j)=>mix(mix(I[j],v,k),E?E[j]:v,E?e:0));return[Q,[kx(n),YS],0,bz(n),n]}
let STC=[];function stairAt(S,t){S=S>90?0:S;if(STC[0]===S&&STC[1]===t)return STC[2];const m=MEN.stuM2,sn=Math.sin,ch=sm(2.9,3.4,S)*(1-sm(4.3,4.8,S)),lk=sm(4.2,4.8,S),up=sm(2.4,2.8,S)*(1-lk),P=standP(m,{hp:-.24*up+.10*lk,hy:-.95*lk+.10*ch*sn(t*1.1),hr:.07*ch,cy:-.34*lk,dy:.02*sn(t*.8)}),G=tors(m,P);armA(m,P,'l',.05,.10,.28,.1,G);armA(m,P,'r',.06,.11,.32,.1,G);
 if(ch>0){const H=P.slice(),D=G.D;HD(H,36,[D[0]+.10,D[1]-.05,D[2]-.075],[.22,-.26,D[2]-.36],[.10,.45,.75],[-.85,.35,.1]);HD(H,24,[.20,-.06,1.10*m.s],[.05,.33,1.10*m.s],[.2,-.95,.05],[-.9,-.1,-.2]);for(let j=24;j<48;j++)P[j]=mix(P[j],H[j],ch)}
 const E=S>CL1-.5?talkP(m,t,1.4,0,1.0):null;if(E){const F=tors(m,E);const B=E.slice();armA(m,B,'l',.06,.10,.3,.1,F);const g=.5+.5*sn(t*1.6);armA(m,B,'r',mix(.10,.75,g),mix(.12,.30,g),mix(.6,.95,g),mix(.2,.0,g),F,.5);for(let j=24;j<48;j++)E[j]=B[j]}
 const r=upAt(m,S,S<4.4?[[-.9,2.5,[-3.9,-1.15],[-2.3,-1.2],[-1.55,-.42],0,PI/2-.08]]:[[5.9,CL0,[-1.55,-.42],[-1.50,.60],[kx(-1.6),YS],PI/2-.08,0]],P,CL0,CL1,NS+2.1,E);STC=[S,t,r];return r}
// 朝の散歩: 眠そうにうつむいて歩く。日が昇ると立ち止まり、朝日を浴びて深く息を吸い、軽い足取りで歩き出す
const WV=S=>mix(.78,1.06,sm(6,9,S))*(1-sm(4.5,5.3,S)+sm(8.9,9.7,S)),WDT=[[0,0]];for(let i=1;i<420;i++){const v=WV(i*.05)*.05,p=WDT[i-1];WDT.push([p[0]+v,p[1]+v/(VW*TW*mix(.80,.95,sm(6,9,i*.05)))])}
const wdt=S=>{if(S<0)return[S*.78,S*.78/(VW*TW*.8)];const u=Math.min(418,S/.05),i=Math.floor(u);return[0,1].map(j=>mix(WDT[i][j],WDT[i+1][j],u-i))};
function walkAt(S,t,m){S=S>90?0:S;const sn=Math.sin,[d,ph]=wdt(S),v=clamp(WV(S)/.6,0,1),sl=1-sm(2.6,5.0,S),br=sm(5.2,6.0,S)*(1-sm(8.4,9.1,S)),c=.5-.5*Math.cos((S-5.4)*2*PI/1.75),fr=sm(9,10,S),I=standP(m,{dy:.012*sn(t*.7)}),G0=tors(m,I);armA(m,I,'l',.02,.12,.22,.1,G0);armA(m,I,'r',.02,.12,.22,.1,G0);
 const A=gait(m,ph/m.s,0,{slow:mix(.80,.98,sm(6,9,S))}),P=I.map((q,j)=>mix(q,A[j],v));P[7]+=.17*sl-.05*fr;P[10]+=.30*sl-.09*fr+.03*sl*sn(t*1.3);P[9]+=.34*sm(3.2,4.4,S)*(1-sm(8.6,9.3,S))+.12*fr*sn(t*.8);
 if(br>0){P[7]-=br*(.06+.13*c);P[10]-=br*(.10+.13*c);P[2]+=br*.010*c;const G=tors(m,P),Q=P.slice();for(const s of['l','r'])armA(m,Q,s,mix(.10,.55,c),mix(.20,1.02,c),mix(.22,.12,c),mix(.05,-.22,c),G,.9);for(let j=24;j<48;j++)P[j]=mix(P[j],Q[j],br)}
 return[P,[.15,3.3-d],-PI/2+.95*br]}

// ---- 表情と、うれしい動き
// 姿勢 P に足す: 笑って体がゆれる、こぶしをにぎる、拍手、口に手をそえる、手をふる
const bl=(P,b,Q,w)=>{for(let j=b;j<b+12;j++)P[j]=mix(P[j],Q[j],w)};
function laugh(P,t,a){const S=Math.sin;P[7]+=a*(-.07+.030*S(t*13));P[10]+=a*(-.12+.035*S(t*13+.7));P[11]+=a*.07*S(t*2.1);P[2]+=a*.005*S(t*13);return P}
function yes(m,P,t,w){if(w<=0)return P;const G=tors(m,P),c=G.S2,y=P[1],Q=P.slice(),p=.045*Math.abs(Math.sin(t*5.5));for(const[b,g]of[[24,1],[36,-1]]){HD(Q,b,[c[0]+.27,y+g*.20,c[2]-.03-p],[c[0]+.02,y+g*.335,c[2]-.21-p*.4],[.10,-g*.22,1],[-.35,-g,.0]);bl(P,b,Q,w)}P[10]-=.10*w;P[7]-=.05*w;return P}
function clap(m,P,t,w){if(w<=0)return P;const G=tors(m,P),c=G.S2,y=P[1],Q=P.slice(),o=.018+.075*Math.pow(.5+.5*Math.sin(t*11),1.4);for(const[b,g]of[[24,1],[36,-1]]){HD(Q,b,[c[0]+.27,y+g*o,c[2]+.03],[c[0]+.02,y+g*.33,c[2]-.17],[.62,-g*.10,.75],[-.05,-g,.05]);bl(P,b,Q,w)}return P}
function mouthH(m,P,w){if(w<=0)return P;const G=tors(m,P),D=G.D,Q=P.slice();HD(Q,36,[D[0]+.125,D[1]-.075,D[2]-.055],[D[0]+.05,D[1]-.30,D[2]-.33],[-.05,.55,.80],[-.95,.15,.05]);bl(P,36,Q,w);return P}
function wave(m,P,t,w,s='r'){if(w<=0)return P;const G=tors(m,P),c=G.S2,g=s=='l'?1:-1,b=g>0?24:36,Q=P.slice(),o=Math.sin(t*9);HD(Q,b,[c[0]+.20,P[1]+g*(.335+.05*o),c[2]+.24],[c[0]+.04,P[1]+g*.36,c[2]-.05],[.05,g*.32*o,1],[1,0,-.05]);bl(P,b,Q,w);return P}
const burst=(t,u=0)=>sm(.0,.55,Math.sin(t*1.25+u)),HSH={homeM:.1,homeF:1.3,stuF1:2.2,stuF2:.7,stuM1:2.9,stuM2:1.8,offF:3.1,offM:.4,jogM:2.5,jogF:1.6};
// 主役の動き。場面の終わりに、うまくいった喜びが出る
function joyHero(i,m,P,S,t){if(S>90)return P;const e=(a,b=99,c=b+.4)=>sm(a,a+.4,S)*(1-sm(b,c,S));P=P.slice();
 if(i==1){clap(m,P,t,e(14.8));laugh(P,t,.5*e(14.9))}
 if(i==2){const w=e(11.1);P[9]-=.62*w;P[10]-=.18*w;P[7]-=.10*w;clap(m,P,t,w);laugh(P,t,.5*w)}
 if(i==3){const v=e(11.9),w=e(13.9);P[9]+=v*(.10-.42*Math.pow(.5+.5*Math.sin(t*.8),2));P[10]-=.08*v;laugh(P,t,Math.max(v*burst(t*.7,.8)*.7,w*.6));clap(m,P,t,w)}
 if(i==4){const w=e(8.6);P[9]+=.34*w*(.6+.4*Math.sin(t*.9));P[10]-=.10*w;wave(m,P,t,e(10.4,11.9),'l')}
 if(i==5){const w=e(T4+.9),k=burst(t);P[9]-=.48*w;laugh(P,t,w*k);clap(m,P,t,w*k*sm(.2,.8,Math.sin(t*.63+2.4)))}
 if(i==6){const w=e(T4);P[1]+=.018*w*Math.sin(t*4.2);P[8]+=.045*w*Math.sin(t*4.2+.4);P[11]+=.08*w*Math.sin(t*4.2+.8);{const v=e(11.6);P[10]-=.30*v+.10*w;P[9]-=.55*v;P[7]-=.12*v}}
 if(i==7){const w=e(7.2,8.3),v=e(9.9);P[2]+=.014*w*Math.abs(Math.sin(t*7));P[10]-=.06*w;P[9]+=.55*v*(.6+.4*Math.sin(t*.8+.5));laugh(P,t,v*burst(t,1)*.8);yes(m,P,t,0)}
 if(i==8){const w=e(12.7),k=burst(t,.4);laugh(P,t,w*k*.8);clap(m,P,t,e(14.2))}
 if(i==9){mouthH(m,P,e(1.0,2.0));wave(m,P,t,e(10.4,11.7),'l');laugh(P,t,.4*e(10.6,12))}
 return P}
// 顔: [笑顔 -1〜1, 目を閉じる, 口を開ける, 目の向き]
function mood(i,k,hero,S,t){const h=HSH[k]||0,s=S>90?0:S,out=S>90,e=(a,b=99)=>sm(a,a+.5,s)*(1-sm(b,b+.5,s)),B=burst(t,h),b=(t*.83+h)%3.1<.12?1:0;let J=.45,O=0,K=0,g=.35*Math.sin(t*.5+h);
 const lol=(w,q=1)=>{J=mix(J,1,w);O=Math.max(O,w*(.45+.40*q));K=Math.max(K,q>.8?w*.95:0)},sad=(w,v=-.5)=>{J=mix(J,v,w)};
 if(hero&&!out){if(i==1){J=.6+.2*e(9);O=.25*e(8.5,13.4)*(.5+.5*Math.sin(t*2.3));lol(e(14.8),.4)}
  if(i==2){sad(e(1.7,6.3),-.7);J=mix(J,.75,e(7.9));lol(e(11.3),.7)}
  if(i==3){sad(e(1.6,6.2),-.6);K=.75*e(3.0,4.2);J=mix(J,.8,e(6.7));O=.25*e(8.7,9.2);O=Math.max(O,.35*e(12)*sm(-.2,.4,Math.sin(t*6)));lol(e(13.9),.6)}
  if(i==4){sad(e(1.0,6.6),-.6);O=Math.max(.25,.55*e(2.4,7)*(.7+.3*Math.sin(t*8.2)));J=mix(J,.95,e(7.6));O=mix(O,.6,e(8))}
  if(i==5){J=.8;O=.35*(1-e(1.8))*sm(-.2,.4,Math.sin(t*3));sad(e(2.2,7.2),.0);J=mix(J,.85,e(7.8));lol(e(8.6)*B)}
  if(i==6){J=mix(.35,.15,e(1,4));sad(e(3.2,6),-.15);J=mix(J,.95,e(6.6));O=.45*e(11.9)}
  if(i==7){J=.7;sad(e(2.8,6.6),-.45);O=.2*e(3,6);lol(e(7.0,8.5),.25);J=mix(J,.9,e(8.5));lol(e(9.9)*burst(t,1))}
  if(i==8){J=.2;sad(e(2.6,4.3),-.25);J=mix(J,.9,e(4.7));O=.3*e(7.5,12);lol(e(12.8)*(.4+.6*burst(t,.4)),.7)}
  if(i==9){J=-.05;K=.55*(1-e(2.6));O=.85*e(1.0,2.0);K=Math.max(K,e(1.0,2.0));J=mix(J,.85,e(4.2));K=Math.max(K,.95*e(5.9,8.2));O=Math.max(O,.18*e(5.6,8.4));J=mix(J,.95,e(9));lol(e(10.3,12.2),.5)}}
 else{if(i==1){J=.6;const q=s-5.2,y=q>.6&&q<7.8?1:0;K=y*(1-Math.exp(-Math.min(q,7.8-q)*3));J=mix(J,.95,e(14));O=.45*e(14.5)}
  if(i==2){J=k=='offF'?.75:.4+.35*B;O=k=='offF'?.45*sm(-.3,.5,Math.sin(t*5.2))*sm(-.2,.2,Math.sin(t*.9)):0}
  if(i==3){if(k=='offM'||k=='stuF2'){J=.75;const n=burst(t,k=='offM'?0:PI);O=.35*(1-n)*sm(-.2,.4,Math.sin(t*6));lol(burst(t*.7)*(.6+.4*n),.9)}else J=.6}
  if(i==4){J=.85;O=.35;if(k=='homeF'||k=='homeM')lol(B)}
  if(i==5){J=.7;if(k=='offF'){sad(e(3,7.2),-.35);J=mix(J,.9,e(8.2));lol(e(8.6)*burst(t,-.5))}else if(k!='stuM2')lol(burst(t,k=='homeF'?2.6:3.1)*.9);else{J=.8;O=.3*B}}
  if(i==6){J=.65+.2*B}
  if(i==8){J=k=='offF'?.85:.45;if(k=='homeF')J=mix(J,.9,e(6.8));if(k=='offF')lol(e(12.6)*(.5+.5*burst(t,2)),.7);O=k=='homeF'?.25*e(9):O}
  if(i==9){J=.8;lol(e(10.2,12.2),.4)}
  if(i==7){if(k=='stuM2'){J=.7;sad(e(2.8,6.6),-.4);lol(e(7.0,8.5),.4);J=mix(J,.9,e(8.5));lol(e(9.9)*burst(t,.6))}else{J=.9;O=.4*B}}}
 return[J,Math.max(K,b),O,g]}
// ---- 学校と仕事場のeコーチ。光でできたネコ。形は cat.py で作った
const CAT=[];async function cats(){for(const c of DATA.cat){const[b,x]=await Promise.all(c.map(inf)),ix=new Uint16Array(x);CAT.push({b,ix,nf:ix.length})}}
const CM=(R,p,P)=>{const t=sub(p,ap(R,p));return P?{R:mm(P.R,R),t:ad(ap(P.R,t),P.t)}:{R,t}};
function catJ(k,L,x,y,z,hd){const M=new Float32Array(264),I={R:[[1,0,0],[0,1,0],[0,0,1]],t:[0,0,0]};for(let i=0;i<22;i++){const b=L[i]||I;for(let r=0;r<3;r++)M.set([b.R[0][r],b.R[1][r],b.R[2][r],b.t[r]],i*12+r*4)}return{m:CAT[k],M,x,y,z,c:Math.cos(hd),s:Math.sin(hd),L:L}}
// 座るネコ。o: ny,np 首と頭の向き / pl,pr 前足を上げる量 / tp 前足のたたき / tl しっぽの勢い / ea 耳
function catSit(o,t,...at){const S=Math.sin,L=[],br=.012*S(t*1.9);L[1]=CM(eul(0,-.02+br+(o.ln||0),0),[-.045,0,.145]);L[2]=CM(eul(o.ny*.4,o.np*.4,0),[.012,0,.232],L[1]);L[3]=CM(eul(o.ny*.6,o.np*.6,o.hr||0),[.036,0,.295],L[2]);
 const tw=Math.pow(Math.max(0,S(t*1.3)),30);L[4]=CM(eul(.1*(o.ea||0),0,-.35*tw),[.046,.027,.346],L[3]);L[5]=CM(eul(-.1*(o.ea||0),0,.35*Math.pow(Math.max(0,S(t*1.1+2)),30)),[.046,-.027,.346],L[3]);
 for(const[i,g,v]of[[6,-1,o.pr||0],[8,1,o.pl||0]]){L[i]=CM(eul(-.10*g*v,-.92*v,0),[.004,.030*g,.180],v?L[1]:null);L[i+1]=CM(eul(0,-.55*v+(o.tp||0)*v,0),[.010,.035*g,.108],L[i])}
 const T=[[-.118,0,.030],[-.170,.004,.024],[-.212,.004,.050],[-.228,0,.100],[-.216,-.003,.150]],w=o.tl===undefined?1:o.tl;let P=null;T.forEach((p,i)=>{P=L[10+i]=CM(eul(w*(.10+.08*i)*S(t*1.7-i*.75),(i?-.05:0)+w*.05*S(t*1.7-i*.9+1),0),p,P)});return catJ(0,L,...at)}
// 眠るネコ。体がゆっくりふくらみ、ときどき耳としっぽが動く
function catNap(t,...at){const b=.030*Math.sin(t*1.7),I=[[1+b*.4,0,0],[0,1+b*.4,0],[0,0,1+b]],L=[];L[0]={R:I,t:[0,0,0]};L[1]={R:[[1,0,0],[0,1,0],[0,0,1]],t:[0,0,.0012*Math.sin(t*1.7)]};const e=.25*Math.pow(Math.max(0,Math.sin(t*1.2)),24);L[2]=CM(eul(e,0,e),[.108,.027,.112],L[1]);L[3]=CM(eul(-e,0,-e),[.108,-.027,.112],L[1]);L[4]=CM(eul(.05*Math.sin(t*1.1),0,0),[-.15,0,.02]);return catJ(1,L,...at)}
// はじめは眠っている。手が止まると起きて声をかけ、分析を見上げ、前足で画面を直して、あとは見守る
function catAt(i,S,t,d){if(i==8){const Y=SC[8].yaw,f=S>9,v=f?sm(10.2,10.9,S):sm(3.6,4.2,S)*(1-sm(7.0,7.6,S)),q=f?loc(8)(3.30,.02,Z0_(NS)):loc(8)(kx(4)-.02,.42,Z0_(4)),w=f?0:sm(4.2,4.5,S)*(1-sm(5.8,6.2,S));return v<=.02?null:{J:catSit({ny:f?-.2+.2*Math.sin(t*.7):.25*Math.sin(t*.8),np:-.10,hr:.10*Math.sin(t*.9),pl:0,pr:w,tp:w*.30*Math.sin(t*12),ln:0,tl:1.25,ea:.4},t,...ad(q,[0,0,1],-.004),Y+PI*(f?.95:1.12)),rv:v>.99?1:v,scl:1.30,cat:1,a:1.5}}const Y=SC[i].yaw,cf=i==5,up=T0+.35,D=ad(d,[0,0,1],-.004),me=i==3&&S>10?Y+.15:Y+PI*.86,scr=i==6?Y+PI*.45:Y+PI*.10;if(cf&&S>T4+.75){const v=sm(T4+.75,T4+1.3,S);return{J:catNap(t,...D,Y-.35),rv:Math.min(1,.02+.98*v),scl:1.12,cat:1,a:1.5}}if(S<up+.28){const v=1-sm(up-.12,up+.28,S);return{J:catNap(t,...D,Y-.35),rv:Math.min(.999,.02+.98*v),scl:1.12,cat:1,a:1.5}}
 const rv=sm(up+.1,up+.75,S)*(cf?1-sm(T4+.35,T4+.75,S):i==3?S<10?1-sm(9.2,9.8,S):sm(10.9,11.6,S):1),lk=(cf||i==6?.35:1)*sm(T2-.15,T2+.35,S)*(1-sm(T4-.1,T4+.6,S)),hd=mix(me,scr,lk),call=sm(T1,T1+.2,S)*(1-sm(T2-.25,T2,S)),sw=sm(T3+.1,T3+.4,S)*(1-sm(T4-.35,T4,S)),nod=S>T4?sm(T4+.8,T4+1.1,S)*(1-sm(T4+1.7,T4+2.0,S)):0;
 return{J:catSit({ny:.10*Math.sin(t*.7)*(1-lk),np:.12*(1-lk)-.36*lk+.22*nod*Math.sin((S-T4)*9),hr:.16*call+.10*Math.sin(t*.5),pl:call*.85,pr:sw*1.35,tp:call*.28*Math.sin(t*13)+sw*.45*Math.sin((S-T3)*6.5),ln:-.10*sw,tl:S<T3?.7:1.25,ea:lk},t,...D,hd),rv:rv>.99?1:rv,scl:1.12,cat:1,a:1.5}}
// 目とひげ。眠っているあいだは目を閉じ、起きているときはときどきまばたきする
function catFace(c,al,t){const J=c.J,nap=J.m==CAT[1],b=J.L[nap?1:3],H=nap?[.112,0,.088]:[.052,0,.318],pit=nap?.22:.10,cp=Math.cos(pit),sp=Math.sin(pit),k=c.scl,W=(x,y,z)=>{const v=ad(ap(b.R,[H[0]+x*cp+z*sp,H[1]+y,H[2]-x*sp+z*cp]),b.t);return[J.x+(v[0]*J.c-v[1]*J.s)*k,J.y+(v[0]*J.s+v[1]*J.c)*k,J.z+v[2]*k]},a=al*sm(.8,1,c.rv);if(a<=0)return;const o=nap?0:Math.min(1,Math.abs(Math.sin(t*.83+.6))*14);
 for(const g of[1,-1]){const E=[...Array(9)].map((_,i)=>{const u=i/8*2-1;return W(.0475-.006*u*u,.0230*g+.0095*u,.004+(o>.4?0:-.003+.004*u*u))});if(o<=.4)rib(E,1.6,CB,a);else{const e=W(.0490,.0230*g,.006);dotq(e,0,LH,a*.8,0,.020*k);dotq(e,0,[.05,.30,.50],a,0,.0105*k);dotq(ad(e,FS.F,-.004),0,WH,a,0,.0036*k)}for(const h of[-.004,.004])rib([W(.058,.013*g,-.013+h*.5),W(.048,.064*g,-.012+h*2.6)],.5,LC,a*.7)}
 rib([W(.0645,-.004,-.007),W(.066,0,-.0105),W(.0645,.004,-.007)],1.6,CB,a)}
// ---- 場面の置き場所。家は空き地、学校と仕事場は実在する建物の屋上、ジョギングは広瀬川沿い(部屋と人は想像)
const RAD=PI/180,SC=[
 {id:'city',T:[172,330,25],w:[1500,3050],ph:30,th:.12,fr:2.15},
 {id:'home',o:[0,0,0],yaw:-.19,D:[7.4,10.4],ph:21,th:.06,fr:[34,34],box:.18},
 {id:'school',o:[322.8,361.9,0],yaw:24.2*RAD,D:[7.0,9.4],ph:18,th:-.30,fr:[330,330],roof:1,box:.12},
 {id:'work',o:[441.8,622.8,0],yaw:18.1*RAD,D:[7.0,9.4],ph:15,th:-.10,fr:[420,420],roof:1,box:.12},
 {id:'jog',o:[-206,-39,0],yaw:0,D:[8.0,10.2],ph:14,th:1.02,fr:[230,230]},
 {id:'cafe',o:[244.5,475.5,0],yaw:-21.4*RAD,D:[7.0,9.4],ph:18,th:71*RAD,fr:[340,340],roof:1,box:.12},
 {id:'shop',o:[77,321,0],yaw:22.2*RAD,D:[7.2,9.6],ph:17,th:-.28,fr:[330,330],roof:1,box:.12},
 {id:'trip',o:[-1294,44,0],yaw:0,D:[7.8,9.8],ph:8.5,th:1.29,fr:[3300,3300],box:.12},
 {id:'stair',o:[441.8,622.8,0],yaw:18.1*RAD,D:[8.6,11.2],ph:11,th:.02,fr:[420,420],roof:1,box:.12},
 {id:'walk',o:[-1294,300,0],yaw:0,D:[8.6,11.0],ph:6,th:1.50,fr:[3300,3300],box:.12}];
const ORDER=[9,1,3,8,5,2,6,4,7];
const RP=[[-180.2,10.2],[-208,-42.9],[-218.5,-62.9],[-242.4,-119.5]]; // 川沿いの道
const rot=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)];
// ---- 部屋の模型
function mk(){const bx=[],el=[];const V=(x0,y0,z0,x1,y1,z1)=>{const f=[[[x0,y0],[x1,y0],[0,-1,0]],[[x1,y0],[x1,y1],[1,0,0]],[[x1,y1],[x0,y1],[0,1,0]],[[x0,y1],[x0,y0],[-1,0,0]]];for(const[a,b,n]of f)for(const[p,z,h]of[[a,z0,0],[b,z0,0],[b,z1,1],[a,z0,0],[b,z1,1],[a,z1,1]])bx.push([p[0],p[1],z,...n,h]);for(const p of[[x0,y0],[x1,y0],[x1,y1],[x0,y0],[x1,y1],[x0,y1]])bx.push([p[0],p[1],z1,0,0,1,1]);const q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];q.forEach((p,i)=>{const n=q[(i+1)%4];el.push([...p,z1],[...n,z1],[...p,Math.max(z0,0)],[...p,z1])})};
 const desk=(x,y,w=.62,d=1.1,z=.80)=>{V(x,y-d/2,z-.035,x+w,y+d/2,z);for(const a of[0,w-.04])for(const b of[-d/2,d/2-.04])V(x+a,y+b,.12,x+a+.04,y+b+.04,z-.035)},chair=(x,y)=>{V(x-.2,y-.2,.52,x+.22,y+.2,.57);V(x-.24,y-.2,.57,x-.2,y+.2,.98);for(const a of[-.2,.18])for(const b of[-.2,.16])V(x+a,y+b,.12,x+a+.04,y+b+.04,.52)};return{bx,el,V,desk,chair}}
const pk=(A,yaw)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),o=new Int16Array(A.length*6),n=new Int8Array(o.buffer);A.forEach((p,i)=>{o.set([(p[0]*cy-p[1]*sy)*500,(p[0]*sy+p[1]*cy)*500,p[2]*500],i*6);n.set([(p[3]*cy-p[4]*sy)*127,(p[3]*sy+p[4]*cy)*127,p[5]*127,p[6]*127],i*12+6)});return o};
const DESKS=[[-.2,-1.7],[-2.3,-1.7],[-.2,.3],[-2.3,.3],[-.2,2.3],[-2.3,2.3]],SEAT=.54;
const TV_=[3.02,-.66,PI+.85]; // テレビの位置と向き
function rooms(){const H=mk(),b=H.V;b(-5.2,-3.9,-1.5,5.2,3.9,.18);const h=1.25,t=.07,wx=(x0,x1,y,k=h)=>b(x0,y-t,.18,x1,y+t,k),wy=(x,y0,y1,k=h)=>b(x-t,y0,.18,x+t,y1,k);
 wx(-5,5,3.7);wx(-5,-1.2,-3.7,.8);wx(-.2,5,-3.7,.3);wy(-5,-3.7,3.7);wy(5,-3.7,3.7);wy(-.9,.6,3.7);wx(-5,-2.2,.3);wx(1.2,5,.6);wx(-.9,.35,.6);wy(2.6,.6,3.7);
 b(-4.7,1.2,.18,-2.8,3.4,.55);b(-4.65,2.9,.55,-2.85,3.35,.72);b(-4.75,-3.45,.18,-4.15,-.6,.95);b(-3.2,-2.4,.80,-1.8,-1.3,.88);for(const[x,y]of[[-3.1,-2.3],[-1.95,-2.3],[-3.1,-1.45],[-1.95,-1.45]])b(x,y,.18,x+.07,y+.07,.8);
 b(2.72,.06,.18,3.12,.46,.66);b(3.0,2.9,.18,4.7,3.5,.92);
 {const K=kit(H),{at,ext,rr,el,tube}=K; // ソファー、テレビ、台所の台と電子レンジ
 ext(rr(-.40,-2.94,.70,-1.06,.10),[[.22,.02],[.24,0],[.42,0],[.44,.02]],4,0);for(const y of[-2.88,-1.995])ext(rr(-.20,y,.73,y+.875,.09),[[.44,.02],[.46,0],[.55,0],[.585,.025],[.60,.07]],4);ext(rr(-.44,-2.94,-.14,-1.06,.11),[[.42,0],[.90,0],[.96,.03],[.98,.09]],4);for(const y of[-3.10,-1.10])ext(rr(-.42,y,.70,y+.20,.08),[[.24,0],[.72,0],[.765,.03],[.78,.06]],4);for(const x of[-.32,.58])for(const y of[-2.95,-1.05])tube([[x,y,.24],[x,y,.18]],.02,6,6);
 at(TV_[0],TV_[1],TV_[2],()=>{ext(rr(-.20,-.80,.20,.80,.04),[[.24,.01],[.25,0],[.50,0],[.512,.012]],1);for(const x of[-.14,.14])for(const y of[-.68,.68])tube([[x,y,.25],[x,y,.18]],.015,6,5);ext(rr(-.09,-.22,.09,.22,.04),[[.512,0],[.524,.006]],6);tube([[0,0,.52],[0,0,.70]],.022,6,7);ext(rr(-.022,-.68,.022,.68,.015,2),[[.68,0],[1.46,0],[1.466,.004]],3)});
 ext(rr(1.25,.07,2.50,.54,.02,2),[[.18,.03],[.24,.03],[.24,0],[.89,0]],7);ext(rr(1.22,.04,2.53,.54,.02,2),[[.89,.006],[.90,0],[.925,0],[.93,.006]],1);
 ext(rr(1.57,.12,2.17,.48,.025,3),[[.94,.01],[.95,0],[1.265,0],[1.28,.015]],7)}
 const S=mk();S.V(-4.6,-3.4,-.3,4.6,3.6,.12);S.V(-4.6,3.46,.12,4.6,3.6,.95);for(let i=0;i<5;i++)S.V(-4.6+i*2.27,3.46,.95,-4.48+i*2.27,3.6,2.2);S.V(-4.6,3.46,2.2,4.6,3.6,2.32);S.V(4.46,-1.6,.12,4.6,3.6,.8);S.V(4.42,-1.2,.95,4.5,2.9,2.15);S.V(3.3,1.7,.12,3.9,2.6,1.1);
 for(const[x,y]of DESKS){S.desk(x+.28,y);S.chair(x,y);S.V(x+.36,y-.2,.80,x+.62,y+.17,.815)}for(let k=0;k<7;k++){const a=((k*5)%7-3)*.004;S.V(.28+a,-2.225-a,.80+k*.021,.60+a,-1.985-a,.819+k*.021)} // 分厚い課題の束
 const W=officeM();
 const J=mk(),o=SC[4].o,L=[];const ps=[];for(let i=0;i<=60;i++)ps.push(onPath(i/60*PTL));for(let i=0;i<60;i++){const[a,b]=[ps[i],ps[i+1]],w=1.25,q=(p,s)=>{const x=p.x-p.dy*w*s,y=p.y+p.dx*w*s;return[x-o[0],y-o[1],gz(x,y)-o[2]+.05,0,0,1,1]},A=q(a,1),B=q(b,1),C=q(b,-1),D=q(a,-1);J.bx.push(A,C,B,A,D,C);J.el.push(A,B,D,C)}
 const ex=(m,y)=>({bx:pk(m.bx,y),el:new Float32Array(m.el.flatMap(p=>[...rot(p,y),p[2]+.008]))});return[null,ex(H,SC[1].yaw),ex(S,SC[2].yaw),ex(W,SC[3].yaw),ex(J,0),ex(cafeM(),SC[5].yaw),ex(shopM(),SC[6].yaw),ex(deckM(),0),ex(stairM(),SC[8].yaw),ex(parkM(),0)]}
// 丸みのある家具を作る道具。m は材質の番号(1木 2葉 3濃い灰 4青い布 5朱 6金属 7生成り 8灯り 9濃い葉 10黄土)
function kit(C){let X=0,Y=0,A=0,ca=1,sa=0;const P=(p,n,m)=>C.bx.push([X+p[0]*ca-p[1]*sa,Y+p[0]*sa+p[1]*ca,p[2],n[0]*ca-n[1]*sa,n[0]*sa+n[1]*ca,n[2],-m/127]),L=(a,b)=>{for(const p of[a,b])C.el.push([X+p[0]*ca-p[1]*sa,Y+p[0]*sa+p[1]*ca,p[2]])};
 const at=(x,y,a,f)=>{const o=[X,Y,A];[X,Y,A]=[x,y,a];ca=Math.cos(A);sa=Math.sin(A);f();[X,Y,A]=o;ca=Math.cos(A);sa=Math.sin(A)};
 // 平面の輪郭 q を、[高さ, 内側へ寄せる量] の順に積み上げる
 const ext=(q,l,m,ln=1)=>{const n=q.length,N=q.map((p,i)=>{const a=q[(i+n-1)%n],b=q[(i+1)%n];return nrm([b[1]-a[1],a[0]-b[0],0])}),pt=(i,k)=>[q[i][0]-N[i][0]*l[k][1],q[i][1]-N[i][1]*l[k][1],l[k][0]];for(let k=0;k<l.length-1;k++){const dz=l[k+1][0]-l[k][0],di=l[k+1][1]-l[k][1],nn=i=>nrm([N[i][0]*dz,N[i][1]*dz,di]);for(let i=0;i<n;i++){const j=(i+1)%n,a=pt(i,k),b=pt(j,k),c=pt(j,k+1),d=pt(i,k+1),u=nn(i),v=nn(j);P(a,u,m);P(b,v,m);P(c,v,m);P(a,u,m);P(c,v,m);P(d,u,m)}}const K=l.length-1;for(let i=1;i<n-1;i++)for(const v of[0,i,i+1])P(pt(v,K),[0,0,1],m);if(ln)for(let i=0;i<n;i++)L(pt(i,K),pt((i+1)%n,K))};
 const rr=(x0,y0,x1,y1,r,n=4)=>{const q=[];for(const[x,y,a]of[[x1-r,y0+r,-PI/2],[x1-r,y1-r,0],[x0+r,y1-r,PI/2],[x0+r,y0+r,PI]])for(let i=0;i<=n;i++)q.push([x+Math.cos(a+i/n*PI/2)*r,y+Math.sin(a+i/n*PI/2)*r]);return q},el=(x,y,a,b=a,n=20)=>[...Array(n)].map((_,i)=>[x+Math.cos(i/n*2*PI)*a,y+Math.sin(i/n*2*PI)*b]);
 // 棒。点の列に沿って太さ r の管を通す
 const tube=(p,r,m,n=7)=>{const R=p.map((q,i)=>{const t=nrm(sub(p[Math.min(i+1,p.length-1)],p[Math.max(i-1,0)])),u=nrm(cross(t,Math.abs(t[2])>.9?[1,0,0]:[0,0,1])),v=cross(t,u),z=Array.isArray(r)?r[i]:r;return[...Array(n)].map((_,j)=>{const a=j/n*2*PI,d=[0,1,2].map(k=>u[k]*Math.cos(a)+v[k]*Math.sin(a));return[[0,1,2].map(k=>q[k]+d[k]*z),d]})});for(let i=0;i<p.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n;for(const[a,b]of[[i,j],[i,k],[i+1,k],[i,j],[i+1,k],[i+1,j]])P(...R[a][b],m)}};
 // 面。f(u,v) の曲面を貼る
 const surf=(f,nu,nv,m,s=1)=>{const e=.01,g=(u,v)=>{const a=sub(f(u+e,v),f(u-e,v)),b=sub(f(u,v+e),f(u,v-e));return nrm(cross(a,b)).map(x=>x*s)};for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const u=(i+a)/nu,v=(j+b)/nv;P(f(u,v),g(u,v),m)}};
 const leaf=(b,a,t,l,w,m)=>{const d=[Math.cos(a),Math.sin(a)],f=(u,v)=>{const x=l*u*Math.cos(t*.5),y=(v-.5)*2*w*Math.pow(Math.sin(PI*Math.min(1,.06+u*.94)),.7),z=l*u*Math.sin(t)-l*.75*u*u+Math.abs(y)*.35;return[b[0]+d[0]*x-d[1]*y,b[1]+d[1]*x+d[0]*y,b[2]+z]};surf(f,5,2,m,1)};
 const plant=(x,y,h,r,n,m=2,pm=7)=>at(x,y,0,()=>{ext(el(0,0,r,r,18),[[.12,.05],[.12+r*1.9,0],[.12+r*1.9,.03],[.12+r*1.7,.035]],pm);const z=.12+r*1.7;for(let i=0;i<n;i++){const a=i*2.4,k=i/n,H=z+(h-z)*(.30+.62*k),q=.05+.20*(1-k)*h*.45,e=[Math.cos(a)*q,Math.sin(a)*q,H];tube([[0,0,z-.03],[e[0]*.35,e[1]*.35,mix(z,H,.6)],e],.009,9,4);leaf(e,a,mix(.35,1.1,k),h*mix(.30,.20,k),h*.075,i%3?m:9)}});
 const lamp=(x,y,z,r,m,top)=>{tube([[x,y,z+r*.7],[x,y,top]],.007,3,4);ext(el(x,y,r,r,20),[[z,0],[z+r*.45,r*.18],[z+r*.72,r*.62],[z+r*.78,r*.9]],m);ext(el(x,y,r*.9,r*.9,16),[[z-.004,0],[z+.002,0]],8,0)};
 return{P,L,at,ext,rr,el,tube,surf,leaf,plant,lamp}}
// 仕事場。広い机とオフィスの椅子、立って話す高いテーブル、ソファーの席
function officeM(){const C=mk(),K=kit(C),{at,ext,rr,el,tube,surf,plant,lamp}=K,b=C.V;b(-4.8,-3.4,-.3,4.8,3.6,.12);for(let i=0;i<7;i++)b(-4.8+i*1.59,3.53,.12,-4.75+i*1.59,3.6,2.75);b(-4.8,3.5,2.75,4.8,3.6,2.83);b(-4.8,3.53,1.02,4.8,3.6,1.05);
 const chair=(x,y,a,m)=>at(x,y,a,()=>{for(let i=0;i<5;i++){const t=i/5*2*PI+.3,c=Math.cos(t),s=Math.sin(t);tube([[0,0,.235],[c*.15,s*.15,.215],[c*.29,s*.29,.185]],[.026,.021,.015],6,6);ext(el(c*.29,s*.29,.026,.026,8),[[.12,.006],[.15,0],[.175,.008]],3,0)}tube([[0,0,.22],[0,0,.49]],.026,3,8);ext(rr(-.22,-.23,.23,.23,.09),[[.485,.05],[.505,.008],[.545,0],[.565,.018],[.575,.05]],m);
  const f=(o)=>(u,v)=>{const y=(u-.5)*.44*(1-.10*v*v),z=.66+v*.46;return[-.245-.10*v+.9*y*y-o+.05*Math.sin(PI*v),y,z]};surf(f(0),8,6,m,1);surf(f(.028),8,6,3,-1);const rim=[];for(let i=0;i<=8;i++)rim.push(f(.014)(i/8,1));for(let i=1;i<=6;i++)rim.push(f(.014)(1,1-i/6));for(let i=1;i<=8;i++)rim.push(f(.014)(1-i/8,0));for(let i=1;i<=6;i++)rim.push(f(.014)(0,i/6));tube(rim,.015,3,6);
  tube([[-.10,0,.48],[-.27,0,.50],[-.30,0,.74]],.018,3,6);for(const s of[-1,1]){tube([[-.05,s*.20,.50],[-.05,s*.275,.53],[-.03,s*.275,.755]],.013,3,6);ext(rr(-.15,s*.275-.03,.10,s*.275+.03,.028,3),[[.755,.006],[.77,0],[.782,.01]],3,0)}});
 // 仕事の机
 ext(rr(0,-2.50,.86,-.70,.05),[[.762,.006],[.772,0],[.794,0],[.80,.006]],1);for(const y of[-2.36,-.84]){tube([[.10,y,.76],[.05,y,.13]],.016,3,6);tube([[.76,y,.76],[.81,y,.13]],.016,3,6);tube([[.05,y,.15],[.81,y,.15]],.012,3,6)}tube([[.43,-2.36,.745],[.43,-.84,.745]],.014,3,6);
 const mon=(x,y,a)=>at(x,y,a,()=>{const f=o=>(u,v)=>{const q=(u-.5)*.92;return[-.34*q*q+o,q,.97+v*.40]};surf(f(-.006),10,2,11,-1);surf(f(.016),10,2,3,1);const r=[];for(let i=0;i<=10;i++)r.push(f(.005)(i/10,1));for(let i=0;i<=10;i++)r.push(f(.005)(1-i/10,0));r.push(r[0]);tube(r,.012,3,5);tube([[.03,0,1.15],[.07,0,1.05],[.07,0,.81]],.015,6,7);ext(el(.05,0,.10,.13,18),[[.80,0],[.81,.004]],6)});mon(.70,-1.55,0);
 ext(rr(.10,-1.82,.24,-1.38,.02,2),[[.80,0],[.816,.004]],6);ext(el(.18,-1.25,.045,.028,12),[[.80,0],[.818,.004],[.826,.018]],3,0);chair(-.26,-1.6,0,4);
 at(.68,-.90,0,()=>{ext(el(0,0,.055,.055,12),[[.80,.012],[.89,0],[.888,.008]],5);for(let i=0;i<9;i++)K.leaf([0,0,.88],i*2.4,1.0,.17,.028,i%2?2:9)});
 // 立って話すテーブル
 ext(el(-1.75,1.5,1.05,.46,36),[[1.02,.012],[1.03,0],[1.055,0],[1.062,.008]],1);for(const x of[-2.3,-1.2]){tube([[x,1.5,.14],[x,1.5,1.02]],.032,3,9);ext(el(x,1.5,.25,.25,20),[[.12,0],[.145,.01]],3)}
 const lap=(x,y,z,a)=>at(x,y,a,()=>{ext(rr(-.11,-.15,.11,.15,.015,2),[[z,0],[z+.014,.003]],6);surf((u,v)=>[.11+.07*v,(u-.5)*.30,z+.014+.20*v],1,1,11,-1);surf((u,v)=>[.118+.07*v,(u-.5)*.30,z+.014+.20*v],1,1,6,1)});lap(-1.35,1.40,1.062,PI);
 const stool=(x,y)=>{ext(el(x,y,.17,.17,18),[[.76,.02],[.775,0],[.80,0],[.812,.02]],1);for(let i=0;i<4;i++){const t=i*PI/2+.78,c=Math.cos(t),s=Math.sin(t);tube([[x+c*.09,y+s*.09,.77],[x+c*.19,y+s*.19,.12]],.012,3,5)}tube([...Array(13)].map((_,i)=>[x+Math.cos(i/6*PI)*.155,y+Math.sin(i/6*PI)*.155,.36]),.008,3,4)};stool(-2.15,.80);stool(-1.45,.80);
 // 照明。後ろの窓枠から出した細い棒につるす
 for(const x of[-2.95,-.55])tube([[x,3.55,2.78],[x,1.5,2.78]],.014,3,5);tube([[-2.95,1.5,2.78],[-.55,1.5,2.78]],.018,3,6);lamp(-2.45,1.5,1.98,.17,3,2.78);lamp(-1.75,1.5,2.12,.17,10,2.78);lamp(-1.05,1.5,1.98,.17,3,2.78);
 // ソファーの席
 ext(el(2.95,1.75,1.45,1.15,44),[[.12,0],[.132,.01]],7);ext(rr(2.0,2.45,4.1,3.30,.12),[[.20,.02],[.22,0],[.40,0],[.42,.02]],4,0);for(const x of[2.16,3.05])ext(rr(x,2.42,x+.87,3.10,.09),[[.42,.02],[.44,0],[.54,0],[.57,.025],[.58,.07]],4);ext(rr(2.0,3.02,4.1,3.32,.12),[[.42,0],[.88,0],[.93,.03],[.945,.09]],4);for(const x of[2.0,3.93])ext(rr(x,2.45,x+.17,3.2,.07),[[.40,0],[.66,0],[.70,.03],[.705,.06]],4);for(const x of[2.12,3.98])for(const y of[2.55,3.2])tube([[x,y,.20],[x,y,.12]],.018,1,6);
 const cush=(x,y,a,m)=>at(x,y,a,()=>surf((u,v)=>{const t=u*2*PI,q=v*PI,e=(c,p)=>Math.sign(c)*Math.pow(Math.abs(c),p);return[e(Math.cos(t),.6)*Math.sin(q)*.075,e(Math.sin(t),.55)*Math.pow(Math.sin(q),.55)*.19,.77-e(Math.cos(q),.6)*.18]},18,8,m,1));cush(2.38,2.93,1.25,5);cush(3.72,2.93,1.85,7);
 ext(el(2.62,1.62,.42,.42,30),[[.46,.01],[.47,0],[.492,0],[.50,.008]],1);for(let i=0;i<3;i++){const t=i*2.094+.4;tube([[2.62+Math.cos(t)*.24,1.62+Math.sin(t)*.24,.46],[2.62+Math.cos(t)*.34,1.62+Math.sin(t)*.34,.13]],.014,3,6)}ext(el(3.22,1.42,.27,.27,24),[[.36,.01],[.37,0],[.388,0],[.395,.008]],3);tube([[3.22,1.42,.36],[3.22,1.42,.13]],.02,3,7);ext(el(3.22,1.42,.17,.17,18),[[.13,0],[.145,.01]],3);
 at(2.55,1.58,.5,()=>{ext(rr(-.10,-.14,.10,.14,.004,1),[[.50,0],[.518,0]],5);ext(rr(-.09,-.12,.10,.13,.004,1),[[.518,0],[.532,0]],8)});
 {const p=[];for(let i=0;i<=14;i++){const u=i/14*PI*.62;p.push([4.45-(1-Math.cos(u))*1.02,2.35-(1-Math.cos(u))*.45,.14+Math.sin(u)*2.0])}tube([[4.45,2.35,.13],...p],.016,3,7);ext(el(4.45,2.35,.20,.20,22),[[.12,0],[.15,.01]],6);const e=p[14];lamp(e[0],e[1],e[2]-.32,.20,10,e[2])}
 plant(2.15,-.95,1.45,.18,15);plant(4.35,.35,1.45,.18,14,2,3);plant(-.15,3.05,1.35,.17,13,2,5);
 // 棚
 for(const z of[.30,.72,1.14,1.56])ext(rr(-4.55,2.95,-2.75,3.32,.01,1),[[z,0],[z+.03,0]],1);for(const x of[-4.53,-3.65,-2.77])for(const y of[2.97,3.30])tube([[x,y,.12],[x,y,1.60]],.012,3,5);
 for(const[z,x0,n,s]of[[.33,-4.45,9,1],[.75,-3.5,8,2],[1.17,-4.40,7,3],[1.17,-3.2,5,5]])for(let i=0,x=x0;i<n;i++){const w=.032+((i*7+s*3)%4)*.011,h=.20+((i*5+s)%4)*.03;ext([[x,3.02],[x+w,3.02],[x+w,3.22],[x,3.22]],[[z,0],[z+h,0]],[7,4,8,5,7,3,8,10][(i*3+s)%8]);x+=w+.004}
 for(const[x,z,m]of[[-4.15,.75,2],[-3.15,1.59,2],[-3.05,.33,9]])at(x,3.13,0,()=>{ext(el(0,0,.07,.07,14),[[z,.015],[z+.11,0],[z+.108,.01]],m==9?5:7);for(let i=0;i<10;i++)K.leaf([0,0,z+.10],i*2.4,.9,.22,.035,i%2?m:9)});
 return C}
// カフェ、店、見晴らし台
function cafeM(){const C=mk(),b=C.V;b(-4.6,-3.4,-.3,4.6,3.6,.12);b(-4.6,3.46,.12,4.6,3.6,.7);for(let i=0;i<4;i++)b(-4.6+i*3.03,3.46,.7,-4.49+i*3.03,3.6,2.5);b(-4.6,3.44,2.5,4.6,3.6,2.62);
 const tb=(x,y)=>{b(x-.31,y-.40,.775,x+.31,y+.40,.80);b(x-.03,y-.03,.14,x+.03,y+.03,.775);b(x-.18,y-.18,.12,x+.18,y+.18,.14)},ch=(x,y,d)=>{b(x-.2,y-.2,.52,x+.2,y+.2,.57);b(x-d*.24-.02,y-.2,.57,x-d*.24+.02,y+.2,.95);for(const a of[-.18,.14])for(const c of[-.18,.14])b(x+a,y+c,.12,x+a+.04,y+c+.04,.52)};
 for(const[x,y]of[[.44,-1.7],[-2.2,.5]]){tb(x,y);ch(x-.60,y,1);ch(x+.60,y,-1)}
 b(1.7,1.5,.12,4.4,2.15,1.12);b(1.65,1.44,1.12,4.45,2.2,1.17);b(2.0,1.62,1.17,2.7,2.05,1.62);b(3.2,1.6,1.17,4.1,2.0,1.42);b(1.9,3.1,.12,4.4,3.44,1.0);for(const z of[1.35,1.8]){b(1.9,3.2,z,4.4,3.44,z+.04);for(let i=0;i<8;i++)b(2.0+i*.3,3.26,z+.04,2.12+i*.3,3.38,z+.17+(i%3)*.05)}
 b(-4.2,2.5,.12,-3.7,3.0,.55);b(3.7,-2.9,.12,4.2,-2.4,.55);return C}
const GOODS=[];function shopM(){const C=mk(),b=C.V;b(-4.6,-3.4,-.3,4.6,3.6,.12);b(-4.6,3.5,.12,4.6,3.6,2.5);
 const shelf=(x0,x1,y,h)=>{b(x0,y,.12,x1,y+.05,h);b(x0,y-.42,.12,x1,y+.42,.24);for(let z=.72;z<h-.2;z+=.5)b(x0,y-.40,z,x1,y+.40,z+.03);for(let k=0,z=.24;z<h-.15;k++,z=.75+(k-1)*.5)for(let x=x0+.06,i=0;x<x1-.18;i++){const w=.11+((i*7+k*5)%4)*.035,q=.20+((i*5+k*3)%5)*.035;b(x,y-.36,z,x+w,y-.12,z+q);b(x,y+.12,z,x+w,y+.36,z+q);x+=w+.03}};
 shelf(-3.6,3.9,1.5,1.95);shelf(-3.6,3.9,3.0,2.1);
 b(.42,-2.35,.12,1.50,-.65,.80);b(.40,-2.38,.80,1.52,-.62,.84);b(.40,-2.38,.84,1.52,-2.34,.92);b(.40,-.66,.84,1.52,-.62,.92);b(1.48,-2.34,.84,1.52,-.66,.98);b(.92,-2.34,.84,.95,-.66,.90);
 b(-3.7,-2.6,.12,-2.6,-1.2,.80);b(-3.72,-2.62,.80,-2.58,-1.18,.90);
 for(let r=0;r<2;r++)for(let j=0;j<9;j++)for(let k=0;k<3;k++){if(r==0&&j<3)continue;GOODS.push([.52+r*.55+k*.14,-2.22+j*.175,.905,r?[5,5,5,6,6,6,7,7,7][j]:[0,0,0,1,1,2,3,4,4][j]])}return C}
function deckM(){const C=mk(),b=C.V;b(-4.4,-4.2,-7,3.0,4.2,.12);for(let y=-4.1;y<=4.15;y+=.82)b(2.82,y-.03,.12,2.88,y+.03,1.10);b(2.78,-4.2,1.10,2.92,4.2,1.16);b(2.83,-4.2,.60,2.87,4.2,.63);b(-3.4,2.2,.12,-2.9,3.8,.55);b(.4,3.0,.12,.52,3.12,1.2);b(.92,-1.32,.12,1.0,-1.24,2.42);b(.80,-1.44,.12,1.12,-1.12,.17);b(.25,2.92,1.2,.80,3.2,1.42);return C}
// 階段とエレベーター。上の階で同僚が待っている
function stairM(){const C=mk(),b=C.V,K=kit(C),{ext,rr,el,tube,plant,lamp}=K,Z0=.12,zt=Z0+RIS*NS,xl=XS+RUN*(NS-1);b(-4.8,-3.4,-.3,4.8,3.6,.12);for(let i=0;i<7;i++)b(-4.8+i*1.59,3.53,.12,-4.75+i*1.59,3.6,4.1);b(-4.8,3.5,4.1,4.8,3.6,4.18);
 // エレベーター
 b(-2.75,1.3,.12,-2.2,2.7,2.75);b(-1.3,1.3,.12,-.75,2.7,2.75);b(-2.2,2.6,.12,-1.3,2.7,2.75);b(-2.2,1.3,2.15,-1.3,2.7,2.75);
 // 階段
 for(let i=0;i<NS-1;i++)b(XS+i*RUN,.15,.12,XS+(i+1)*RUN,1.21,Z0+(i+1)*RIS);b(xl,-.7,zt-.16,4.8,3.4,zt);for(const[x,y]of[[2.7,-.5],[4.6,-.5],[2.7,3.2],[4.6,3.2]])tube([[x,y,.12],[x,y,zt-.16]],.05,6,8);
 for(const y of[1.17]){tube([[XS-.02,y,Z0+.95],[xl,y,zt+.95],[xl+.2,y,zt+.95]],.022,3,7);for(let i=0;i<NS;i+=2)tube([[XS+(i+.5)*RUN,y,Z0+(i+1)*RIS],[XS+(i+.5)*RUN,y,Z0+(i+1)*RIS+.86]],.010,3,5)}
 tube([[xl,-.66,zt+.95],[4.76,-.66,zt+.95],[4.76,3.36,zt+.95]],.022,3,7);for(let i=0;i<=5;i++)tube([[mix(xl,4.76,i/5),-.66,zt],[mix(xl,4.76,i/5),-.66,zt+.95]],.010,3,5);for(let i=1;i<=6;i++)tube([[4.76,mix(-.66,3.36,i/6),zt],[4.76,mix(-.66,3.36,i/6),zt+.95]],.010,3,5);
 // 上の階の高いテーブル
 ext(el(3.95,1.95,.62,.42,28),[[zt+.98,.012],[zt+.99,0],[zt+1.015,0],[zt+1.022,.008]],1);tube([[3.95,1.95,zt],[3.95,1.95,zt+.98]],.03,3,8);ext(el(3.95,1.95,.26,.26,20),[[zt,0],[zt+.02,.01]],3);
 plant(-3.7,2.6,1.55,.19,15);plant(-4.2,.6,1.2,.16,12,2,3);plant(1.6,-1.7,1.1,.16,12);return C}
// 朝の散歩道。街を見下ろす高台の公園
function parkM(){const C=mk(),b=C.V,K=kit(C),{ext,rr,el,tube,surf}=K;b(-11,-15,-9,3.3,13,.12);ext(rr(-.75,-14.9,1.05,12.9,.02,1),[[.12,0],[.135,0]],1);
 for(let i=0;i<9;i++)ext(rr(2.55,-13.6+i*2.9,3.15,-11.0+i*2.9,.22,4),[[.12,.03],[.30,0],[.52,.02],[.62,.09],[.66,.20]],2,0);
 const tree=(x,y,k)=>{tube([[x,y,.1],[x+.03,y,1.2*k],[x,y+.03,2.0*k]],[.085*k,.06*k,.045*k],3,8);for(const[dx,dy,z,r]of[[0,0,2.75,.95],[.35,.45,2.35,.62],[-.2,-.5,2.3,.66],[.1,.1,3.35,.66]])surf((u,v)=>{const a=u*2*PI,p=v*PI;return[x+dx*k+Math.sin(p)*Math.cos(a)*r*k,y+dy*k+Math.sin(p)*Math.sin(a)*r*k,z*k-Math.cos(p)*r*k*.86]},14,8,2,1)};tree(2.0,4.6,1.05);tree(2.1,-6.6,.95);tree(1.95,-11.6,1.1);tree(2.2,10,1);
 // ベンチ
 for(let i=0;i<3;i++)ext(rr(1.62+i*.14,-3.4,1.74+i*.14,-1.9,.02,2),[[.52,.005],[.525,0],[.555,0],[.56,.005]],1);for(const y of[-3.2,-2.1])for(const x of[1.66,1.98])tube([[x,y,.12],[x,y,.52]],.018,3,6);return C}
function roofM(){const R=[],tri=(a,b,c)=>{const n=nrm(cross(sub(b,a),sub(c,a)));for(const p of[a,b,c])R.push([...p,...n,1])},q=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)},z=2.9,k=5,X=5.6,Y=4.3;q([-X,-Y,z],[X,-Y,z],[X,0,k],[-X,0,k]);q([X,Y,z],[-X,Y,z],[-X,0,k],[X,0,k]);tri([X,-Y,z],[X,Y,z],[X,0,k]);tri([-X,Y,z],[-X,-Y,z],[-X,0,k]);const m=mk();m.V(-5,-3.7,.3,5,3.7,2.95);return pk(R.concat(m.bx),SC[1].yaw)}
// 川沿いの道の上の位置
const PSG=RP.slice(1).map((p,i)=>Math.hypot(p[0]-RP[i][0],p[1]-RP[i][1])),PTL=PSG.reduce((a,b)=>a+b);
function onPath(s){s=clamp(s,0,PTL-.01);const at=v=>{v=clamp(v,0,PTL-.01);let i=0;while(v>PSG[i]&&i<PSG.length-1)v-=PSG[i++];const k=v/PSG[i];return[mix(RP[i][0],RP[i+1][0],k),mix(RP[i][1],RP[i+1][1],k)]};let x=0,y=0;for(let j=-4;j<=4;j++){const p=at(s+j*1.6);x+=p[0]/9;y+=p[1]/9}const a=at(s-6),b=at(s+6),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return{x,y,dx:(b[0]-a[0])/l,dy:(b[1]-a[1])/l}}
const CLA={t:[.155,.215,.335],p:[.10,.135,.21],s:[.88,.905,.945],h:[.08,.11,.17],k:[.97,.98,1],i:[.97,.975,.99]},CLB={t:[.80,.85,.92],p:[.69,.75,.85],s:[.90,.925,.96],h:[.56,.63,.75],k:[.9,.93,.97],i:[.95,.965,.985]};
function capsule(){const v=[],N=[],S=14,R=5,ring=[];for(let h=0;h<2;h++)for(let j=0;j<=R;j++){const a=h?j/R*PI/2:-PI/2+j/R*PI/2;ring.push([Math.cos(a),Math.sin(a),h])}for(let i=0;i<S;i++)for(let j=0;j<ring.length-1;j++){const p=(i,j)=>{const[r,z,t]=ring[j],a=i/S*2*PI;v.push(Math.cos(a)*r,Math.sin(a)*r,z);N.push(0,0,1,t)};p(i,j);p(i+1,j);p(i+1,j+1);p(i,j);p(i+1,j+1);p(i,j+1)}return{v:new Float32Array(v),n:new Float32Array(N)}}
// ---- 場面の時間
let at=0,ep=9,st=0,fl=null,intro=0,Pm=null,rs=8,rp=0,rg=1,rq=0,rj=0,rjp=0,rc=0,foot=[],act=9,wt=0,ghost=0;
function mainAt(i){const S=SC[i],o=S.o;if(i==4){const p=onPath(rs);return{x:p.x,y:p.y,z:gz(p.x,p.y)+.05,hd:Math.atan2(p.dy,p.dx)}}if(i==8||i==9){const r=i==8?stairAt(scene(),clockT):walkAt(scene(),clockT,MEN.homeF),q=rot(r[1],S.yaw);return{x:o[0]+q[0],y:o[1]+q[1],z:o[2]+S.box+(r[3]||0)+(i==9?.015:0),hd:S.yaw+r[2]}}const l=i==1?[.42,-2.0]:i==3?workAt(scene(),clockT)[1]:i==6?[-.02,-1.5]:i==7?tripAt(scene(),clockT)[1]:[-.16,-1.7],q=rot(l,S.yaw);return{x:o[0]+q[0],y:o[1]+q[1],z:o[2]+S.box,hd:S.yaw+(i==7?tripAt(scene(),clockT)[2]:i==3?workAt(scene(),clockT)[2]:0)}}
// いま演じている場面の秒数。動きの勢い lv は、止まると0に近づく
const scene=()=>fl?fl.b.i==act?0:fl.a.i==act?fl.s+fl.k*fl.d:99:at==act?st:99;let lv=1;
function sim(dt,t,snap){wt+=dt;const S=scene(),T=target(act,S,t),H=MEN[HERO[act]],on=act==1?S<T0||S>=SQ0&&S<CM1:S<T0||S>=T4;lv+=((on?1:0)-lv)*(1-Math.exp(-dt*3));if(act==4){const run=on?S>T0?.72:1:0;rg+=(run-rg)*(1-Math.exp(-dt*2.6));const a=rp;rq=sm(T0+.15,T0+1.0,S)*(1-sm(T4-.1,T4+.45,S));rp+=dt/mix(TW,TR,rg)*(1-rq);rs+=dt*mix(VW*.8,VR_,rg)*H.s*(1-rq);rj+=dt*VR_*.84*MEN.jogF.s;rjp+=dt*1.05/TR;rc+=dt*VW*.86*MEN.homeF.s;if(Math.floor(a*2)!=Math.floor(rp*2)){const q=onPath(rs+mix(.34,.235,rg)*H.s);foot.push([q.x,q.y,Math.floor(rp*2)&1^1,rg,wt]);if(foot.length>22)foot.shift()}Pm=T}else if(act==7||act==3||act>7)Pm=T;else{const k=snap?1:1-Math.exp(-dt*5.2);if(!Pm||Pm.length!=NP)Pm=T.slice();else Pm=Pm.map((v,j)=>v+(T[j]-v)*k)}
 const m=mainAt(act),J=place(H,joyHero(act,H,Pm,S,t),m.x,m.y,m.z,m.hd);J.fa=mood(act,H.k,1,S,t);return J}
function enter(i){act=i;Pm=null;foot=[];rs=6;rp=0;rg=1;lv=1;shadowRoom(i);for(let j=0;j<90;j++)JM=sim(.033,clockT-3+j*.033);rj=rs-1.5;rjp=.38;rc=rs-4.6}
// 歩いて場所を移る。R は [出る時刻, 着く時刻, 始点, 曲がる点, 終点, 出る前の向き, 着いた後の向き] の列。立つ姿 P と歩く姿を混ぜる
function route(m,R,S,P,sl=.86){let r=R[0];for(const q of R)if(S>=q[0]-.4)r=q;const[a,b,A,C,Z,h0,h1]=r,at=u=>[0,1].map(i=>(1-u)*(1-u)*A[i]+2*u*(1-u)*C[i]+u*u*Z[i]),tg=u=>Math.atan2((1-u)*(C[1]-A[1])+u*(Z[1]-C[1]),(1-u)*(C[0]-A[0])+u*(Z[0]-C[0])),n=24,L=[0];let p=A;for(let i=1;i<=n;i++){const q=at(i/n);L.push(L[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]));p=q}
 const k=clamp((S-a)/(b-a),0,1),e=.2,f=k<e?k*k/(2*e*(1-e)):k>1-e?1-(1-k)*(1-k)/(2*e*(1-e)):(k-e/2)/(1-e),d=f*L[n];let i=1;while(i<n&&L[i]<d)i++;const u=(i-1+(d-L[i-1])/(L[i]-L[i-1]||1))/n,turn=(x,y,v)=>{const g=y-x;return x+Math.atan2(Math.sin(g),Math.cos(g))*v},h=S<a?turn(h0,tg(0),sm(a-.4,a,S)):S>b?turn(tg(1),h1,sm(b,b+.5,S)):tg(u),w=sm(0,e,k)*(1-sm(1-e,1,k)),step=S<a||S>b?.35*Math.sin(PI*clamp(S<a?(S-a+.4)/.4:(S-b)/.5,0,1)):0,G=gait(m,S<a||S>b?d/(VW*TW*sl*m.s)+(S<a?S-a:S-b)*.9+10:d/(VW*TW*sl*m.s),0,{slow:sl*(w>0?1:.4)});return[P.map((v,j)=>mix(v,G[j],Math.max(w,step))),at(u),h]}
// まわりの人。どの場面も、女性と男性が同じ人数になる
const uturn=(u,T)=>PI*(sm(T/2-.4,T/2+.4,u)+sm(T-.4,T+.4,u)-(1-sm(-.4,.4,u)));
function others(i,t){const S=SC[i],o=S.o,a=[],sn=Math.sin,add=(k,P,l,h=0,z=0)=>{const q=rot(l,S.yaw);const J=place(MEN[k],P,o[0]+q[0],o[1]+q[1],o[2]+S.box+z,S.yaw+h);J.fa=mood(i,k,0,i==act?scene():99,t);J.near_=i==1||i==5&&k=='offF'||i==7&&k=='stuM2';a.push(J)},walk=(k,p,l,h,v={})=>add(k,gait(MEN[k],p,0,v),l,h);
 const write=(k,d,u)=>{const m=MEN[k],w=.5+.5*sn(t*.9+u),P=sitP(m,.45,{px:-.03,pp:.12,cp:.32+.02*sn(t*1.4+u),hp:.50+.10*sn(t*.45+u*2),hy:.10*sn(t*.3+u),fl:.05*sn(u*3),fr:-.09*sn(u*5)});HD(P,24,[.39,.15,.735],[.18,.34,.70],[.75,-.62,-.12],[0,-.1,-1]);HD(P,36,[.37,-.14+.08*w,.75+.004*sn(t*17+u)],[.18,-.33,.71],[.85,.45,-.28+.03*sn(t*9+u)],[.05,.72,-.68]);add(k,P,d)};
 // 家: 器を持って台所に来て、電子レンジで温める。待っている間にヨガのポーズをして、温め終わったら取り出す
 if(i==1){const m=MEN.homeF,S=scene(),q1=S>90?0:S,k=m.s,U=sm(4.2,4.9,q1)*(1-sm(13.5,14.2,q1)),re=sm(2.8,3.2,q1)*(1-sm(3.4,3.7,q1))+sm(14.2,14.6,q1)*(1-sm(14.9,15.2,q1)),ca=1-sm(3.1,3.5,q1)+sm(14.5,14.7,q1),pr=sm(3.5,3.75,q1)*(1-sm(3.95,4.25,q1)),I=standP(m,{hy:.10*sn(t*.8),hp:.04,dy:.012*sn(t*.7),cp:.02+.10*re,dx:.03*re}),G=tors(m,I);armA(m,I,'l',.04,.10,.22,.10,G);armA(m,I,'r',.04,.10,.22,.10,G);
  const C=I.slice(),r=re;for(const[b,g]of[[24,1],[36,-1]])HD(C,b,[mix(.30,.47,r),g*.085,mix(1.0,1.10,r)*k/.93],[mix(.04,.14,r),g*.27,.99*k/.93],[.85,-g*.35,.12],[.1,-g*.9,.35]);const B_=I.slice();HD(B_,36,[.44,-.20,1.13*k/.93],[.10,-.30,1.0*k/.93],[.9,.1,.2],[0,.3,-1]);
  let P=I.map((v,j)=>mix(mix(v,C[j],clamp(ca,0,1)),B_[j],pr));if(q1>5.2&&q1<MW1)P=yoga(m,q1-5.2);else{const e=sm(4.7,5.2,q1)*(1-sm(MW1,MW1+.4,q1)),Q=yoga(m,q1<9?0:8.2);P=P.map((v,j)=>mix(v,Q[j],e))}
  const st=.35*(Math.sin(PI*sm(4.2,4.9,q1))+Math.sin(PI*sm(13.5,14.2,q1)));if(st>.001){const Q=gait(m,q1*.95,0,{slow:.4});P=P.map((v,j)=>mix(v,Q[j],st))}
  const[Z_,l,h]=route(m,[[.1,2.6,[.78,2.4],[.50,-.80],[1.50,-.40],-PI/2,PI/2-.42]],q1,P);{const w=1-sm(2.45,2.8,q1);if(w>0)for(let j=24;j<48;j++)Z_[j]=mix(Z_[j],C[j],w)}add('homeF',Z_,[l[0]-.10*U,l[1]+.34*U],h-U*(PI/2+.38))}
 if(i==2){write('stuM1',[-2.26,-1.7],1);write('stuF2',[-.16,.3],2.2);write('stuM2',[-2.26,.3],3.1);write('stuM1',[-.16,2.3],4.7);
  // 先生: 板書して、席の近くまで歩いてきて話し、また板書に戻る
  const m=MEN.offF,q1=scene(),b=q1<90?Math.max(1-sm(2.7,3.2,q1),sm(11.7,12.1,q1)):0,yw=bw(q1)-(q1>9?.55:.9),D=standP(m,{hp:-.04,hy:-.12,cp:.02,dy:.02*sn(t*.7)}),E=standP(m,{hp:.10+.05*sn(t*1.3),hy:.32*sn(t*.55),cy:.12*sn(t*.55),dx:.012*sn(t*.9),dy:.022*sn(t*.7)}),G=tors(m,D),F=tors(m,E),g=.5+.5*sn(t*1.25),g2=.5+.5*sn(t*1.25+2.1);
  armA(m,D,'l',.10,.10,.55,.25,G);HD(D,36,[.375,clamp(yw,-.42,.22)+.012*sn(t*13),1.40+.014*sn(t*17)],[.16,-.30,1.16],[.75,.25,.55],[.2,.9,-.2]);
  armA(m,E,'r',mix(.05,.80,g),mix(.12,.40,g),mix(1.35,.85,g),mix(.45,-.05,g),F,.5);armA(m,E,'l',mix(.12,.60,g2),mix(.12,.36,g2),mix(1.35,1.0,g2),mix(.45,.05,g2),F,.5);
  const[Z_,l,h]=route(m,[[3.2,5.3,[4.0,.9],[3.5,.35],[2.72,.30],0,PI+.12],[9.6,11.7,[2.72,.30],[3.3,.05],[4.0,.55],PI+.12,0]],q1<90?q1:7,E.map((v,k)=>mix(v,D[k],b)));add('offF',Z_,l,h)}
 // 仕事場: 高いテーブルをはさんで話す2人、ソファーで仕事をする人、歩いて通る人
 if(i==3){const S=scene(),q=S>90?0:S,hi=sm(8.6,9.2,q)*(1-sm(10.7,11.2,q)),me=sm(10.2,11.4,q),gl=.5+.5*sn(t*.8),talk=(k,l,h,u,o,y0,y1)=>{const m=MEN[k],P=talkP(m,t,u,o);P[9]+=mix(y0,mix(y0,y1,.35+.65*gl),me);if(k=='stuF2'){P[9]=mix(P[9],y1,hi);wave(m,P,t,hi,'l')}laugh(P,t,burst(t*.7)*.9);clap(m,P,t,sm(14.1,14.5,q));add(k,P,l,h)};talk('offM',[-2.98,1.44],.02,0,1,.30,.0);talk('stuF2',[-1.50,2.17],-PI/2,3.0,0,-.62,.55);
  {const m=MEN.homeF,P=sitP(m,.40,{pp:-.10,cp:.10+.012*sn(t*1.4),hp:.36+.05*sn(t*.4),hy:.16*sn(t*.23)}),ty=.5+.5*sn(t*.31);for(const[b,g]of[[24,1],[36,-1]])HD(P,b,[.36,g*.10,.66+.006*sn(t*14+g)*ty],[.08,g*.30,.66],[.92,-g*.25,-.12],[.05,-g*.1,-1]);add('homeF',P,[3.02,2.72],-PI/2)}
  const T=14,u=(t*VW*MEN.stuM2.s)%T,k=u<T/2;walk('stuM2',t/TW,[k?-4.1+u*.8:1.5-(u-T/2)*.8,2.68],uturn(u,T),{slow:.8})}
 if(i==5){const S=scene(),sip=(u)=>{const c=(t+u)%5.5;return sm(.3,1,c)*(1-sm(1.7,2.5,c))},sitT=(k,l,h,u,z)=>{const m=MEN[k];const c=z===undefined?sip(u):z;add(k,laugh(cafeP(m,t+u,c,.10*sn(t*.6+u)),t,.9*(1-c)*burst(t,k=='homeF'?2.6:3.1)),l,h)};{const m=MEN.offF,w=S>90?0:sm(T0+.5,T0+1.2,S)*(1-sm(T4+.2,T4+.9,S));const P=talkSit(m,t,w,PI),v=S>90?.6:sm(T4+.9,T4+1.4,S),k=v*burst(t,-.5);P[9]+=.46*v;laugh(P,t,k);mouthH(m,P,k*sm(-.1,.5,Math.sin(t*.63+.4)));add('offF',P,[1.04,-1.7],PI)}sitT('homeF',[-2.80,.5],0,3);sitT('homeM',[-1.60,.5],PI,0);const od=Math.pow(.5+.5*sn(t*.9),2),m=MEN.stuM2,P=standP(m,{hp:.25-.20*od,cp:.08+.05*sn(t*.9+1),hy:.22*sn(t*.45),dy:.03*sn(t*.6)});HD(P,24,[.36,.12+.02*sn(t*2),1.02],[.12,.32,1.05],[.9,-.2,-.1],[0,-.3,-1]);HD(P,36,[.36+.05*sn(t*1.3),-.10-.10*od,1.04+.03*sn(t*2+1)],[.12,-.32,1.05],[.9,.2,-.1],[0,.3,-1]);add('stuM2',P,[2.98,2.62],-PI/2);const m2=MEN.stuF2,Q=standP(m2,{hy:.28*sn(t*.5),hp:.10*od,cy:.08*sn(t*.5),cr:.03*sn(t*.6),dy:.03*sn(t*.6)}),G=tors(m2,Q);armA(m2,Q,'l',.05,.10,.3,.1,G);armA(m2,Q,'r',mix(.25,1.05,od),mix(.10,.22,od),mix(1.3,.35,od),mix(.4,.05,od),G);add('stuF2',Q,[2.4,.95],PI/2)}
 if(i==6){const T=17,u=(t*VW*MEN.stuM1.s)%T,k=u<T/2;walk('stuM1',t/TW,[k?-3.6+u*.85:3.6-(u-T/2)*.85,.02],uturn(u,T),{slow:.85});const st=(k,l,h,z)=>{const m=MEN[k],r=.5+.5*sn(t*.8+z),P=standP(m,{hp:-.10+.25*sn(t*.4+z),hy:.35*sn(t*.5+z),cy:.10*sn(t*.5+z),dy:.03*sn(t*.4+z)}),G=tors(m,P);armA(m,P,'l',.05,.10,.25,.1,G);HD(P,36,[mix(.12,.44,r),-.12-.10*r,mix(.92,1.42,r)],[.05,-.36,1.0],[.95,.1,.1],[0,.6,-.6]);add(k,P,l,h)};st('offM',[2.0,.66],PI/2,0);st('stuF2',[-1.4,.70],PI/2,2)}
 if(i==7){const S=scene()>90?0:scene(),m=MEN.stuM2,w=sm(2.7,3.1,S)*(1-sm(6.4,6.9,S)),up=sm(6.8,7.3,S),od=sm(3.6,4.0,S)*(1-sm(4.9,5.3,S)),P=standP(m,{hy:w*(.45*(1-od)-.55*od)+.05*sn(t*1.1),hp:w*mix(.30,.02,od),hr:.08*w,cy:.10*w*(1-od),dy:.02*sn(t*.7)});P[2]+=.06;const G=tors(m,P);armA(m,P,'l',.05,.10,.3,.1,G);armA(m,P,'r',.08,.12,.35,.1,G);if(w>0){const H=P.slice(),D=G.D;HD(H,36,[D[0]+.10,D[1]-.05,D[2]-.075],[.22,-.26,D[2]-.36],[.10,.45,.75],[-.85,.35,.1]);HD(H,24,[.20,-.06,1.10*m.s],[.05,.33,1.10*m.s],[.2,-.95,.05],[-.9,-.1,-.2]);for(let j=24;j<48;j++)P[j]=mix(P[j],H[j],w)}{const pt=sm(8.6,9.0,S)*(1-sm(9.3,9.7,S));if(pt>0){const H=P.slice();armA(m,H,'r',1.30,.10,.12,.05,G);for(let j=36;j<48;j++)P[j]=mix(P[j],H[j],pt)}}
  {const w=sm(7.1,7.5,S)*(1-sm(8.2,8.6,S)),v=sm(9.9,10.4,S);clap(m,P,t,w);P[2]+=.03*w*Math.abs(sn(t*6.5));laugh(P,t,v*burst(t,.6)*.8)}const r=route(m,tripR(.30,.86,.12),S,P);r[0][9]-=.55*sm(9.9,10.4,S)*(.6+.4*sn(t*.8));if(S>2.7&&S<TR1-.28)r[2]=mix(TA0,TB0,sm(6.9,7.7,S));add('stuM2',r[0],r[1],r[2]);const st=(k,l,h,z)=>{const m=MEN[k],pt=k=='homeF'?sm(.1,.7,sn(t*.8)):0,P=standP(m,{hy:(k=='homeF'?-.45:.45)*sm(-.2,.5,sn(t*.8+(z?-.6:2.6)))+.08*sn(t*.6+z),hp:.05*sn(t*1.6+z),cr:.03*sn(t*.7+z),dy:.03*sn(t*.7+z)}),G=tors(m,P);armA(m,P,'l',mix(.35,1.45,pt),mix(.10,.16,pt),mix(.9,.08,pt),mix(.3,.04,pt),G);armA(m,P,'r',.06,.10,.25+.12*sn(t*.7),.1,G);add(k,P,l,h)};st('homeF',[2.35,2.6],-.1,0);st('homeM',[2.35,3.25],-.2,2)}
 if(i==8){const S=scene()>90?0:scene(),w8=(k,o)=>{const m=MEN[k],P=standP(m,o),G=tors(m,P);armA(m,P,'l',.05,.10,.26,.1,G);armA(m,P,'r',.06,.10,.30,.1,G);return P};
  // 1人はエレベーターに乗る。もう1人は、階段を選んだ人を見て後に続く
  {const r=route(MEN.offM,[[5.8,7.3,[-2.15,.50],[-2.02,1.1],[-1.78,1.95],PI/2,-PI/2]],S,w8('offM',{hp:S<5?-.20:.02,hy:.10*sn(t*.6),dy:.02*sn(t*.6)}));add('offM',...r)}
  {const m=MEN.homeF,l=sm(6.2,6.8,S)*(1-sm(8.2,8.6,S)),P=w8('homeF',{hp:-.16*(1-sm(5.6,6.2,S)),hy:-.80*l+.12*sn(t*.7+2),cy:-.20*l,dy:.02*sn(t*.8+1)}),r=upAt(m,S,[[8.1,9.5,[-2.45,-.20],[-1.95,.62],[kx(-1.6),YS],PI/2,0]],P,9.5,15.4,NS+.6,null);add('homeF',...r.slice(0,4))}
  {const m=MEN.offF,P=talkP(m,t,3,1,1.0),I=w8('offF',{hy:.10*sn(t*.6),hp:.05+.18*sm(8,9,S)*(1-sm(11.5,12.4,S)),dy:.02*sn(t*.7)});for(let j=24;j<48;j++)P[j]=I[j];P[10]=I[10];wave(m,P,t,sm(9.6,10.1,S)*(1-sm(12.3,12.8,S)),'r');laugh(P,t,sm(12.6,13,S)*burst(t,2)*.8);clap(m,P,t,sm(14.0,14.4,S));add('offF',P,[4.12,.74],PI,RIS*NS)}}
 if(i==9){const S=scene()>90?0:scene(),m=MEN.stuM1,y=-11.2+1.02*(S-3.6),P=gait(m,S*1.02/(VW*TW*.95*m.s),0,{slow:.95}),g=sm(9.9,10.5,S)*(1-sm(11.9,12.5,S));P[9]+=.35*g;P[10]-=.10*g;wave(m,P,t,sm(10.2,10.7,S)*(1-sm(11.5,12,S)),'l');add('stuM1',P,[.80,y],PI/2,.015)}
 if(i==4){const W=(k,s0,d,v,sd,run,o={})=>{const m=MEN[k],s=act==4&&!run?rc:s0+d*((t*v)%46),p=onPath(s),x=p.x-p.dy*sd,y=p.y+p.dx*sd;const G_=gait(m,t*(o.j?1.05:1)/(run?TR:TW)+s0,run,o);if(!run){const g=k=='homeM'?1:-1,B=burst(t,HSH[k]);G_[9]+=g*.5*(.55+.45*Math.sin(t*.7));laugh(G_,t,B*.9)}const J=place(m,G_,x,y,gz(x,y)+.05,Math.atan2(p.dy*d,p.dx*d));J.fa=mood(4,k,0,99,t);a.push(J)};if(act==4){const m=MEN.jogF,p=onPath(rj),x=p.x-p.dy*1.0,y=p.y+p.dx*1.0;const J=place(m,gait(m,rjp,1,{j:1}),x,y,gz(x,y)+.05,Math.atan2(p.dy,p.dx));J.fa=mood(4,'jogF',0,99,t);J.near_=1;a.push(J)}else W('jogF',20,1,VR_*.84*MEN.jogF.s,.95,1,{j:1});W('homeF',17,1,VW*.86*MEN.homeF.s,.95,0,{slow:.86,lean:.05});W('homeM',17.2,1,VW*.86*MEN.homeF.s,.28,0,{slow:.86*MEN.homeF.s/MEN.homeM.s,lean:.05})}return a}
// 板書の位置。左から右へ書く
const bw=S=>S>9?mix(.80,.30,clamp((S-12)/2,0,1)):mix(1.10,.52,S<3.2?((c)=>c<1.3?c/1.3:1-sm(1.3,1.7,c))(S%1.7):1);
let TREES=[];
function trees(){for(let s=4,i=0;s<PTL;s+=8.5,i++){const p=onPath(s),k=i%3==1?-3.6:3.4+(i%2)*.8,x=p.x-p.dy*k,y=p.y+p.dx*k,z=gz(x,y);if(k<0&&s>12&&s<70)continue;TREES.push([x,y,z,.9+((i*37)%10)*.035])}}
// ---- カメラ
const FOV=.31;let cur3=null,VHT=780;
// 顔が大きく映らないように、画面の高さに合わせて人物から離れる。CAP は顔の高さの上限(px)
const CAP=[31,42],farD=(D,wide)=>Math.max(D,.387*VHT/CAP[wide?1:0]);
function camAt(i,s,t,wide){const p=sm(5.8,8.2,s);const S=SC[i],sw=RM?0:1;if(!i)return{T:S.T,D:S.w[wide?0:1],ph:S.ph,th:S.th+sw*Math.sin(t*.05)*.05,fr:S.w[wide?0:1]*S.fr,sc:0};let q,z=1;
 if(i==9){const y=walkAt(s>90?0:s,t,MEN.homeF)[1][1];q=[S.o[0]+.15,S.o[1]+y-.25,S.o[2]+(wide?.98:1.26)]}else if(i==8){const S0=s>90?0:s,n=stairAt(S0,t)[4],w=sm(-1.6,NS+1,n)*sm(CL0,CL0+1,S0);q=[...rot([mix(-.80,wide?2.95:3.05,w),.65],S.yaw).map((v,j)=>v+S.o[j]),S.o[2]+1.18+RIS*NS*w];z=mix(1.24,.94,w)}else if(i==4){const m=mainAt(4),f=onPath(rs+mix(.1,.85,p));q=[f.x,f.y,m.z+1.05];z=mix(.94,1.08,p)}else{const w3=i==3?sm(8.8,11.6,s>90?0:s):0,x=i==3?mix(.36,-1.45,w3):i==1?mix(wide?1.55:1.78,wide?1.65:1.86,p):i==2?.30:i==5?.44:i==6?.42:i==7?mix(.55,.40,p):.36,y=i==3?mix(-1.6,1.40,w3):i==1?-2.0:i==2||i==5?-1.7:i==7?(wide?-.30:-.46)+(i==at||fl&&fl.a.i==i?clamp(tripAt(Math.min(scene(),13.6),t)[1][1]+.25,-3.3,0)*.72:0):-1.6;q=[...rot([x,y],S.yaw).map((v,j)=>v+S.o[j]),S.o[2]+1.12];z=i==1?(wide?1.06:1.25):i==7&&!wide?1.0:.90}
 {const[c0,c1]=window.JT||JC[i],k=i==7?sm(6.7,8.2,s>90?0:s):i==3?sm(8.8,11.6,s>90?0:s):sm(7.6,10.4,s>90?0:s);return{T:q,D:farD(S.D[wide?0:1]*z*(1-.05*sw*sm(0,12,s))*mix(1,c1,k),wide)*(i==4&&wide?1.18:1),ph:S.ph+(i>7?0:3*k),th:S.yaw*(i==4?0:1)+S.th+c0*k+sw*(sm(0,12,s)-.5)*(i==9?.07:.26),fr:S.fr[0],sc:1}}}
const JC=[0,[-.30,.96],[-.50,.96],[.42,.98],[-.28,.98],[-.20,.96],[-.38,.96],[-.28,1],[-.16,.98],[0,1]];
function cam(t,wide){if(intro!==null){const c=camAt(0,0,t,wide),k=ez(clamp((intro-.7)/4.3,0,1)),L0=Math.log(2.7e7*(wide?.92:1.12)),D=Math.exp(mix(L0,Math.log(c.D),k)),L=Math.log10(D),m=1-sm(Math.log10(c.D),3.9,L);return{T:c.T.map(v=>v*m),D,ph:L>5.1?mix(62,74,sm(5.1,7.4,L)):mix(c.ph,62,sm(Math.log10(c.D),5.1,L)),th:c.th*m,fr:D*2.15,sc:0}}
 if(!fl)return camAt(at,st,t,wide);const a=fl.from||camAt(fl.a.i,fl.s,t,wide),b=camAt(fl.b.i,0,t,wide),k=ez(fl.k),d=Math.hypot(a.T[0]-b.T[0],a.T[1]-b.T[1]),A=a.sc&&b.sc?Math.max(0,Math.log(Math.max(150,d*.85))-(Math.log(a.D)+Math.log(b.D))/2):0,h=Math.pow(Math.sin(PI*k),.55),D=Math.exp(mix(Math.log(a.D),Math.log(b.D),k)+A*h);let dt=b.th-a.th;dt=Math.atan2(Math.sin(dt),Math.cos(dt));
 const kt=a.sc&&!b.sc?k*k*k:!a.sc&&b.sc?1-Math.pow(1-k,4):sm(.12,.88,k);return{T:a.T.map((v,i)=>mix(v,b.T[i],kt)),D,ph:mix(a.ph,b.ph,k)+(a.sc&&b.sc?40:24)*Math.pow(Math.sin(PI*k),.7),th:a.th+dt*k,fr:Math.max(Math.exp(mix(Math.log(a.fr),Math.log(b.fr),k)),D*2.15),sc:mix(a.sc,b.sc,k)}}
const ez=k=>clamp(k*k*k*(k*(k*6-15)+10),0,1);
function setup(W,H,t){VHT=H;const asp=W/H,wide=asp>1.1,c=cam(t,wide),ty=FOV,tx=FOV*asp,low=H<560,p0=wide?(low?[.64,.50]:[.60,.56]):[.5,.60],p1=wide?[.60,low?.60:.60]:[.5,.575],px=mix(p0[0],p1[0],c.sc),py=mix(p0[1],p1[1],c.sc),ox=px*2-1,oy=1-py*2,D=c.D,ph=c.ph*RAD;const F=[Math.sin(c.th)*Math.cos(ph),Math.cos(c.th)*Math.cos(ph),-Math.sin(ph)],R=[Math.cos(c.th),-Math.sin(c.th),0],U=cross(R,F),globe=D>1.3e5,q=globe?1e-3:1,T=globe?[0,0,0]:c.T,E=F.map((v,i)=>T[i]-v*D*q),dd=D*q,n=Math.max(dd*.03,D<60?.9:0),f=globe?dd+14000:D<4500?Math.max(dd*9,4500):dd*9+1e5;
 const Pj=new Float32Array([1/tx,0,0,0,0,1/ty,0,0,-ox,-oy,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]);return cur3={c,D,V:mul(Pj,view(R,U,F,E)),E,F,R,U,q,tx,ty,ox,oy,globe,W,H,wide,sc:c.sc}}
function pj(s,x,y,z){const V=s.V,w=V[3]*x+V[7]*y+V[11]*z+V[15];return[((V[0]*x+V[4]*y+V[8]*z+V[12])/w*.5+.5)*s.W,(.5-(V[1]*x+V[5]*y+V[9]*z+V[13])/w*.5)*s.H,w]}
const attr=(b,sz,ty,st,off=0,i=0,nm=false)=>{g.bindBuffer(34962,b);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,sz,ty,nm,st,off)};
// ---- 太陽。朝は東の低い所、昼は高い所、夕方は西の低い所にある [方位,高さ,光の色,影の色,空の色]
const DAY=[null,[100,23,[.995,.985,.965],[.90,.925,.965],[.925,.935,.950]],[142,44,[.985,.993,1],[.90,.935,.975],[.915,.932,.952]],[222,45,[.99,.99,.985],[.90,.93,.965],[.922,.934,.950]],[248,25,[1,.966,.93],[.835,.865,.935],[.918,.915,.930]],[190,54,[1,.998,.985],[.915,.935,.965],[.930,.938,.948]],[232,38,[.995,.985,.965],[.90,.925,.965],[.925,.932,.945]],[128,36,[1,1,.99],[.90,.94,.985],[.918,.938,.962]],[205,50,[.99,.993,.99],[.905,.93,.968],[.924,.934,.950]],[96,21,[1,.965,.885],[.865,.89,.945],[.965,.938,.908]]];
let SUN,sunA=[96,21],TN={lt:[1,1,1],sd:[1,1,1],bg:[.933,.945,.965]};const sunV=(a,e)=>[Math.sin(a*RAD)*Math.cos(e*RAD),Math.cos(a*RAD)*Math.cos(e*RAD),Math.sin(e*RAD)];SUN=sunV(...sunA);
function setSun(a,e){sunA=[a,e];SUN=sunV(a,e);if(shF&&ready){S1=light(0,700,2750,4200);shF(S1,-1);shadowRoom(act)}}
let S1,S2,SZ,shF=null,JM=null;
function light(cx,cy,r,h,cz=0){const F=SUN.map(v=>-v),R=nrm(cross(F,[0,0,1])),U=cross(R,F),e=[cx+SUN[0]*h,cy+SUN[1]*h,cz+SUN[2]*h],v=view(R,U,F,e),n=h*.2,f=h*1.8;return mul(new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]),v)}
function shadowRoom(i){if(!shF||!B.rm[i])return;const o=SC[i].o;S2=light(o[0],o[1],15,60,o[2]);if(i!=4)shF(S2,i)}
function init(){g=CV.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!g||!g.getExtension('OES_element_index_uint')||!g.getExtension('OES_standard_derivatives')){g=null;return}
 P.c=prog(VC,FC);P.d=prog(VD,FD);P.l=prog(VL,FL);P.r=prog(VR,FR);P.g=prog(VG,FG);P.h=prog(VH,FC);P.m=prog(VM,FM);P.o=prog(VO,FO);for(const k in MEN){const m=MEN[k];m.vb=buf(m.b);m.ib=buf(m.ix,34963)}for(const m of CAT){m.vb=buf(m.b);m.ib=buf(m.ix,34963)}const C=CPU;for(const S of SC)if(S.o)S.o[2]=S.roof?S.rz:S.id=='trip'||S.id=='walk'?Math.max(...(S.id=='walk'?[-9,-4,0,3]:[-4,0,3]).flatMap(x=>(S.id=='walk'?[-13,-7,0,6,11]:[-4,0,4]).map(y=>gz(S.o[0]+x,S.o[1]+y))))+.3:S.id=='jog'?gz(S.o[0],S.o[1]):0;const RMS=rooms();B={pos:buf(C.pos),idx:buf(C.idx,34963),ni:C.idx.length,ed:buf(C.ed),ne:C.ed.length/4,gp:buf(C.gp),gn:buf(C.gn),gi:buf(C.gi,34963),ng:C.gi.length,rp:buf(C.rp),rn:buf(C.rn),ri:buf(C.ri,34963),nr:C.ri.length,quad:buf(new Float32Array([-1,-1,3,-1,-1,3])),dy:g.createBuffer(),fx:g.createBuffer()};
 for(const k of['mn','pd','rl','dots','coast']){B[k]=buf(C[k]);B['n'+k]=C[k].length/3}B.rm=RMS.map(m=>m&&{bx:buf(m.bx),n:m.bx.length/6,el:buf(m.el),ne:m.el.length/3});{const m=mk();m.V(-.17,-.17,.20,.17,.17,.29);m.V(-.05,-.05,.29,.05,.05,.32);B.vac=buf(pk(m.bx,0));B.nvac=m.bx.length;const l=mk();l.V(-.11,-.11,.66,.11,.11,1.05);B.spk=buf(pk(l.bx,SC[1].yaw));B.nspk=l.bx.length;const t=mk();t.V(-.15,-.15,1.38,.15,.15,1.62);t.V(-.02,-.02,1.05,.02,.02,1.38);B.lmp=buf(pk(t.bx,SC[1].yaw));B.nlmp=t.bx.length}const rf=roofM(),cp=capsule();B.roof=buf(rf);B.nroof=rf.length/6;B.cv=buf(cp.v);B.cn=buf(cp.n);B.nc=cp.v.length/3;if(!TREES.length)trees();
 const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,1024,1024);c.fillStyle='#fff';for(const l of C.rv){c.beginPath();for(const p of l)c.lineTo((p[0]/4/7200+.5)*1024,(p[1]/4/7200+.5)*1024);c.closePath();c.fill()}
 tx.riv=g.createTexture();g.bindTexture(3553,tx.riv);g.texImage2D(3553,0,6408,6408,5121,cv);g.generateMipmap(3553);g.texParameteri(3553,10241,9987);
 tx.lm=g.createTexture();g.bindTexture(3553,tx.lm);g.pixelStorei(3317,1);g.texImage2D(3553,0,6409,1440,720,0,6409,5121,C.lm);for(const[k,v]of[[10240,9729],[10241,9729],[10242,33071],[10243,33071]])g.texParameteri(3553,k,v);
 // 町の影は、太陽が動くときだけ描き直す
 SZ=Math.min(g.getParameter(3379),innerWidth<800?3072:4096);S1=light(0,700,2750,4200);
 // 部屋の影は、その場面に入るときに描き直す
 const mkT=n=>{const t=g.createTexture(),f=g.createFramebuffer(),r=g.createRenderbuffer();g.bindTexture(3553,t);g.texImage2D(3553,0,6408,n,n,0,6408,5121,null);for(const[k,v]of[[10240,9728],[10241,9728],[10242,33071],[10243,33071]])g.texParameteri(3553,k,v);g.bindFramebuffer(36160,f);g.framebufferTexture2D(36160,36064,3553,t,0);g.bindRenderbuffer(36161,r);g.renderbufferStorage(36161,33189,n,n);g.framebufferRenderbuffer(36160,36096,36161,r);g.bindFramebuffer(36160,null);return{t,f,n}};
 const T1=mkT(SZ),T2=mkT(1536);tx.s1=T1.t;tx.s2=T2.t;
 shF=(S,i)=>{const T=i<0?T1:T2,u=P.d.u;g.bindFramebuffer(36160,T.f);g.viewport(0,0,T.n,T.n);g.clearColor(1,1,1,1);g.depthMask(true);g.clear(16640);g.enable(2929);g.disable(3042);g.useProgram(P.d.p);g.uniformMatrix4fv(u.V,false,S);g.enableVertexAttribArray(0);g.disableVertexAttribArray(1);
  if(i<0){g.uniform3f(u.off,0,0,0);g.uniform3f(u.K,.25,.25,.1);g.bindBuffer(34962,B.pos);g.vertexAttribPointer(0,3,5122,false,12,0);g.bindBuffer(34963,B.idx);g.drawElements(4,B.ni,5125,0);g.uniform3f(u.K,.002,.002,.002);g.bindBuffer(34962,B.roof);g.vertexAttribPointer(0,3,5122,false,12,0);g.drawArrays(4,0,B.nroof)}
  else{g.uniform3fv(u.off,SC[i].o);g.uniform3f(u.K,.002,.002,.002);g.bindBuffer(34962,B.rm[i].bx);g.vertexAttribPointer(0,3,5122,false,12,0);g.drawArrays(4,0,B.rm[i].n)}g.bindFramebuffer(36160,null)};
 shF(S1,-1);shadowRoom(act);ready=1}
CV.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=0});CV.addEventListener('webglcontextrestored',()=>{init();dirty=1});
const TC=c=>new Float32Array('tpshki'.split('').flatMap(k=>c[k])),TA=TC(CLA),TB=TC(CLB);
function draw(s,t){const S_=scene(),dm=1-.07*(1-sm(20,90,s.D))*(act==9?1-sm(2.5,6.5,S_):act==8?0:sm(T0,T0+1.2,S_)*(1-sm(T3,T4,S_)))*(act==9?1.7:1),LT=TN.lt.map(v=>v*dm),SH=TN.sd.map(v=>v*dm);const W=CV.width,H=CV.height,D=s.D,L=Math.log10(D);g.viewport(0,0,W,H);g.disable(3042);g.enable(2929);g.depthMask(true);g.clearColor(...TN.bg,1);g.clear(16640);
 const CS=s.wide?5200:8000,veil=Math.max(Math.exp(-Math.pow((L-Math.log10(1.3e5))/.26,4)),Math.exp(-Math.pow((L-Math.log10(CS))/.10,4)));const dpr=W/M.clientWidth,cut=act==1&&D<150?mix(.4,60,sm(1.35,2.15,L)):999; // 家に近づくと、手前の建物が下がって道をあける

 const ln=(b,n,K,col,mode=1,ps=1,off=[0,0,0])=>{const u=P.l.u;g.useProgram(P.l.p);g.enable(3042);g.blendFunc(770,771);g.depthMask(false);g.uniformMatrix4fv(u.V,false,s.V);g.uniform3fv(u.K,K);g.uniform3fv(u.off,s.globe?[0,0,-6371]:off);g.uniform3fv(u.E,s.E);g.uniform1f(u.D,D*s.q);g.uniform1f(u.fr,s.c.fr);g.uniform1f(u.cut,b===B.ed?cut:999);g.uniform1f(u.bi,D<200?.00002:.0006);g.uniform1f(u.ps,ps*dpr);g.uniform1f(u.gl,s.globe?1:0);g.uniform1f(u.veil,veil);g.uniform1f(u.pt,mode?0:1);g.uniform4fv(u.col,col);g.drawArrays(mode,0,n);g.depthMask(true);g.disable(3042)};
 g.disableVertexAttribArray(1);
 if(s.globe){const u=P.g.u;g.useProgram(P.g.p);g.disable(2929);attr(B.quad,2,5126,0);g.uniform3fv(u.E,s.E);g.uniform3fv(u.R,s.R);g.uniform3fv(u.U,s.U);g.uniform3fv(u.F,s.F);g.uniform2f(u.T,s.tx,s.ty);g.uniform2f(u.o,s.ox,s.oy);g.uniform1f(u.veil,veil);g.uniform1f(u.px,2*s.ty/H);g.activeTexture(33984);g.bindTexture(3553,tx.lm);g.uniform1i(u.lm,0);g.uniform4f(u.hm,Math.cos(HB),Math.sin(HB),HL,0);g.drawArrays(4,0,3);
  attr(B.dots,3,5126,0);ln(B.dots,B.ndots,[6371,6371,6371],[.36,.45,.60,.62*sm(5.9,6.7,L)],0,1.9);attr(B.coast,3,5126,0);ln(B.coast,B.ncoast,[6371,6371,6371],[.25,.33,.46,.62]);return}
 if(D>CS){const u=P.r.u;g.useProgram(P.r.p);attr(B.rp,3,5126,0);attr(B.rn,4,5120,0,0,1,true);g.bindBuffer(34963,B.ri);g.uniformMatrix4fv(u.V,false,s.V);g.uniform3fv(u.E,s.E);g.uniform1f(u.D,D);g.uniform1f(u.veil,veil);g.drawElements(4,B.nr,5123,0);g.disableVertexAttribArray(1);return}
 const u=P.c.u;g.useProgram(P.c.p);[['d1',tx.s1],['d2',tx.s2],['riv',tx.riv]].forEach(([k,v],i)=>{g.activeTexture(33984+i);g.bindTexture(3553,v);g.uniform1i(u[k],i)});g.uniformMatrix4fv(u.V,false,s.V);g.uniformMatrix4fv(u.S1,false,S1);g.uniformMatrix4fv(u.S2,false,S2);g.uniform3fv(u.E,s.E);g.uniform3fv(u.L,SUN);g.uniform1f(u.D,D);g.uniform1f(u.veil,veil);g.uniform1f(u.al,1);g.uniform1f(u.sz,1/SZ);g.uniform1f(u.near,act!=4?1-sm(2.0,2.5,L):0);g.uniform3fv(u.bgc,TN.bg);g.uniform3fv(u.lt,LT);g.uniform3fv(u.shc,SH);g.uniform3fv(u.an,SC[act].o);g.uniform1f(u.fr,s.c.fr);g.uniform1f(u.iso,act==1?1-sm(1.4,2.3,L):0);g.uniform3f(u.off,0,0,0);
 g.uniform1f(u.cut,999);g.uniform1f(u.mode,1);g.uniform3f(u.K,1,1,1);attr(B.gp,3,5126,0);attr(B.gn,4,5120,0,0,1,true);g.bindBuffer(34963,B.gi);g.drawElements(4,B.ng,5123,0);
 const hs=(b,n,mode,al=1,off=[0,0,0])=>{g.useProgram(P.c.p);g.uniform1f(u.mode,mode);g.uniform1f(u.al,al);g.uniform3fv(u.off,off);g.uniform3f(u.K,.002,.002,.002);attr(b,3,5122,12);attr(b,4,5120,12,6,1,true);g.drawArrays(4,0,n)};
 g.uniform1f(u.mode,0);g.uniform1f(u.cut,cut);g.uniform3f(u.K,.25,.25,.1);attr(B.pos,3,5122,12);attr(B.pos,4,5120,12,6,1,true);g.bindBuffer(34963,B.idx);g.drawElements(4,B.ni,5125,0);g.uniform1f(u.cut,999);
 const NR=D<900?B.rm:[];NR.forEach((m,i)=>{if(m&&i!=(act==8?3:8))hs(m.bx,m.n,2,1,SC[i].o)});
 if(D<120&&act==1){const q=loc(1),a=t*.35,x=-2.1+.9*Math.sin(a),y=-.30+.22*Math.sin(a*2.0),v=q(x,y,0);hs(B.vac,B.nvac,2,1,v);const l=q(2.92,.26,0);hs(B.spk,B.nspk,2,1,l);hs(B.lmp,B.nlmp,2,1,l)}
 const ro=sm(1.75,2.2,L);if(ro>0&&D<900){g.enable(3042);g.blendFunc(770,771);hs(B.roof,B.nroof,2,ro,[0,0,(1-ro)*3]);g.disable(3042)}
 // 人と木
 if(D<500){const v=P.h.u;g.useProgram(P.h.p);g.uniformMatrix4fv(v.V,false,s.V);g.uniform3fv(v.E,s.E);g.uniform3fv(v.L,SUN);g.uniform1f(v.D,D);g.uniform1f(v.fr,s.c.fr);g.uniform1f(v.iso,0);g.uniform1f(v.veil,0);g.uniform1f(v.al,1);g.uniform1f(v.near,0);g.uniform1f(v.sz,1/SZ);g.uniform1i(v.d1,0);g.uniform1i(v.d2,1);g.uniform1i(v.riv,2);g.uniform3fv(v.bgc,TN.bg);g.uniform3fv(v.lt,LT);g.uniform3fv(v.shc,SH);attr(B.cv,3,5126,0);attr(B.cn,4,5126,0,0,1);
  const lim=(a,b,x0,y0,x1,y1,c,sd,fz)=>{g.uniform3fv(v.p0,a);g.uniform3fv(v.p1,b);g.uniform3fv(v.sd,sd);g.uniform4f(v.rr,x0,y0,x1,y1);const go=(m,z)=>{g.uniform1f(v.mode,m);g.uniform1f(v.fz,z);g.drawArrays(4,0,B.nc)};g.uniform3fv(v.tint,c);go(3,-999);if(fz!==null)go(4,fz)};
  if(act==4||fl&&fl.b.i==4)for(const[x,y,z,k]of TREES){const X=[1,0,0];lim([x,y,z-.2],[x,y,z+1.9*k],.08,.08,.06,.06,[.70,.76,.86],X,z+.03);lim([x,y,z+2.1*k],[x,y,z+3.3*k],1.15*k,1.15*k,.75*k,.75*k,[.86,.905,.965],X,z+.03)}
  const OT=JM?others(act,t):[];HF=act==1||act==5?OT[0]:null;OT7=act==7?OT[0]:null;HW=act==3?OT.slice(0,2):null;OT8=act==8&&OT.length==3?OT:null;
  // 手に持つ物: スマートフォンとペン
  if(JM&&holdP(act,scene())){const J=JM,c=act==7&&scene()>9?ad(J.B[3],J.B[3].map((v,i)=>v-J.B[2][i]),.12):lp3(J.A[3],J.B[3],.5),u=nrm(ad(J.f.map(v=>v*.72),[0,0,1],.62)),n=nrm(ad(J.f.map(v=>-v*.62),[0,0,1],.72)),q=ad(c,n,.0062);lim(ad(c,u,-.045),ad(c,u,.095),.037,.0055,.037,.0055,CLA.h,J.l,null);lim(ad(q,u,-.038),ad(q,u,.088),.032,.0014,.032,.0014,[.80,.92,1],J.l,null)}
  if(JM&&act==2&&scene()>1.9&&scene()<T4+.1){const p=loc(2);lim(p(.20,-1.36,.822),p(.33,-1.31,.822),.005,.005,.005,.005,CLA.h,[0,0,1],null)}else if(JM&&act==2&&!(scene()>11.05&&scene()<90)){const w=JM.B[3],k=ad(ad(w,JM.f,.02),JM.l,.01);lim(ad(k,[0,0,1],-.055),ad(ad(k,[0,0,1],.07),JM.f,-.06),.005,.005,.005,.005,CLA.h,JM.l,null)}
  if(JM)caps(act,scene(),t,lim);
  // 人
  const m=P.m.u;g.useProgram(P.m.p);g.uniformMatrix4fv(m.V,false,s.V);g.uniform3fv(m.E,s.E);g.uniform3fv(m.L,SUN);g.uniform1f(m.D,D);g.uniform1f(m.fr,s.c.fr);g.uniform1f(m.iso,0);g.uniform1f(m.veil,0);g.uniform1f(m.al,1);g.uniform1f(m.near,0);g.uniform1f(m.sz,1/SZ);g.uniform1i(m.d1,0);g.uniform1i(m.d2,1);g.uniform1i(m.riv,2);g.uniform3fv(m.bgc,TN.bg);g.uniform3fv(m.lt,LT);g.uniform3fv(m.shc,SH);g.uniform1f(m.scl,1);g.uniform1f(m.rv,1);g.uniform1f(m.scan,-99);g.uniform1f(m.pz,1);
  g.enableVertexAttribArray(2);g.enableVertexAttribArray(3);const man=(J,C)=>{const b=J.m,lk=LOOK[b.k],R=b.R,hq=0;g.uniform3fv(m['td[0]'],lk.C[hq*2+1]);g.uniform3fv(m.eye,R.eye);g.uniform3fv(m.mou,R.mou);g.uniform3fv(m.aS,R.lU);g.uniform3fv(m.aW,R.lW);g.uniform4f(m.lz,b.hem,R.S[2]+.03,R.lT[2]-.09,R.lK[2]);g.uniform4f(m.pat,lk[0],lk[1],C?0:1,2*s.ty*D/H);g.uniform1f(m.cs,1);g.uniform1f(m.wm,/F/.test(b.k)?1:0);g.uniform4fv(m.fa,J.fa||window.FA||[.35,0,0,0]);g.uniform3fv(m.e7,lk.C[hq*2+1].subarray(21,24));g.uniform3fv(m.sk2,lk.C[hq*2].subarray(6,9));attr(b.vb,4,5122,20);attr(b.vb,3,5120,20,8,1,true);attr(b.vb,4,5121,20,12,2);attr(b.vb,4,5121,20,16,3,true);g.bindBuffer(34963,b.ib);g.uniform1f(m.dq,1);g.uniform4fv(m['b[0]'],J.M);g.uniform3f(m.o,J.x,J.y,J.z);g.uniform2f(m.yw,J.c,J.s);g.uniform3fv(m['tc[0]'],lk.C[hq*2]);for(const[a,z]of[[3,-999],[4,J.z]]){g.uniform1f(m.mode,a);g.uniform1f(m.fz,z);g.drawElements(4,b.nf,5123,0)}};
  if(JM){man(JM,1);OT.forEach(J=>man(J,window.HQ));holo(m,s,t,dpr)}g.disableVertexAttribArray(2);g.disableVertexAttribArray(3);
  g.useProgram(P.c.p)}
 g.disableVertexAttribArray(1);const far=sm(1.7,2.6,L);
 attr(B.ed,3,5122,8);ln(B.ed,B.ne,[.25,.25,.1],[.40,.48,.60,.30]);attr(B.mn,3,5126,0);ln(B.mn,B.nmn,[1,1,1],[.42,.50,.62,.42*far]);attr(B.pd,3,5126,0);ln(B.pd,B.npd,[1,1,1],[.45,.53,.65,.20*far]);attr(B.rl,3,5126,0);ln(B.rl,B.nrl,[1,1,1],[.2,.27,.38,.6*far]);
 // 町の人の流れ。道の上を、尾を引いた点が進む
 if(L<3.95&&D>120){const gap=clamp(D*.075,30,190),sp=t*clamp(D*.020,5,34),N=9,sg=clamp(D*.0042,1.2,9);let n=0;DY=DY||new Float32Array(120000);for(const f of flow){for(let k0=((f.j*gap+(f.d>0?sp:-sp))%gap+gap)%gap;k0<f.t+N*sg&&n<119900;k0+=gap)for(let q=0;q<N;q++){const d=f.d>0?k0-q*sg:k0-N*sg+q*sg;if(d<0||d>=f.t)continue;let i=1;while(f.s[i][3]<d)i++;const a=f.s[i-1],b=f.s[i],k=(d-a[3])/(b[3]-a[3]||1);DY[n++]=mix(a[0],b[0],k);DY[n++]=mix(a[1],b[1],k);DY[n++]=mix(a[2],b[2],k);DY[n++]=Math.pow(1-q/N,1.6)}}g.bindBuffer(34962,B.dy);g.bufferData(34962,DY.subarray(0,n),35048);attr(B.dy,4,5126,0);ln(B.dy,n/4,[1,1,1],[.06,.13,.36,.95*sm(2.1,2.6,L)],0,3.6);g.disableVertexAttribArray(0);g.enableVertexAttribArray(0)}
 if(D<500)B.rm.forEach((m,i)=>{if(m&&i!=(act==8?3:8)){attr(m.el,3,5126,0);ln(m.el,m.ne,[1,1,1],[.30,.38,.52,(i==4?.30:.5)*(i==1?1-ro:1)],1,1,SC[i].o)}})
 fx(s,t)}
// ---- 光の線と面。測った波、通信、画面、分析、働きかけを、町と同じ空間に描く
const CB=[.27,.36,.49],LC=[.13,.66,.90],LH=[.50,.87,1],WH=[1,1,1],CW=[.985,.99,1],CG=[.52,.60,.73],FXB=[new Float32Array(8*90000),new Float32Array(8*60000)],FXN=[0,0];
const VO=COM+`attribute vec4 a,n;uniform mat4 V;varying vec4 c;varying float e;void main(){c=n;e=a.w;gl_Position=V*vec4(a.xyz,1.);gl_Position.z-=.00004*gl_Position.w;}`,FO=COM+`varying vec4 c;varying float e;void main(){gl_FragColor=vec4(c.rgb,c.a*(1.-smoothstep(.45,1.,abs(e))));}`;
let FS=null;const cmx=(a,b,k)=>k<=0?a:k>=1?b:lp3(a,b,k);
const vx=(l,p,e,c,a)=>{const B=FXB[l],i=FXN[l];if(i+8>B.length)return;B[i]=p[0];B[i+1]=p[1];B[i+2]=p[2];B[i+3]=e;B[i+4]=c[0];B[i+5]=c[1];B[i+6]=c[2];B[i+7]=a;FXN[l]=i+8};
const wpx=p=>{const F=FS.F,E=FS.E;return Math.max(.05,(p[0]-E[0])*F[0]+(p[1]-E[1])*F[1]+(p[2]-E[2])*F[2])*2*FS.ty/FS.H};
// 帯: p 点の列、w 太さ(画面の点)、c 色(関数でもよい)、a 濃さ(関数でもよい)
function rib(p,w,c,a=1,l=0){const n=p.length;if(n<2)return;let q=null;for(let i=0;i<n;i++){const A=p[Math.max(0,i-1)],Z=p[Math.min(n-1,i+1)],d=[Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]],e=sub(FS.E,p[i]);let s=cross(d,e);const L=len(s)||1,h=(w+.9)*.5*wpx(p[i])/L;s=[s[0]*h,s[1]*h,s[2]*h];const k=typeof c=='function'?c(i/(n-1)):c,al=typeof a=='function'?a(i/(n-1)):a,v=[ad(p[i],s),ad(p[i],s,-1),k,al];if(q&&(al>.004||q[3]>.004)){vx(l,q[0],1,q[2],q[3]);vx(l,q[1],-1,q[2],q[3]);vx(l,v[1],-1,k,al);vx(l,q[0],1,q[2],q[3]);vx(l,v[1],-1,k,al);vx(l,v[0],1,k,al)}q=v}}
function face(P,c,a,l=0){for(let i=1;i<P.length-1;i++)for(const v of[P[0],P[i],P[i+1]])vx(l,v,0,c,a)}
function dotq(p,r,c,a=1,l=0,m=0){const k=m||r*wpx(p),R=FS.R,U=FS.U,n=12;for(let i=0;i<n;i++){const q=j=>{const x=Math.cos(j/n*2*PI)*k,y=Math.sin(j/n*2*PI)*k;return[p[0]+R[0]*x+U[0]*y,p[1]+R[1]*x+U[1]*y,p[2]+R[2]*x+U[2]*y]};vx(l,p,.3,c,a);vx(l,q(i),1,c,a);vx(l,q(i+1),1,c,a)}}
const bez=(A,B,C,D,n=30)=>[...Array(n+1)].map((_,i)=>{const u=i/n,v=1-u,a=v*v*v,b=3*v*v*u,c=3*v*u*u,d=u*u*u;return[0,1,2].map(j=>A[j]*a+B[j]*b+C[j]*c+D[j]*d)}),cut_=(p,k)=>p.slice(0,Math.max(1,Math.ceil(p.length*clamp(k,0,1)))),along=(p,u)=>{const x=clamp(u,0,1)*(p.length-1),i=Math.min(p.length-2,x|0);return lp3(p[i],p[i+1],x-i)};
// 部屋の中の位置を、町の中の位置にする
const loc=i=>{const S=SC[i],c=Math.cos(S.yaw),s=Math.sin(S.yaw),o=S.o;return(x,y,z)=>[o[0]+x*c-y*s,o[1]+x*s+y*c,o[2]+z]};
const pulse=(p,r,c,a,l=0,a0=0,a1=2*PI)=>{const R=FS.R,U=FS.U,q=[];for(let i=0;i<=26;i++){const t=mix(a0,a1,i/26);q.push([0,1,2].map(j=>p[j]+(R[j]*Math.cos(t)+U[j]*Math.sin(t))*r))}rib(q,1.8,c,a,l)};
// 合図の小さな図。前(効かなかった働きかけ)と後(変えた働きかけ)の形
const bx_=(x,y,w,h)=>[[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h],[x-w,y-h]],arc_=(x,y,r,a,b,n=16)=>[...Array(n+1)].map((_,i)=>{const t=mix(a,b,i/n);return[x+Math.cos(t)*r,y+Math.sin(t)*r]});
const CMG=[arc_(-.45,0,.36,.75,2*PI-.75),[[.12,-.36],[.12,.36],[.45,-.12],[.78,.36],[.78,-.36]]];
const GL=[null,[[bx_(-.45,0,.28,.5),arc_(-.45,-.12,.15,0,2*PI),arc_(0,0,.22,-.8,.8),arc_(0,0,.45,-.8,.8),arc_(0,0,.68,-.8,.8)],[bx_(0,.10,.86,.56),[[-.35,-.66],[.35,-.66]],...CMG.map(g=>g.map(([x,y])=>[x*.62,y*.62+.10]))]],
 [[bx_(0,0,.62,.62)],[bx_(-.55,-.5,.18,.16),bx_(-.18,-.5+.17,.18,.33),bx_(.19,-.5+.34,.18,.50),bx_(.56,-.5+.51,.18,.67)]],
 [[bx_(-.25,-.3,.45,.32),bx_(-.08,-.1,.45,.32),bx_(.09,.1,.45,.32),bx_(.26,.3,.45,.32)],[bx_(0,0,.62,.36),[[-.40,0],[-.40,0],[.40,0]]]],
 [[bx_(0,.05,.26,.75)],[bx_(-.55,-.45,.14,.25),bx_(-.18,-.45,.14,.25),bx_(.19,-.45,.14,.25),bx_(.56,-.45,.14,.25)]],
 [[bx_(0,0,.5,.3)],[[[-.42,.32],[-.36,-.38],[.24,-.38],[.30,.32],[-.42,.32]],arc_(.32,-.02,.20,-1.35,1.35),[[-.22,.52],[-.16,.62],[-.22,.74]],[[.04,.52],[.10,.62],[.04,.74]]]],
 [[bx_(0,0,.5,.3)],[[[-.58,.12],[.58,.12],[.42,-.48],[-.42,-.48],[-.58,.12]],arc_(0,.12,.40,0,PI),arc_(-.18,-.18,.11,0,2*PI),arc_(.16,-.18,.11,0,2*PI)]],
 [[bx_(0,0,.5,.3)],[[...arc_(0,.18,.36,-.55,PI+.55),[0,-.62],[.307,-.008]],arc_(0,.18,.13,0,2*PI)]]];
function glyph(e,p,sz,k,a=1,l=0,w=2,col=null){const R=FS.R,U=FS.U,[A,Z]=GL[e],q=sz,put=(L,al)=>L.forEach(g=>rib(g.map(([x,y])=>[0,1,2].map(j=>p[j]+(R[j]*x+U[j]*y)*q)),w,col||CB,al,l));const e0=1-sm(.25,.6,k),e1=sm(.4,.75,k);if(e0>0)put(A.map(g=>g.map(([x,y])=>[x*mix(.15,1,e0),y*mix(.15,1,e0)])),a*e0);if(e1>0)put(Z.map(g=>g.map(([x,y])=>[x*mix(.15,1,e1),y*mix(.15,1,e1)])),a*e1)}
// ---- 光と電波。光は、芯が白い筋になってまっすぐ走る。電波は、機器のまわりに弧が広がる
function beam(p,al,l=0,w=1){w*=FS.wide?1.3:1.1;rib(p,13*w,LH,u=>al*.34*u*u,l);rib(p,5*w,LC,u=>al*.80*u*u,l);rib(p,1.7*w,WH,u=>al*Math.min(1,u*1.6),l)}
function spark(p,al,l=0,w=1){dotq(p,15*w,LH,al*.55,l);dotq(p,6*w,LC,al*.85,l);dotq(p,2.9*w,WH,al,l)}
function streak(A,B,u,al,l=0,w=1,tail=.42){if(al<=.01||u<=0||u>=1+tail)return;const h=Math.min(1,u),t=clamp(u-tail,0,1),P=[];for(let i=0;i<=10;i++)P.push(lp3(A,B,mix(t,h,i/10)));const k=al*(u>1?1-(u-1)/tail:1);beam(P,k,l,w);if(u<1)spark(P[10],k,l,w)}
function radio(p,toward,t,al,o={}){if(al<=.01)return;const R=FS.R,U=FS.U,n=o.n||3,r0=o.r0||.06,r1=o.r1||.42,sp=o.sp||1.15,w=o.w||.62;let a=Math.PI/2;if(toward){const d=sub(toward,p);a=Math.atan2(dot(d,U),dot(d,R))}for(let j=0;j<n;j++){const u=(t*sp+j/n)%1,r=mix(r0,r1,u),k=al*Math.sin(PI*Math.min(1,u*1.15+.05))*(1-u*.55),q=[];if(k<=0)continue;for(let i=0;i<=18;i++){const b=a+mix(-w,w,i/18),x=Math.cos(b)*r,y=Math.sin(b)*r;q.push([p[0]+R[0]*x+U[0]*y,p[1]+R[1]*x+U[1]*y,p[2]+R[2]*x+U[2]*y])}const e=v=>k*Math.min(1,Math.sin(PI*v)*2.2);const z=(o.k||1)*(FS.wide?1.25:1);rib(q,11*z,LH,v=>e(v)*.5,o.l||0);rib(q,3.2*z,LC,v=>e(v),o.l||0);rib(q,.9*z,WH,v=>e(v)*.9,o.l||0)}}
function gdisc(p,c,a,r){for(let i=0;i<16;i++){const q=j=>[p[0]+Math.cos(j/8*PI)*r,p[1]+Math.sin(j/8*PI)*r,p[2]+.01];vx(0,p,.3,c,a);vx(0,q(i),1,c,a);vx(0,q(i+1),1,c,a)}}
// ---- 町の全体。一人一人の手元に小さな光があり、近くどうしで合図をかわす
function town(s,t){const k=(intro!==null?sm(4.0,5.0,intro):1)*sm(60,190,s.D)*(1-sm(3500,5000,s.D));if(k<=0||!CPU.tops)return;const T=CPU.tops,m=Math.min(T.length,90),g=wpx([172,330,25]);for(let i=0;i<m;i++){const p=T[i],b=noise(i,3),u=(t*.33+b*7)%1,a=k*(.35+.65*Math.pow(.5+.5*Math.sin(t*2.1+b*40),3));spark(p,a,0,.55);if(i%3==0)radio(p,null,t+b*9,k*.9,{n:2,r0:4*g,r1:26*g,sp:.8,w:.75});if(i%2&&u<.5){const q=T[(i*7+3)%m];if(Math.hypot(q[0]-p[0],q[1]-p[1])<620)streak(p,q,u*2.8,k*.9,0,.7)}}
 for(let i=1;i<SC.length;i++){const o=SC[i].o,p=[o[0],o[1],o[2]+3];spark(p,k,0,1.1);radio(p,null,t+i*.3,k,{r0:6*g,r1:44*g,sp:.8,w:.8})}}
const noise=(a,b)=>{const x=Math.sin(a*12.9898+b*78.233)*43758.5453;return x-Math.floor(x)};
// 測っているところ。関節に小さな光を置く
function bones(al){const J=JM;for(const v of[J.N,J.C,J.H,...J.A.slice(1,4),...J.B.slice(1,4),...J.a.slice(1,3),...J.b.slice(1,3)]){dotq(v,3.6,LH,al*.7,1);dotq(v,1.5,WH,al,1)}for(const b of[[J.N,J.C,J.H],J.A.slice(1,4),J.B.slice(1,4),J.a.slice(0,3),J.b.slice(0,3)])rib(b,.7,LH,al*.75,1)}
function panel(q,x0,x1,z0,z1,y,a){face([q(x0,y,z0),q(x1,y,z0),q(x1,y,z1),q(x0,y,z1)],CW,a*.72);rib([q(x0,y,z0),q(x1,y,z0),q(x1,y,z1),q(x0,y,z1),q(x0,y,z0)],1,CB,a*.6)}
const crd=(q,y,cx,cz,w,h,c,a,f=.9)=>{face([q(cx-w,y,cz-h),q(cx+w,y,cz-h),q(cx+w,y,cz+h),q(cx-w,y,cz+h)],CW,a*f);rib([q(cx-w,y,cz-h),q(cx+w,y,cz-h),q(cx+w,y,cz+h),q(cx-w,y,cz+h),q(cx-w,y,cz-h)],1.3,c,a)};
// ---- 手元での分析。これまでの日々の点を光がなぞり、抜けるところを見つけて、次の手を選ぶ
function think(c,S,e,al,w=.30){const u=S-T2,a=al*sm(0,.25,u)*(1-sm(1.75,2.0,u));if(a<=0)return;const R=FS.R,U=FS.U,k=w/.30,P=(x,y)=>[0,1,2].map(j=>c[j]+(R[j]*x+U[j]*y)*k),H=.21,W=.30,sw=clamp(u/.75,0,1),op=sm(.95,1.2,u),nx=7,ny=5,gp=[0,4,2,5,3,5,3,1][e];face([P(-W,-H),P(W,-H),P(W,H),P(-W,H)],CW,a*.86,1);rib([P(-W,-H),P(W,-H),P(W,H),P(-W,H),P(-W,-H)],1,CB,a*.6,1);
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=mix(-.235,.235,i/(nx-1)),y=mix(.15,-.15,j/(ny-1)),no=(i==gp&&j>0)||noise(i,j+e)>.9,hit=sw*nx>i;if(no){const g=[];for(let q=0;q<=12;q++){const t=q/12*2*PI;g.push(P(x+Math.cos(t)*.016,y+Math.sin(t)*.016))}rib(g,1,CB,a*(1-op)*(i==gp&&hit?1:.45),1)}else{if(hit)dotq(P(x,y),0,LH,a*(1-op)*.8,1,.032*k);dotq(P(x,y),0,hit?LC:CG,a*(1-op)*(hit?1:.5),1,.017*k)}}
 if(sw<1){const x=mix(-W,W,sw);beam([P(x,-H),P(x,H*.3),P(x,H)],a,1,.8)}
 const gx=mix(-.235,.235,gp/(nx-1)),gb=sm(.7,.85,u)*(1-op);if(gb>0)rib([P(gx-.036,-.18),P(gx+.036,-.18),P(gx+.036,.115),P(gx-.036,.115),P(gx-.036,-.18)],2,LC,a*gb,1);
 if(op>0){const pk=sm(1.3,1.55,u);for(let j=0;j<3;j++){const ok=j==1,x=(j-1)*.185*(1-pk*(ok?1:0));const al_=a*op*(ok?1:1-pk);if(al_>0)glyph(j==0?e%7+1:j==2?(e+1)%7+1:e,P(x,0),(ok?mix(.075,.16,pk):.075)*k,1,al_,1,ok?mix(1.6,2.6,pk):1.6,ok?cmx(CB,LC,pk):CB)}}}
// 機器から分析の画面へ広がる光
function ray(p,c,w,s,S,al){const a=al*sm(T2,T2+.2,S)*(1-sm(T2+1.75,T2+2,S)),x=j=>[0,1,2].map(i=>c[i]+s.R[i]*-w+s.U[i]*w*.7*j);face([p,x(-1),x(1)],LH,a*.30,1);rib([p,x(1)],1,LC,a*.6,1);rib([p,x(-1)],1,LC,a*.6,1)}
// ---- eコーチの居場所。ふだんはスマホや腕の機器の上に小さく立ち、必要なときに出てくる
function devPos(){const J=JM,i=act;if(i==1)return loc(1)(.16,-1.0,.80);if(i==4||i>7)return ad(J.A[3],[0,0,1],.07);if(i==5)return loc(5)(.46,-1.97,.822);if(i==6)return loc(6)(.66,-2.08,.862);if(i==7)return ad(ad(J.H,J.l,-.24),J.f,.04);if(i==3&&scene()<90&&scene()>10)return loc(3)(-1.92,1.30,1.086);return loc(i)(i==2?.58:.50,i==2?-1.42:-2.08,.822)}
function coachOf(){const S=scene(),i=act;if(!JM||S>90)return null;const m=MEN.stuM1,o=SC[i],t=clockT,d=devPos();if(i==2||i==3||i==5||i==6||i==8)return catAt(i,S,t,d);
 if(S<(i==1?3.15:T3))return null;const u=ez(clamp((S-T3)/1.05,0,1)),sc=mix(.24,1,u),bob=Math.sin(PI*u);if(i==4){const f=onPath(rs+.55);f.x-=f.dy*.98;f.y+=f.dx*.98;const z=gz(f.x,f.y)+.05,p=lp3(d,[f.x,f.y,z],u);p[2]+=bob*.5;const w=sm(T4-.15,T4+.45,S),P=standP(m,{hp:.06,cp:.04}),g=.5+.5*Math.sin(t*3.4);for(const[b,n]of[[24,1],[36,-1]])HD(P,b,[.40,n*.17,mix(.92,1.12,g)*m.s],[.12,n*.34,mix(.98,1.08,g)*m.s],[.9,0,mix(.25,-.12,g)],[-.1,0,-1]);const Q=w>0?gait(m,rp+.08,rg,{lean:.08}):P;return{J:place(m,P.map((v,j)=>mix(v,Q[j],w)),...p,((a,b)=>b+Math.atan2(Math.sin(a-b),Math.cos(a-b))*(1-sm(T4-.25,T4+.35,S)))(Math.atan2(JM.y-p[1],JM.x-p[0]),Math.atan2(f.dy,f.dx))),rv:1-.45*bob,scl:sc,u}}
 if(i==9){const w=walkAt(S,t,m),f=ad(loc(9)(w[1][0],w[1][1]-1.05,o.box+.015),[0,0,0],0),p=lp3(d,f,u);p[2]+=bob*.45;return{J:place(m,w[0],...p,w[2]),rv:(1-.45*bob)*sm(T3,T3+.15,S),scl:sc,u}}
 if(i==7){const k=sm(7.1,7.7,S)*(1-sm(8.9,9.4,S)),P=standP(m,{hy:-.10+.45*k,dy:.01*Math.sin(t)}),G=tors(m,P);armA(m,P,'r',.05,.10,.3,.1,G);armA(m,P,'l',mix(.05,1.50,k),mix(.10,.12,k),mix(.3,.06,k),.05,G);const r=route(m,[[9.4,13.4,[1.45,-.72],[1.30,-2.0],[.95,-4.0],PI/2+1.15,-PI/2]],S,P),q=loc(7)(...r[1],o.box),p=lp3(d,q,u);p[2]+=bob*.45;return{J:place(m,r[0],...p,S<9.0?mix(PI/2+1.15,.45,sm(7.0,7.6,S)):S<9.45?mix(.45,-PI/2,sm(9.0,9.45,S)):r[2]),rv:(1-.45*bob)*sm(T3,T3+.15,S),scl:sc,u}}
 const q=loc(1)(2.46,-2.42,o.box),p=lp3(d,q,u);p[2]+=bob*.45;return{J:place(m,S<SQ0||S>CM1?standP(m,{hp:.12,dy:.01*Math.sin(t)}):stretch(m,S-SQ0),...p,o.yaw+PI-.39),rv:(1-.45*bob)*sm(3.15,3.6,S),scl:sc,u}}
const VG_=[[.86,.34,.28],[.93,.58,.26],[.50,.72,.42]]; // トマト、にんじん、キャベツ
// テレビの画面。サッカーの中継と、CM(商品の絵が次々に変わる。右上に CM の字)
function tvS(q,S,t,al){const a=TV_[2],n=[Math.cos(a),Math.sin(a)],r=[-n[1],n[0]],k=.028,C=(u,v,e=0)=>q(TV_[0]+n[0]*(k+e)+r[0]*u,TV_[1]+n[1]*(k+e)+r[1]*u,1.07+v),R_=(x0,y0,x1,y1,c,al_=al,e=.002)=>face([C(x0,y0,e),C(x1,y0,e),C(x1,y1,e),C(x0,y1,e)],c,al_),W=.655,H=.365,cm=S>=CM0&&S<CM1;
 const g=(p,w,c,x=1)=>rib(p.map(([u,v])=>C(u,v,.006)),w,c,al*x),disc=(x,y,r,c,ry=r)=>face([...Array(16)].map((_,i)=>C(x+Math.cos(i/8*PI)*r,y+Math.sin(i/8*PI)*ry,.004)),c,al);
 if(!cm){R_(-W,-H,W,H,[.63,.80,.70],al,0);R_(-W,.20,W,H,[.66,.72,.82]);for(let i=0;i<3;i++)R_(-W+i*.44,-H,-W+i*.44+.22,.20,[.68,.84,.74]);const y0=.20,f=1.5;g([[-W,y0],[W,y0]],f,WH);g([[.05,y0],[-.04,-H]],f,WH);g([...Array(21)].map((_,i)=>[Math.cos(i/10*PI)*.17,-.06+Math.sin(i/10*PI)*.10]),f,WH);g([[W,.12],[.42,.12],[.36,-.22],[W,-.22]],f,WH);
  const bx=.42*Math.sin(t*.9),by=-.08+.14*Math.sin(t*1.5+1);for(let i=0;i<8;i++){const o=i%2,x=clamp(mix(((i*37)%11/11-.5)*1.1,bx,.35)+.05*Math.sin(t*1.7+i*2),-.6,.6),y=clamp(mix(((i*53)%7/7-.6)*.5,by,.25)+.025*Math.sin(t*2.1+i),-.30,.14),c=o?[.16,.25,.45]:[.99,.99,1];R_(x-.014,y,x+.014,y+.055,c,al,.004);disc(x,y+.07,.013,[.42,.32,.27]);const l=.02*Math.sin(t*9+i);g([[x,y],[x-l,y-.04]],1.6,c);g([[x,y],[x+l,y-.04]],1.6,c)}disc(bx,by-.02,.014,WH);R_(-.60,.265,-.32,.325,[.13,.19,.30],al,.004);g([[-.56,.295],[-.50,.295]],2,WH);g([[-.43,.295],[-.37,.295]],2,WH)}
 else{const u=(S-CM0)/1.3,j=Math.floor(u)%4,f=u-Math.floor(u),z=.92+.10*f,Bg=[[.99,.93,.74],[.80,.90,.98],[.98,.87,.85],[.86,.94,.86]][j];R_(-W,-H,W,H,Bg,al,0);for(let i=0;i<10;i++){const b=i/10*2*PI+f*.25,b1=b+.16;face([C(-.10,-.02,.002),C(-.10+Math.cos(b)*.30,-.02+Math.sin(b)*.30,.002),C(-.10+Math.cos(b1)*.30,-.02+Math.sin(b1)*.30,.002)],WH,al*.75)}
  const x=-.10,y=-.02,P=(l,c)=>face(l.map(([a,b])=>C(x+a*z,y+b*z,.005)),c,al);if(j==0){P([[-.07,-.24],[.07,-.24],[.07,.06],[-.07,.06]],[.36,.62,.85]);P([[-.07,.06],[.07,.06],[.03,.15],[-.03,.15]],[.36,.62,.85]);P([[-.032,.15],[.032,.15],[.032,.20],[-.032,.20]],WH);P([[-.07,-.13],[.07,-.13],[.07,-.02],[-.07,-.02]],WH)}
  if(j==1){P([[-.24,-.14],[.22,-.14],[.22,-.08],[-.24,-.08]],WH);P([[-.24,-.08],[.22,-.08],[.20,-.02],[.02,.04],[-.06,.15],[-.24,.12]],[.20,.30,.50])}
  if(j==2){P([[-.17,-.17],[.17,-.17],[.20,.05],[-.20,.05]],WH);disc(x,y+.05*z,.20*z,[.80,.55,.36],.045*z);for(const o of[-.07,.05])g([...Array(9)].map((_,i)=>[x+o+.018*Math.sin(i*.9+t*3),y+.11+i*.018]),2,WH)}
  if(j==3){P([[-.25,-.10],[.25,-.10],[.25,.02],[-.25,.02]],[.42,.62,.60]);P([[-.17,.02],[.15,.02],[.09,.13],[-.10,.13]],[.62,.78,.80]);for(const o of[-.15,.15])disc(x+o*z,y-.10*z,.055*z,[.20,.26,.36])}
  R_(.36,.18,.61,.32,WH,al,.007);const G=CMG.map(l=>l.map(([a,b])=>C(.47+a*.13,.25+b*.13,.010)));for(const l of G)rib(l,2.6,[.13,.19,.30],al);
  const e=1-(S-CM0)/(CM1-CM0);R_(-W,-H,-W+2*W*e,-H+.022,LC,al,.007)}
 return R_}
// 電子レンジ。温めている間は窓が明るく、中の器が回る。前の表示は残り時間
function range_(q,S,t,al,s){const y=.112,R_=(x0,z0,x1,z1,c,a=1,e=0)=>face([q(x0,y-e,z0),q(x1,y-e,z0),q(x1,y-e,z1),q(x0,y-e,z1)],c,al*a),on=S>=MW0&&S<MW1,op=S<3.55?sm(2.5,2.8,S)*(1-sm(3.35,3.55,S)):sm(14.1,14.4,S)*(1-sm(15.1,15.4,S)),inn=S>3.2&&S<14.65;
 R_(1.60,.975,2.02,1.245,on?[1,.90,.66]:op>0?[.80,.85,.92]:[.40,.47,.58]);if(inn){const x=1.81+(on?.07*Math.sin(t*1.8):0);R_(x-.10,1.0,x+.10,1.012,WH,.9,.002);face([[-.05,1.012],[.05,1.012],[.075,1.085],[-.075,1.085]].map(([a,z])=>q(x+a,y-.004,z)),WH,al)}
 R_(2.045,1.17,2.15,1.225,[.13,.19,.30],1,.002);if(on){const e=1-(S-MW0)/(MW1-MW0);R_(2.055,1.185,2.055+.085*e,1.21,LC,1,.004)}for(let i=0;i<2;i++)R_(2.07,1.02+i*.06,2.125,1.05+i*.06,[.72,.79,.88],1,.002);
 if(on){const c=q(1.81,y-.02,1.11);dotq(c,0,[1,.93,.72],al*.45,0,.36)}
 if(op>0){const b=op*PI/2,w=.27,y1=y-.004-Math.sin(b)*w,z1=.975+Math.cos(b)*w,Q=[q(1.60,y-.004,.975),q(2.02,y-.004,.975),q(2.02,y1,z1),q(1.60,y1,z1)];face(Q,[.90,.93,.97],al*.96);rib([...Q,Q[0]],1.2,CB,al*.7)}
 const dn=S-MW1;if(dn>0&&dn<1){const c=q(1.87,y,1.34);radio(c,ad(c,[0,0,1],1),t,al*(1-dn),{r0:.05,r1:.4,sp:1.6,w:.8})}
 if(HF&&S>14.6){const p=lp3(HF.A[3],HF.B[3],.5);for(let j=0;j<3;j++){const P=[];for(let i=0;i<=12;i++){const u=i/12;P.push(ad(ad(p,s.R,(j-1)*.03+.022*Math.sin(u*5-t*2+j*2)*u),[0,0,1],.08+u*.30))}rib(P,2.4,WH,u=>al*.9*Math.sin(PI*u),0)}}}
// 心拍。走りすぎると速くなり、休むと落ち着く
const HRT=S=>S<T0?mix(1.7,3.3,S/T0):S<5?3.3:S<T4?mix(3.3,1.45,(S-5)/(T4-5)):1.45,HPH=[0];for(let i=1;i<330;i++)HPH.push(HPH[i-1]+HRT(i*.05)*.05);const hph=S=>S<=0?S*1.7:HPH[Math.min(329,S/.05|0)]+HRT(S)*(S/.05%1)*.05;
function heartC(c,S,t,al,s,z){const C=(x,y)=>[0,1,2].map(k=>c[k]+(s.R[k]*x+s.U[k]*y)*z),hot=clamp((HRT(S)-1.45)/1.85,0,1),f=hph(S),u=f-Math.floor(f),b=Math.exp(-u*5)*Math.min(1,u*14),k=.115*(1+.10*hot+mix(.10,.24,hot)*b),col=lp3([.96,.55,.52],[.90,.27,.27],hot),fr=[[-.34,-.17],[.34,-.17],[.34,.17],[-.34,.17]].map(p=>C(...p));face(fr,WH,al*.96,1);rib([...fr,fr[0]],1.2,CB,al*.7,1);
 const H=[...Array(33)].map((_,i)=>{const a=i/32*2*PI,q=Math.sin(a);return[16*q*q*q/16,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16]});for(let i=0;i<32;i++)for(const p of[[0,0],H[i],H[i+1]])vx(1,C(-.19+p[0]*k,.005+p[1]*k),0,col,al);
 const P=[];for(let i=0;i<=90;i++){const v=i/90,g=hph(S-(1-v)*1.9),e=g-Math.floor(g),y=e<.10?Math.sin(e/.10*PI)*.10:e<.17?-Math.sin((e-.10)/.07*PI)*.045:e>.38&&e<.58?Math.sin((e-.38)/.2*PI)*.018:0;P.push(C(-.03+v*.33,y-.01))}rib(P,2.6,col,v=>al*Math.min(1,v*4),1);dotq(P[90],3.6,col,al,1)}
// 行き先の絵 1 七夕飾り 2 食べもの 3 温泉 4 城。X は絵の中の位置(±.5)を空間の位置にする
function ico(k,X,al,l){const F=(p,c,a=1)=>face(p.map(q=>X(...q)),c,al*a,l),D_=(x,y,r,c,ry=r)=>F([...Array(18)].map((_,i)=>[x+Math.cos(i/9*PI)*r,y+Math.sin(i/9*PI)*ry]),c),Lw=(p,w,c)=>rib(p.map(q=>X(...q)),w,c,al,l);
 if(k==1){const c=[[.93,.52,.55],[.96,.80,.42],[.47,.72,.86],[.93,.52,.55],[.60,.78,.60]];for(let i=0;i<5;i++){const x=-.20+i*.10;F([[x-.045,.05],[x+.045,.05],[x+.045,-.46+(i%2)*.06],[x-.045,-.46+(i%2)*.06]],c[i])}D_(0,.20,.235,[.95,.60,.62],.21);for(const[x,y]of[[-.10,.26],[.08,.30],[.0,.16],[.14,.16],[-.15,.13]])D_(x,y,.045,[.99,.90,.72]);Lw([[0,.41],[0,.50]],1.6,CB)}
 if(k==2){Lw([[.02,.10],[.36,.46]],2.4,[.72,.50,.34]);Lw([[.10,.08],[.44,.40]],2.4,[.72,.50,.34]);D_(0,.05,.40,[.97,.88,.62],.12);D_(-.15,.08,.10,[.99,.99,.97],.055);D_(-.15,.08,.045,[.97,.72,.30],.028);F([[.02,.02],[.22,.04],[.18,.13],[.0,.12]],[.72,.42,.34]);const B=[[-.42,.05]];for(let i=0;i<=10;i++){const a=PI+i/10*PI;B.push([Math.cos(a)*.42*(i>3&&i<7?.9:1),.05+Math.sin(a)*.42])}F(B,[.86,.40,.36]);F([[-.16,-.38],[.16,-.38],[.14,-.46],[-.14,-.46]],[.86,.40,.36])}
 if(k==3){const c=[.88,.40,.36],P=[];for(let i=0;i<=24;i++){const a=PI*.86+i/24*PI*1.28;P.push([Math.cos(a)*.42,-.10+Math.sin(a)*.30])}Lw(P,3.4,c);for(let j=0;j<3;j++)Lw([...Array(13)].map((_,i)=>[(j-1)*.19+.045*Math.sin(i/12*2*PI),-.20+i/12*(j==1?.66:.52)]),3.4,c)}
 if(k==4){F([[-.36,-.44],[.36,-.44],[.26,-.20],[-.26,-.20]],[.62,.68,.78]);for(const[w,y,h]of[[.25,-.20,.15],[.17,.05,.12]]){F([[-w,y],[w,y],[w,y+h],[-w,y+h]],WH);F([[-w-.11,y+h],[w+.11,y+h],[w-.06,y+h+.12],[-w+.06,y+h+.12]],[.30,.40,.55])}F([[-.13,.28],[.13,.28],[0,.42]],[.30,.40,.55])}}
function hatena(c,s,z,al,a){const C=(x,y)=>{const X=x*Math.cos(a)-y*Math.sin(a),Y=x*Math.sin(a)+y*Math.cos(a);return[0,1,2].map(k=>c[k]+(s.R[k]*X+s.U[k]*Y)*z)},P=[];for(let i=0;i<=16;i++){const b=PI*.95-i/16*PI*1.35;P.push([Math.cos(b)*.27,.26+Math.sin(b)*.27])}P.push([.02,-.08],[0,-.22]);const Q=P.map(p=>C(...p));rib(Q,s.wide?8:6.5,WH,al,1);rib(Q,s.wide?4.6:3.8,CB,al,1);dotq(C(0,-.42),0,WH,al,1,.085*z);dotq(C(0,-.42),0,CB,al,1,.060*z)}
// 案内板の矢印 [行き先, 高さ, 向き(1は右)]
const SGN=[[1,2.22,1],[2,1.97,-1],[3,1.72,1],[4,1.47,-1]];
let HF=null,OT7=null,HW=null,OT8=null;const Z0_=k=>.12+kz(k);
// 話している人の上に出る吹き出し
function bub(s,t,h,u,g,k){const c=ad(ad(h,s.R,g*.10),[0,0,1],.42),C=(x,y)=>[0,1,2].map(j=>c[j]+s.R[j]*x+s.U[j]*y),o=[...Array(24)].map((_,i)=>{const b=i/24*2*PI,X=Math.cos(b),Y=Math.sin(b);return C(Math.sign(X)*Math.pow(Math.abs(X),.6)*.17,Math.sign(Y)*Math.pow(Math.abs(Y),.6)*.095)});face(o,WH,k*.95,1);face([C(-g*.02,-.085),C(-g*.09,-.085),C(-g*.09,-.17)],WH,k*.95,1);rib([...o,o[0]],1.4,CB,k*.8,1);for(let i=0;i<3;i++)dotq(C(-.075+i*.075,.018*Math.sin(t*7-i*1.1)),0,LC,k,1,.018)}
// ---- 場面ごとの、機器と画面と働きかけ
function props(i,s,t,al){const S=scene();if(S>90)return;const q=loc(i),J=JM,D=devPos(),rg_=(a,b,c,d)=>sm(a,b,S)*(1-sm(c,d,S)),n1=rg_(T1,T1+.15,T2-.1,T2+.15)*al,go=sm(T3+.5,T3+1.3,S)*al,cyc=(per,o=0)=>((t+o)%per)/per;
 if(i==1){const W=J.B[3];tvS(q,S,t,al);range_(q,S,t,al,s);
  face([[-.09,-.045],[.09,-.045],[.09,.045],[-.09,.045]].map(([a,b])=>q(.16+a,-1.0+b,.787)),[.10,.14,.22],al);
  if(lv>.05&&S>SQ0){radio(W,D,t,al*lv,{r1:.5,w:.5});streak(W,D,cyc(1.0)*1.42,al*lv)}
  if(n1>0)radio(D,J.hd,t,n1,{r0:.08,r1:.75,w:.5,k:1.3,sp:.9});if(S>2.95&&S<T3+.4)radio(D,null,t,al*.8*sm(2.95,3.2,S)*(1-sm(T3,T3+.4,S)),{r0:.05,r1:.24,sp:.9,n:2});
  {const c=ad(ad(D,s.R,.10),[0,0,1],1.02);ray(ad(D,[0,0,1],.05),c,.40,s,S,al);think(c,S,1,al,.40)}
  streak(ad(q(TV_[0],TV_[1],1.1),s.U,0),D,(S-CM0)/.5,al,1,1.2);
  const L=q(2.92,.26,1.52);dotq(L,0,[1,.995,.95],al*.6,0,.62);dotq(L,0,WH,al*.8,0,.18);
  {const d=[-SUN[0],-SUN[1]],l=Math.hypot(...d),cs=Math.cos(-SC[1].yaw),sn=Math.sin(-SC[1].yaw),X=[(d[0]*cs-d[1]*sn)/l,(d[0]*sn+d[1]*cs)/l];for(let j=0;j<3;j++){const y0=-3.25+j*.95,Lg=4.0,P=(x,y)=>q(x,y,.192);face([P(4.9,y0),P(4.9,y0+.68),P(4.9+X[0]*Lg,y0+.68+X[1]*Lg),P(4.9+X[0]*Lg,y0+X[1]*Lg)],[1,1,.97],al*.45)}}}
 if(i==2||i==3){const y=i==2?-1.12:-.98,x0=i==2?.42:.52,off3=i==3?1-sm(9.0,9.7,S):1,x1=x0+(i==2?.80:.82),z0=i==2?1.48:1.52,z1=z0+.76,cx=(x0+x1)/2,cz=(z0+z1)/2,W=J.B[3],k=ez(clamp((S-T3-.35)/1.0,0,1)),tk=sm(T2,T2+.25,S)*(1-sm(T2+1.75,T2+2,S)),a=al*off3;
  // スマホ
  if(i==2||S<10){const ph=[[-.05,-.09],[.05,-.09],[.05,.09],[-.05,.09]].map(([a,b])=>ad(ad(D,[Math.cos(SC[i].yaw),Math.sin(SC[i].yaw),0],a),[-Math.sin(SC[i].yaw),Math.cos(SC[i].yaw),0],b));face(ph,[.12,.16,.24],al)}
  const cat=coachOf();if(cat)catFace(cat,al,t);
  if(lv>.05){radio(W,D,t,al*lv,{r0:.04,r1:.36,sp:1.5,w:.5});streak(W,D,cyc(.62)*1.42,al*lv,1,.8)}
  if(n1>0)radio(D,J.hd,t,n1,{r0:.10,r1:.55,w:.55,l:1});
  // スマホから画面を映す
  const Dt=ad(D,[0,0,1],.02);if(S<10||i==2)face([Dt,q(x0,y,z0),q(x1,y,z0)],LH,a*.16);panel(q,x0,x1,z0,z1,y,a);streak(D,q(cx,y,cz),(S-T3)/.4,a,1,1);
  // 黒板の字。書いているところまで出る
  if(i==2){const wr=(y0,y1,z,s0)=>{const P=[],n=Math.max(2,Math.ceil((y0-y1)/.012));for(let j=0;j<=n;j++){const y=mix(y0,y1,j/n),a=y*95+s0;P.push(q(4.405,y+.010*Math.cos(a*1.7),z+.024*Math.sin(a)+.010*Math.sin(a*2.3)))}if(y0-y1>.02)rib(P,1.5,WH,al*.95)},rw=[1.86,1.74,1.62];rw.forEach((z,j)=>wr(1.12,j==1?.62:.45,z,j*9));const L=S<1.7?0:1;for(let j=0;j<=L;j++)wr(1.10,j<L||S>3.3?.52:bw(S),1.50-j*.12,j*5+3);if(S>12)wr(.80,bw(S),1.26,2)}
  const P=(x,z,e=0)=>q(cx+x,y-.01-e,cz+z),Rc=(x,z,w,h,c,a_,e=0)=>face([P(x-w,z-h,e),P(x+w,z-h,e),P(x+w,z+h,e),P(x-w,z+h,e)],c,a*a_),Ln=(l,w,c,a_=1,e=0)=>rib(l.map(([x,z])=>P(x,z,e)),w,c,a*a_),Pg=(x,z,w,h,a_=1,e=0)=>{Rc(x,z,w,h,WH,a_,e);Ln([[x-w,z-h],[x+w,z-h],[x+w,z+h],[x-w,z+h],[x-w,z-h]],1.2,CB,a_,e+.001)},Tk=(x,z,r,f,a_=1,e=0)=>{if(f>0)Ln(cut_([...Array(13)].map((_,i)=>i<5?[x-r+i/4*r*.7,z-i/4*r*.7]:[x-r*.3+(i-4)/8*r*1.4,z-r*.7+(i-4)/8*r*1.6]),f),3.4,LC,a_,e)};
  // 教室: 山のような課題から、1ページだけを取り出す。書き終えると印がつき、下に並ぶ
  if(i==2){const f0=clamp(S/1.7,0,1)*.4;for(let j=0;j<12;j++){const X=-.285+(j%4)*.19,Z=.235-Math.floor(j/4)*.235,b=1-sm(0,.55,k);if(b<=0)break;if(j||k<=0){Pg(X,Z,.075,.098,b,j*.0004);for(let l=0;l<4;l++)Ln([[X-.05,Z+.055-l*.035],[X+(l%2?.03:.05),Z+.055-l*.035]],1,CG,b*.8,.003);if(!j)Ln([[X-.05,Z+.055],[X-.05+.10*f0*2,Z+.055]],2.2,LC,b,.004)}}
   if(k>0){const u=S<T4+.2?0:(S-T4-.2)/1.5,n=Math.min(3,Math.floor(u)),f=u>=3?1:u-n,sl=n<3?1:0,X=mix(-.285,0,k),Z=mix(.235,.09,k),w=mix(.075,.20,k),h=mix(.098,.25,k);if(sl){Pg(X,Z,w,h,1,.006);const sc=w/.20;for(let l=0;l<4;l++){const z=Z+(.17-l*.11)*sc,L=[.13,.09,.14,.07][l]*2*sc,p=clamp(f/.75*4-l,0,1);Ln([[X-.14*sc,z],[X-.14*sc+L,z]],1.2,CG,.9,.008);if(p>0)Ln([[X-.14*sc,z],[X-.14*sc+L*p,z]],3,LC,1,.010);if(p>0&&p<1)spark(P(X-.14*sc+L*p,z,.012),a,0,.7)}Tk(X+.10,Z-.12,.075,clamp((f-.78)/.14,0,1),1,.012)}
    for(let j=0;j<n;j++){const x=-.24+j*.24;Pg(x,-.275,.065,.082,1,.006);Tk(x+.005,-.262,.042,1,1,.010)}}}
  // 仕事場: 報告書が何枚も進むあいだ、ずっと座っている。肩がこわばると、ネコが「立って話しに行く」絵を見せる
  else{const cd=sm(T3+.45,T3+1.0,S),dim=mix(1,.28,cd),pr=Math.min(S,2.5)/.62,pg=Math.floor(pr),n=S<2.5?(pr-pg)*8:3.4;for(let j=Math.min(pg,4);j>0;j--)Pg(.022*j,.020*j,.25,.315,dim*.9,-.004*j);Pg(0,0,.25,.315,dim,0);Ln([[-.18,.255],[.06,.255]],3.4,CB,dim,.003);for(let l=0;l<8;l++){const L=[.36,.33,.36,.22,.36,.34,.36,.28][l],p=clamp(n-l,0,1),z=.185-l*.060;if(p>0)Ln([[-.18,z],[-.18+L*p,z]],1.8,CG,dim,.003);if(p>0&&p<1&&(S<2.5||Math.sin(t*6)>0))Ln([[-.18+L*p+.012,z-.022],[-.18+L*p+.012,z+.022]],2,CB,dim,.003)}
   if(cd>0){const w=.40*mix(.6,1,cd),A_=cd,f=sm(T3+.9,T3+1.5,S),man=(x,z,c,sit)=>{const e=.024;face([...Array(14)].map((_,i)=>P(x+Math.cos(i/7*PI)*.026,z+.115+Math.sin(i/7*PI)*.026,e)),c,a*A_);Ln(sit?[[x,z+.075],[x-.01,z-.01],[x+.055,z-.01],[x+.055,z-.085]]:[[x,z+.075],[x,z-.02]],6,c,A_,e);if(!sit){Ln([[x,z-.01],[x-.022,z-.10]],4.6,c,A_,e);Ln([[x,z-.01],[x+.022,z-.10]],4.6,c,A_,e)}};
    Rc(0,-.02,w,.165,WH,A_,.02);Ln([[-w,-.185],[w,-.185],[w,.145],[-w,.145],[-w,-.185]],2,LC,A_,.021);man(-.27,-.05,CG,1);Ln([[-.315,.02],[-.315,-.075],[-.255,-.075]],3,CG,A_,.022);Ln([[-.225,-.005],[-.145,-.005],[-.145,-.135]],3,CG,A_,.022);
    if(f>0){const x=mix(-.10,-.01,f);Ln([[-.10,-.03],[x,-.03]],4,LC,A_,.023);Ln([[x-.03,0],[x,-.03],[x-.03,-.06]],4,LC,A_*f,.023);for(const j of[0,1,2])man(.08+j*.115,-.045,LC,0);Ln([[.10,-.045],[.29,-.045]],3.4,CB,A_*f,.026);Ln([[.195,-.045],[.195,-.145]],3,CB,A_*f,.022)}}
   // 肩のこわばり
   const ac=sm(2.4,2.9,S)*(1-sm(6.2,6.7,S))*al;if(ac>0){const c=ad(J.A[1],[0,0,1],.05),R=[.90,.36,.33],b=.5+.5*Math.sin(t*5);dotq(c,0,R,ac*(.20+.12*b),1,.12);for(let j=0;j<3;j++){const g=.55+j*.55,r0=.13+.012*b,W2=(r,o)=>[0,1,2].map(k=>c[k]+s.R[k]*(Math.cos(g)*r-Math.sin(g)*o)*(-1)+s.U[k]*(Math.sin(g)*r+Math.cos(g)*o));rib([W2(r0,0),W2(r0+.030,.016),W2(r0+.055,-.012),W2(r0+.09,.004)],s.wide?3.4:2.8,R,ac,1)}}
   // 立って話す。3人の上に順に吹き出しが出て、よい案が1枚にまとまる
   if(HW&&S>11.6){const ta=al*sm(11.7,12.1,S),nx=[[HW[0].hd,0,-1],[J.hd,2.1,1],[HW[1].hd,4.2,1]];nx.forEach(([h,u,g],j)=>{const k=sm(.15,.45,Math.sin(t*1.5-u))*ta*(1-sm(13.0,13.4,S));if(k>0)bub(s,t,h,u,g,k)});
    const e=sm(13.1,13.6,S);if(e>0){const c=q(-1.75,1.62,2.42),v=al*e,z=mix(.6,1,e),C=(x,y)=>[0,1,2].map(k=>c[k]+(s.R[k]*x+s.U[k]*y)*z),Lk=(l,w,c_)=>rib(l.map(p=>C(...p)),w,c_,v,1),fr=[[-.40,-.23],[.40,-.23],[.40,.23],[-.40,.23]];face(fr.map(p=>C(...p)),WH,v*.97,1);Lk([...fr,fr[0]],1.6,LC);const Y=[.98,.80,.36],on=sm(13.6,13.9,S),B=[...Array(19)].map((_,i)=>{const b=-PI*.30+i/18*PI*1.6;return[-.21+Math.cos(b)*.092,.045+Math.sin(b)*.092]}),F=[...B,[-.245,-.075],[-.175,-.075]];face(F.map(p=>C(...p)),cmx(WH,Y,on),v,1);Lk([...F,F[0]],2,CB);for(const y of[-.10,-.125])Lk([[-.24,y],[-.18,y]],2.4,CB);if(on>0)for(let j=0;j<5;j++){const b=PI*(.08+j*.21);rib([.125,.165].map(r=>C(-.21+Math.cos(b)*r,.045+Math.sin(b)*r)),2.6,Y,v*on,1)}
     for(let l=0;l<3;l++){const p=clamp((S-13.6)*2.2-l*.6,0,1),y=.10-l*.095;if(p>0){Lk([[.0,y],[.022,y-.026],[.065,y+.032]],3,LC);Lk([[.11,y],[.11+[.21,.16,.19][l]*p,y]],3,CG)}}}}}}
 // カフェ: 鳴り続ける知らせを、ネコが止める
 if(i==5){const H=lp3(J.A[3],J.B[3],.5),B_=sm(T0-.5,T0+.3,S)*(1-sm(T3+.1,T3+.7,S))*al,c=coachOf();if(c)catFace(c,al,t);const tb=q(.34,-1.45,.815),at_=S<T0+.3?tb:S<T4+.1?ad(H,[0,0,1],.05):ad(D,[0,0,1],-.012),R3=s.R;
  if(S<T0+.3||S>=T4+.1)face([[-.04,-.075],[.04,-.075],[.04,.075],[-.04,.075]].map(([a,b])=>{const v=rot([a,b],SC[5].yaw);return[at_[0]+v[0],at_[1]+v[1],at_[2]]}),[.10,.14,.22],al);
  if(B_>0){for(let j=0;j<9;j++){const u=(t*.75+j/9)%1,a=noise(j,1)*2.6+.3,h=[.9+.5*noise(j,2),.75+.65*noise(j,3)],A=ad(ad(at_,R3,Math.cos(a)*h[0]*1.1),[0,0,1],h[1]);streak(A,at_,u*1.42,B_,1,.8)}radio(at_,null,t,B_,{r0:.06,r1:.5,sp:1.9,n:4,w:.8,l:1});for(let j=0;j<5;j++){const g=sm(j*.22,j*.22+.2,S-T0),z=.24+j*.115,x=.16+(j%2)*.07;if(g>0){const p=ad(ad(at_,R3,x),[0,0,1],z),C=(a,b)=>[0,1,2].map(k=>p[k]+R3[k]*a+s.U[k]*b),w=.15*g,hh=.045*g;face([C(-w,-hh),C(w,-hh),C(w,hh),C(-w,hh)],CW,B_*.92,1);rib([C(-w,-hh),C(w,-hh),C(w,hh),C(-w,hh),C(-w,-hh)],1.2,CB,B_,1);dotq(C(-w+.04,0),2.6,LC,B_,1);rib([C(-w+.08,0),C(w-.05,0)],1.2,CB,B_*.6,1)}}}
  // 話している間は、話している人の上に吹き出しが出る
  if(HF){const w=S<T0?1-sm(T0-.7,T0-.3,S):sm(T4+.7,T4+1.1,S);if(w>0)for(const[h,u,g]of[[J.hd,0,-1],[HF.hd,PI,1]]){const k=sm(-.05,.25,Math.sin(t*1.15+u))*w*al;if(k>0)bub(s,t,h,u,g,k)}}
  // 知らせが止まり、飲み物の湯気だけがゆっくり上がる
  const cl=(S<T0?1-sm(T0-.6,T0,S):sm(T4,T4+1,S))*al;for(const[x,y]of[[.78,-1.62]])for(let j=0;j<2;j++){const P=[];for(let i=0;i<=14;i++){const u=i/14;P.push(q(x+.02*Math.sin(u*5-t*1.6+j*2)*u+j*.02,y,.90+u*.30))}rib(P,2.4,WH,u=>cl*.8*Math.sin(PI*u),0)}}
 // 買い物: 家の冷蔵庫から届いた合図で、要る物だけが光る
 if(i==6){const c=coachOf();if(c)catFace(c,al,t);if(lv>.05)radio(J.A[3],null,t,al*lv,{r0:.04,r1:.26,sp:1.5});face([[-.04,-.075],[.04,-.075],[.04,.075],[-.04,.075]].map(([a,b])=>q(.66+a,-2.08+b,.852)),[.10,.14,.22],al);if(n1>0)radio(D,J.hd,t,n1,{r0:.10,r1:.55,w:.55,l:1});
  // 手に取ったお菓子
  {const v=sm(1.3,1.7,S)*(1-sm(T3+.3,T3+.7,S))*al;if(v>0){const c=ad(ad(J.A[3],s.R,s.wide?-.95:-.42),[0,0,1],s.wide?.55:.95),C=(x,y)=>[0,1,2].map(k=>c[k]+s.R[k]*x+s.U[k]*y),F=(p,c_)=>face(p.map(a=>C(...a)),c_,v,1),fr=[[-.21,-.25],[.21,-.25],[.21,.25],[-.21,.25]];F(fr,[.99,.93,.76]);rib([...fr,fr[0]].map(p=>C(...p)),1.2,CB,v*.7,1);F([[-.12,-.13],[.12,-.13],[.135,.0],[.12,.17],[-.12,.17],[-.135,.0]],[.88,.42,.36]);F([[-.13,.17],[.13,.17],[.13,.20],[-.13,.20]],WH);F([[-.13,-.16],[.13,-.16],[.13,-.13],[-.13,-.13]],WH);const O=(x,y,r,q,a,c_)=>F([...Array(16)].map((_,i)=>{const b=i/8*PI,X=Math.cos(b)*r,Y=Math.sin(b)*q;return[x+X*Math.cos(a)-Y*Math.sin(a),y+X*Math.sin(a)+Y*Math.cos(a)]}),c_);O(0,.03,.092,.075,0,WH);O(-.028,.035,.048,.034,.5,[.97,.78,.34]);O(.03,.02,.048,.034,-.4,[.94,.70,.28]);O(.07,-.19,.045,.030,.3,[.97,.78,.34]);O(-.06,-.20,.045,.030,-.3,[.94,.70,.28])}}
  // 献立: 皿の絵と、使う野菜の3つ。同じ野菜が台の上で光る
  const go6=sm(T3-.1,T3+.4,S)*al;if(go6>0){const n=S<T4?0:(S-T4)/1.45+.30;for(let j=0;j<3;j++){const g=pickAt(j),p=q(g[0],g[1],g[2]+.05);if(n<j+.6){const a=go6*sm(T3+.3+j*.15,T3+.6+j*.15,S);dotq(p,0,[1,1,.97],a*.75,0,.17);spark(ad(p,[0,0,1],.15),a*(.6+.4*Math.sin(t*4+j)),0,1);streak(D,ad(p,[0,0,1],.12),(S-T3-.2-j*.15)/.4,al,1,.9)}}
   const c=ad(ad(D,s.R,s.wide?.50:.26),[0,0,1],1.22),C=(x,y)=>[0,1,2].map(k=>c[k]+s.R[k]*x+s.U[k]*y),k=mix(.8,1,go6),X=(x,y)=>C(x*k,y*k),D_=(x,y,r,c_,ry=r)=>face([...Array(20)].map((_,i)=>X(x+Math.cos(i/10*PI)*r,y+Math.sin(i/10*PI)*ry)),c_,go6,1),fr=[[-.36,-.31],[.36,-.31],[.36,.31],[-.36,.31]];face(fr.map(p=>X(...p)),WH,go6*.97,1);rib([...fr,fr[0]].map(p=>X(...p)),1.2,CB,go6*.7,1);
   D_(0,.10,.27,[.86,.90,.95],.115);D_(0,.115,.235,[.99,.995,1],.092);D_(0,.115,.185,[.93,.72,.40],.068);for(const[x,y,q_]of[[-.09,.125,0],[.02,.095,1],[.09,.135,2],[-.02,.145,2],[-.05,.09,1],[.10,.10,0]])D_(x,y,.028,VG_[q_],.019);for(let j=0;j<3;j++)rib([...Array(9)].map((_,i)=>X(-.08+j*.08+.012*Math.sin(i*.9+t*3+j),.195+i*.011)),1.8,CG,u=>go6*Math.sin(PI*u)*.8,1);
   for(let j=0;j<3;j++){const x=-.22+j*.22,y=-.17,dn=clamp((n-j-.75)/.2,0,1);if(j==0){D_(x,y,.062,VG_[0]);for(const b of[.7,1.57,2.44])rib([X(x,y+.05),X(x+Math.cos(b)*.04,y+.05+Math.sin(b)*.03)],3,VG_[2],go6,1)}if(j==1){face([X(x-.042,y+.045),X(x,y-.085),X(x+.042,y+.045)],VG_[1],go6,1);D_(x,y+.045,.042,VG_[1],.018);for(const b of[1,1.57,2.14])rib([X(x,y+.055),X(x+Math.cos(b)*.05,y+.055+Math.sin(b)*.045)],3,VG_[2],go6,1)}if(j==2){D_(x,y,.070,VG_[2]);for(const r of[.045,.024])rib([...Array(11)].map((_,i)=>X(x+Math.cos(.5+i*.36)*r,y+Math.sin(.5+i*.36)*r)),1.6,[.86,.95,.80],go6,1)}
    if(dn>0){const T=[...Array(13)].map((_,i)=>i<5?[x+.005+i/4*.032,y-.02-i/4*.036]:[x+.037+(i-4)/8*.075,y-.056+(i-4)/8*.095]);rib(cut_(T,dn).map(p=>X(...p)),6.5,WH,go6,1);rib(cut_(T,dn).map(p=>X(...p)),3.6,LC,go6,1)}}}}
 // 旅行: 見晴らしの先の行き先が、光の道でつながる
 if(i==7){const lost=sm(2.9,3.2,S)*(1-sm(6.3,6.8,S))*al,Zu=[0,0,1];
  // 案内板。矢印の向きがばらばらで、行き先の絵がついている
  for(const[k,z,d]of SGN){const y0=-1.28,Y=x=>y0-d*x*.86,B_=[[-.16,-.105],[.42,-.105],[.55,0],[.42,.105],[-.16,.105]].map(([x,h])=>q(.905,Y(x),z+h));face(B_,WH,al,0);rib([...B_,B_[0]],1.4,CB,al*.9,0);ico(k,(x,h)=>q(.895,y0-x*.17-d*.02,z+h*.17),al,0);rib([[.14,0],[.38,0]].map(([x,h])=>q(.895,Y(x),z+h)),2.4,CB,al,0);rib([[.30,.05],[.38,0],[.30,-.05]].map(([x,h])=>q(.895,Y(x),z+h)),2.4,CB,al,0)}
  // 地図。上下が分からず、何度も回す
  const mp=mapK(S);if(mp>.02){const c=ad(ad(lp3(J.A[3],J.B[3],.5),Zu,.06),J.f,.045),a=PI/2*(ez(clamp((S-3.7)/.55,0,1))+ez(clamp((S-5.7)/.55,0,1))),n=nrm(ad(Zu.map(v=>v*.86),J.f,-.62)),z=mp,C=(x,y,e=0)=>{const X=x*Math.cos(a)-y*Math.sin(a),Y=x*Math.sin(a)+y*Math.cos(a);return[0,1,2].map(k=>c[k]+(J.l[k]*-X+n[k]*Y)*z)},F=(p,c_)=>face(p.map(v=>C(...v)),c_,al,0),Ln=(p,w,c_)=>rib(p.map(v=>C(...v)),w,c_,al,0),w=.27;F([[-w,-w],[w,-w],[w,w],[-w,w]],[.99,.98,.93]);F([[-w,.02],[-.08,.05],[-.04,w],[-w,w]],[.78,.89,.76]);F([[.06,-w],[w,-w],[w,-.10],[.10,-.09]],[.90,.86,.76]);Ln([[-w,-.10],[-.10,-.06],[.02,.02],[.08,.12],[w,.16]],7,[.62,.80,.93]);for(const p of[[[-w,-.17],[w,-.02]],[[-.02,-w],[.0,w]],[[.14,-w],[.12,w]]])Ln(p,2,[.93,.72,.45]);for(const v of[-.078,.078])Ln([[v,-w],[v,w]],1,CG);Ln([[-w,-w],[w,-w],[w,w],[-w,w],[-w,-w]],1.4,CB);const p0=C(.13,.10);dotq(p0,0,[.90,.30,.28],al,0,.020)}
  if(lost>0){const w=s.wide?.36:.30;hatena(ad(J.hd,Zu,.36+.02*Math.sin(t*2.4)),s,w,lost,.12*Math.sin(t*2.1));if(OT7)hatena(ad(OT7.hd,Zu,.36+.02*Math.sin(t*2.4+2)),s,w*.86,lost*sm(3.5,3.9,S),.12*Math.sin(t*2.1+2))}
  if(n1>0||S>T1&&S<T3+.4)radio(D,null,t,al*.9*sm(T1,T1+.3,S)*(1-sm(T3,T3+.4,S)),{r0:.05,r1:.30,n:2});
  // 行ける順に、町の中の行き先がつながる
  const c=coachOf();if(c&&S>7.0){const px=s.wide?[.82,.70,.58]:[.88,.68,.48],h=ad(c.J.A[3],Zu,0);let A=h;[1,2,3].forEach((k,j)=>{const nx=(px[j]*2-1-s.ox)*s.tx,d=[430,520,470][j],v=[0,1].map(a=>s.E[a]+(s.F[a]+s.R[a]*nx)*d),Bp=[v[0],v[1],s.E[2]+d*(s.F[2]+s.ty*(s.wide?[.46,.50,.46]:[.30,.33,.30])[j])],u=clamp((S-7.2-j*.5)/.55,0,1);if(u<=0)return;const P=bez(A,ad(lp3(A,Bp,.3),Zu,j?22:3),ad(lp3(A,Bp,.75),Zu,j?24:14),Bp,40),Q=cut_(P,u);rib(Q,9,LH,al*.35,1);rib(Q,3.4,LC,al*.9,1);rib(Q,1.1,WH,al,1);if(u>=1)rib([Bp,[Bp[0],Bp[1],70]],1.4,LC,v=>al*.75*(1-v),1);if(u<1)spark(Q[Q.length-1],al,1,1.2);else dotq(along(P,(t*.5+j*.3)%1),3.4,WH,al,1);
    if(u>=1){const g=wpx(Bp),e=sm(0,.35,S-7.75-j*.5),r=(s.wide?31:25)*g*mix(.6,1,e),T=ad(Bp,s.U,r+13*g),X=(x,y)=>[0,1,2].map(a=>T[a]+(s.R[a]*x+s.U[a]*y)*r*2),fr=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(p=>X(...p));face([Bp,X(.13,-.5),X(-.13,-.5)],WH,al*e,1);face(fr,WH,al*e,1);rib([...fr,fr[0]],1.6,LC,al*e,1);ico(k,(x,y)=>X(x*.84,y*.84),al*e,1);spark(Bp,al*e,1,.9)}A=Bp})}}
 // 階段とエレベーター
 if(i==8){const c=coachOf();if(c)catFace(c,al,t);const n=stairAt(S,t)[4],op=sm(5.0,5.7,S)*(1-sm(7.7,8.5,S)),y=1.292,F=(x0,z0,x1,z1,c_,a=1,e=0)=>face([q(x0,y-e,z0),q(x1,y-e,z0),q(x1,y-e,z1),q(x0,y-e,z1)],c_,al*a),L=(l,w,c_,a=1,e=.004)=>rib(l.map(([x,z])=>q(x,y-e,z)),w,c_,al*a);
  // 扉、階数のあかり、押しボタン
  const h=.45*(1-op);F(-2.2,.12,-2.2+h,2.15,[.80,.85,.92]);F(-1.3-h,.12,-1.3,2.15,[.80,.85,.92]);L([[-2.2+h,.12],[-2.2+h,2.15]],1.6,CB,.8);L([[-1.3-h,.12],[-1.3-h,2.15]],1.6,CB,.8);L([[-2.2,.12],[-2.2,2.15],[-1.3,2.15],[-1.3,.12]],1.6,CB,.7);F(-2.12,2.29,-1.38,2.44,[.13,.19,.30],1,.002);for(let j=0;j<6;j++){const v=Math.floor(clamp(5-S*.95,0,5));dotq(q(-2.02+j*.108,y-.012,2.365),0,j==v?LH:[.38,.46,.58],al,0,j==v?.034:.022)}
  dotq(q(-1.02,y-.01,1.18),0,S<5.4?[.98,.80,.42]:WH,al,0,.045);dotq(q(-1.02,y-.012,1.18),0,CB,al,0,.012);
  // 案内の絵: 左がエレベーター、右が階段
  const sg=(X,Z,Y,k,on)=>{const C=(a,b)=>q(X+a,Y,Z+b),fr=[[-.24,-.24],[.24,-.24],[.24,.24],[-.24,.24]].map(p=>C(...p));const c_=on>0?cmx(CB,LC,on):CB;face(fr,WH,al*.96);rib([...fr,fr[0]],1.4+on*1.4,c_,al);if(k){rib([[-.13,-.17],[.13,-.17],[.13,.17],[-.13,.17],[-.13,-.17]].map(p=>C(...p)),1.8,c_,al);face([C(-.07,.02),C(.07,.02),C(0,.11)],c_,al);face([C(-.07,-.03),C(.07,-.03),C(0,-.12)],c_,al)}else{for(let j=0;j<4;j++)face([C(-.17+j*.085,-.17),C(-.085+j*.085,-.17),C(-.085+j*.085,-.12+j*.075),C(-.17+j*.085,-.12+j*.075)],c_,al);rib([[-.14,.04],[.03,.18]].map(p=>C(...p)),2.8,c_,al);rib([[-.045,.18],[.03,.18],[.03,.105]].map(p=>C(...p)),2.8,c_,al)}},on=sm(4.4,4.9,S);
  sg(-1.02,2.42,y-.02,1,0);{const p=[q(.52,1.17,Z0_(6)),q(.52,1.17,2.35)];rib(p,1.6,CB,al*.8)}sg(.52,2.60,1.15,0,on);
  if(lv>.05)radio(J.A[3],null,t,al*lv,{r0:.04,r1:.24,sp:1.4});streak(J.A[3],q(kx(4),.42,Z0_(4)+.2),(S-3.3)/.5,al,1,1);
  // ネコが呼ぶと、段が下から順に光る。踏んだ段は明るく残る
  for(let k=1;k<=NS;k++){const a=sm(0,.25,S-4.5-k*.09)*al,x=XS+(k-1)*RUN,z=Z0_(k)+.006;if(a<=0)continue;const st_=sm(k-.7,k-.3,n),w=(.35+.35*Math.max(0,Math.sin(t*3.2-k*.55)))*(1-st_)+st_;face([q(x+.01,.16,z),q(x+.075,.16,z),q(x+.075,1.13,z),q(x+.01,1.13,z)],lp3(LC,LH,st_*.5),a*w);const u=n-k;if(u>-.62&&u<.9)gdisc(q(kx(k),YS+(k%2?-.075:.075),z),LH,al*.8*(1-sm(-.4,.9,u)),.17)}
  if(n>0&&S<CL1)for(let j=0;j<3;j++){const u=(t*1.2+j/3)%1,p=ad(ad([J.x,J.y,J.z],s.R,-.26-.05*j),[0,0,1],.35+.4*j-.15*u);rib([p,ad(ad(p,s.R,-.16),[0,0,1],-.10)],2,LH,v=>al*.8*Math.sin(PI*u)*(1-v),1)}
  if(OT8){const k=sm(12.8,13.2,S)*al;if(k>0)for(const[h_,u,g]of[[J.hd,0,-1],[OT8[2].hd,PI,1]]){const e=sm(-.05,.3,Math.sin(t*1.5+u))*k;if(e>0)bub(s,t,h_,u,g,e)}}}
 // 朝日。街の向こうから昇り、鳥が横切る
 if(i==9){const up=sm(.6,6.8,S),az=90.7*RAD,el=mix(-1.2,5.3,up)*RAD,R0=2600,c=ad(s.E,[Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el)],R0),r=R0*.030;for(const[k,a]of[[11,.16],[6,.26],[3,.40],[1.6,.55]])dotq(c,0,[1,.83,.56],al*a*(.35+.65*up),0,r*k);dotq(c,0,[1,.95,.80],al,0,r*1.12);dotq(c,0,[1,.985,.93],al,0,r*.95);
  for(let j=0;j<5;j++){const u=((t+j*.35)*.045+.2)%1,b=ad(ad(ad(s.E,s.F,60),s.R,mix(-16,16,u)-j*1.1),s.U,s.wide?9.5-j*.35+(j%2)*.8:10.2-j*.3+(j%2)*.7),w=.55,f=Math.sin(t*7+j*1.3)*.22;rib([ad(ad(b,s.R,-w),s.U,.10+f),ad(ad(b,s.R,-w*.45),s.U,.16+f*.3),b,ad(ad(b,s.R,w*.45),s.U,.16+f*.3),ad(ad(b,s.R,w),s.U,.10+f)],1.7,[.36,.44,.57],al*.9)}
  // 生け垣の間から、道へ朝の光が長く伸びる
  {const d=-.17,k=sm(2.6,6.4,S)*al;for(let j=0;j<9;j++){const y0=-13.5+j*2.9,w=.9,Lg=9.5,P=(x,y)=>q(x,y,.139),n=10;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,A=k*.42*(1-u*.8);face([P(2.4-Lg*u,y0-w*(.6+u*.6)+Lg*u*-d),P(2.4-Lg*u,y0+w*(.6+u*.6)+Lg*u*-d),P(2.4-Lg*v,y0+w*(.6+v*.6)+Lg*v*-d),P(2.4-Lg*v,y0-w*(.6+v*.6)+Lg*v*-d)],[1,.945,.80],A)}}}
  const W=J.A[3];if(lv>.05)radio(W,null,t,al*lv,{r0:.04,r1:.24,sp:1.4});if(n1>0)radio(W,J.hd,t,n1,{r0:.06,r1:.6,w:.6,l:1});
  // 朝日を浴びると、体のまわりがほんのり明るくなる
  const g=sm(5.4,6.6,S)*(1-sm(9.6,11,S))*al;if(g>0){dotq(ad([J.x,J.y,J.z],[0,0,1],1.15),0,[1,.90,.66],g*.30,0,1.05);for(let j=0;j<7;j++){const u=(t*.28+j/7)%1,a=noise(j,5)*2*PI;dotq(ad(ad([J.x,J.y,J.z],s.R,Math.cos(a)*.55),[0,0,1],.35+u*1.5),0,[1,.88,.55],g*.9*Math.sin(PI*u),1,.014)}}}
 if(i==4){const W=J.A[3];
  // 着地するたびに、足もとと腕の機器が光る
  if(lv>.05)radio(W,null,t,al*lv,{r0:.05,r1:.34,sp:1.4});for(const f of foot){const g=wt-f[4],n=onPath(rs),w=f[2]?.16:-.16,p=[f[0]-n.dy*w,f[1]+n.dx*w,gz(f[0],f[1])+.08];if(g<.55&&f[3]>.4){spark(p,al*(1-g/.55),0,.9);streak(p,W,g/.32,al*lv,1,.7)}}
  if(n1>0)radio(W,J.hd,t,n1,{r0:.06,r1:.6,w:.6,l:1});{const e=sm(.5,.9,S)*al,z=s.wide?1.5:1.15,c=ad(ad([J.x,J.y,J.z],s.R,s.wide?-.10:0),[0,0,1],s.wide?2.36:2.28);if(e>0){{const B0=ad(c,s.U,-.17*z);face([ad(B0,s.U,-.09),ad(B0,s.R,-.05),ad(B0,s.R,.05)],WH,e*.96,1)};heartC(c,S,t,e,s,z)}
   // 汗と、切れた息
   const h=sm(T0+.4,T0+1.0,S)*(1-sm(6.6,7.2,S))*al;if(h>0){for(let j=0;j<4;j++){const u=(t*1.1+j*.27)%1,p=ad(ad(ad(J.hd,s.R,(j-1.5)*.075*(1+u)),[0,0,1],-.06+.10*u-.75*u*u),J.f,.05),a=h*Math.min(1,(1-u)*4),r=.021;dotq(p,0,LC,a,1,r);face([ad(p,s.R,-r*.8),ad(p,s.R,r*.8),ad(p,s.U,r*2.6)],LC,a,1)}for(let j=0;j<2;j++){const u=(t*1.3+j*.5)%1,p=ad(ad(J.hd,J.f,.20+.30*u),[0,0,1],-.12+.04*u);for(const[x,y,r]of[[0,0,.05],[.05,.03,.038],[-.05,.02,.036]])dotq(ad(ad(p,s.R,x*(.6+u)),s.U,y*(.6+u)),0,WH,h*(1-u)*.95,1,r*(.7+u))}}}
  if(S>T3){const m=Math.floor(rs/1.5);for(let j=m-3;j<m+9;j++)for(const sd of[-1,1]){const S0=j*1.5,e=sm(0,.4,(S-T3-.7)*2.4-(j-m)*.5);if(e<=0||S0<1)continue;const a=onPath(S0),x=a.x-a.dy*1.05*sd,y=a.y+a.dx*1.05*sd,z=gz(x,y)+.09;gdisc([x,y,z],[1,1,.97],al*e*.85,.46);spark([x,y,z+.04],al*e,0,.7)}const c=coachOf();if(c&&c.u>=1)streak(ad([c.J.x,c.J.y,c.J.z],[0,0,1],1.2),W,cyc(1.1)*1.42,al*.8,0,.7)}
  for(let i=1;i<foot.length;i++){const[x,y,sd,gg]=foot[i],n=onPath(rs),w=sd?.16:-.16,z=gz(x,y)+.075,c=[x-n.dy*w,y+n.dx*w,z],e=i/foot.length,L=.13,B=.045;face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[c[0]+n.dx*L*a-n.dy*B*b,c[1]+n.dy*L*a+n.dx*B*b,z]),gg>.35?WH:CG,al*e*.8)}}}
function fx(s,t){FXN[0]=FXN[1]=0;FS=s;if(s.globe||s.D>5200)return;if(s.D>60)town(s,t);
 if(intro===null&&s.D<110&&JM&&act){const f=at==act&&!fl?1:fl?1-sm(20,90,s.D):0;if(f>0){bones(f*.75*lv);props(act,s,t,f)}}
 const u=P.o;g.useProgram(u.p);g.uniformMatrix4fv(u.u.V,false,s.V);g.enable(3042);g.blendFunc(770,771);g.depthMask(false);for(let l=0;l<2;l++)if(FXN[l]){g.bindBuffer(34962,B.fx);g.bufferData(34962,FXB[l].subarray(0,FXN[l]),35048);l?g.disable(2929):g.enable(2929);attr(B.fx,4,5126,32,0,0);attr(B.fx,4,5126,32,16,1);g.drawArrays(4,0,FXN[l]/8)}g.enable(2929);g.depthMask(true);g.disable(3042);g.disableVertexAttribArray(1)}
// 点でできた体。コーチと、体を測る光の帯
function holo(m,s,t,dpr){const put=(J,sc,rv,scan,col,a,pz,fill,pn=1)=>{const b=J.m,C=new Float32Array(24);for(let i=0;i<8;i++)C.set(col,i*3);attr(b.vb,4,5122,20);attr(b.vb,3,5120,20,8,1,true);attr(b.vb,4,5121,20,12,2);attr(b.vb,4,5121,20,16,3,true);g.uniform1f(m.dq,J.Qs?1:0);g.uniform4fv(m['b[0]'],J.M);g.uniform3f(m.o,J.x,J.y,J.z);g.uniform2f(m.yw,J.c,J.s);g.uniform3fv(m['tc[0]'],C);g.uniform1f(m.fz,-999);g.uniform1f(m.scl,sc);g.uniform1f(m.rv,rv);g.uniform1f(m.scan,scan);g.uniform1f(m.pz,pz*dpr);g.enable(3042);g.blendFunc(770,771);g.depthMask(false);
  if(fill){g.bindBuffer(34963,b.ib);g.uniform1f(m.mode,6);g.uniform1f(m.al,a*.95);g.depthMask(true);g.colorMask(false,false,false,false);g.drawElements(4,b.nf,5123,0);g.colorMask(true,true,true,true);g.depthMask(false);g.depthFunc(515);g.drawElements(4,b.nf,5123,0);g.depthFunc(513)}
  g.uniform1f(m.mode,5);g.uniform1f(m.al,a);g.depthFunc(515);g.drawArrays(0,0,Math.floor(b.b.byteLength/20*pn));g.depthFunc(513);g.depthMask(true);g.disable(3042)};
 const near=1-sm(20,60,s.D);if(near<=0||!JM)return;const k=(t*.42)%1.35;if(k<1)put(JM,1,1,mix(.02,1.85,k),[.78,.95,1],near*.5*lv*(at==act||fl?1:0),1.7,0);
 const c=coachOf();if(c){const sc=c.scl<.5||c.cat;put(c.J,c.scl,c.rv,-99,[.10,.60,.86],near*(c.a||(sc?.95:c.rv<1?.9:.85)),c.cat?1.15:sc?.55:1.9,c.rv>.98,c.cat&&c.rv>.98?.13:1)}}

// 手に持つ物と、店や旅先の小物
const holdP=(i,S)=>i==5?S>T0+.3&&S<T4+.1:false;
function caps(i,S,t,lim){const q=loc(i),J=JM,X=[1,0,0],CW_=[1.04,1.04,1.04],Z=[0,0,1],hx=nrm(sub(q(.6,-.8,0),q(0,0,0))),cup=(p,c)=>{const b=ad(p,Z,-.025),T=ad(b,Z,.088),h=(r,z)=>ad(ad(b,hx,r),Z,z);lim(b,T,-.029,.029,.042,.042,c,X,null);lim(ad(T,Z,.0022),ad(T,Z,.003),-.036,.036,.036,.036,[.40,.27,.19],X,null);lim(h(.036,.066),h(.064,.062),.005,.005,.005,.005,c,Z,null);lim(h(.064,.062),h(.060,.030),.005,.005,.005,.005,c,hx,null);lim(h(.060,.030),h(.032,.024),.005,.005,.005,.005,c,Z,null)};
 if(i==1&&HF&&(S<3.2||S>14.65)&&S<90){const p=ad(ad(lp3(HF.A[3],HF.B[3],.5),HF.f,.075),Z,-.03);lim(p,ad(p,Z,.075),-.045,.045,.078,.078,CW_,X,null);lim(ad(p,Z,.066),ad(p,Z,.070),-.068,.068,.068,.068,[.93,.80,.62],X,null)}
 if(i==5){cup(q(.30,-1.99,.835),CW_);cup(q(.78,-1.62,.835),CW_);cup(q(-2.3,.42,.835),CW_);cup(q(-2.05,.60,.835),CW_);for(const[x,y]of[[-3.95,2.75],[3.95,-2.65]])for(let j=0;j<5;j++){const a=j*1.257;lim(q(x,y,.6),q(x+Math.cos(a)*.22,y+Math.sin(a)*.22,1.15+.15*(j%2)),.05,.03,.09,.03,[.80,.87,.92],X,null)}}
 if(i==6){const pk=pickK(S),cur=S<T4?null:pickAt(Math.floor((S-T4)/1.45)),nd=S<T4?0:Math.floor((S-T4)/1.45),it=(p,k,z=1)=>{if(k==1||k==6){const c=k==1?[[.95,.74,.30],[.88,.42,.36]][Math.round(p[0]*7)&1]:[.62,.74,.88];const y=k==1&&z>1?nrm([J.l[0]*.5+J.f[0],J.l[1]*.5+J.f[1],0]):hx;lim(ad(p,Z,-.05*z),ad(p,Z,.075*z),.060*z**.5,.022*z,.060*z**.5,.022*z,c,y,null);for(const e of[-.068,.090])lim(ad(p,Z,e*z),ad(p,Z,(e+.010)*z),-.056*z**.5,.006,.056*z**.5,.006,WH,y,null)}else if(k==3){const y=nrm(sub(q(0,1,0),q(0,0,0)));lim(ad(p,y,-.075),ad(p,y,.05),.010,.010,.027,.027,VG_[1],Z,null);lim(ad(p,y,.075),ad(p,y,.12),.010,.010,.016,.016,VG_[2],Z,null)}else{const r=k==4?.066:k==2?.046:k==5?.044:.050,c=k==4?VG_[2]:k==2?VG_[0]:k==5?[.86,.80,.62]:[.78,.86,.62];lim(p,ad(p,Z,.008),r,r,r*.92,r*.92,c,X,null);if(k==2)lim(ad(p,Z,r*.95),ad(p,Z,r*1.2),.012,.012,.006,.006,VG_[2],X,null)}},snk=S>1.2&&S<T3+.9;
  for(const g of GOODS){let hid=g==pickAt(-1)&&snk;for(let j=0;j<3&&S>=T4;j++)if(g==pickAt(j)&&(j<nd||j==nd&&pk>.32))hid=1;if(!hid)it(q(g[0],g[1],g[2]+(g[3]==1||g[3]==6?.03:g[3]==4?.02:0)),g[3])}
  if(snk)it(ad(ad(J.A[3],J.f,.055),Z,.02),1,1.5);if(cur&&nd<3&&pk>.32&&pk<.86)it(ad(ad(J.A[3],J.f,.07),Z,-.05),cur[3]);
  // かご
  const GR=[.20,.60,.38];  const b=ad(J.B[3],[0,0,1],-.30),n=S<T4?0:Math.min(3,Math.floor((S-T4)/1.45+.14)),f=J.f,l=J.l,C=(x,y,z)=>[b[0]+f[0]*x+l[0]*y,b[1]+f[1]*x+l[1]*y,b[2]+z];for(const z of[0,.09,.18]){const w=.17+z*.25,d=.12+z*.2,P=[[-w,-d],[w,-d],[w,d],[-w,d]];for(let j=0;j<4;j++)lim(C(...P[j],z),C(...P[(j+1)%4],z),.009,.009,.009,.009,GR,[0,0,1],null)}for(let j=0;j<8;j++){const a=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]][j];lim(C(a[0]*.17,a[1]*.12,0),C(a[0]*.215,a[1]*.156,.18),.007,.007,.007,.007,GR,X,null)}lim(C(-.2,0,.18),C(-.03,0,.30),.010,.010,.010,.010,GR,l,null);lim(C(.2,0,.18),C(.03,0,.30),.010,.010,.010,.010,GR,l,null);
  for(let j=0;j<Math.min(6,n);j++){const p=C(-.09+(j%3)*.09,-.05+(j>2?.10:0),.07+(j>2?.05:0));it(p,[2,3,4][j])}}
 if(i==3){cup(q(.62,-2.30,.825),CW_);cup(q(-2.25,1.30,1.088),CW_);cup(q(-1.05,1.72,1.088),CW_);cup(q(3.24,1.40,.42),CW_);const L=[.80,.84,.90],a=q(3.02,2.31,.735),f=nrm(sub(q(0,-1,0),q(0,0,0))),l=nrm(sub(q(1,0,0),q(0,0,0)));lim(ad(a,f,-.10),ad(a,f,.10),-.14,.010,.14,.010,L,l,null);lim(ad(a,f,.11),ad(ad(a,f,.18),[0,0,1],.20),-.14,.008,.14,.008,L,l,null)}
 if(i==7){const u=tripAt(S>90?0:S,t),k=pull(S>90?0:S),h=u[2],P0=u[1],wk=q(P0[0]-Math.cos(h)*.66+Math.sin(h)*.25,P0[1]-Math.sin(h)*.66-Math.cos(h)*.25,.20),pk=q(-.17,.30,.20),b=lp3(pk,wk,k),H=J.B[3],a=nrm(lp3([0,0,1],nrm(sub(H,b)),k)),L=mix(.90,Math.min(1.02,len(sub(H,b))),k),sd=nrm(cross(a,Math.abs(k)>.5?[Math.cos(h),Math.sin(h),0]:[Math.cos(TA0),Math.sin(TA0),0])),c=[.36,.60,.66];lim(b,ad(b,a,.50),-.19,.12,.19,.12,c,sd,b[2]-.07);for(const o of[-.09,.09])lim(ad(ad(b,sd,o),a,.52),ad(ad(b,sd,o),a,L),.009,.009,.009,.009,CLA.p,sd,null);lim(ad(ad(b,sd,-.09),a,L),ad(ad(b,sd,.09),a,L),.013,.013,.013,.013,CLA.p,Math.abs(a[2])>.9?[a[2],0,0]:[0,0,1],null)}}
// ---- 進行。4つの場面と、町の全体をくり返す
let dirty=1,clockT=8,sun0=[...sunA],tn0=null;const RB=[...document.querySelectorAll('.rail button')],LEN=12.4;
const sunEnd=e=>{const d=DAY[e];return{s:[d[0],d[1]],lt:d[2],sd:d[3],bg:d[4]}};
function light_(k,to){const T=sunEnd(to);if(!tn0)tn0={...TN,s:[...sunA]};TN={lt:lp3(tn0.lt,T.lt,k),sd:lp3(tn0.sd,T.sd,k),bg:lp3(tn0.bg,T.bg,k)};const a=[mix(tn0.s[0],T.s[0],k),mix(tn0.s[1],T.s[1],k)],d=Math.abs(a[0]-sunA[0])+Math.abs(a[1]-sunA[1]);if(d>(Q<.9?200:3.2)||(k>=1&&d>.01))setSun(...a);const c=TN.bg.map(v=>Math.round(clamp(v+.012,0,1)*255)).join(',');if(light_.c!=c){light_.c=c;M.style.setProperty('--b',c)}}
function fly(i){if(!fl&&intro===null&&at==i)return;const W=M.clientWidth,wide=W/M.clientHeight>1.1,from=intro!==null||fl?{...cam(clockT,wide)}:null;if(from)from.T=[...from.T];if(i)ep=i;fl={a:intro!==null?{i:0}:fl?fl.a:{i:at},b:{i},s:st,k:0,from,d:2.8};if(from&&from.D>5000)fl.d=4;intro=null;fl.sw=false;tn0=null}
function land(){light_(1,ep);tn0=null;at=fl.b.i;fl=null;st=0}
function next(){const c=fl?fl.b.i:at;fly(!c?ORDER[0]:ep==7?0:ORDER[ORDER.indexOf(ep)+1])}
function step(dt){if(intro!==null){intro+=dt;if(intro>5.4)fly(ORDER[0]);return}
 if(fl){fl.k+=dt/fl.d;light_(sm(.1,.95,fl.k),ep);if(!fl.sw&&(fl.k>=.5||(!fl.a.i&&fl.b.i))){fl.sw=true;if(fl.b.i)enter(fl.b.i)}if(fl.k>=1)land();return}
 st+=dt;if(st>(at?LEN+[0,3.6,0,3.8,0,0,0,0,3.4,1.8][at]:4))next()}
function still(i,s=[4,9.6][+!!i]){intro=null;fl=null;if(i)ep=i;light_(1,ep);tn0=null;at=i;st=0;if(i){enter(i);while(st<s){st+=.033;JM=sim(.033,clockT+st)}}else st=s;dirty=1}
function goTo(i){if(RM)still(i);else fly(i)}
function tap(){if(!RM)return next();if(!at)still(ORDER[0]);else if(st<5)still(at,5.5);else if(st<8)still(at,10.5);else still(ORDER[(ORDER.indexOf(at)+1)%ORDER.length],2)}
RB.forEach((b,i)=>b.onclick=e=>{e.stopPropagation();goTo(ORDER[i])});$('#next').onclick=tap;
let wl=0;const mv=d=>{const n=performance.now();if(n-wl<900)return;wl=n;goTo(ORDER[(ORDER.indexOf(ep)+d+ORDER.length)%ORDER.length])};
M.addEventListener('wheel',e=>{e.preventDefault();if(Math.abs(e.deltaY)>8)mv(e.deltaY>0?1:-1)},{passive:false});
let pd=null,sw=0;M.addEventListener('pointerdown',e=>{pd=[e.clientX,e.clientY];sw=0});M.addEventListener('pointermove',e=>{if(!pd)return;const dx=e.clientX-pd[0],dy=e.clientY-pd[1];if(Math.max(Math.abs(dx),Math.abs(dy))>46){sw=1;mv((Math.abs(dx)>Math.abs(dy)?dx:dy)<0?1:-1);pd=null}});for(const k of['pointerup','pointercancel','pointerleave'])M.addEventListener(k,()=>pd=null);
M.addEventListener('click',e=>{if(sw){e.preventDefault();e.stopPropagation();sw=0}},true);
let Q=1,slow=0,nf=0,lp=0;
function size(){const d=devicePixelRatio||1,W=M.clientWidth,H=M.clientHeight,k=Math.min(2,d)*Q;CV.width=Math.round(W*k);CV.height=Math.round(H*k);$('.v.b').style.height=Math.max(H*.31,$('.bt').offsetHeight*1.2)+'px';dirty=1}
addEventListener('resize',size);
let rs_=-1;function render(t){const s=setup(M.clientWidth,M.clientHeight,t);if(ready)draw(s,t);const e=intro!==null||(!at&&!fl)||(fl&&!fl.b.i)?0:ep;if(e!=rs_){rs_=e;RB.forEach((b,i)=>b.setAttribute('aria-pressed',ORDER[i]==e))}}
function frame(now){requestAnimationFrame(frame);if(document.hidden||(RM&&!dirty)||now-lp<15)return;dirty=0;const gap=now-lp,dt=Math.min(.05,gap/1000);lp=now;if(!RM&&gap<500){slow+=gap;if(++nf==50){if(slow/nf>40&&Q>.55){Q*=.8;size()}slow=nf=0}}
 if(!RM){clockT+=dt;step(dt);if(intro===null&&(at||fl))JM=sim(dt,clockT)}render(clockT)}
size();Promise.all([decode(),men(),cats()]).then(()=>{init();light_(1,ORDER[0]);tn0=null;if(RM)still(ORDER[0]);dirty=1;lp=performance.now();requestAnimationFrame(frame)}).catch(e=>{console.error(e);CV.style.display='none';requestAnimationFrame(frame)});
