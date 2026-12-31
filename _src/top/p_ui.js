// ---- 進行。4つの場面と、町の全体をくり返す
let dirty=1,clockT=8,sun0=[...sunA],tn0=null;const RB=[...document.querySelectorAll('.rail button')],LEN=12.4;
const sunEnd=e=>{const d=DAY[e];return{s:[d[0],d[1]],lt:d[2],sd:d[3],bg:d[4]}};
function light_(k,to){const T=sunEnd(to);if(!tn0)tn0={...TN,s:[...sunA]};TN={lt:lp3(tn0.lt,T.lt,k),sd:lp3(tn0.sd,T.sd,k),bg:lp3(tn0.bg,T.bg,k)};const a=[mix(tn0.s[0],T.s[0],k),mix(tn0.s[1],T.s[1],k)],d=Math.abs(a[0]-sunA[0])+Math.abs(a[1]-sunA[1]);if(d>(Q<.9?200:3.2)||(k>=1&&d>.01))setSun(...a);const c=TN.bg.map(v=>Math.round(clamp(v+.012,0,1)*255)).join(',');if(light_.c!=c){light_.c=c;M.style.setProperty('--b',c)}}
function fly(i){if(i&&!HERE){want=i;return}want=0;if(!fl&&intro===null&&at==i)return;const W=M.clientWidth,wide=W/M.clientHeight>1.1,from=intro!==null||fl?{...cam(clockT,wide)}:null;if(from)from.T=[...from.T];if(i)ep=i;fl={a:intro!==null?{i:0}:fl?fl.a:{i:at},b:{i},s:st,k:0,from,d:2.8};if(from&&from.D>5000)fl.d=4;intro=null;fl.sw=false;tn0=null}
function land(){light_(1,ep);tn0=null;at=fl.b.i;fl=null;st=0}
function next(){const c=fl?fl.b.i:at;fly(!c?ORDER[0]:ep==7?0:ORDER[ORDER.indexOf(ep)+1])}
function step(dt){if(intro!==null){intro+=dt;if(intro>5.4){intro=5.4;fly(want||ORDER[0])}return}
 if(fl){fl.k+=dt/fl.d;light_(sm(.1,.95,fl.k),ep);if(!fl.sw&&(fl.k>=.5||(!fl.a.i&&fl.b.i))){fl.sw=true;if(fl.b.i)enter(fl.b.i)}if(fl.k>=1)land();return}
 st+=dt;if(st>(at?LEN+[0,3.6,0,3.8,0,0,0,0,3.4,1.8][at]:4))next()}
function still(i,s=[4,9.6][+!!i]){if(i&&!HERE){want=i;return}want=0;intro=null;fl=null;if(i)ep=i;light_(1,ep);tn0=null;at=i;st=0;if(i){enter(i);while(st<s){st+=.033;JM=sim(.033,clockT+st)}}else st=s;dirty=1}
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
size();try{prep()}catch(e){console.error(e);g=null}
CITY.then(C=>{town_(C);if(!g)throw Error('WebGL');init();light_(1,ORDER[0]);tn0=null;if(RM)still(0);dirty=1;lp=performance.now();requestAnimationFrame(frame);
 return PEOPLE.then(D=>{men(D.men);CAT.push(...D.cat);people();HERE=true;if(RM)still(want||ORDER[0]);else if(want)fly(want)})}).catch(e=>{console.error(e);if(!CPU||!g){CV.style.display='none'}});
