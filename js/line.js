/* line.js — 1本の線が、画面を送るたびに形を変えていく。トップページと why.html で使う。
   どの形をどの順に出すかは、HTMLの data-scene(下の shape の番号)で決まる。
   線はcanvasに描き、文章は _src/build.js の lineStory() が出力する。
   日本語と英語の切り替えは js/site.js が window.__renderLine() を呼ぶ。 */
(()=>{
const $=i=>document.getElementById(i),ln=$('line');
if(!ln)return;
const cv=$('lnCanvas'),x=cv.getContext('2d'),kn=$('lnKnob'),ct=$('lnClock'),root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const secs=[...ln.querySelectorAll('.ln-s')],ids=secs.map(s=>+s.dataset.scene),L=secs.length,N=1260,TAU=Math.PI*2;
// 画面とcanvasに出す文章。それ以外の文章は _src/build.js の lineStory() にある
const TX={
ja:{acts:[[0,'もう休む時間です'],[300,'カーテンを開けて|光を浴びる'],[450,'ひと駅手前で降りて|歩く'],[600,'階段を使って|上の階へ行く'],[720,'昼休みに|外を10分歩く'],[840,'遠くのトイレまで|歩く'],[1020,'一駅分、|歩いて帰る'],[1140,'動画を見ながら|足踏みする'],[1260,'本を10分だけ|読む'],[1350,'スマホを置いて|早めに寝る']],
 next:a=>'次の10分は「'+a+'」にしてみてください。',rest:'続きは明日にして、今日は休んでください。',
 day:['起きる','朝ごはん','駅まで歩く','昼ごはん','スマホを見る','運動する','本を読む','眠る'],
 fork:['今日は階段を使う','いつもどおりにする','今日もエスカレーターに乗る'],hill:['1時間走る','30分走る','15分走る','10分歩く','靴をはいて外に出る'],
 grow:['前より楽にできている','急に伸び始める','変わった気がしない','始めたばかり'],today:'今日',later:'10年後',ten:'10分',hour:h=>h+'時',
 why:[['忘れてしまう','歯みがきの後に行う'],['疲れている','5分だけにする'],['時間がない','時間を先に決める'],['成果が見えない','できた日を数える']],
 knob:{1:'今日の時刻',2:'時刻',3:'今日の選択',4:'行動の大きさ',6:'続けた長さ'}},
en:{acts:[[0,'Time to rest'],[300,'Open the curtains|and get some light'],[450,'Get off one stop early|and walk'],[600,'Take the stairs|to the next floor'],[720,'Walk outside for|10 minutes at lunch'],[840,'Walk to the|farther restroom'],[1020,'Walk one stop|of the way home'],[1140,'March in place|while watching a video'],[1260,'Read a book|for 10 minutes'],[1350,'Put the phone down|and go to bed early']],
 next:a=>'For your next 10 minutes, try this: '+a.charAt(0).toLowerCase()+a.slice(1)+'.',rest:'Leave the rest for tomorrow and get some sleep.',
 day:['Wake up','Breakfast','Walk to station','Lunch','Look at phone','Exercise','Read a book','Sleep'],
 fork:['Take the stairs today','Do the same as usual','Take the escalator again'],hill:['Run for an hour','Run for 30 minutes','Run for 15 minutes','Walk for 10 minutes','Put on shoes and step outside'],
 grow:['It feels easier than before','It suddenly starts to grow','Nothing seems to change','Just getting started'],today:'Today',later:'In 10 years',ten:'10 min',hour:h=>h+':00',
 why:[['I forget','Do it after brushing teeth'],['I am tired','Do just 5 minutes'],['I have no time','Set a time beforehand'],['I see no results','Count the days I did it']],
 knob:{1:'Time of today',2:'Time',3:"Today's choice",4:'Size of the action',6:'How long you have kept going'}}};
const lang=()=>root.lang==='en'?'en':'ja',tx=()=>TX[lang()];

const now=new Date();let min=Math.round((now.getHours()*60+now.getMinutes())/10)*10%1440;
const setT=(id,s)=>{const e=$(id);if(e&&e.textContent!==s)e.textContent=s};
const act=()=>tx().acts.filter(a=>a[0]<=min).pop();
// 時刻ごとの画面の色
const sky=[[0,'0d1020'],[4.8,'1a1b38'],[5.1,'f6d3cb'],[7,'fdeee2'],[9.5,'ffffff'],[15,'ffffff'],[17,'fff0da'],[18.4,'ffc9a3'],[18.75,'2d2450'],[21.5,'10132a'],[24,'0d1020']].map(([h,c])=>[h*60,[0,2,4].map(i=>parseInt(c.substr(i,2),16))]);
const lum=c=>{const f=c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const skyAt=t=>{let i=0;while(sky[i+1][0]<t)i++;const[a,p]=sky[i],[b,q]=sky[i+1],k=(t-a)/(b-a);return p.map((v,j)=>v+(q[j]-v)*k)};
let bg=skyAt(min),shown=bg,was='',raw=0,off=0,ink='#15171c',ac='#e8541a';
const paint=()=>{const g=skyAt(min);bg=bg.map((v,i)=>v+(g[i]-v)*(calm?1:.14));shown=bg.map(Math.round);const dark=lum(shown)<.18;ink=dark?'#f6f4ef':'#15171c';ac=dark?'#ff7a3d':'#e2480f';const c=`rgb(${shown})`;if(c!==was){was=c;const r=root.style;r.setProperty('--ln-bg',c);r.setProperty('--ln-ink',ink);r.setProperty('--ln-ac',ac);root.classList.toggle('ln-dark',dark)}};
const label=()=>{const h=Math.floor(min/60),a=act(),sp=lang()==='en'?' ':'';ct.firstChild.textContent=h+':'+String(min%60).padStart(2,'0');ct.lastChild.innerHTML=a[1].replace('|',sp+'<wbr>');setT('lnAct',a[0]?tx().next(a[1].replace('|',sp)):tx().rest)};

let W,H,Hs,CX;
const size=()=>{const d=Math.min(devicePixelRatio||1,2.5);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);CX=W/2;Hs=secs[0].offsetHeight;build()};
// 画面ごとの状態。to は目標値で、毎コマなめらかに近づける
const st={d:.3,a:0,h:1,q:.1,k:[1,1,1,1],b:.13},to={d:.3,a:0,h:1,q:.1,k:[1,1,1,1]},used={};
const M=9;
const spline=(q,n)=>{const o=[];for(let i=0;i<n;i++){const f=i/(n-1)*(q.length-1),k=Math.min(q.length-2,f|0),s=f-k,g=j=>q[cl(j,0,q.length-1)],a=g(k-1),b=g(k),c=g(k+1),d=g(k+2);o.push([0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*s+(2*a[e]-5*b[e]+4*c[e]-d[e])*s*s+(3*b[e]-a[e]-3*c[e]+d[e])*s*s*s)))}return o};
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),NS=N/M;
const front=spline([[.05,-1],[.36,-.93],[.58,-.72],[.65,-.47],[.63,-.3],[.7,-.15],[.85,.04],[.8,.1],[.69,.13],[.74,.21],[.67,.28],[.71,.35],[.63,.43],[.66,.55],[.56,.67],[.3,.7],[.14,.82],[.1,1.02],[.16,1.3]],NS),back=spline([[-.05,-1],[-.36,-.95],[-.6,-.8],[-.75,-.55],[-.78,-.28],[-.7,-.02],[-.55,.2],[-.44,.4],[-.4,.6],[-.4,.8],[-.36,1.02],[-.3,1.3]],NS);
const soft=front.map((p,i)=>{let a=0,b=0,c=0;for(let j=-22;j<=22;j++){const q=front[cl(i+j,0,NS-1)];a+=q[0];b+=q[1];c++}return[a/c,b/c]});
const G=[],base=n=>G[n][0],rad_=n=>G[n][1];
const leap=v=>.05*v+.95/(1+Math.exp(-(v-.7)*19)),bell=v=>Math.exp(-(((v-.5)/.125)**2));
const forkY=(v,a)=>v<.18?0:-a*G[3][1]*((v-.18)/.82)**1.45;
// 横顔。いちばん外側の線が今日で、時刻と行動が並ぶ
const hours=[6,7,8,12,15,18,21,23];
const hr=()=>Math.min(rad_(1)*.9,W*.29),HX=()=>Math.max(18+hr()*.78,CX-hr());
// 今日の線の上で、それぞれの行動がある位置
const spots=hours.map((_,j)=>{const y=-.93+j*(1.95/7);let b=0;for(let l=0;l<NS;l++)if(Math.abs(front[l][1]-y)<Math.abs(front[b][1]-y))b=l;return b/(NS-1)});
const shape=[
 u=>[(u*1.1-.05)*W,base(0)],
 (u,i)=>{const k=Math.min(M-1,i/NS|0),j=i-k*NS,l=k%2?NS-1-j:j,w=k/(M-1),q=w**2.2,f=[0,1].map(e=>soft[l][e]+(front[l][e]-soft[l][e])*q),b=back[l],r=hr();return[HX()+r*(b[0]+(f[0]-b[0])*w),base(1)-r*.15+r*(b[1]+(f[1]-b[1])*w**1.4)]},
 u=>[CX+rad_(2)*Math.sin(u*TAU),base(2)-rad_(2)*Math.cos(u*TAU)],
 u=>{const v=u*1.1-.05;return[v*W,base(3)+forkY(v,st.a)]},
 u=>{const v=u*1.1-.05;return[v*W,base(4)+rad_(4)*.72-rad_(4)*1.5*(.05+.95*st.h)*bell(v)]},
 u=>{const s=u-.5,e=Math.exp(-((s/.24)**2)),r=rad_(5)*.5,k=st.k,q=s*TAU,c=(f,p,g)=>Math.cos(f*q+p)*g;return[(u*1.1-.05)*W-e*s*W*.55*(k[0]+k[1]+k[2]+k[3])/4+e*r*(c(7,.4,k[0]*.95)+c(-12,1.9,k[1]*.75)+c(19,.9,k[2]*.5)+c(-5,2.6,k[3]*.8)),base(5)+e*r*(c(7,1.9,k[0]*.8)+c(-12,.3,k[1]*.7)+c(19,2.5,k[2]*.5)+c(-5,1.2,k[3]*.6))]},
 u=>{const v=u*1.1-.05;return[v*W,base(6)+rad_(6)*.8-rad_(6)*1.6*leap(v)]},
 u=>{const R=rad_(7)*.86,CY=base(7);if(u<.045){const k=u/.045,a=TAU*.61;return[CX+R*Math.sin(a)-R*.36*(1-k),CY-R*Math.cos(a)+R*.24*(1-k)]}const a=TAU*(.61+.93*(u-.045)/.955);return[CX+R*Math.sin(a),CY-R*Math.cos(a)]}];
