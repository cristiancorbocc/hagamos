import sys,os
from PIL import Image,ImageDraw
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]);L=sorted(x for x in os.listdir(d) if x.endswith('.jpg'));w,h=270,480
m=Image.new('RGB',(c*w,-(-len(L)//c)*(h+14)));D=ImageDraw.Draw(m)
for i,x in enumerate(L):
    X,Y=i%c*w,i//c*(h+14);m.paste(Image.open(d+'/'+x).resize((w,h)),(X,Y+14));D.text((X+3,Y+1),x,fill='white')
m.save(o,quality=86)