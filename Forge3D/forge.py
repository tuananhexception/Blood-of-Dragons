"""Articulate stacks. All grips centred on (0,0,12), +Y points to tip, +Z is the spine."""
exec(open('sculpt.py').read().split('def unit(')[0])
aqua='4ef4e9';silver='eaffff';blue='43658e';bronze='a44617'
def rod(a,b,r,c):line((0,a,12),(0,b,12),r,c)
def grip(a,b):
 rod(a,b,1.45,ink)
 for j in range(a,b,2):rod(j,j+.4,1.48,maroon if j%4==0 else red)
 for j in [a,b]:rod(j,j+.5,1.9,gold)
 ball(0,a-.7,12,1.5,1.9,1.5,lit)
for name,reach,curve in [('jian',43,0),('saber',41,1),('twinblade',29,1)]:
 new(13,97,24,2.5)
 twin=name=='twinblade'
 grip(-6,4)
 for i in [-1,1]:
  line((0,5,12),(0,4,12+i*5),1.2,bronze)
  line((0,5.5,12),(0,5,12+i*5),1.15,gold)
  line((0,5,12+i*5),(0,7,12+i*6),.77,lit)
 # Tapered diamond section, inlaid groove, glints and sharpened bevels.
 for v0 in range(round(6*R),round(reach*R)+1):
  y=v0/R;u=y/reach;rise=curve*max(0,u-.52)**2*16
  width=(3.8-u if not twin else 3.1-.55*u)*min(1,(reach-y+.5)/7)
  for j in range(-9,10):
   f=abs(j/R)/width
   if f>1:continue
   thick=round((1.6-f*1.27)*min(1,(reach-y+1)/4)*R)
   for x in range(-thick,thick+1):
    pal=['fff9b1','ff8329','af2442','603263','fffbd9'] if twin else ['bfffff','2c859c','48618d','91cdec','f6ffff']
    c=pal[0 if j==0 else 1 if abs(j)==1 else 4 if f>.81 else 2 if j>0 else 3]
    if (y-j*.5)%15<1.75 and f>.24:c=lit if twin else silver
    if x==0 and f<.8:c=ink
    box(x/R,y,12+rise+j/R,1/R,1/R,1/R,c)
 for side in [-1,1]:
  for i in range(3):line((side*1.4,7+i,12),(side*1.6,10+i*2,12),.86-i*.12,gold if i==0 else bronze)
  ball(2*side,6,12,1.2,2.4,2.65,gold)
  ball(2.8*side,6,12,.89,1.5,1.48,red if twin else aqua)
  ball(3.4*side,6.4,12.3,.42,.5,.5,silver)
  for j in range(3):
   y=12+j*4
   line((side*1.48,y,12),(side*1.48,y+1.75,13.28),.34,gold if twin else aqua)
   line((side*1.48,y+1.75,13.28),(side*1.48,y+3.2,12),.34,lit)
 save(name)
new(25,93,25,2.5)
grip(-10,4);rod(4,32,1.85,ink)
for j in range(5,23,4):rod(j,j+.5,2,gold)
ball(0,30,12,8.4,8.7,8.4,'213356')
for j in range(10):
 a=j*m.pi/5
 def flute(y,r):return (r*m.cos(a),y,12+r*m.sin(a))
 for u,b in [(23,5),(26,8),(30,9),(34,8)]:
  t={23:8,26:9,30:8,34:5}[u]
  line(flute(u,b),flute(u+3,t),1.15,steel)
  line(flute(u,b+.85),flute(u+3,t+.85),.58,silver)
 for i in range(6):ball(*flute(30,8.5+i*.55),1.95-i*.29,2-i*.29,1.95-i*.29,gold if i<3 else lit)
for j in [22,37]:rod(j,j+.5,4.65,gold);rod(j,j+.3,3.7,lit)
rod(38,41,1.85,steel);rod(41,43,.91,lit)
save('mace')
new(15,99,24,2.5)
rod(-33,33,1.36,ink);rod(-29,29,1.24,'ab4533')
for s in [-1,1]:
 for j in (8,16,24,28,31):rod(j*s,(j+1)*s,1.65,gold)
 for k in [-1,1]:
  line((0,31*s,12),(0,24*s,12+4*k),1.41,red)
  line((.9,31*s,12),(1,26*s,12+4*k),.52,lit)
  for i in range(26):
   y=(32+i/2)*s;w=min(1,(26-i)/18)
   ball(0,y,12,1.6*w,.67,3.35*w,steel if k<0 else silver)
  line((0,31*s,12),(0,41*s,12),1.1,'189296')
 rod(32*s,33*s,2.8,gold)
