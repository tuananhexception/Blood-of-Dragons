"""Use the packed, shaded slices at full detail for every portrait in the atlas."""
from bake import render,Image,np,json,m,Path
import gzip
stacks=json.loads(Path('assets/stacks.json').read_text())
buf=np.frombuffer(gzip.decompress(Path('assets/stacks.gz').read_bytes()),np.uint8).reshape(6,-1).T
spec=json.load(open('armory.json'))
weapons=['claymore','waraxe','halberd','katana','naginata','sai']
armor=lambda a:[p+str(a+t) for p in ['crown','chest','skirt'] for t in (1,2,3)]
icons=['jian','mace','crossbow','lance','twinblade','saber']+armor(0)+weapons+armor(3)+armor(6)
icons+=['potion','cache','pony0','crystal','aegis','comet','blaze3','moonWave','buddha']
allNames=icons+[n for n in spec if n not in icons]
sheet=Image.new('RGBA',(768,96*m.ceil(len(allNames)/8)))
for i,n in enumerate(allNames):
 start,count,res=stacks[n][0]
 x,y,z,r,g,b=buf[start:start+count].astype(np.int32).T
 pixels=np.column_stack((r,g,b,np.full(count,255))).astype(np.uint8)
 blade=n in icons[:6]+weapons or n=='comet'
 yaw=-2.34 if blade else -.92 if n=='pony0' else .23
 pic=render((z,y-128,x-128,pixels),yaw,0 if blade else -.45,1/res)[0]
 pic=pic.crop(pic.getbbox());ratio=92/max(pic.size)
 pic=pic.resize(tuple(round(k*ratio) for k in pic.size),Image.Resampling.NEAREST)
 sheet.alpha_composite(pic,(96*(i%8)+48-pic.width//2,96*(i//8)+48-pic.height//2))
sheet.crop((0,0,768,576)).save('assets/crests.png')
bg=Image.new('RGB',sheet.size,'#242339');bg.paste(sheet,(0,0),sheet);bg.save('armory-review.png')
