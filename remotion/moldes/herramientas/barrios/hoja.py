import glob,os,sys,math
from PIL import Image,ImageDraw
f=sorted(glob.glob(sys.argv[1]+'/*.jpg'));C=int(sys.argv[3]) if len(sys.argv)>3 else 4;W=2000//C;H=W*9//16
f=f[int(sys.argv[4]):int(sys.argv[5])] if len(sys.argv)>5 else f
o=Image.new('RGB',(W*C,(H+12)*math.ceil(len(f)/C)));d=ImageDraw.Draw(o)
for i,p in enumerate(f):
    x,y=i%C*W,i//C*(H+12);o.paste(Image.open(p).resize((W,H)),(x,y+12));d.text((x+2,y),os.path.basename(p),fill='white')
o.save(sys.argv[2],quality=85)
