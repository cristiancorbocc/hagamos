import re,json,unicodedata
s=open('src/Doc5.tsx',encoding='utf8').read()
n=lambda w:re.sub('[^a-z0-9 ]','',''.join(c for c in unicodedata.normalize('NFD',w.lower()) if not unicodedata.combining(c)))
M={'donde':'donde','intro':'intro'}
c=set(re.findall(r"\b(?:en|T|N)\('(\w+)', '([^']+)'(?:, (\d))?\)",s))|{(a,b,k) for a,b,k in re.findall(r"\bT\('(\w+)', '([^']+)', '\w+'(?:, \{[^}]*\})?(?:, (\d))?\)",s)}|{(a,b,'') for a,b in re.findall(r"\bN\('(\w+)', '([^']+)'",s)}
c|={(k,w,'') for k,w in re.findall(r"k: '(p\d)'.*?w: '(\w+)'",s)}
for k,w,q in sorted(c):
    v=json.load(open(f'public/doc/w-{k}.json',encoding='utf8'));r=[x for x in v if (n(x['w'])==n(w) if len(w)<=3 else n(x['w']).startswith(n(w)))]
    if len(r)<int(q or 1):print('FALTA',k,w,q)
    elif len(r)>1 and not q or (r and n(r[int(q or 1)-1]['w'])!=n(w)):print(k,w,q,'->',[x['w']+'@%.1f'%x['t'] for x in r])
