"""Articulated portrait sockets, shrine, envoy and martial effects. Front +Y, up +Z."""
exec(open('sculpt.py',encoding='utf8').read().split('def unit(')[0])
from math import sin,cos,tau
jade='39ffe6';pearl='fffeda';deep='144f66';rose='fd6286';bronze='ad4f29'
# Separate, co-registered expression strips pivot at Z=19. All use the same neck socket.
for lady in [False,True]:
 for mood in ['calm','blink','smile','fight','pain']:
  new(25,41,33,6)
  face='ffca99' if lady else 'eea269';hair='201b3b' if lady else '2c1928';gloss='503c68' if lady else '573040'
  ball(0,0,19,7.68,6.9,7.7,hair)
  ball(0,2.7,18.45,6.97,5.43,6.46,face)
  for j in range(35):
   f=j/34
   box(0,5.27,13+j/6, (8.1 if lady else 10.9)+(3.8 if lady else 1.7)*min(1,2.3*f),5.4+.65*min(1,3*f),.28,face)
  ball(0,-.62,23.4,7.83,7.23,4.63,hair)
  for s in [-1,1]:
   ball(s*6.98,1.8,18.1,1.3,1.6,2.15,face)
   ball(s*7.42,2.96,18,.5,.39,1.21,'c5664c')
   # Tapered brows, outlined irises and lashes.
   z=18.25;angle=1.44 if mood=='fight' else -.78 if mood=='pain' else .42 if lady else .95
   line((s*1.12,8.42,z+1.62-angle*.5),(s*4.4,8.31,z+1.62+angle*.55),.32 if lady else .53,hair)
   line((s*4.4,8.31,z+1.62+angle*.55),(s*5.35,8.21,z+1.46+angle*.4),.24,hair)
   if mood in ('blink','pain'):
    line((s*1.35,8.46,z-.43),(s*4.68,8.45,z-.29+(.88 if mood=='pain' else 0)),.31,hair)
   else:
    h=(1.32 if lady else .97)*(.75 if mood=='fight' else 1)
    ball(s*3,8.38,z-.3,1.86,.45,h,'fffbe6')
    ball(s*2.7,8.72,z-.31,1.03,.36,h,ink)
    ball(s*2.7,9,z-.49,.76,.24,h*.72,'128686' if lady else 'a14a24')
    ball(s*2.7,9.18,z-.18,.49,.21,h*.7,ink)
    ball(s*2.5,9.34,z+.13,.265,.22,.29,pearl)
    line((s*1.24,8.64,z+h-.68),(s*4.78,8.55,z+h-.15),.29,hair)
    if lady:line((s*4.38,8.53,z+h-.18),(s*5.19,8.46,z+h+.32),.24,hair)
   line((s*4.9,4.65,23),(s*6.45,5.15,13.1 if lady else 17.6),1.4,hair)
   for j in range(3):line((s*(1+j),2,27.6-j*.41),(s*(5+j*.8),4.5,24-j),.38,gloss)
   if lady:
    ball(s*4.21,8.29,16.56,1,.25,.42,'fa886f')
    line((s*.25,5.4,25),(s*6,6,20.34),1.28,hair)
    line((s*5,-1,25),(s*10,0,27.8),.41,lit)
    for j in range(5):
     a=tau*j/5;ball(s*(7.93+1.33*cos(a)),1.51,24.5+1.33*sin(a),.97,1,1.06,rose)
    ball(s*7.93,2.34,24.5,.74,.7,.76,lit)
    line((s*8,2,23.4),(s*8,2,16),.27,gold)
    ball(s*8,2,15.46,.62,.72,1.29,jade)
    for j in range(14):
     x=s*(6.4+.89*sin(j*.34));y=3.9-j*.12
     ball(x,y,19-j*.88,1.4-j*.061,1.39,1.83,hair)
     ball(x,y+1.19,19-j*.88,.47,.53,.93,gloss if j!=10 else lit)
   else:
    line((s*5.51,7.84,15.55),(s*2.39,7.97,13.45),.79,gloss)
    line((0,7.78,21.75),(s*7.21,2,22.95),1.18,maroon)
    line((0,8.35,22.21),(s*7.45,2.31,23.31),.42,lit)
    line((s*2.7,-3,27),(s*5.6,-3,29.22),.45,lit)
   lip=1.05 if mood=='smile' else -.24 if mood=='pain' else .11
   line((0,8.44,15.15),(s*1.39,8.43,15.15+lip*.64),.235,'b8354a' if lady else '833934')
  if mood in ('fight','pain'):
   ball(0,8.48,15.1,1.08,.38,.81,'8a2c35');box(0,8.81,15.18,1.78,.28,.33,pearl)
  if lady:
   ball(0,-5,25,4.64,3.03,3.8,'29ccb0')
   for j in range(24):
    x=sin(j*.26)*j*.18;y=-7-j*.47;z=26+2*sin(j*.26)-.038*j*j
    ball(x,y,z,4.42-j*.11,2.35,3.45-j*.061,hair)
    ball(x-1,y-1.38,z+1.44,1.5,1.2,.94,gloss)
  else:
   ball(0,8.46,21.88,1.35,.84,1.61,gold);ball(0,9.03,21.88,.75,.52,.95,jade)
   ball(0,-2,27.3,3.22,3.03,1.63,red);ball(0,-3,29.52,3.96,3.5,2.41,hair)
   ball(-1,-4,30.71,2.11,2.22,1.1,gloss)
   for j in range(16):box(0,-4-j,26-j*.64+1.4*sin(j*.4),2.14,1.62,1.24,red)
  save(('lan_' if lady else 'son_')+mood)

