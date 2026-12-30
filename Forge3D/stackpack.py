"""Retain exposed texels from every XY layer. Store in slice order for a single GPU point stream."""
from bake import *
import gzip
from hashlib import sha256
unique={}

def lit_surface(mask,z,y,x,albedo,R):
 # Estimate broad normals across neighbouring occupied samples, then quantise
 # the lighting, not the pixels. This keeps painted borders sharp on turns.
 radius=max(2,round(R))
 field=np.pad(mask,radius)
 normal=np.zeros((len(x),3),np.float32)
 for dx,dy,dz in [(1,0,0),(0,1,0),(0,0,1),(1,1,0),(1,-1,0),(1,0,1),
                  (1,0,-1),(0,1,1),(0,1,-1),(1,1,1),(1,1,-1),(1,-1,1),(1,-1,-1)]:
  weight=np.zeros(len(x),np.float32)
  for step in (1,radius):
   u,v,w=dx*step,dy*step,dz*step
   weight+=field[z+radius-w,y+radius-v,x+radius-u]
   weight-=field[z+radius+w,y+radius+v,x+radius+u]
  normal+=weight[:,None]*np.array([dx,dy,dz],np.float32)
 nx,ny,nz=normal.T
 light=(.43*nx+.25*ny+.85*nz)/np.maximum(1,np.sqrt(nx*nx+ny*ny+nz*nz))
 bands=np.digitize(light,[-.52,-.14,.28,.68])
 ramp=np.array([[.64,.68,.81],[.81,.84,.93],[.98,.98,1],[1.10,1.075,1.03],[1.21,1.16,1.08]])
 return np.clip(albedo*ramp[bands]+np.maximum(0,bands-2)[:,None]*3,0,255).astype(np.uint8)

data=bytearray();defs={};reviews=[]
for group in ['village','frontier','units','forge','highlands','legends','armory','dragon']:
 for n,s in json.load(open(group+'.json')).items():
  w,d,h,R=s
  assert w<=255 and d<=255 and h<=256 and w%2 and d%2 and R>0,(n,s)
  key=(*s,sha256(Path('strips/'+n+'.png').read_bytes()).digest())
  if key in unique:
   defs[n]=unique[key];continue
  im=Image.open('strips/'+n+'.png')
  assert im.size==(w*h,d) and im.mode=="RGBA",n
  vol=np.asarray(im).reshape(d,h,w,4).transpose(1,0,2,3)
  mask=vol[:,:,:,3]>0
  inner=mask.copy()
  for axis in (0,1,2):inner&=np.roll(mask,1,axis)&np.roll(mask,-1,axis)
  inner[[0,-1]]=False;inner[:,[0,-1]]=False;inner[:,:,[0,-1]]=False
  z,y,x=np.where(mask&~inner)
  rgb=vol[z,y,x,:3]
  if not n.startswith(('blaze','wake','flare','spark','dust','crystal','moonWave','buddha','petal','comet','aegis')):
   rgb=lit_surface(mask,z,y,x,rgb,R)
  unique[key]=defs[n]=[]
  # Thin distant stacks in model space.
  for res in ([1,2,4] if group in ('units','forge','legends','armory','dragon') or n.startswith('pony') else [1,3,6]):
   if res==1:idx=slice(None)
   else:
    _,idx=np.unique((z//res)*65536+(y//res)*256+x//res,return_index=True);idx.sort()
   buf=np.column_stack([x[idx]-w//2+128,y[idx]-d//2+128,z[idx],rgb[idx]]).astype(np.uint8)
   defs[n].append([len(data)//6,len(buf),res/R])
   data.extend(buf.tobytes())
  if n in ('hero_idle','lady_idle','foe_idle','bow_idle','lord_idle','pony2','pony16','hero_skim','lady_maul2','hero_spin2','hero_axeidle') or group!='units' and not n.startswith(('pony','blaze')):
   for angle in ([.36,1.47,3.7] if group=='units' or n=='pony2' else [.6]):
    t=Image.new('RGB',(186,155),'#817989')
    pic=render((z,y-d//2,x-w//2,np.column_stack([rgb,vol[z,y,x,3]])),angle,0,R)[0]
    pic=pic.crop(pic.getbbox());pic.thumbnail((182,149),Image.Resampling.NEAREST)
    t.paste(pic,((186-pic.width)//2,(155-pic.height)//2),pic);reviews.append(t)
print(len(data),len(defs))
Path('assets/stacks.gz').write_bytes(gzip.compress(np.frombuffer(data,np.uint8).reshape(-1,6).T.tobytes(),compresslevel=4,mtime=0))
Path('assets/stacks.json').write_text(json.dumps(defs,separators=(',',':')))
sheet=Image.new('RGB',(186*6,155*m.ceil(len(reviews)/6)),'#787280')
for i,t in enumerate(reviews):sheet.paste(t,(i%6*186,i//6*155))
sheet.save('stack-review.png')
