import sys, subprocess, glob, os
from PIL import Image, ImageDraw
vid, pref, dur = sys.argv[1], sys.argv[2], float(sys.argv[3])
FF=os.path.abspath('node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe')
os.makedirs('out/fr', exist_ok=True)
for f in glob.glob('out/fr/*.png'): os.remove(f)
n=int(dur/0.5)
for i in range(n):
    subprocess.run([FF,'-v','error','-y','-ss',str(i*0.5),'-i',vid,'-frames:v','1','-vf','scale=216:-1',f'out/fr/{i:03d}.png'])
fs=sorted(glob.glob('out/fr/*.png')); w,h=Image.open(fs[0]).size
for s in range(0,len(fs),40):
    g=fs[s:s+40]; im=Image.new('RGB',(w*10,h*((len(g)+9)//10)))
    for i,f in enumerate(g):
        im.paste(Image.open(f),((i%10)*w,(i//10)*h)); ImageDraw.Draw(im).text(((i%10)*w+4,(i//10)*h+4),str((s+i)*0.5),fill='red')
    im.save(f'out/{pref}{s//40}.png')
print(len(fs))
