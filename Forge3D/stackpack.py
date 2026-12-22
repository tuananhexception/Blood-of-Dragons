"""Retain exposed texels from every XY layer. Store in slice order for a single GPU point stream."""
from bake import *
import gzip
data=bytearray();defs={};reviews=[]
for group in ['village','frontier','units','forge']:
 for n,s in json.load(open(group+'.json')).items():
  w,d,h=s
  R=2 if group=='forge' or w==249 or n.startswith('pony') else 1
  im=Image.open('strips/'+n+'.png')
  vol=np.asarray(im).reshape(d,h,w,4).transpose(1,0,2,3)
  mask=vol[:,:,:,3]>0
  inner=mask.copy()
  for axis in (0,1,2):inner&=np.roll(mask,1,axis)&np.roll(mask,-1,axis)
  inner[[0,-1]]=False;inner[:,[0,-1]]=False;inner[:,:,[0,-1]]=False
  z,y,x=np.where(mask&~inner)
  rgb=vol[z,y,x,:3]
  defs[n]=[]
  # Thin distant stacks in model space.
  for res in ([1,2,4] if group!='units' else ([1,2] if R==1 else [1,2,3])):
   if res==1:idx=slice(None)
   else:
    _,idx=np.unique((z//res)*65536+(y//res)*256+x//res,return_index=True);idx.sort()
   buf=np.column_stack([x[idx]-w//2+128,y[idx]-d//2+128,z[idx],rgb[idx]]).astype(np.uint8)
   defs[n].append([len(data)//6,len(buf),res/R])
   data.extend(buf.tobytes())
  if n in ('hero_idle','lady_idle','hero_axeidle','lady_axeidle','pony0','pony10','pony16','tree1','gate','lord_idle') or n.startswith(('lady_maul','hero_spin')):
   t=Image.new('RGB',(197,156),'#787280')
   for angle in [.3,1.27]:
    t=Image.new('RGB',(197,156),'#787280')
    pic=render((z,y-d//2,x-w//2,vol[z,y,x]),angle,0,R)[0]
    t.paste(pic,(-62,-31),pic);reviews.append(t)
print(len(data),len(defs))
Path('assets/stacks.gz').write_bytes(gzip.compress(np.frombuffer(data,np.uint8).reshape(-1,6).T.tobytes(),compresslevel=4,mtime=0))
Path('assets/stacks.json').write_text(json.dumps(defs,separators=(',',':')))
sheet=Image.new('RGB',(197*6,156*m.ceil(len(reviews)/6)),'#787280')
for i,t in enumerate(reviews):sheet.paste(t,(i%6*197,i//6*156))
sheet.save('stack-review.png')
