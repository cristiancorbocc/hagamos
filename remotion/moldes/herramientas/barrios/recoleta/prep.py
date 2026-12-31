# crudas -> public/doc (máx 2560 de ancho); lo que falta queda gris para probar. creditos -> public/doc
import glob,os,re,json
from PIL import Image,ImageOps
Image.MAX_IMAGE_PIXELS=None
for p in glob.glob('crudas/*.jpg'):
    o='public/doc/'+os.path.basename(p)
    if os.path.exists(o) and os.path.getmtime(o)>=os.path.getmtime(p) and Image.open(o).size!=(192,108): continue
    m=ImageOps.exif_transpose(Image.open(p)).convert('RGB');m.thumbnail((2560,3840));m.save(o,quality=90)
s=open('src/Doc6.tsx',encoding='utf8').read()
u=set(re.findall(r"T\('\w+', '[^']+', '(\w+)'",s))|set(re.findall(r"src: '(\w+)'",s))|set(re.findall(r'Marco src="(\w+)"',s))
f=[k for k in sorted(u) if not os.path.exists(f'crudas/{k}.jpg')]
for k in f: Image.new('RGB',(192,108),'#777').save(f'public/doc/{k}.jpg')
c=json.load(open('creditos.json',encoding='utf8'))
for v in c.values():
    v['autor']=re.sub(r'^Taken by the uploader, w:es:Usuario:','',v.get('autor') or '')
    v['autor']=re.sub(r'\s+',' ',re.sub(r'\s+from .*$','',v['autor'].replace('Unknown authorUnknown author','autor desconocido').replace('Photographer of ',''))).strip() # Barcex
json.dump(c,open('public/doc/creditos.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print('usa',len(u),'faltan',f,'sin credito',[k for k in u if k not in c])
