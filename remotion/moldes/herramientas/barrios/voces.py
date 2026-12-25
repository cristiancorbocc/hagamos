import json,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
g=json.load(open('guion.json',encoding='utf8'));e=dict(os.environ,PYTHONIOENCODING='utf8')
solo=sys.argv[1:] or list(g)
def f(k):return k,subprocess.run([sys.executable,'../video-comercial/voz.py',g[k],f'public/doc/w-{k}'],env=dict(e,RATE='+3%' if k=='intro' else '+13%'),capture_output=True,text=True,encoding='utf8')
with ThreadPoolExecutor(4) as x:
  for k,r in x.map(f,solo):print(k,r.stdout.strip()[-60:],r.stderr[-200:])
