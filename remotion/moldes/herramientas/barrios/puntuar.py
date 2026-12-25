# separa palabras pegadas y repone la puntuación del guion en los tiempos de la voz
import json,re
g=json.load(open('guion.json',encoding='utf8'))
import sys
for b,txt in [(k,g[k]) for k in sys.argv[1:]]:
    f=f'public/doc/w-{b}.json';v=json.load(open(f,encoding='utf8'));o=[]
    for p in v:
        ws=p['w'].split(' ');tot=sum(len(w)+1 for w in ws);t=p['t']
        for w in ws:
            d=p['d']*(len(w)+1)/tot;o.append({'t':round(t,3),'d':round(d,3),'w':w});t+=d
    i=0;ini=[];tl=txt.lower()
    for p in o:
        w=re.sub(r'[.,:;?!¿¡]+','',p['w']);j=tl.find(w.lower(),i);assert j>=0,(b,w);ini.append((j,j+len(w)));i=j+len(w)
    for p,(a,c) in zip(o,ini):
        while a>0 and txt[a-1] in '¿¡':a-=1
        while c<len(txt) and txt[c] in '.,:;?!':c+=1
        p['w']=txt[a:c]
    assert ' '.join(p['w'] for p in o)==txt,(b,' '.join(p['w'] for p in o))
    json.dump(o,open(f,'w',encoding='utf8'),ensure_ascii=False)
print('ok')
