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
