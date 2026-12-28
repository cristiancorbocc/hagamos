import re
d=open('../youtube-02-gratis/src/Doc3.tsx',encoding='utf8').read()
def bloque(nombre):
    m=re.search(r'(/\*\*[^\n]*\*/\n)?const '+nombre+r'\b.*?\n(\};|\);|\}\)\(\);)\n',d,re.S);assert m,nombre
    return m.group(0)
partes=[bloque(n) for n in ['credito','Rodillo','Tomas','Credito']]
act=re.search(r'const activo = .*\n',d).group(0);fmt=re.search(r'const fmt = .*\n',d).group(0)
resto=[bloque(n) for n in ['Numero','Lista','Sello','Cierre','FRASES','Subtitulos']]
cab=open('partes/cabeza.tsx',encoding='utf8').read()
s=act+'\n'.join(partes)+fmt+'\n'.join(resto)
s=s.replace('x.borrosa || t > INICIO.cierre','x.borrosa || t < INICIO.donde || t > INICIO.cierre').replace('DOC3_FIN','DOC5_FIN').replace('Más planes gratis en','Más planes en Palermo').replace('buenos|san|','buenos|san|la|casa|mas|dos|que|hay|barrio|')
open('src/Doc5.tsx','w',encoding='utf8',newline='\n').write(cab.replace('/*ESCENAS*/','')+'\n'+s+'\n'+open('partes/escenas.tsx',encoding='utf8').read()+'\n'+open('partes/cola.tsx',encoding='utf8').read())
