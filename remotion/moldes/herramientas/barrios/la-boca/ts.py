# python ts.py bloque:seg ... -> segundos absolutos
import json,sys
A=dict(intro=.25,donde=.6,h1=1.45,h2=.7,h3=1.45,h4=1.45,h5=1.45,p1=1.2,p2=.5,p3=.5,p4=.5,p5=.5,remate=.6,cierre=1.2);I={};f=0
for k,a in A.items():
    w=json.load(open(f'public/doc/w-{k}.json',encoding='utf8'));I[k]=f+a;f=I[k]+w[-1]['t']+w[-1]['d']
print(*[f"{I[x.split(':')[0]]+float(x.split(':')[1]):.2f}" for x in sys.argv[1:]] or [I,f+2.7])
