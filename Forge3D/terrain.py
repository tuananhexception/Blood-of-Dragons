"""Original pixel terrain and inlaid drum plaza."""
import random as r, math as m
from PIL import Image,ImageDraw
import numpy as np
r.seed(560);np.random.seed(27)
X,Y=620,435
w,h=2*X,2*Y
def noise(size):
 return np.asarray(Image.fromarray(np.random.randint(0,255,(h//size,w//size),np.uint8)).resize((w,h),Image.Resampling.BILINEAR),float)/128-1
def tint(c,b):
 return tuple(max(0,min(255,int(a+b))) for a in c)
def ellipse(x,y,b,c,l=0):
 g.ellipse((X+x-b,Y+y-b*.75,X+x+b,Y+y+b*.75),outline=c if l else None,fill=None if l else c,width=l or 1)
def pt(a,b):
 return X+round(b*m.sin(a)),Y+round(b*.75*m.cos(a))
def ring(b,col,n):
 for i in range(n):
  a=i*m.tau/n;d=m.pi/n
  g.polygon([pt(a-d,b-2),pt(a,b+2),pt(a+d,b-2)],fill=col)
for town in [True,False]:
 f=noise(45)*.7+noise(16)*.5+noise(4)*.34+noise(1)*.2
 img=Image.new('RGB',(w,h),'#282b32');g=ImageDraw.Draw(img)
 if town:
  for y in range(0,h,11):
   for x in range(-(y//11%2)*12,w,24):
    n=r.randint(-7,6)
    g.rectangle((x,y,x+22,y+9),tint((69,68,73),n))
    g.line((x+1,y,x+21,y),tint((91,89,91),n))
    g.line((x,y+1,x,y+8),tint((79,76,78),n))
    for j in range(4):
     u=x+r.randint(1,16);v=y+r.randint(2,8)
     g.line((u,v,u+r.randint(1,6),v),tint((78,74,74),n+j*2))
  for s in [-1,1]:
   for k,col in [(0,'#21212d'),(2,'#998055'),(5,'#39303d'),(8,'#86734f')]:
    x=X+s*(64+k)
    g.line((x,0,x,h),col,2)
    y=Y+s*(48+k)
    g.line((0,y,w,y),col,2)
  for b,c in [(84,'#211f2a'),(82,'#ad8050'),(80,'#553e39'),(77,'#88633e'),(74,'#35303a'),(65,'#856342'),(62,'#3b3539'),(57,'#73573f'),(55,'#423639'),(40,'#8d663f'),(38,'#392f33'),(33,'#a2794b'),(30,'#4d3633')]:ellipse(0,0,b,c)
  ring(70,'#ad8050',56);ring(48,'#735438',36)
  for i in range(18):
   a=m.tau*i/18
   g.line([pt(a,42),pt(a,54)],'#b3814e',1)
  g.polygon([pt(i*m.pi/14,13 if i%2 else 29) for i in range(28)],fill='#c38d48')
  ellipse(0,0,10,'#5a3d34');ellipse(0,0,7,'#b18d59')
  ar=np.array(img,dtype=float)+f[:,:,None]*11
  yy,xx=np.indices((h,w))
  for p,q in [(-149,-30),(149,-30),(-149,68),(149,68),(-60,-70),(60,-70),(-76,50),(76,50),(0,0)]:
   glow=np.exp(-((xx-X-p)**2+1.65*(yy-Y-q)**2)/(53**2))
   ar+=glow[:,:,None]*[73,35,9]
 else:
  ar=np.array([113,75,57])+f[:,:,None]*[24,22,21]
  img=Image.fromarray(np.clip(ar,0,255).astype('uint8'));g=ImageDraw.Draw(img)
  for j in range(18000):
   x=r.randrange(w);y=r.randrange(h)
   if f[y,x]<-.5:
    for k in range(3):g.line((x+k,y,x+k+r.randint(-2,3),y-r.randint(2,6)),r.choice(['#695235','#3f4033','#554231']))
   else:g.line((x,y,x+r.randrange(1,6),y),r.choice(['#845940','#563a34','#906244','#ac7652']))
  for j in range(260):
   x=r.randrange(w);y=r.randrange(h)
   for k in range(6):
    a=x+r.randint(-12,12);b=y+r.randint(-8,8)
    g.ellipse((a,b,a+r.randint(1,9),b+r.randint(1,4)),fill=r.choice(['#543734','#754538','#48232b','#613133']))
   if j%3==0:g.line((x-6,y-3,x+9,y+5),'#301e27',2);g.line((x+5,y,x+10,y+4),'#ae8a5a')
  for s in [-1,1]:
   for j in [0,1,45,47]:
    for k in range(-350,351,4):
     x=X+s*(116+j+round(18*m.sin(k/68)));y=Y+k
     g.line((x,y,x+2,y+3),'#543932',2)
  ar=np.asarray(img)
 Image.fromarray(np.clip(ar,0,255).astype('uint8')).quantize(96).save('assets/'+('town' if town else 'field')+'.png')
