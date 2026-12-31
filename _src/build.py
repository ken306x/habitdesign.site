"""habitdesign.site の全ページを作る。

使い方: python3 _src/build.py            サイトのルートに書き出す
        python3 _src/build.py --preview DIR  解析タグを外した確認用を DIR に書き出す
必要なもの: Python 3.9 以上、pip install fonttools brotli
書き方は README.md を参照。
"""
import hashlib,html,json,os,re,shutil,sys
from fontTools import subset
S=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,S)
from seg import J,parts
PRE='--preview' in sys.argv
O=os.path.abspath(sys.argv[sys.argv.index('--preview')+1] if PRE else S+'..')+'/'
BASE='https://habitdesign.site/';GA='G-S73V4YS9JN';DATE='2026-12-31'  # DATE は sitemap の更新日。公開する日に直す
COL=['three-day-monk','design-your-environment','bounce-back','habit-is-a-system','start-small','if-then-planning']
# 元のファイル名 -> 公開するときの場所(前のサイトと同じアドレスを使う)
PATH={'index':'index.html','collaborate':'work-with-us.html','access':'access.html','lab':'ohtalab/index.html','members':'ohtalab/members.html','join':'ohtalab/admissions.html','news':'ohtalab/news.html','publications':'ohtalab/publications.html','profile':'profile.html','read':'column.html',**{'column-'+c:'column/'+c+'.html' for c in COL},**{n:n+'.html' for n in('science','books','apps','case-walking-app','case-izumi','case-matsuri','case-habit-business','myplus10','privacy')}}
rd=lambda p:open(S+p,encoding='utf-8').read()
def wr(p,t):
    os.makedirs(os.path.dirname(O+p),exist_ok=True);open(O+p,'w',encoding='utf-8').write(t)
pub=lambda n,en:('en/' if en else '')+PATH[n]
url=lambda n,en:BASE+re.sub(r'(^|/)index\.html$',r'\1',pub(n,en))

# ---- アクセスの地図 ----
im=lambda k:'{{'+k+'}}'
def svg(cls,img,w,h,P,fs,sw,lab,TT=('仙台駅','泉中央駅','宮城大学 大和キャンパス'),AL='仙台駅から泉中央駅を通って宮城大学へ向かう位置の図'):
    s,z,u=P;c=lambda a,b,k:f'{(a[0]+b[0])/2+k:.0f} {(a[1]+b[1])/2:.0f}'
    d=f'M{s[0]} {s[1]}Q{c(s,z,fs*.9)} {z[0]} {z[1]}Q{c(z,u,fs*.7)} {u[0]} {u[1]}'
    o=f'<svg class="{cls}" viewBox="0 0 {w} {h}" role="img" aria-label="{AL}"><image href="{im(img)}" width="{w}" height="{h}"/>'
    for a,b,q in((sw*5,'#7fd0f5',.35),(sw*2,'#1f9fdc',.9),(sw*.7,'#fff',1)):o+=f'<path d="{d}" fill="none" stroke="{b}" stroke-width="{a:.1f}" stroke-linecap="round" opacity="{q}"/>'
    for (x,y),t,b in zip(P,TT,(0,0,1)):
        r=sw*(3.4 if b else 2.4);o+=f'<circle cx="{x}" cy="{y}" r="{r*2:.1f}" fill="#7fd0f5" opacity=".4"/><circle cx="{x}" cy="{y}" r="{r:.1f}" fill="#fff" stroke="#1583bd" stroke-width="{sw:.1f}"/>'
        o+=f'<text x="{x+lab}" y="{y+fs*.36:.0f}" font-size="{fs*(1.12 if b else 1):.0f}" stroke-width="{fs*.3:.0f}"'+(' font-weight="700"' if b else '')+f'>{t}</text>'
    return o+'</svg>'
