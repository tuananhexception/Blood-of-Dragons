from PIL import Image,ImageDraw
import math as m,random as r
r.seed(18)
W,H=3072,512
im=Image.new('RGB',(W,H))
d=ImageDraw.Draw(im)
def grad(i,p):
 i=max(0,min(i,len(p)-1.001))
 a=p[int(i)];b=p[int(i)+1]
 return tuple(int(x+(y-x)*(i%1)) for x,y in zip(a,b))
for i in range(H):
 c=grad(i/100,[(37,63,103),(76,135,168),(246,178,129),(255,219,161),(242,178,127),(216,153,115)])
 d.line((0,i,W,i),c)
for j in range(95):
 x=r.randrange(W);y=r.randrange(78,240)
 c=grad((y+18)/100,[(50,70,124),(120,155,184),(255,196,147),(255,225,180)])
 for i in range(10):
  a=x+r.randint(-55,55);w=r.randrange(12,58)
  d.ellipse((a-w,y-r.randrange(4,15),a+w,y+3),c)
  d.line((a-w-10,y+5,a+w+10,y+5),(255,211,164))
for layer,c in enumerate([(202,140,131),(164,117,124),(106,92,117),(77,79,101)]):
 for j in range(42):
  x=r.randrange(W);y=r.randrange(140+layer*31,251+layer*18)
  w=r.randrange(19,89)
  for off in [-W,0,W]:
   if x+off< -125 or x+off>W+125:continue
   cx=x+off
   pts=[(cx+w*sign*(.45+.45*(j/10)**.43+r.uniform(-.075,.075)),y+j*13) for sign in [-1,1] for j in (range(11,-1,-1) if sign<0 else range(12))]
   d.polygon(pts,fill=c)
   for k in range(7):
    a=cx+r.uniform(-.38,.2)*w
    d.polygon([(a,y+3),(a+w*.12,y+9),(a-5,y+r.randrange(31,89))],tuple(v+12 for v in c))
   for i in range(int(w*.54)):
    a=cx+r.uniform(-.5,.5)*w;b=y-r.randrange(1,6)
    d.ellipse((a-3,b,a+3,b+6),c)
for y in range(204,440):
 q=min(1,(y-204)/148)
 d.line((0,y,W,y),(255,206,157,int(q*255))) if False else None
im.save('assets/sky.png')