const S=shape.map(()=>new Float32Array(N*2)),fill=n=>{for(let i=0;i<N;i++){const p=shape[n](i/(N-1),i);S[n][2*i]=p[0];S[n][2*i+1]=p[1]}};
const build=()=>secs.forEach((s,i)=>{const n=ids[i];const[h,b]=s.children,top=h.offsetTop+h.offsetHeight,bot=b.offsetTop;G[n]=[(top+bot)/2,Math.max(56,Math.min(W*.37,(bot-top)/2-20,260))*(n===3?.8:n===2?.88:1)]});
const thick=[2.5,1.7,2.5,2.5,2.5,1.9,2.5,11];
const P=new Float32Array(N*2),D=new Float32Array(N*2),V=new Float32Array(N*2);
let now1=0,ptr=null,pp=null,drag=false,T=0,last=0,pos=0;
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,U=v=>(v+.05)/1.1;
const seg=(i,t)=>{const o=st.k.reduce((a,b)=>a+1-b,0)/4,s=[[.3+.05*Math.sin(t*.5)-.012,.3+.05*Math.sin(t*.5)+.012],[(M-1)/M+.0005,(M-1)/M+.0005+st.d*.999/M],[min/1440-1/288,min/1440+1/288],[0,1],[0,U(st.b)],[0,.04+.96*o],[0,U(st.q)],[0,1]];return s[i]};
const live=dt=>{const g=calm?1:1-Math.exp(-dt*9);
 // まだ触っていない画面は、動かし方の見本をゆっくり見せる
 if(!calm){if(!used[3])to.a=.8*Math.sin(T*.9);if(!used[6]){const c=(T*.13)%1.25;to.q=.1+.84*cl(c)}}
 st.a+=(to.a-st.a)*g;st.h+=(to.h-st.h)*g;st.q+=(to.q-st.q)*g;st.k.forEach((v,j)=>st.k[j]+=(to.k[j]-v)*(calm?1:g*.35));
 if(st.h<.42)st.b=calm?.86:Math.min(.86,st.b+dt*.42);else if(st.b>.52)st.b=st.b<.86&&st.b<.6?.13:.86*(1)&&Math.max(.52,st.b-dt*1.2);else st.b=calm?.2:.13+(.3-.11*st.h)*Math.abs(Math.sin(T*1.5));
  if(!calm&&!used[1])to.d=.02+.98*cl((T*.09)%1.15);st.d+=(to.d-st.d)*g;
 now1=0;spots.forEach((v,j)=>{if(st.d>=v-.03)now1=j});const t=tx();
 setT('lnFork',t.fork[st.a>=.15?0:st.a>=-.15?1:2]);
 setT('lnHill',t.hill[[.8,.6,.42,.18,-9].findIndex(v=>st.h>=v)]);
 setT('lnGrow',t.grow[[.86,.68,.32,-9].findIndex(v=>st.q>=v)])};