MAP=svg('sp','ac2',780,860,[(385,608),(443,437),(372,352)],26,4.4,26)+svg('pc','ac1',1200,560,[(740,387),(783,258),(730,195)],16,2.6,18)
def camp(cls,img,w,h,fs,L,pin,PT='デザイン研究棟 305',PW=10.1,AL='学内の地図。デザイン研究棟は、バス停のある道路と本部棟のあいだにあり、交流棟の向かいに建っている'):
    o=f'<svg class="{cls}" viewBox="0 0 {w} {h}" role="img" aria-label="{AL}"><image href="{im(img)}" width="{w}" height="{h}"/>'
    x,y,tx,ty=pin;o+=f'<path d="M{x} {y}V{ty+fs*.5:.0f}" stroke="#0f4f7d" stroke-width="{fs*.12:.1f}"/><circle cx="{x}" cy="{y}" r="{fs*.26:.1f}" fill="#fff" stroke="#0f4f7d" stroke-width="{fs*.14:.1f}"/><rect x="{tx}" y="{ty-fs*1.35:.0f}" width="{fs*PW:.0f}" height="{fs*1.95:.0f}" rx="3" fill="#16202e"/><text x="{tx+fs*.6:.0f}" y="{ty}" font-size="{fs}" font-weight="700" style="fill:#fff;stroke:none">{PT}</text>'
    for t,x,y in L:o+=f'<text x="{x}" y="{y}" font-size="{fs*.92:.0f}" stroke-width="{fs*.28:.0f}" text-anchor="middle">{t}</text>'
    return o+'</svg>'
CAMP=camp('sp','c2',780,760,27,[('本部棟',125,482),('交流棟',592,300),('体育館',574,168),('池',385,240),('バス停',690,452)],(500,362,350,92))+camp('pc','c1',1200,640,17,[('本部棟',327,412),('交流棟',802,256),('体育館',778,144),('池',600,190),('バス停',936,394)],(722,316,632,66))
ET=dict(TT=('Sendai Station','Izumi-Chuo Station','Miyagi University'),AL='Map from Sendai Station through Izumi-Chuo Station to Miyagi University')
EP=dict(PT='Design Research Bldg. 305',PW=13.6,AL='Campus map. The Design Research Building stands between the road with the bus stop and the Main Building, across from the Exchange Building')
MAPE=svg('sp','ac2',780,860,[(385,608),(443,437),(372,352)],26,4.4,26,**ET)+svg('pc','ac1',1200,560,[(740,387),(783,258),(730,195)],16,2.6,18,**ET)
CAMPE=camp('sp','c2',780,760,27,[('Main Building',125,482),('Exchange Building',592,300),('Gymnasium',574,168),('Pond',385,240),('Bus stop',690,452)],(500,362,350,92),**EP)+camp('pc','c1',1200,640,17,[('Main Building',327,412),('Exchange Building',802,256),('Gymnasium',778,144),('Pond',600,190),('Bus stop',936,394)],(722,316,632,66),**EP)

# ---- 英語 ----
D=json.loads(rd('en_text.json'));KEEP=set(json.loads(rd('en_keep.json')));miss=[]
ECSS='body{line-height:1.7;word-break:normal;overflow-wrap:break-word}h1,h2{line-height:1.4}'
def tr(x,p):
    if x in D:return D[x]
    if x in KEEP:return f'<span lang="ja">{x}</span>'
    if '<' in x:return ''.join(y if y.startswith('<') or not J.search(y) else tr(y.strip(),p) for y in re.split(r'(<[^>]+>)',x))
    miss.append((p,x));return x
def english(p,s):
    s=''.join(tr(a,p) if t else a for a,t in parts(s))
    s=re.sub(r'(alt|aria-label|content)="([^"]*)"',lambda m:m[0] if not J.search(m[2]) else f'{m[1]}="{tr(m[2],p)}"',s)
    s=s.replace('lang="ja"><head>','lang="en"><head>').replace('</style>',ECSS+'</style>',1).replace('{{MAP}}','{{MAPE}}').replace('{{CAMP}}','{{CAMPE}}')
    s=re.sub(r'subject=%E3%80%90%E5%85%B1[^"]*','subject=Research%20collaboration',s)
    return s.replace('"、"+b.value+"。"','", "+b.value+"."').replace('"コピーしました"','"Copied"').replace('"文を長押ししてコピーしてください"','"Press and hold the text to copy it"')
