# Render horizontal strips to a cache of nearest-neighbour azimuth sprites.
import numpy as np, math as m,json,sys
from PIL import Image,ImageFilter
from pathlib import Path
def render(src,yaw,pitch=0,R=1):
 z,y,x,P=src
 a,b=m.cos(yaw),m.sin(yaw)
 if pitch:
  Y=y*m.cos(pitch)+(z-18*R)*m.sin(pitch)
  Z=18*R+(z-18*R)*m.cos(pitch)-y*m.sin(pitch);y=Y;z=Z
 u,v=a*x-b*y,b*x+a*y
 x0=np.rint(u).astype(int);y0=np.rint(v*.75-z).astype(int)
 d=v+z*.75
 # Depth resolve oversampled footprints in a shared buffer. Paint only the nearest voxel.
 w=max(320,2*int(max(abs(u).max()+z.max()*.49,abs(v).max()*.75+z.max())+5));O=w//2
 out=np.zeros((w,w,4),np.uint8)
 order=np.argsort(d) if pitch or R>=2 else slice(None)
 out[y0[order]+O,x0[order]+O]=P[order]
 if R>=2:
  # Outline foreground contours where the depth drops at armour/face/weapon seams.
  depth=np.full((w,w),-500.,np.float32)
  depth[y0[order]+O,x0[order]+O]=d[order]
  near=np.maximum(np.roll(depth,-1,1),np.roll(depth,-1,0))
  near=np.maximum(near,np.maximum(np.roll(depth,1,1),np.roll(depth,1,0)))
  seam=(near-depth>8)&(depth>-500)
  out[seam,:3]=(out[seam,:3]*.39+[14,7,18]).astype(np.uint8)
 # Bridge one-pixel sampling cracks inside solid runs, keep edges sharp.
 both=(out[:,2:,3]>0)&(out[:,:-2,3]>0)&(out[:,1:-1,3]==0)
 out[:,1:-1][both]=out[:,:-2][both]
 im=Image.fromarray(out);mask=im.getchannel('A').filter(ImageFilter.MaxFilter(3))
 result=Image.new('RGBA',im.size,(31,22,43,0));result.putalpha(mask);result.paste(im,(0,0),im)
 sh=np.zeros((w,w,4),np.uint8)
 sx=np.rint(u+z*.49).astype(int)+O;sy=np.rint(.75*v+z*.24).astype(int)+O
 sh[sy,sx]=[39,26,59,98]
 shadow=Image.fromarray(sh).filter(ImageFilter.MaxFilter(3))
 return result,shadow
def load(n,s):
 w,d,h=s[:3]
 im=Image.open('strips/'+n+'.png')
 assert im.size==(w*h,d)
 vol=np.asarray(im).reshape(d,h,w,4).transpose(1,0,2,3)
 mask=vol[:,:,:,3]>0
 if n.startswith(('hero_','lord_')):
  inner=mask.copy()
  for axis in (0,1,2):inner&=np.roll(mask,1,axis)&np.roll(mask,-1,axis)
  mask&=~inner
 z,y,x=np.where(mask)
 return z,y-(d-1)/2,x-(w-1)/2,vol[z,y,x]
def bake(file):
 spec=json.load(open(file+'.json'))
 meta={};frames=[];tests=[]
 for name,shape in spec.items():
  src=load(name,shape)
  count=16 if file=='units' or name.startswith('pony') else (4 if name.startswith(('tree','bamboo','rock','bush')) else 1)
  for i in range(count):
   pitches={'hero_tuck':range(15),'hero_roll':[0,1,2,3,4,5,13,14,15],'hero_split':range(5,15),'hero_plant':range(8,11),'hero_unfold':[0,13,14,15]}
   pitches['hero_dualtuck']=range(16)
   for pitch in pitches.get(name,[0]):
    im,shadow=render(src,i*m.pi/8 if file=='units' or name.startswith('pony') else i*m.pi/2,pitch*m.pi/8,shape[3])
    if i==(12 if name.startswith('hero_') else 0) or (name in ['hero_idle','foe_idle','lord_idle'] and i%2==0):
     t=Image.new('RGB',(228,206),'#867681')
     for pic in [shadow,im]:t.paste(pic,(114-pic.width//2,127-pic.height//2),pic)
     tests.append(t)
    key=f'{name}:{i}:{pitch}'
    for p,k in [(im,key),(shadow,key+'s')]:
     l,t,r,b=p.getbbox()
     frames.append((p.crop((l,t,r,b)),k,l-p.width//2,t-p.height//2))
 W=8128 if file=='units' else 3072
 height=int(sum((f.width+1)*(f.height+1) for f,*_ in frames)*1.12/W)+320
 atlas=Image.new('RGBA',(W,height))
 x=y=h=0
 for f,k,l,t in sorted(frames,key=lambda r:-r[0].height):
  if x+f.width>=W:x=0;y+=h+1;h=0
  atlas.paste(f,(x,y));meta[k]=[x,y,f.width,f.height,l,t]
  x+=f.width+1;h=max(h,f.height)
 print(W,y+h,flush=True)
 assert y+h<=height and y+h<=8192
 if file=='units':atlas.crop((0,0,W,y+h)).save('assets/units.webp',lossless=True,method=1)
 else:atlas.crop((0,0,W,y+h)).save('assets/'+file+'.png')
 json.dump(meta,open('assets/'+file+'.json','w'))
 sheet=Image.new('RGB',(8*228,206*m.ceil(len(tests)/8)),'#acaf73')
 for i,t in enumerate(tests):sheet.paste(t,(i%8*228,i//8*206))
 sheet.save(file+'-review.png')
if __name__=='__main__':bake(sys.argv[1])