save('lance')
new(29,37,24,4)
rod(-6,11,2,ink);rod(-6,-4,2.2,gold)
for j in (-1,1):
 line((0,9,12),(9*j,5,12),1.6,'137783')
 line((0,9,13),(9*j,5,13),.78,aqua)
 line((9*j,5,12),(11*j,1,12),1,lit)
 line((11*j,1,12),(0,-3,12),.36,silver)
line((0,-4,14),(0,14,14),.76,lit);ball(0,14,14,1.2,2,1.2,aqua)
save('crossbow')
new(11,49,24,4)
rod(-10,17,1.2,'713745');rod(12,15,1.65,gold);rod(15,21,1.2,silver)
save('pike')
new(11,37,31,4)
for s in [-1,1]:
 line((0,0,12),(0,-4,12+s*8),1.25,bronze)
 line((0,-4,12+s*8),(0,-7,12+s*11),.96,gold)
line((0,-7,1),(0,-7,23),.45,lit);rod(-8,10,.73,silver);save('longbow')
# Limb segments run from -4 to +4 along Y. Knuckles wrap around the same axis as the grip.
for name,color in [('sleeve','8d1f30'),('jadeSleeve','106f79'),('soldierSleeve','304877'),('lordSleeve','33244b'),('bracer',ink),('cuff','172642')]:
 new(9,15,9,4);line((0,-3.6,4),(0,3.6,4),1.97,color)
 if name=='sleeve':
  ball(0,0,4,2.38,4.76,2.38,skin)
  for j in [-2,-1]:ball(0,j,4,2.48,.65,2.48,maroon if j==-2 else red)
 if name=='jadeSleeve':
  ball(0,0,4,2.34,4.73,2.34,'117b81')
  ball(0,2,4,2.54,1.12,2.54,'39dec2')
 if name in ('bracer','cuff'):
  for i in [-2,2]:line((0,i,4),(0,i+.5,4),2.38,gold if name=='bracer' else steel)
  box(0,0,5.5,3.5,5,.9,bronze if name=='bracer' else blue)
 save(name)
new(9,9,9,4)
ball(0,0,4,2.45,2.1,2.4,ink)
for j in range(4):ball(1,j*1.14-1.72,4.53,1.8,.61,1.68,'ffcb8c' if j%2 else skin)
ball(-.5,1.4,5,1.6,.96,1.7,'ffcf87');save('fist')
# FX volumes, sculpted as successive XY slices.
for i in range(6):
 new(21,21,31,2)
 for j in range(7):
  a=j*2.4
  h=13+5*m.sin(i*m.pi/3+j*2)+8*(j==0)
  for k in range(round(h*2)):
   u=k/(2*h);r=(1-u)*(3.7 if j else 5)+.26
   x=(4.2 if j else 0)*m.cos(a)+u*(2*m.sin(i*m.pi/3+u*7+j)+2.7)
   y=(4.5 if j else 0)*m.sin(a)
   ball(x,y,1+k/2,r,r,.85,'fc4625' if u>.62 else 'ff8522' if u>.35 else 'ffdc53')
 for j in range(4):
  a=j*1.57+i*.24
  line((6*m.cos(a),6*m.sin(a),1),(5*m.cos(a),4*m.sin(a),7+1.9*m.sin(a+i)),1.8,'fff69a')
 save('blaze'+str(i))
