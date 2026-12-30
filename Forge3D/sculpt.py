"""Native art pixels. XY slices with the front at +Y, Z up. Emit complete pose strips."""
from articulate import VoxelVolume
import numpy as np, math as m, random, json
from pathlib import Path
from PIL import Image
random.seed(23)
Path('strips').mkdir(exist_ok=True)
spec={}
rigs={}
def C(c):return tuple(bytes.fromhex(c))
# Author in world units. Each strip records its own samples per unit.
def new(w,d,h,scale=2):
 global v,X,Y,R
 R=scale;X=round(w//2*R);Y=round(d//2*R)
 v=VoxelVolume(2*X+1,2*Y+1,round(h*R))
def box(x,y,z,w,d,h,c):
 x,y,z=round(x*R)+X,round(y*R)+Y,round(z*R)
 w,d,h=[max(1,round(k*R)) for k in (w,d,h)]
 v.box(x-w//2,x+(w-1)//2,y-d//2,y+(d-1)//2,z,z+h-1,C(c))
def ball(x,y,z,a,b,h,c):v.ellipsoid(x*R+X,y*R+Y,z*R,a*R,b*R,h*R,C(c))
def line(a,b,r,c):
 for t in np.linspace(a,b,int(m.dist(a,b)*1.4*R)+2):
  if r*R<1:v.set(t[0]*R+X,t[1]*R+Y,t[2]*R,C(c))
  else:ball(*t,r,r,r,c)
def save(name):
 # Keep unlit albedo here. The packer shades exposed samples at native density.
 ar=v.to_rgba_volume()
 h,d,w,_=ar.shape
 Image.fromarray(ar.transpose(1,0,2,3).reshape(d,w*h,4)).save('strips/'+name+'.png',compress_level=2)
 spec[name]=[w,d,h,R]
ink='201934'; dark='351932';gold='f7a12d';lit='ffe799';red='db2b29';maroon='861936';skin='eea065';steel='92c6da'
female=False
def unit(role,name,stride=0,lift=0,lean=0,bend=0,turn=0,tilt=25,arm=0,jump=False,weapon='dao',grip=None,boot=None,drop=0,off=None):
 key=('lady' if female else role)+'_'+name
 rigs[key]={'hands':[],'turn':turn,'tilt':m.radians(tilt),'weapon':weapon}
 archer=role=='bow';grunt=role in ('foe','bow');boss=role=='lord'
 new(*( (35,45,39,2) if grunt else (39,61,54,4) ))
 cloth='198080' if archer else '413884' if boss else '244a7e' if grunt else red
 shade='211942' if boss else '17264c' if grunt else maroon
 metal='8799b6' if grunt else gold
 if female:cloth='118588';shade='1b3454';metal='ffcd68'
 legs=[]
 hip=(11 if grunt else 16)-bend
 for i in [-1,1]:
  x=i*(3.6 if grunt else 5);y=i*(stride*1.2+1)
  foot=(x,y,2+max(0,lift*i)+(3 if jump else 0))
  knee=(x,y*.55+2+(3 if jump else 0)+.45*bend,(hip+foot[2])*.5)
  if boot and i==-1:
   y=boot[0];foot=(x,y,boot[1]);knee=(x,y*.5,(hip+foot[2])*.5+1)
  if name=='plant' and i==1:
   y=14;foot=(x,y,7);knee=(x,6,3)
  legs.append([knee,foot])
  # Deliberately leave negative space below the split tunic. The same two
  # joint coordinates are exported for the articulated overlaid shin plates.
  thigh=(x*.66,0,hip)
  line(thigh,knee,2.32 if not grunt else 2.04,shade)
  line(knee,foot,1.87,skin if role=='hero' else '304164')
  ball(*knee,2.28,2.14,2.42,shade)
  for f in [.17,.32,.47]:
   q=tuple(np.array(foot)*(1-f)+np.array(knee)*f)
   ball(*q,2.04,2.08,.85,'f4c38e' if f==.32 else '713a35' if role=='hero' else metal)
  box(x,y+1,foot[2]-2,4.6,7,1.1,ink)
  box(x,y+1,foot[2]-1,4.55,6.45,2.25,'45304b' if role=='hero' else ink)
  box(x,y+3.22,foot[2],4.55,1.8,1.42,'995940' if role=='hero' else metal)
  box(x,y,foot[2]+1,4.38,4.64,1,shade)
 z=hip+(6 if grunt else 9)-drop
 if role=='hero':
  # The base costume has no armour. Record sockets before authoring the head.
  hy=lean+1+drop*.7;hz=z+7-drop*.45
  rigs[key].update(head=[0,hy,hz],body=[0,lean,z],hip=hip,legs=legs)
  c='0c9494' if female else 'ab2b24';hi='4fdcc3' if female else 'ef5831'
  hair='201a38' if female else '21192a';gloss='433659' if female else '47303b'
  face='ffc590' if female else 'e89761'
  line((0,0,hip),(0,lean,z),4.35,c)
  ball(0,lean,z-2,5.45 if female else 6.6,4.55,4,c)
  ball(0,0,hip-1,6.1,4.6,4,shade)
  for j in range(5):
   box(0,-.4,hip-j,11+j*(.92 if female else .34),9+j*.29,1.3,hi if j==4 else c)
  box(0,0,hip,12,10,1.9,shade);box(0,5,hip,3,1.3,1.7,'efba70')
  for i in [-1,1]:
   line((i*4,lean+3,z),(0,lean*.5+4.3,hip+2),.75,hi)
   q=(i*(7.1 if female else 7.85),lean,z-1)
   ball(*q,2.75 if female else 3.25,3.2,3.2,c if female else face)
   hand=(q[0]+round(4*m.sin(turn)),lean+6+arm,z-3+round(arm*.65)) if i<0 else (q[0],lean+3-stride*.45,z-5)
   target=grip if i<0 else off
   if target:hand=(*target[:2],target[2]+(1 if name=='plant' else 4))
   else:hand=(hand[0]+i,hand[1]+1.3,hand[2]-2)
   rigs[key]['hands'].append([q,hand])
  line((0,lean,z),(0,hy,hz-2),2.9,face)
  # Brocade edging, a jade clasp and individual hair ornaments.
  trim='ffda75' if female else 'ffb956'
  for side in (-1,1):
   line((side*5.4,lean+2.9,z+.33),(side*.56,4.78,hip+2),.37,trim)
   for j in range(3):
    ball(side*(2.3+j*1.32),5,hip+.76,.36,.4,.42,trim)
    ball(side*(2.1+j*.95),5,hip-3,.5,.38,.67,hi)
   if female:
    for j in range(10):
     x=side*(4.8+j*.34);y=-2-j*.38
     box(x,y,hip-j,4.8,4,1.38,shade if j==8 else trim if j==9 else c)
     ball(x+side*2.13,y+1.65,hip-j,.45,.56,.69,hi)
    line((side*6,lean,z+1),(side*2,lean+4,z-3),.52,'aaffde')
   else:
    for j in range(3):
     ball(side*8,lean,z+1-j,3.66,3.6,.86,trim if j==1 else shade)
     ball(side*9,lean+3.22,z+1-j,.4,.39,.42,lit)
   line((side*4,-4.96,hip),(side*6,-6.1,hip-5),.54,trim)
   ball(0,side*5.14,hip+.72,1.82,.73,1.44,trim)
   ball(0,side*5.73,hip+.72,1,.48,.94,'165772')
   ball(0,side*6,hip+.84,.51,.4,.55,'71ffec')
  for j in range(3):
   line((-1,lean+4.9,z-j*1.55),(1,lean+4.9,z-j*1.55),.31,trim)
  save(key)
  return
 ball(0,0,hip,6,4,4,cloth)
 line((0,0,hip),(0,lean,z),4,cloth)
 for j in range(3):
  box(0,round(lean*j/3),hip+j*2-1,11-j,8,2,shade if j==1 else cloth)
 box(0,0,hip,11,9,2,ink);box(0,5,hip,4,1,2,metal)
 for i in [-1,1]:
  for j in range(3):
   box(i*5,0,hip-4+j*2,3,8,1,metal if j==0 else shade)
  line((i*4,lean+3,z),(0,lean*.4+4,hip+2),1,metal)
 if not grunt:
  # Scale cuirass, overlapping thigh plates with fluted gold edges.
  for i in [-1,1]:
   for j in range(4):
    y=lean*(.3+.17*j)+4
    box(i*3,y,hip+2+j*1.5,5,1.5,1.4,ink)
    box(i*3,y+.5,hip+2.4+j*1.5,4,1,1,'5d5065' if boss else '854135')
    box(i*5.7,0,hip-4+j*1.5,3.5,9,.8,metal if j%2==0 else 'c53a35' if not boss else '9656d4')
   box(i*4,3.7,hip,1.5,2,1.5,lit)
  ball(0,5,hip+1,2.2,1,2,metal)
  ball(0,6,hip+1,1,1,1,'65ffee' if not boss else 'fb64ac')
 # cape and ribbon
 if not grunt:
  for j in range(19):
   mid=round(2*m.sin((j+stride)*.25))
   for a in range(-8,9):
    ridge=round(m.cos(a*1.3+j*.18)*.77,1)
    hem=z-j*.46+ridge+abs(a)*.12
    y=lean-4-j
    c=shade if ridge<-.3 else cloth if ridge<.45 else '34ccbc' if female else 'fa4229' if not boss else '7352cd'
    if j in (15,18) or abs(a)==8:c=gold
    if abs(abs(a)+abs(j-10)-4)<.4:c=lit
    box(mid+a,y,hem,1.1,1.5,1,c)
   if j>14:continue
   box(int(2*m.sin((j+stride)*.25)),lean-3-j,z-j//2-1,10,1.5,1,shade)
   box(-6-j//3,lean-4-j,z+2+int(2*m.sin((j-stride)*.35)),3,2,2,'fd4d23' if not boss else '9569d8')
 # head
 hy=lean+1+drop*.7;hz=z+(5 if grunt else 7)-drop*.45
 ball(0,hy,hz,6 if grunt else 7,6,6,ink)
 box(0,hy+4,hz-3,11,4,6,skin)
 for i in [-1,1]:
  box(i*3,hy+6,hz-2,2,1,3,ink);box(i*2,hy+6,hz,2,1,1,ink)
  box(i*6,hy+2,hz-4,2,5,6,shade)
 if female:
  # Pearl crown, winged pins, high tied flowing ponytail, turquoise skirt.
  ball(0,hy-1,hz+3,7.6,7,5.6,'1c1a3c')
  box(0,hy+5,hz-3,11,4,6,'ffbf88')
  for i in [-1,1]:
   box(i*2.7,hy+7,hz-1.5,3,1,2,'fff5ed')
   box(i*2.4,hy+7.5,hz-1.5,1.8,1,2.5,ink)
   line((i*1,hy+7,hz+.8),(i*4.5,hy+7,hz+2),.52,ink)
   line((i*5,hy+4,hz+4),(i*6,hy+6,hz-4),1.3,ink)
   line((i*6,hy+4,hz+3),(i*11,hy+1,hz+6),1,gold)
   line((i*6,hy+4,hz+4),(i*9,hy,hz+9),.84,lit)
   ball(i*6.6,hy+5,hz-4,.8,1,2,'3cf9ec')
   line((0,hy+7,hz+2),(i*6,hy+4,hz+5),.9,gold)
   for j in range(6):
    box(i*(5+j*.53),-j*.43,hip-j,3,9,2,'1a9493' if j!=5 else lit)
  box(0,hy+7,hz-3,2,1,.5,'bb413d')
  ball(0,hy+7.6,hz+3,.9,1,1.6,'44ece7')
  ball(0,hy-4,hz+8,4.4,4.3,4,ink)
  ball(0,hy-6,hz+9,4.2,3.4,2.1,gold)
  for j in range(24):
   x=m.sin(stride*.35+j*.26)*j*.24
   a=hy-7-j*.69;b=hz+10+3*m.sin(j*.26)-.035*j*j
   ball(x,a,b,3.7-j*.09,2.4,3.3-j*.06,'1d1934')
   ball(x-1,a-1,b+1.5,1.4,1.7,.9,'443361')
   line((x+4,a,b),(x+7,a-2,b-3),.9,'21e4cc')
 elif grunt:
  box(0,hy+6,hz-4,10,2,3,shade)
  for j in range(7):
   r=9-j*1.25
   ball(0,hy,hz+2+j,r,r,1,['493046','9b663b','dca451','c38845','f2bd6a','dfa756','885031'][j])
  ball(0,hy,hz+8,2,2,1,shade)
  if archer:
   ball(0,hy,hz+5,6,6,1.1,maroon)
   ball(0,hy,hz+8,2,2,1,red)
   for j in range(3):
    line((5,-3,10),(8+j,-6,22+j),.6,gold)
    ball(8+j,-6,22+j,1,1,2,red)
 else:
  # Raised face and jaw guard, lacquered shell with five sweeping gold ribs.
  box(0,hy+5.5,hz-3,11,4,5.5,'ffbd80')
  box(0,hy+7.5,hz-4.5,10,1.5,2,ink)
  for i in [-1,1]:
   box(i*2.65,hy+7.5,hz-1.5,2.7,1,2,'fff4db')
   box(i*2,hy+8,hz-1.5,1.6,1,2,'1e1228')
   line((i*1,hy+8,hz-.05),(i*4.5,hy+8,hz+1.5),.58,ink)
   for j in range(3):
    box(i*(6.2+j*.36),hy+1,hz-j*1.65,2.3,9,1.6,shade)
    box(i*(6.4+j*.36),hy+1,hz-j*1.65,2.7,9.5,.5,metal)
  ball(0,hy,hz+3,7.7,7.4,5,'3a2033' if not boss else '191734')
  for a in np.linspace(-m.pi,m.pi,9):
   for b in np.linspace(0,1.45,19):
    ball(7.6*m.sin(a)*m.cos(b),hy+7.3*m.cos(a)*m.cos(b),hz+3+5*m.sin(b),.57,.57,.48,gold)
  for i in [-1,1]:
   for j in range(3):
    line((i*6,hy+4,hz+3+j),(i*(12-j),hy-j*1.5,hz+6+j*2),1.1,metal)
    line((i*8,hy+2,hz+4+j),(i*(12-j),hy-j*1.5,hz+6+j*2),.5,lit)
  ball(0,hy,hz+3,8,7.6,1.5,metal)
  box(0,hy+7,hz+1,3,2,6,metal);box(0,hy+8,hz+3,1,1,2,lit)
  for i in [-1,1]:
   line((i*6,hy+4,hz+3),(i*10,hy+1,hz+8),1.6,gold)
   line((i*9,hy+2,hz+7),(i*11,hy,hz+10),1,lit)
  ball(0,hy+7.8,hz+3.5,2,1.2,2.8,gold)
  ball(0,hy+8.7,hz+3.5,1.3,.7,1.8,'57efd8' if not boss else 'f64798')
  ball(0,hy+9.2,hz+4.2,.55,.4,.65,'fffad6')
  ball(0,hy,hz+8,3,3,2,gold)
  for j in range(20):
   a=j*.19
   for k,c in enumerate(['921233','ed2023','ff7632'] if not boss else ['52258a','9e42c7','fd96ff']):
    ball(1.6*m.sin(a*2+stride*.3),hy-j,hz+10+4*m.sin(a)+k,2.7-.095*j,1.5,1,c)
  for j in range(15):
   ball(round(m.sin(j*.32+stride/3)*j*.18),hy-j,hz+10+round(3*m.sin(j*.31)),3-j*.12,2,2.6,('af72ef' if boss else 'ff3723') if j<9 else cloth)
 for i in [-1,1]:
  sx=i*(5 if grunt else 7)
  q=(sx,lean,z-1)
  ball(*q,3.5,4,3,shade)
  box(sx,lean,z,6,8,2,metal)
  box(sx,lean,z+2,4,6,1,cloth)
  if not grunt:
   for j in range(3):
    ball(sx+i*.9,lean,z-2+j*1.4,4.8-.32*j,4.9-.3*j,1.6,'7e310f')
    ball(sx+i*.9,lean,z-1.7+j*1.4,4.8-.32*j,4.9-.3*j,1.35,metal)
   ball(sx+i,lean,z+2,2.9,3,1.2,cloth)
   ball(sx+i,lean,z+3,1.5,1.6,.9,lit)
   for j in (-1,0,1):ball(sx+i*5,lean+j*1.7,z,.6,.7,.7,lit)
  if i==-1:
   hand=(sx+round(4*m.sin(turn)),lean+6+arm,z-3+round(arm*.65))
  else:hand=(sx,lean+3-stride*.45,z-5)
  if grip and i==-1:hand=grip
  if off and i==1:hand=off
  rigs[key]['hands'].append([q,hand])
 for side in (-1,1):
  for j in range(3):ball(side*(5 if grunt else 8)+j-1,lean+4,z+.68,.42,.46,.42,lit)
  if grunt:
   line((side*1,hy+6.5,hz+.1),(side*4,hy+6.35,hz+.88),.5,ink)
   for j in range(5):
    a=j*.62*side
    line((8.8*m.sin(a),hy+8.8*m.cos(a),hz+2),(1.2*m.sin(a),hy+1.2*m.cos(a),hz+8.3),.39,'f8cf74')
  else:
   for j in range(4):line((side*2,5.42,hip+2.61+j*1.44),(side*5,5,hip+3.5+j*1.44),.37,lit)
   line((side*1,hy+8.2,hz-3),(side*4.5,hy+8,hz-4.2),.35,gold)
 save(key)
for female in [False,True]:
 for role in (['hero'] if female else ['hero','foe','lord','bow']):
  for nm,s,l in [('idle',0,0),('left',4,0),('mid',0,3),('right',-4,0),('mid2',0,-3)]:
   unit(role,nm,s,l,lean=1 if nm=='idle' else 3,turn=-.92 if role!='foe' else -.48,tilt=5 if role=='bow' else 29 if role!='foe' else 34)
  for n,param in {
  'wind':(-2,0,-2,1,-1.97,52,1),'hit':(3,1,5,2,.25,3,4),'hurt':(-2,2,-4,2,-1,8,-2),
  'cut':(2,-2,3,1,-1.45,9,3),'end':(2,1,4,2,1.55,5,3),
  'low':(4,-3,7,3,-2.52,9,-2),'raise':(-3,0,-1,1,-.72,98,4),
  'slam':(4,-6,8,4,.26,-18,3),'guard':(0,0,2,2,1.33,50,3),
  'jump':(3,0,2,0,-1.21,49,2,True),'tuck':(-3,-1,4,2,-1.66,10,1,True)
  }.items():
   if role in ('foe','bow') and n not in ('wind','hit','hurt'):continue
   unit(role,n,*param)
 
 for k in range(16):
  phase=m.tau*k/16
  unit('hero','run'+str(k),4.9*m.cos(phase),3.7*m.sin(phase),lean=3+.32*m.sin(phase*2),bend=.48+.46*m.cos(phase*2),turn=-.92)
 # Lean, counterbalancing free arm and back foot are authored in character space.
 unit('hero','coil',6,0,-4,4,-2.6,14,grip=(-12,-6,12),off=(6,9,14))
 unit('hero','skim',8,0,9,5,-2.91,4,grip=(-9,1,6),boot=(-13,6),drop=5,off=(6,16,7))
 unit('hero','whip',9,0,8,4,-1.31,1,grip=(-12,12,10),boot=(-15,8),drop=4,off=(10,0,14))
 unit('hero','pierce',10,0,10,3,.05,0,grip=(-4,21,12),boot=(-16,9),drop=5,off=(9,-2,16))
 unit('hero','drag',8,0,7,5,2.44,-8,grip=(3,13,8),boot=(-11,3),drop=3,off=(11,3,14))
 unit('hero','cleave',8,0,10,3,.11,-11,grip=(-5,18,10),boot=(-12,16),drop=6,off=(1,14,11))
 unit('hero','draw',5,0,-4,2,-.18,134,grip=(-5,0,30),off=(1,2,27))
 unit('hero','unfold',7,0,3,1,-.12,53,grip=(-5,12,24),boot=(-9,10),off=(0,8,21))
 for nm,l,b,angle,hand,leg,drop,other in [
  ('swing',-1,1,101,(-6,6,28),(-10,3),0,(1,6,23)),
  ('strike',7,3,18,(-4,16,17),(-12,11),4,(1,11,15)),
  ('heave',5,4,22,(-7,14,13),(-10,4),3,(0,10,11)),
  ('load',-4,3,149,(-5,0,27),(-8,2),0,(1,4,25)),
  ('fall',4,1,51,(-5,15,23),(-11,7),2,(1,11,20)),
  ('crash',10,3,-6,(-5,18,10),(-12,18),6,(0,12,11)),
  ('haul',6,4,0,(-7,11,9),(-10,3),3,(0,8,10)),
  ('toss',-3,0,77,(-6,7,26),(-8,4),0,(0,5,23)),
  ('fly',-4,0,162,(-8,0,27),(-8,10),0,(-2,4,24))]:
  unit('hero',nm,8,0,l,b,.04,angle,weapon='axe',grip=hand,boot=leg,drop=drop,off=other,jump=nm=='fly')
 for nm,yaw,angle,z in [('ready',.71,21,16),('pin',-.85,24,20),('wheelA',-1.45,0,12),('wheelB',.47,15,17),('wheelC',1.14,-7,13),('reach',0,0,15),('vault',1.4,26,26)]:
  h=17 if nm=='reach' else 7
  unit('hero',nm,7,0,7 if nm=='reach' else 3,2,yaw,angle,weapon='spear',grip=(-4,h,z),off=(-4+8*m.sin(yaw),h+8*m.cos(yaw),z+8*m.sin(m.radians(angle))))
 for nm,a,one,two,leg in [('spread',1.29,(-15,4,18),(15,4,18),(-8,2)),('sight',.14,(-6,14,19),(6,14,19),(-10,3)),('recoil',.35,(-9,9,23),(9,9,23),(-8,4)),('roll',1.04,(-11,9,17),(11,9,17),(-4,13)),('plant',2.55,(-9,-6,44),(10,-8,21),(-14,5)),('split',1.4,(-15,0,19),(15,0,19),(-13,4))]:
  unit('hero',nm,10 if nm in ['plant','split'] else 4,0,2,2,a,weapon='bow',grip=one,off=two,boot=leg,jump=nm in ['roll','split'])
 unit('hero','twist',7,0,6,4,-.61,5,grip=(-9,15,12),boot=(-13,5),drop=3,off=(7,4,15))
 unit('hero','lock',9,0,8,4,.89,6,grip=(-2,17,12),boot=(-11,7),drop=4,off=(8,1,16))
 unit('hero','coilbow',6,0,6,5,.67,weapon='bow',grip=(-9,11,11),boot=(-10,4),drop=3,off=(10,12,12))
 unit('hero','spring',5,0,5,1,1.15,weapon='bow',grip=(-14,5,23),boot=(-11,8),drop=1,off=(13,6,23))
 for w in ('axe','bow','spear','dual'):
  for nm,s,l in [('idle',0,0),('left',4,0),('mid',0,3),('right',-4,0),('mid2',0,-3),('hurt',-2,1),('low',5,-1),('guard',1,0),('jump',4,2)]:
   yaw,tilt={'axe':(-1.11,52),'bow':(.83,5),'spear':(-1.22,16),'dual':(-.99,32)}[w]
   unit('hero',w+nm,s,l,lean=-4 if nm=='hurt' else 6 if nm=='low' else 2,bend=3 if nm in ('low','guard') else 0,turn=.25 if nm=='guard' else yaw,tilt=tilt,weapon=w,jump=nm=='jump')
 for nm,s,l,b,yaw,el in [('wind',-3,-3,3,-2.17,18),('hit',5,6,3,-.11,1),('cut',4,5,3,-1.66,0),('end',3,3,2,.96,13),('raise',-2,0,1,-.69,74),('slam',7,8,4,.25,-18),('tuck',-3,4,2,-1.8,11)]:
  unit('hero','dual'+nm,s,0,l,b,yaw,el,3,nm=='tuck',weapon='dual')
 
 for i,angle in enumerate([133,118,89,63,38,13,-3]):
  unit('hero','maul'+str(i),4+i,0,-3+2*i,1+i//2,.08,angle,weapon='axe',grip=(-5,2+i*2.6,28-i*2.9),boot=(-10-i,3+i*2),drop=max(0,i-1),off=(1,1+i*2,23-i*2))
 for i in range(5):
  unit('hero','spin'+str(i),4,0,2+i,1+i//2,-1.4+i*.7,16-4*i,3)
json.dump(spec,open('units.json','w'))
json.dump(rigs,open('rigs.json','w'),separators=(',',':'))
