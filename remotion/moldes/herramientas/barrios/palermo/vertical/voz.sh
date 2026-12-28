for k in dig dtt; do T=$(python -X utf8 -c "import json,sys;sys.stdout.reconfigure(encoding='utf8');print(json.load(open('guion.json',encoding='utf8'))['$k'],end='')"); RATE=${RATE:-+4%} python -X utf8 ../video-comercial/voz.py "$T" public/doc/w-$k & done; wait; python -X utf8 puntuar.py; python -X utf8 -c "
import json
for k in('dig','dtt'):
    w=json.load(open(f'public/doc/w-{k}.json',encoding='utf8'));print(k,round(w[-1]['t']+w[-1]['d'],1),' '.join(p['w'] for p in w)[-90:])"