new(15,15,12,2)
for j in range(9):
 a=j*2.4;ball(3*m.cos(a),3*m.sin(a),3+.37*j,3,3,2+j*.21,['a76d4e','c89563','dbb183','ecd0a0'][j//3])
save('dust')
new(9,27,9,2)
for i in range(-10,11):ball(0,i,4,.37+.039*(i+10),1,.4+.04*(i+10),'ff7320' if i<0 else 'ffb931' if i<6 else 'fffdb0')
save('spark')
new(7,37,9,2)
line((0,-12,4),(0,1,4),.62,maroon);line((0,-10,4),(0,-14,4),1.04,gold);line((0,-1,4),(0,3,4),1.1,silver)
save('arrow')
new(11,11,12,2)
ball(0,0,4,3.2,3,3.8,red);box(0,0,7,3,3,1.5,gold);box(0,0,8.5,2.5,2.5,1,ink)
for j in [-1,1]:
 box(0,j*2.7,3,1,1,3.5,lit);box(0,j*2.7,4,3.5,1,1,lit)
save('potion')
new(13,13,16,2)
for k in range(26):
 u=k/26
 ball(u*1.7,-u,1+k/2,3.5*(1-u)+.3,2.8*(1-u)+.3,.9,['59323d','8b5445','ba7e53','ffd27c'][k//7])
save('shard')
new(9,15,8,2)
line((0,-4,4),(0,4,4),.48,'ffce6c')
ball(0,0,4,1.76,3,.56,'ef8a2b');save('leaf')
# One sliver of the curved afterimage. Tangential width grows towards the outer edge.
for name,pal in [('wake',['1265a8','23cde8','b8fcff','fffffe']),('flare',['bd212e','ff6621','ffca4c','fffbc4'])]:
 new(7,25,7,2)
 for i in range(41):
  u=i/40
  box(0,i/2-10,3.5,.5+u*1.5,.5,.5 if i<36 else 1.5,pal[0 if i<13 else 1 if i<33 else 2 if i<38 else 3])
 save(name)
# Garments with independent sockets. The base fabric remains underneath the armour.
new(9,15,9,4)
line((0,-3.8,4),(0,3.8,4),2.04,skin)
ball(0,-2,4,2.33,3,2.33,'ffc687')
for j in [1,2,3]:box(0,j,2,4,1,4,'fce3b3' if j==1 else '67312b')
save('wrist')
for tier,(body,rim,inlay) in enumerate([('723537','eb9348','ffe5ab'),('27486a','bfd4e6','56ffff'),('302440','ffb634','ff5139')],1):
 new(31,39,29,4)
 ball(0,0,13,8.9,8.4,5.9,body)
 ball(0,0,11,9.5,9.3,1.46,rim)
 for side in (-1,1):
  for j in range(3):
   box(8*side,-1,5+j*1.56,2,10,1.4,rim if j==0 else body)
  for j in range(tier):
   line((6*side,6,12+j),(side*(12-j),3,14+2*j),.92,rim)
   line((side*(11-j),3,14+2*j),(side*(13-j),1,17+2*j),.62,lit)
  for j in range(4):
   a=(j+.5)*m.pi/4*side
   for t in np.linspace(0,m.pi/2,13):
    ball(8.8*m.cos(t)*m.sin(a),8.3*m.cos(t)*m.cos(a),13+5.7*m.sin(t),.48,.48,.5,rim)
 ball(0,8.5,12,2.3,1.5,2.8,rim);ball(0,9.45,12,1.3,1,1.74,inlay)
 if tier>1:
  for k in range(17):
   ball(0,-k,19+4*m.sin(k*.27),2.8-k*.091,1.53,2.38,inlay)
 for side in [-1,1]:
  for j in range(4):
   a=(j+.5)*.37*side
   ball(9.46*m.sin(a),9.36*m.cos(a),11,.52,.53,.54,lit)
  for j in range(3):box(side*8.83,-1,5.31+j*1.56,.57,10,.42,rim)
  line((side*1.1,9.6,12),(side*4.8,7.74,14.5),.48,rim)
 save('helm'+str(tier))
 new(31,49,25,4)
 ball(0,0,9,7,5.48,5.1,body)
 for i in [-1,1]:
  for k in range(4):
   box(i*3,5,5+1.6*k,5.5,2,1.5,rim if k==0 else body)
   box(i*3,6,5+1.6*k,4,1,.5,rim)
   ball(i*7.85,0,8+k*1.45,4.68-k*.21,5.13-k*.21,1.22,body)
   ball(i*7.85,0,8.6+k*1.45,4.68-k*.21,5.13-k*.21,.66,rim)
  line((i*5,4,13),(0,6,9),.65,rim)
 ball(0,6,8,1.5,1.3,1.8,inlay)
 if tier>1:
  for j in range(17):
   for k in range(-8,9):
    box(k,-5-j,11-j*.52+m.cos(k*1.1+j*.22),1.2,1.6,1.36,rim if abs(k)==8 or j==16 else inlay if abs(k)+abs(j-8)==4 else body)
 for side in [-1,1]:
  for j in range(4):
   for k in [-1,1]:ball(side*3+k*1.45,6.46,5.85+j*1.61,.34,.37,.39,rim)
   ball(side*(11.9-j*.2),0,8.41+j*1.45,.58,.63,.47,inlay)
  line((side*4,6.35,12),(0,7.31,8),.39,rim)
  line((side*4,6.35,11),(0,7.31,7),.28,inlay)
 ball(0,7.29,8,1.32,.67,1.53,rim);ball(0,7.82,8,.89,.54,.98,inlay)
 save('plate'+str(tier))
 new(23,19,17,4)
 for i in [-1,1]:
  for j in range(4):
   box(i*6.48,0,2+j*1.56,4,12,1.66,body)
   box(i*6.48,0,2+j*1.56,4.3,12.4,.5,rim)
 box(0,0,8,15,12,2.1,body);box(0,6,8,4,2,2,rim)
 save('fauld'+str(tier))
 new(9,15,10,4)
 line((0,-4,5),(0,4,5),2.73,body)
 for j in [-3,2]:line((0,j,5),(0,j+.4,5),2.89,rim)
 save('greave'+str(tier))
new(25,17,25,4)
for j in range(-9,10):
 for i in range(-9,10):
  if i*i+j*j<94:box(i,0,j+12,1,2,1,bronze if i*i+j*j<70 else gold)
ball(0,1,12,3.5,2,3.5,steel);save('shield')
new(27,19,22,4)
box(0,0,0,21,14,10,'582538');box(0,0,1,20,15,8,'a33b30')
ball(0,0,10,11,7,5,red)
for i in [-8,8]:box(i,0,0,2,16,14,gold)
box(0,0,8,22,16,2,gold);box(0,8,6,5,2,5,lit);box(0,9,7,1,1,3,ink)
save('cache')
# Ten enemy relics. Reuse the same hand pivot, give each weapon its own silhouette.
for k in range(10):
 new(39,101,38,2.5)
 tone=[aqua,'a0ff63','ff8742','44e9f9','ff4a3b','ffd142','dcefff','ff5719','c470ff',lit][k]
 grip(-7,5)
 if k in (0,4,7,8,9):
  length=29 if k in (4,8) else 42
  for j in range(5,length+1):
   u=(j-5)/(length-5);r=min(1,(1-u)*5+.09)
   z=12+(u**2*6 if k in (0,4) else -u**4*7 if k==8 else m.sin(u*11)*1.56 if k==7 else 0)
   ball(0,j,z,1.6*r,1.2,(3.4+2*u)*r,blue if k<8 else ink)
   ball(0,j,z+3.6*r,.95,1.23,r*1.1,silver)
   line((-1.5*r,j,z),(1.5*r,j,z),.83,tone)
   if k in (7,9) and j%5==0:line((0,j,z-2),(0,j-3,z-7),.93,gold)
  for s in [-1,1]:
   line((0,6,12),(0,4,12+7*s),1.3,gold)
   if k==9:line((0,8,12+2*s),(0,17,12+8*s),1.8,lit)
 elif k in (1,6):
  rod(-35,38,1.5,ink)
  for s in [-1,1]:
   rod(s*27,s*32,2.2,gold);rod(s*32,s*44,1.5,tone)
   for h in (-1,1):
    line((0,s*29,12),(0,s*34,12+h*6),1.43,steel)
    line((0,s*34,12+h*6),(0,s*(41 if k==1 else 28),12+h*7),1.18,tone)
 elif k in (2,5):
  rod(-9,32,2,ink)
  for j in range(6,28,4):rod(j,j+1,2.1,gold)
  if k==2:
   ball(0,30,12,8,9,8,blue)
   for j in range(8):
    a=j*m.pi/4
    line((0,30,12),(11*m.sin(a),30,12+11*m.cos(a)),1.7,tone)
  else:
   box(0,30,3,16,16,18,'34315a')
   for j in [23,36]:box(0,j,2,18,2,20,gold)
   for s in [-1,1]:ball(s*8,30,12,2,5,5,tone)
  rod(36,42,2.4,lit)
 else:
  rod(-5,15,2.2,blue)
  for s in [-1,1]:
   for v0 in [-1,1]:line((0,8,12),(s*14,1,12+v0*4),1.35,tone)
   line((s*14,1,12),(0,-5,12),.5,lit)
   line((s*4,3,12),(s*4,16,12),1,gold)
 save('relic'+str(k))
json.dump(spec,open('forge.json','w'))
