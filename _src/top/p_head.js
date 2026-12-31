const $=s=>document.querySelector(s),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,M=$('main'),CV=$('#c'),PI=Math.PI;
const HL=140.871*PI/180,HB=38.2519*PI/180;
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
// ---- 街のデータを受け取る。詰めたデータは別の処理(p_data.js)で元に戻してある
let ec,flow=[],DY;const NC=121,HC=3600;
function gz(x,y){const u=clamp((x+HC)/(2*HC)*(NC-1),0,NC-1.001),v=clamp((y+HC)/(2*HC)*(NC-1),0,NC-1.001),i=u|0,j=v|0,a=u-i,b=v-j,e=(p,q)=>ec[q*NC+p]/10;return a+b<1?e(i,j)+(e(i+1,j)-e(i,j))*a+(e(i,j+1)-e(i,j))*b:e(i+1,j+1)+(e(i,j+1)-e(i+1,j+1))*(1-a)+(e(i+1,j)-e(i+1,j+1))*(1-b)}
let CPU=null;
function town_(C){ec=C.ec;C.tops=[];const P=C.pos;for(let i=0;i<C.n.length;i++){const a=C.at[i]*6,X=P[a],Y=P[a+1],z1=P[a+2],h=C.h[i],r=j=>[P[a+j*6],P[a+j*6+1]];
  for(const S of SC)if(S.roof&&Math.abs(X/4-S.o[0])<150&&Math.abs(Y/4-S.o[1])<150){let c=false;const px=S.o[0]*4,py=S.o[1]*4,n=C.n[i];for(let a=0,b=n-1;a<n;b=a++){const A=r(a),B=r(b);if((A[1]>py)!=(B[1]>py)&&px<(B[0]-A[0])*(py-A[1])/(B[1]-A[1])+A[0])c=!c}if(c)S.rz=Math.max(S.rz||0,z1/10)}
  if(i%31==0&&h>60&&Math.hypot(X/4-170,Y/4-330)<1100)C.tops.push([X/4,Y/4,z1/10+1])}
 // 人の流れ。実際の道の上に、点を並べて歩かせる(人数や場所は想像)
 const rs=L=>{for(const l of L){const s=[];let t=0;for(let i=0;i<l.length;i++){const p=[l[i][0]/4,l[i][1]/4];if(i)t+=Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1]);s.push([p[0],p[1],gz(p[0],p[1])+1.2,t])}if(t>25&&Math.hypot(s[0][0],s[0][1])<1900)flow.push({s,t,j:Math.random(),d:Math.random()<.5?1:-1})}};rs(C.L0);
 const uv=(lo,la)=>{const c=Math.cos(la),x=c*Math.sin(lo-HL),y=c*Math.cos(lo-HL),z=Math.sin(la);return[x,z*Math.cos(HB)-y*Math.sin(HB),z*Math.sin(HB)+y*Math.cos(HB)]};C.uv=uv;
 CPU=C}