# Tiered octagonal stone, gilded corners and a levitating faceted core.
new(39,39,48,3)
for z,h,r,c in [(0,2,18,ink),(2,1,17,lit),(3,3,16,deep),(6,1,15,gold),(7,2,13,'70c7be'),(9,22,8,deep),(31,1,10,lit),(32,3,12,'338085'),(35,1,13,gold),(36,2,10,ink)]:
 for j in range(-r,r+1):box(0,j,z,2*r-2*max(0,abs(j)-r*.45),1.1,h,c)
for i in range(8):
 a=tau*i/8;dx,dy=cos(a),sin(a)
 def at(r,z):return (dx*r,dy*r,z)
 line(at(8.6,10),at(8.6,30),1,bronze)
 line(at(9.2,13),at(9.2,28),.63,jade)
 for z in [11,29]:ball(*at(9,z),1.65,1.65,1.79,gold)
 line(at(7,36),at(11,40),1.7,gold);line(at(11,40),at(12,45),1.14,lit)
 ball(*at(15,6),1.3,1.3,1.44,jade)
save('shrine')
new(17,17,23,4)
for j in range(89):
 r=7*(1-abs(j-44)/46)
 for x in range(-round(r*4),round(r*4)+1):box(x/4,0,j/4,.33,max(.34,2*(r-abs(x/4))),.3,pearl if abs(x)<2 else '6affee' if x>0 else '16d9d6' if j>43 else '149dbd')
save('crystal')
# Envoy with a tall cap, an imperial tablet, scroll and ceremonial sash.
new(33,31,49,4)
for i in range(21):ball(0,0,2+i,9.3-.2*i,6.1-.056*i,1.94,lit if i==2 else maroon if i<2 else '343475')
for s in [-1,1]:
 line((s*5,0,24),(s*10,5,14),3.45,'6253a4');line((s*10,5,14),(s*3,9,20),3.2,'4b428c')
 line((s*4,4,24),(-s*2,5,16),.91,lit)
 ball(4*s,9,19,2,2,2,skin)
 line((s*4,0,36),(s*13,-1,38),1,ink)
box(0,0,15,13,12,2,gold);ball(0,0,30,7,6.4,7,skin)
for s in [-1,1]:
 line((s*2,6,30),(s*4,5.8,30.5),.71,ink)
 line((s*.6,6,28),(s*3.5,6,26),.68,'e8dbbc')
ball(0,5,25,2.06,2.3,4.11,'ddd5bc');box(0,0,35,13,12,7,ink);box(0,0,35,14,13,1.36,gold)
ball(0,6.53,37,1.44,1,1.81,jade);box(0,0,42,9,10,2,maroon)
line((-6,10,20),(6,10,20),1.8,lit);box(0,10,18,2,4.32,4,red)
save('envoy')
# An upright golden palm with thumb, wrist cuffs and a lotus-wheel seal on both sides.
new(43,17,55,3)
ball(0,0,20,13,4.9,15,'ff981d');ball(0,0,21,12.61,5.15,13.21,'ffcb37')
for i,(x,z) in enumerate([(-10,43),(-3.4,51),(3.4,49),(10,45)]):
 line((x*.86,0,25),(x*1.09,0,z),2.96,gold)
 line((x*.86,0,25),(x*1.09,0,z),2.56,'ffde57')
 for s in [-1,1]:line((x*.95,s*2,32),(x*1.09,s*2,z),.94,pearl)
line((-8,0,15),(-18,0,30),3.31,'ffb928');line((-18,0,30),(-17,0,34),2.59,lit)
for z in [3,7]:ball(0,0,z,11,5.11,2.11,lit if z==7 else gold)
for s in [-1,1]:
 for i in range(8):
  a=i*tau/8
  line((0,s*5.33,20),(6*sin(a),s*5.33,20+6*cos(a)),.69,pearl)
  for j in range(11):
   b=a+j*tau/80;ball(7.3*sin(b),s*5,20+7.3*cos(b),.63,.85,.63,pearl)
save('buddha')
# Crescent energy wave. Leading edge at +Y, sharpened tips swept back.
new(119,55,13,2)
for i in range(-114,115):
 u=i/115;r=(1-u*u)**.68;y=17-39*u*u
 for k,c in enumerate(['2147bf','098eff','16ecff','8bffff','fbfff7']):
  ball(i/2,y+(k-4)*3*r,6+4*u,.91,3.7*r+.27,(1.4+k*.24)*r+.37,c)
save('moonWave')
# Single petal with a central vein, reused in concentric corollas.
new(19,33,15,3)
for k in range(91):
 u=k/90;w=7.96*sin(u*m.pi)**.76
 for j in range(-round(w*3),round(w*3)+1):
  x=j/3;f=abs(x)/(w+.01);z=1.5+9*u*u+2.1*f
  c='fff3dc' if f>.9 or j==0 else 'ffadc2' if f>.56 else rose if u>.23 else 'd52e82'
  ball(x,k/3-15,z,.33,.42,.78,c)
save('petal')
Path('legends.json').write_text(json.dumps(spec))
from bake import load,render
sheet=Image.new('RGB',(8*144,len(spec)*128),'#253345')
for row,(name,shape) in enumerate(spec.items()):
 src=load(name,shape)
 for k in range(8):
  pic=render(src,k*tau/8,0,shape[3])[0];pic=pic.crop(pic.getbbox());pic.thumbnail((142,126),Image.Resampling.NEAREST)
  sheet.paste(pic,(k*144+(144-pic.width)//2,row*128+(128-pic.height)//2),pic)
sheet.save('legends-review.png')
