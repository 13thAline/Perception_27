"""Rebuild public/assets from the original generated PNGs.
Usage (from the project root, needs: pip install pillow numpy):
    python scripts/process_layers.py path/to/Layers
Crop and cloak offsets are tuned to the original image sizes; adjust them if sizes change.
"""
import sys, json, pathlib, shutil, tempfile
import numpy as np
from PIL import Image
S=str(pathlib.Path(sys.argv[1]))+'/'
O=tempfile.mkdtemp()+'/'
def key(n):
    a=np.asarray(Image.open(S+n+'.png').convert('RGB')).astype(np.float32)
    bg=np.median(np.concatenate([a[:6,-60:].reshape(-1,3),a[:60,-6:].reshape(-1,3)]),axis=0)
    ex=a[...,1]-np.maximum(a[...,0],a[...,2])
    al=1-np.clip((ex-12)/(215-12),0,1)
    al[al<0.04]=0; al[al>0.97]=1
    safe=np.maximum(al,0.05)[...,None]
    c=np.where((al[...,None]<1),(a-(1-al[...,None])*bg)/safe,a)
    c=np.clip(c,0,255)
    c[...,1]=np.minimum(c[...,1],np.maximum(c[...,0],c[...,2]))
    c[al==0]=0
    return Image.fromarray(np.dstack([c,al*255]).astype(np.uint8),'RGBA')
def box(im): return im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox()
meta={}
def save(im,n,q=90):
    im.save(O+n+'.webp',quality=q,method=6); meta[n]=im.size
body,cloak=key('samurai-body'),key('samurai-cloak')
a,b=box(body),box(cloak)
u=(min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3]))
save(body.crop(u),'samurai-body'); save(cloak.crop(u),'samurai-cloak'); meta['samurai_offset']=u
for n in ['moon','mountains','pagoda-hill','torii','ridge','maple-branch','grass','lantern']:
    im=key(n); bb=box(im); meta[n+'_bbox']=bb; save(im.crop(bb),n)
lv=key('leaves')
for i,(x,y) in enumerate([(0,0),(627,0),(0,627),(627,627)]):
    q=lv.crop((x,y,x+627,y+627)); q=q.crop(box(q)); q.thumbnail((160,160)); save(q,f'leaf-0{i+1}')
for n,tint in [('clouds-01',(158,146,138)),('clouds-02',(120,110,106))]:
    l=np.asarray(Image.open(S+n+'.png').convert('L')).astype(np.float32)
    al=np.clip((l-4)*1.25,0,255)
    rgb=np.ones(l.shape+(3,))*tint*(0.55+0.45*l[...,None]/255)
    save(Image.fromarray(np.dstack([rgb,al]).astype(np.uint8),'RGBA'),n,85)
save(Image.open(S+'sky.png').convert('RGB'),'sky',88)
b=Image.open(O+'samurai-body.webp').convert('RGBA'); c=Image.open(O+'samurai-cloak.webp').convert('RGBA')
PAD,s,dx,dy=360,1.0,-348,-42
W,H=b.size[0]+PAD,b.size[1]
nb=Image.new('RGBA',(W,H)); nb.paste(b,(PAD,0))
import numpy as np
a=np.asarray(c).astype(np.float32).copy(); a[...,1]=np.minimum(a[...,1],(a[...,0]+a[...,2])/2*1.05); c=Image.fromarray(a.astype(np.uint8),'RGBA')
nc=Image.new('RGBA',(W,H))
c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS)
nc.paste(c,(PAD+dx,dy),c)
nb.save(O+'samurai-body.webp',quality=92,method=6); nc.save(O+'samurai-cloak.webp',quality=92,method=6)

A=pathlib.Path('public/assets')
dest={'background':['sky','moon','mountains'],
 'environment':['grass','clouds-01','clouds-02','maple-branch','pagoda-hill','torii','ridge'],
 'particles':['leaf-01','leaf-02','leaf-03','leaf-04'],'lighting':['lantern']}
for d,names in dest.items():
    (A/d).mkdir(parents=True,exist_ok=True)
    for n in names: shutil.copy(O+n+'.webp',A/d/(n+'.webp'))
(A/'samurai').mkdir(parents=True,exist_ok=True)
shutil.copy(O+'samurai-body.webp',A/'samurai/body.webp')
shutil.copy(O+'samurai-cloak.webp',A/'samurai/cloak.webp')
print('assets written to',A)