R=[('lang="ja">','lang="en">'),('<title>習慣化デザインラボ | 宮城大学 太田賢研究室','<title>Habit Design Lab | Ken Ohta Lab, Miyagi University'),
('alt="習慣化デザインラボのロゴ"','alt="Habit Design Lab logo"'),('習慣化デザインラボ<br>宮城大学 太田賢研究室','Habit Design Lab<br>Ken Ohta Lab, Miyagi University'),
('デジタルとデータ、<br>デザインで<br class="m">人を動かす。','Moving people<br>with digital, data<br class="m"> and design.'),
('次の様子を見る','See the next scene'),('場面を選ぶ','Choose a scene'),('朝の散歩','A morning walk'),('階段を選ぶ','Taking the stairs'),('家で体を動かす','Exercising at home'),('"仕事"','"Work"'),('カフェで休む','Relaxing in a cafe'),('"勉強"','"Study"'),('買い物"','Shopping"'),('ジョギング"','Jogging"'),('旅行"','Travel"'),
('最近のニュース','Recent news'),('健康づくりのAI研究が論文誌に掲載','Journal paper on AI for health programs'),('LINE「1分習慣」の利用状況を公開','Usage data of a one-minute habit service'),('家電で運動を促す研究を学会で発表','Study on appliances that prompt exercise'),
('共同研究・連携','Collaborate'),('>研究室<','>Lab<'),('>プロフィール<','>Profile<'),('>アクセス<','>Access<'),('>読み物<','>Reading<'),
('地図 ©','Map ©'),('標高 Mapzen, USGS, NOAA　高さの一部は推定。人と部屋の場面はイメージ','Elevation Mapzen, USGS, NOAA. Some heights estimated. Scenes imagined')]
SR='<p class="sr">Each person in the city has a personal e-coach on their phone. It looks like a person when they exercise or travel, and like a cat when they study, work, shop or relax in a cafe. When the e-coach notices that someone has stopped, it works out why on the device and changes how the lights and apps reach out. The person then starts moving again, or takes time to rest.</p>'
def english_top(e):
    for a,b in R:
        if a not in e:miss.append(('top',a))
        e=e.replace(a,b)
    e=re.sub(r'<p class="sr">.*?</p>',lambda m:SR,e).replace('width:23em','width:27em')
    return re.sub(r'(<meta name="description" content=")[^"]*',r'\1The Habit Design Lab is the Ken Ohta Lab at Miyagi University, Japan. We use AI, data and design to study how habits in exercise, study and daily life can last, and we welcome research collaboration.',e)

