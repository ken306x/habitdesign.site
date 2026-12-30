import re,json
J=re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')
ORDER=['collaborate','access','lab','profile','read','members','join','science','books','apps','case-walking-app','case-izumi','case-matsuri','case-habit-business','myplus10','privacy','column-three-day-monk','column-design-your-environment','column-bounce-back','column-habit-is-a-system','column-start-small','column-if-then-planning','publications','news']
nz=lambda x:re.sub(r'\s+|\u3000|&nbsp;|\u2060','',re.sub(r'<[^>]+>','',x)).replace('（','(').replace('）',')')
INL=r'</?(?:a|br|strong|em)\b[^>]*>'
def parts(s):
    """(文字列, 訳す対象か) の列に分ける"""
    out=[]
    for m in re.finditer(r'(?s)<style>.*?</style>|<script>.*?</script>|(?:'+INL+r'|[^<])+|<[^>]+>',s):
        x=m[0]
        if x.startswith('<') and not re.match(INL,x):out.append((x,0));continue
        if x.startswith(('<style','<script')):out.append((x,0));continue
        rest=re.sub(r'(?s)<a\b[^>]*>.*?</a>','',x)
        if J.search(re.sub('<[^>]+>','',rest)) and re.search(INL,x):
            a=re.match(r'\s*',x)[0];b=re.search(r'\s*$',x)[0];out+= [(a,0),(x.strip(),1),(b,0)]
        else:
            for y in re.split(r'(<[^>]+>)',x):
                if y.startswith('<') or not J.search(y):out.append((y,0))
                else:a=re.match(r'\s*',y)[0];b=re.search(r'\s*$',y)[0];out+=[(a,0),(y.strip(),1),(b,0)]
    return out
