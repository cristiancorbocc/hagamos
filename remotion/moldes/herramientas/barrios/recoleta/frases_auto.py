"""Arma frases.json para los bloques pedidos: ritmo, tono y pausa cambian en cada frase. python frases_auto.py base bloque..."""
import json,os,sys
sys.path.insert(0,'../video-comercial');import voz
b=int(sys.argv[1]);g=json.load(open('guion.json'));F=json.load(open('frases.json')) if os.path.exists('frases.json') else {}
for k in sys.argv[2:]:
    L=voz.frases(g[k]);o=[]
    for i,(t,tipo) in enumerate(L):
        n=len(t.split());sig=len(L[i+1][0].split()) if i+1<len(L) else 0
        r=b+[-2,2,0,3,-1][i%5]-(2 if n<=4 else 0);p=[2,-2,4,-3,0][(i+len(k))%5]
        o.append([t,r,p,.9 if tipo=='pregunta' else .3 if n<=3 else .38 if sig and sig<=4 else [.5,.4,.58,.45][i%4]])
    F[k]=o
json.dump(F,open('frases.json','w'),ensure_ascii=False,indent=1)