# ---- 共通 ----
JS="<script>document.addEventListener('click',e=>{const x=e.target.closest('a[href^=\"http\"]');if(x){x.target='_blank';x.rel='noopener'}},true)</script>"
ORG={"@context":"https://schema.org","@type":"Organization","@id":BASE+"#org","name":"習慣化デザインラボ(宮城大学 太田賢研究室)","alternateName":"Habit Design Lab","url":BASE,"logo":BASE+"icon-512.png","parentOrganization":{"@type":"CollegeOrUniversity","name":"宮城大学"},"founder":{"@type":"Person","name":"太田 賢"},"sameAs":["https://researchmap.jp/kenohta"]}
def head(n,en,t,rel):
    title=re.search(r'<title>([^<]*)',t)[1];desc=re.search(r'name="description" content="([^"]*)',t)[1]
    if n!='index':
        full=title+(' | Habit Design Lab' if en else ' | 習慣化デザインラボ');t=t.replace(f'<title>{title}</title>',f'<title>{full}</title>',1)
    else:full=title
    h=f'''
<link rel="canonical" href="{url(n,en)}"><link rel="alternate" hreflang="ja" href="{url(n,0)}"><link rel="alternate" hreflang="en" href="{url(n,1)}"><link rel="alternate" hreflang="x-default" href="{url(n,0)}">
<meta property="og:title" content="{full}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:url" content="{url(n,en)}"><meta property="og:image" content="{BASE}assets/w/og.jpg"><meta property="og:locale" content="{'en_US' if en else 'ja_JP'}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="{rel}favicon.svg"><link rel="alternate icon" href="{rel}favicon.ico" sizes="any"><link rel="apple-touch-icon" href="{rel}apple-touch-icon.png">
<link rel="preload" href="{rel}fonts/{"top" if n=="index" else "zkga"}-regular.woff2" as="font" type="font/woff2" crossorigin>'''
    if n=='index':h+='\n<script type="application/ld+json">'+json.dumps(ORG,ensure_ascii=False)+'</script>'
    if not PRE:
        if n=='index' and not en:h+='\n<meta name="google-site-verification" content="FWq47sLbMTvmD9tqSY7UFsn8VSDOClo7nM-zlh6tIaE">'
        h+=f"\n<script async src=\"https://www.googletagmanager.com/gtag/js?id={GA}\"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag('js',new Date());gtag('config','{GA}',{{anonymize_ip:true}})</script>"
    return t.replace('<style>',h+'\n<style>',1)
def links(n,en,t,rel):
    def f(m):
        if m[1] not in PATH:miss.append((n,'リンク先がありません '+m[1]));return m[0]
        return 'href="'+rel+pub(m[1],en)
    return re.sub(r'href="([a-z0-9-]+)\.html',f,t)

used=set()
# トップの描画と、街、人のデータ。中身が変わると ?v= も変わり、古いファイルと混ざらない
nocom=lambda s:re.sub(r'(?m)^\s*//.*\n','',s)
PK=json.loads(rd('top/pack.json'));LIB=nocom(rd('top/p_codec.js')+rd('top/p_data.js'))
TOP=dict(city=nocom(''.join(rd('top/'+f) for f in('p_head.js','p_man.js','p_cat.js','p_new.js','p_init.js','p_draw.js','p_fx.js','p_ui.js'))),
    town=rd('top/earcut.min.js')+'\n;(()=>{'+LIB+"give('town',city(B64('"+PK['city']+"')))})();\n",
    people='(()=>{'+LIB+"give('people',people(B64('"+PK['people']+"'),"+json.dumps(PK['head'],separators=(',',':'))+"))})();\n")
def page(n,en):
    p=pub(n,en);rel='../'*p.count('/')
    other=lambda c:f'<a {c}href="@@{rel}{pub(n,not en)}" '+('lang="ja" hreflang="ja">日本語</a>' if en else 'lang="en" hreflang="en">English</a>')
    if n=='index':
        t=rd('top/top.html');t=english_top(t) if en else t
        t=t.replace('h1{position:absolute;left:26px','.lang{position:absolute;right:16px;top:max(18px,env(safe-area-inset-top));padding:9px 10px;font-size:12.5px;line-height:1.65;text-decoration:none}h1{position:absolute;left:26px',1).replace('.v.t{height:46%}','.v.t{height:46%}.lang{right:calc(6vw - 10px)}',1)
        t=t.replace('</header>','</header>'+other('class="lang" '),1)
        t=t.replace('{{REL}}',rel).replace('{{LOGO}}','{{logo}}')
        for k,f in(('VC','city'),('VT','town'),('VP','people')):t=t.replace('{{'+k+'}}','' if PRE else '?v='+hashlib.md5(TOP[f].encode()).hexdigest()[:8])
    else:
        t=rd('pages/'+n+'.html');t=english(n,t) if en else t
        t=re.sub(r'(<a href="index.html">[^<]*</a>)</header>',lambda m:'<span class="hr">'+m[1]+other('')+'</span></header>',t)
        t=re.sub(r'<style>\{\{(CSS2?)\}\}',lambda m:f'<link rel="stylesheet" href="{rel}css/font.css"><link rel="stylesheet" href="{rel}css/{"base" if m[1]=="CSS" else "base2"}.css">\n<style>',t,count=1)
        t=t.replace('{{JS}}',JS).replace('{{MAPE}}',MAPE).replace('{{CAMPE}}',CAMPE).replace('{{MAP}}',MAP).replace('{{CAMP}}',CAMP)
    t=head(n,en,links(n,en,t,rel).replace('@@',''),rel)
    def pic(m):used.add(m[1]);return rel+'assets/w/'+m[1]+'.webp'
    t=re.sub(r'\{\{([a-z0-9]+)\}\}',pic,t)
    if en:
        q=re.sub(r'(?s)<span lang="ja">.*?</span>|<a [^>]*lang="ja".*?</a>|<script.*?</script>|href="[^"]*"','',t)
        # 本の一覧は日本語の題名を残す
        for m in J.finditer('' if n=='books' else q):miss.append((n,q[max(0,m.start()-20):m.end()+20]));break
    assert '{{' not in t,(n,re.search(r'\{\{.{20}',t)[0]);wr(p,t);return t

