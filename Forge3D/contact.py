from bake import *
tiles=0
canvas=Image.new("RGB",(17*72,22*72),"#7c848b")
for group in ['village','frontier','units','forge']:
 for n,(w,d,h) in json.load(open(group+'.json')).items():
  R=2 if group=='forge' or w==249 or n.startswith('pony') else 1
  raw=np.asarray(Image.open('strips/'+n+'.png')).reshape(d,h,w,4).transpose(1,0,2,3)
  z,y,x=(raw[:,:,:,3]>0).nonzero()
  im=render((z,y-d//2,x-w//2,raw[z,y,x]),.55,0,R)[0]
  im=im.crop(im.getbbox());im.thumbnail((68,66))
  canvas.paste(im,(tiles%17*72+36-im.width//2,tiles//17*72+36-im.height//2),im)
  tiles+=1
canvas.save('poses.png')