const pt=u=>{const f=cl(u)*(N-1),i=Math.min(N-2,f|0),k=f-i;return[P[2*i]*(1-k)+P[2*i+2]*k,P[2*i+1]*(1-k)+P[2*i+3]*k]};
const stroke=(a,b)=>{x.beginPath();let p=pt(a);x.moveTo(p[0],p[1]);for(let i=Math.ceil(cl(a)*(N-1));i<=cl(b)*(N-1);i++)x.lineTo(P[2*i],P[2*i+1]);p=pt(b);x.lineTo(p[0],p[1]);x.stroke()};
const frame=ts=>{
 const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;if(!calm)T+=dt;
 raw=-ln.getBoundingClientRect().top/Hs;const over=raw<L-.08;root.classList.toggle('on-line',over);
 if(raw>L+.05){running=false;bg=skyAt(min);paint();cv.style.visibility='hidden';kn.style.visibility='hidden';ct.style.opacity=0;return}
 // 画面が低いとき(横向きのスマホ)は、1画面を読み終えるまで形を変えず、絵も文章と一緒に送る
 const vh=Math.min(innerHeight,Hs),extra=Hs-vh,n0=cl(Math.floor(raw),0,L-1),into=Math.max(0,raw-n0)*Hs,go=n0===L-1?0:cl((into-extra)/vh);
 pos=n0+go;off=n0===L-1?into:Math.min(into,extra)*(1-go);
 cv.style.visibility='visible';cv.style.transform=off?`translateY(${-off}px)`:'';paint();const i=Math.min(L-2,Math.floor(pos)),f=pos-i,ia=ids[i],ib=ids[i+1],A=S[ia],B=S[ib];
 let pvx=0,pvy=0;if(ptr){if(pp){pvx=cl(ptr[0]-pp[0],-40,40);pvy=cl(ptr[1]-pp[1],-40,40)}pp=ptr.slice()}else pp=null;
 const near=n=>{const k=ids.indexOf(n);return k<0?0:cl(1-Math.abs(pos-k)*2.2)};live(dt);fill(ia);fill(ib);
 const steps=Math.max(1,Math.round(dt*60))*7;
 if(!calm)for(let s=0;s<steps;s++){for(let j=0;j<2*N;j++){const l=j>1?D[j-2]:0,r=j<2*N-2?D[j+2]:0;V[j]=(V[j]+(l+r-2*D[j])*.45-D[j]*.0006)*.9965}for(let j=2;j<2*N-2;j++)V[j]+=(V[j-2]+V[j+2]-2*V[j])*.12;for(let j=0;j<2*N;j++)D[j]+=V[j]}
 for(let j=0;j<N;j++){const u=j/(N-1),k=ease(cl(f*1.45-.45*u)),bx=A[2*j]*(1-k)+B[2*j]*k,by=A[2*j+1]*(1-k)+B[2*j+1]*k;
  if(ptr&&!calm&&(pvx||pvy)){const ax=bx+D[2*j]-ptr[0],ay=by+D[2*j+1]-ptr[1],g=Math.exp(-(ax*ax+ay*ay)/1700)*.95;if(g>.01){D[2*j]+=pvx*g;D[2*j+1]+=pvy*g;V[2*j]*=1-g;V[2*j+1]*=1-g}}
  D[2*j]=cl(D[2*j],-90,90);D[2*j+1]=cl(D[2*j+1],-90,90);
  P[2*j]=bx+D[2*j];P[2*j+1]=by+D[2*j+1]}
 x.clearRect(0,0,W,H);x.lineCap=x.lineJoin='round';const e=ease(f),mx=(a,b)=>a+(b-a)*e,w=mx(thick[ia],thick[ib]);
 const tag=(s,X,Y,al,right)=>{x.globalAlpha=al;x.fillStyle=ink;x.font="500 14px 'Zen Kaku Gothic New',sans-serif";x.textAlign=right?'right':'left';x.fillText(s,X,Y);x.globalAlpha=1};
 const n1=near(1);
 if(n1>.01){const r=hr(),lx=HX()+r*.86+14;x.textBaseline='middle';hours.forEach((o,j)=>{const p=pt((M-1)/M+.0005+spots[j]*.999/M),on=j===now1,ly=base(1)-r*.15+r*(-.93+j*1.95/7);x.globalAlpha=n1*(on?1:.75);x.strokeStyle=x.fillStyle=on?ac:ink;x.lineWidth=on?1.8:1;x.beginPath();x.moveTo(p[0]+5,p[1]);x.lineTo(lx-5,ly);x.stroke();x.font=(on?'700':'500')+" 14px 'Zen Kaku Gothic New',sans-serif";x.textAlign='right';x.fillText(o+':00',lx+36,ly);x.textAlign='left';x.fillText(tx().day[j],lx+44,ly)});x.textBaseline='alphabetic';x.globalAlpha=1}
 const n3=near(3),n6=near(6);
 if(n3>0){x.lineWidth=1.2;x.strokeStyle=ink;x.globalAlpha=n3*.22;for(let g=-4;g<=4;g++){x.beginPath();for(let v=.18;v<=1.03;v+=.03)x.lineTo(v*W,base(3)+forkY(v,g/4));x.stroke()}x.globalAlpha=1;tag(tx().today,W*.18,base(3)+34,n3);tag(tx().later,W-18,base(3)+rad_(3)+26,n3,1)}
 const a=seg(ia,T),b=seg(ib,T),s0=cl(mx(a[0],b[0])),s1=cl(mx(a[1],b[1]));
 x.strokeStyle=ink;x.lineWidth=w;x.globalAlpha=(1-.8*n6)*(1-.5*near(1));stroke(0,1);x.globalAlpha=1;if(near(1)>0){x.globalAlpha=near(1);stroke((M-1)/M+.0005,1);x.globalAlpha=1}
 x.strokeStyle=x.fillStyle=ac;x.lineWidth=w+mx(...[ia,ib].map(n=>[7,2.6,0,2,1.5,1.4,2.5,2.5][n]));stroke(s0,s1);
 const mid=n=>n===0||n===2,at=(n,s)=>mid(n)?(s[0]+s[1])/2:n===3?U(.3):s[1],c0=at(ia,a),c1=at(ib,b),h=pt(mx(c0,c1)),rad=[7,9,0,11,10,7,11,0].reduce((q,r,n)=>q+r*near(n),0);
 const n4=near(4);if(rad>.3){x.beginPath();x.arc(h[0],h[1]-n4*11,rad,0,TAU);x.fill()}
 const n2=near(2);if(n2>0){const cy=base(2),r=rad_(2),at=(m,q)=>{const a=m/1440*TAU;return[CX+q*Math.sin(a),cy-q*Math.cos(a)]};
  x.globalAlpha=n2*.45;x.strokeStyle=ink;x.lineWidth=1;x.lineCap='butt';x.beginPath();for(let j=0;j<144;j++){const g=at(j*10-5,r-1),k=at(j*10-5,r-9);x.moveTo(...g);x.lineTo(...k)}x.stroke();
  x.globalAlpha=n2;x.strokeStyle=ac;x.lineWidth=30;x.beginPath();x.arc(CX,cy,r,(min-5)/1440*TAU-TAU/4,(min+5)/1440*TAU-TAU/4);x.stroke();
  x.textAlign='center';x.textBaseline='middle';x.font="500 14px 'Zen Kaku Gothic New',sans-serif";x.fillStyle=ink;for(const o of[0,6,12,18]){const df=Math.abs((min-o*60+2160)%1440-720);x.globalAlpha=n2*cl((df-50)/40);x.fillText(tx().hour(o),...at(o*60,r+21))}
  x.globalAlpha=n2;x.fillStyle=ac;x.font="700 15px 'Zen Kaku Gothic New',sans-serif";x.fillText(tx().ten,...at(min,r+34+Math.abs(Math.sin(min/1440*TAU))*Math.max(0,x.measureText(tx().ten).width/2-13)));x.textBaseline='alphabetic';x.globalAlpha=1;x.lineCap='round'}
 // 動かせる丸
 const n=ids[Math.round(pos)],k=ctl[n],on=k&&near(n)>.7&&raw<L-.8;kn.style.visibility=on?'visible':'hidden';
 if(k&&near(n)>.05){const p=n===4?pt(.5):h;if(on){kn.style.left=p[0]+'px';kn.style.top=p[1]-off+'px';if(kn.dataset.n!=n){kn.dataset.n=n;kn.setAttribute('aria-label',tx().knob[n])}kn.setAttribute('aria-valuetext',k.text());kn.setAttribute('aria-valuenow',k.now())}
  if(n===4){x.globalAlpha=near(4);x.lineWidth=2.5;x.strokeStyle=ink;x.fillStyle=`rgb(${shown})`;x.beginPath();x.arc(p[0],p[1],13,0,TAU);x.fill();x.stroke();x.beginPath();x.moveTo(p[0]-4,p[1]-1.5);x.lineTo(p[0],p[1]+3);x.lineTo(p[0]+4,p[1]-1.5);x.lineWidth=2;x.stroke();x.globalAlpha=1}
  if(!used[n]&&!calm){const c=(T*.7)%1;x.globalAlpha=near(n)*(1-c)*.7;x.strokeStyle=ac;x.lineWidth=2;x.beginPath();x.arc(p[0],p[1],13+c*26,0,TAU);x.stroke();x.globalAlpha=1}}
 ct.style.opacity=near(2);if(n2>0){ct.style.left=CX+'px';ct.style.top=base(2)-off+'px'}
 secs.forEach((s,n)=>{for(const c of s.children)c.style.opacity=calm?1:cl(1.15-Math.abs(pos-n)*2.4)});
 requestAnimationFrame(frame)};