if __name__=='__main__':
    txt=''.join(page(n,en) for en in(0,1) for n in PATH)
    if miss:
        print('英訳かリンクが足りません。en_text.json に足してください:');[print(' ',*x) for x in miss];sys.exit(1)
    os.makedirs(O+'fonts',exist_ok=True);os.makedirs(O+'assets/w',exist_ok=True)
    for k in TOP:wr(f'js/{k}.js',TOP[k])
    wr('css/font.css',"@font-face{font-family:ZR;font-display:swap;src:url(../fonts/zkga-regular.woff2) format('woff2')}@font-face{font-family:ZR;font-weight:700;font-display:swap;src:url(../fonts/zkga-bold.woff2) format('woff2')}\n")
    for c in('base','base2'):wr(f'css/{c}.css',re.sub(r'@font-face\{[^}]*\{\{Z.\}\}[^}]*\}','',rd(f'css/{c}.css'))+'header .hr{display:flex;gap:16px}header .hr a{padding:10px 0;white-space:nowrap}\n')
    ch=set(re.sub(r'(?s)<style>.*?</style>','',txt)+TOP['city'])|{chr(i) for i in range(32,127)}
    # トップは使う文字だけを入れた小さい書体を読む
    vis=''.join(re.sub(r'(?s)<(style|script|title).*?</\1>|<[^>]*>','',open(O+pub('index',en),encoding='utf-8').read()) for en in(0,1));one=set(vis)|{chr(i) for i in range(32,127)}
    for a,b,ch in(('Regular','zkga-regular',ch),('Bold','zkga-bold',ch),('Regular','top-regular',one),('Bold','top-bold',one)):
        o=subset.Options();o.flavor='woff2';f=subset.load_font(S+f'fonts/ZenKakuGothicAntique-{a}.ttf',o);s=subset.Subsetter(o);s.populate(unicodes=[ord(c) for c in ch]);s.subset(f);subset.save_font(f,O+f'fonts/{b}.woff2',o)
    for k in sorted(used):shutil.copyfile(S+f'img/{k}.webp',O+f'assets/w/{k}.webp')
    if os.path.exists(S+'img/og.jpg'):shutil.copyfile(S+'img/og.jpg',O+'assets/w/og.jpg')
    if PRE:
        for f in('favicon.svg','favicon.ico','apple-touch-icon.png'):shutil.copyfile(S+'../'+f,O+f)
    else:wr('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{url(n,en)}</loc><lastmod>{DATE}</lastmod></url>\n' for en in(0,1) for n in PATH)+'</urlset>\n')
    print(len(PATH)*2,'ページを書き出しました',O)
