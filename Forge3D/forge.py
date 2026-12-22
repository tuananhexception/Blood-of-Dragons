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
 new(13,97,24,2)
 twin=name=='twinblade'
 grip(-6,4)
 for i in [-1,1]:
  line((0,5,12),(0,4,12+i*5),1.2,bronze)
  line((0,5.5,12),(0,5,12+i*5),1.15,gold)
  line((0,5,12+i*5),(0,7,12+i*6),.77,lit)
 # Tapered diamond section, inlaid groove, glints and sharpened bevels.
 for v0 in range(12,reach*2+1):
  y=v0/2;u=y/reach;rise=curve*max(0,u-.52)**2*16
  width=(3.8-u if not twin else 3.1-.55*u)*min(1,(reach-y+.5)/7)
  for j in range(-9,10):
   f=abs(j*.5)/width
   if f>1:continue
   thick=round((1.6-f*1.27)*min(1,(reach-y+1)/4)*2)
   for x in range(-thick,thick+1):
    pal=['fff9b1','ff8329','af2442','603263','fffbd9'] if twin else ['bfffff','2c859c','48618d','91cdec','f6ffff']
    c=pal[0 if j==0 else 1 if abs(j)==1 else 4 if f>.81 else 2 if j>0 else 3]
    if (y-j*.5)%15<1.75 and f>.24:c=lit if twin else silver
    if x==0 and f<.8:c=ink
    box(x/2,y,12+rise+j*.5,.5,.5,.5,c)
 for side in [-1,1]:
  for i in range(3):line((side*1.4,7+i,12),(side*1.6,10+i*2,12),.86-i*.12,gold if i==0 else bronze)
  ball(2*side,6,12,1.2,2.4,2.65,gold)
  ball(2.8*side,6,12,.89,1.5,1.48,red if twin else aqua)
  ball(3.4*side,6.4,12.3,.42,.5,.5,silver)
 save(name)
new(25,93,25,2)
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
new(15,99,24,2)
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
new(29,37,24,2)
rod(-6,11,2,ink);rod(-6,-4,2.2,gold)
for j in (-1,1):
 line((0,9,12),(9*j,5,12),1.6,'137783')
 line((0,9,13),(9*j,5,13),.78,aqua)
 line((9*j,5,12),(11*j,1,12),1,lit)
 line((11*j,1,12),(0,-3,12),.36,silver)
line((0,-4,14),(0,14,14),.76,lit);ball(0,14,14,1.2,2,1.2,aqua)
save('crossbow')
new(11,49,24,2)
rod(-10,17,1.2,'713745');rod(12,15,1.65,gold);rod(15,21,1.2,silver)
save('pike')
new(11,37,31,2)
for s in [-1,1]:
 line((0,0,12),(0,-4,12+s*8),1.25,bronze)
 line((0,-4,12+s*8),(0,-7,12+s*11),.96,gold)
line((0,-7,1),(0,-7,23),.45,lit);rod(-8,10,.73,silver);save('longbow')
# Limb segments run from -4 to +4 along Y. Knuckles wrap around the same axis as the grip.
for name,color in [('sleeve','8d1f30'),('jadeSleeve','106f79'),('soldierSleeve','304877'),('lordSleeve','33244b'),('bracer',ink),('cuff','172642')]:
 new(9,15,9,2);line((0,-3.6,4),(0,3.6,4),1.97,color)
 if name in ('bracer','cuff'):
  for i in [-2,2]:line((0,i,4),(0,i+.5,4),2.38,gold if name=='bracer' else steel)
  box(0,0,5.5,3.5,5,.9,bronze if name=='bracer' else blue)
 save(name)
new(9,9,9,2)
ball(0,0,4,2.45,2.1,2.4,ink)
for j in range(3):ball(1,j*1.27-1.3,4.7,1.78,.74,1.58,skin)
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
json.dump(spec,open('forge.json','w'))