let running=false;const run=()=>{if(!running){running=true;last=performance.now();requestAnimationFrame(frame)}};
const setP=e=>{if(drag){ptr=null;return}const t=e.touches?e.touches[0]:e;ptr=t?[t.clientX,t.clientY+off]:null},release=()=>ptr=null;
addEventListener('touchstart',setP,{passive:true});addEventListener('touchmove',setP,{passive:true});addEventListener('touchend',release);addEventListener('touchcancel',release);addEventListener('mousemove',setP);document.addEventListener('mouseleave',release);
const wrap=v=>(v+1440)%1440;
const ctl={
1:{text:()=>hours[now1]+':00 '+tx().day[now1],now:()=>Math.round(to.d*100),drag:e=>{let b=0,bd=1e9;const o=(M-1)*NS;for(let l=0;l<NS;l++){const d=(S[1][2*(o+l)]-e.clientX)**2+(S[1][2*(o+l)+1]-e.clientY-off)**2;if(d<bd){bd=d;b=l}}to.d=b/(NS-1)},key:d=>to.d=cl(to.d+d*.06)},
2:{text:()=>ct.textContent,now:()=>min,drag:e=>{const a=(Math.atan2(e.clientX-CX,base(2)-e.clientY-off)/TAU+1)%1;min=Math.round(a*144)%144*10;label()},key:d=>{min=wrap(min+d*10);label()}},
3:{text:()=>$('lnFork').textContent,now:()=>Math.round(to.a*100),drag:e=>to.a=cl((base(3)-e.clientY-off)/22,-1,1),key:d=>to.a=cl(to.a+d*.2,-1,1)},
4:{text:()=>$('lnHill').textContent,now:()=>Math.round(to.h*100),drag:e=>to.h=cl(((base(4)+rad_(4)*.72-e.clientY-off)/(rad_(4)*1.5)-.05)/.95),key:d=>to.h=cl(to.h+d*.1)},
6:{text:()=>$('lnGrow').textContent,now:()=>Math.round(to.q*100),drag:e=>to.q=cl(e.clientX/W,.06,.95),key:d=>to.q=cl(to.q+d*.05,.06,.95)}};
kn.addEventListener('pointerdown',e=>{drag=true;ptr=null;used[kn.dataset.n]=1;kn.setPointerCapture(e.pointerId);kn.style.cursor='grabbing'});
kn.addEventListener('pointermove',e=>{if(drag)ctl[kn.dataset.n]?.drag(e)});const up=()=>{drag=false;kn.style.cursor='grab'};kn.addEventListener('pointerup',up);kn.addEventListener('pointercancel',up);
for(const v of['touchstart','touchmove'])kn.addEventListener(v,e=>{e.stopPropagation();ptr=null},{passive:true});
kn.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d){e.preventDefault();used[kn.dataset.n]=1;ctl[kn.dataset.n].key(d)}});
// 続かない理由のボタン。押すと、ほどき方に変わる
const ch=$('lnWhy'),chips=()=>{if(!ch)return;ch.innerHTML='';tx().why.forEach((v,j)=>{const b=document.createElement('button'),o=!to.k[j];b.type='button';b.dataset.j=j;b.setAttribute('aria-pressed',o);b.textContent=v[+o];ch.appendChild(b)})};
if(ch)ch.onclick=e=>{const b=e.target.closest('button');if(!b)return;const j=+b.dataset.j,o=to.k[j]>0;to.k[j]=o?0:1;b.setAttribute('aria-pressed',o);b.textContent=tx().why[j][+o]};
window.__renderLine=()=>{delete kn.dataset.n;chips();label();size()};

// 画面の途中で止まったら、進んでいた向きの画面へ送る。下のページでは何もしない
let held=false,timer=0,from=scrollY,dir=1;
addEventListener('touchstart',()=>held=true,{passive:true});for(const v of['touchend','touchcancel'])addEventListener(v,e=>{held=e.touches.length>0;later()},{passive:true});
const later=()=>{clearTimeout(timer);timer=setTimeout(()=>{const p=-ln.getBoundingClientRect().top/Hs,f=p-Math.floor(p);if(calm||held||drag||p<0||p>L-1||Hs>innerHeight+40||f<.02||f>.98)return;scrollTo({top:Math.round((dir>0?Math.ceil(p):Math.floor(p))*Hs)+ln.offsetTop,behavior:'smooth'})},160)};
addEventListener('scroll',()=>{if(scrollY!==from)dir=scrollY>from?1:-1;from=scrollY;run();later()},{passive:true});

// スマホのアドレスバーの出入りでは、幅が変わらないので作り直さない
addEventListener('resize',()=>{if(cv.clientWidth===W&&secs[0].offsetHeight===Hs&&cv.clientHeight===H)return;const n=Math.round(pos),inside=raw<L-.5;size();if(inside)scrollTo({top:n*Hs+ln.offsetTop,behavior:'instant'});run()});
chips();label();size();document.fonts?.ready.then(size);
if(!calm&&ids[0]===0)for(let j=0;j<N;j++)D[2*j+1]=-H*.05*Math.exp(-(((j/N-.62)/.045)**2));
run();
})();
