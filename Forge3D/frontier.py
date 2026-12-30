"""Voxel slices for Đông Loan. Forward is +Y."""
exec(open('village.py').read().split("for typ in")[0])
from bake import load,render
from PIL import ImageDraw
import math
import json
# 4 guild colours and stall canopies
colors=['268875','af4328','405897','8c5831']
for idx,c in enumerate(colors):
 new(95,63,74,2)
 for x in (-33,33):
  for y in (-12,12):
   box(x,y,0,5,5,38,'482833');box(x,y,2,7,7,3,'846254')
   box(x,y,31,7,7,2,'e9a447')
 box(0,-10,2,64,5,30,'614033')
 for x in range(-30,31,7):box(x,-7,2,1,1,28,'352334')
 for j in range(3):box(0,12,1+j*4,65,10,4,['502d28','85452f','9c6237'][j])
 box(0,12,12,72,14,2,'c88c5a')
 box(0,17,4,61,1,1,gold)
 for x in range(-40,41):
  for y in range(-19,20):
   z=36+round((19-abs(y))*.53+4*(x/40)**6)
   box(x,y,z,1,1,2,c if x%12<10 else 'ce9c58')
  box(x,19,33+round(4*(x/40)**6+math.cos(x*.45)),1,1,5,c)
  box(x,19,32+round(4*(x/40)**6+math.cos(x*.45)),1,1,1,'ffc363')
 for x in [-31,31]:lantern(x,16,26)
 for j in range(-2,3):
  x=j*10
  if idx==0:
   ball(x,12,17,3.3,3,3.4,['ea3244','5b97bd','fcce50'][j%3]);box(x,12,20,4,3,2,lit)
  elif idx==1:
   line((x,11,15),(x+7,11,29),1.5,steel);line((x-3,11,21),(x+6,11,16),1,gold)
  elif idx==2:
   ball(x,10,17,4,3,4,'8092ae');box(x,12,16,9,3,1,gold);box(x,13,16,2,1,6,lit)
  else:
   ball(x,10,15,5,5,4,'e5a343')
 save('stall'+str(idx))
 new(37,39,42,3)
 for i in (-1,1):
  box(i*3,1,0,5,6,5,ink);line((i*6,0,18),(i*8,3,11),2.5,c);ball(i*8,4,10,2,2,2,skin)
 for j in range(16):
  box(0,0,j+4,14-j//5,10,1,lit if j in [1,8] else c)
 line((-5,5,19),(3,5,12),1,lit)
 ball(0,0,24,7,6,7,ink);box(0,4,20,11,5,7,skin)
 for i in (-1,1):box(i*3,7,23,2,1,2,ink)
 if idx==0:
  ball(0,0,29,8,7,3,'f0d5aa');ball(0,-2,33,4,4,3,ink);ball(0,7,20,4,2,3,'ffe4bc')
 elif idx==1:
  box(0,0,26,15,14,3,c);ball(0,5,20,5,3,3,'472726');box(0,8,20,3,1,1,skin)
 elif idx==2:
  ball(0,0,28,8,8,5,'728495');ball(0,0,27,9,9,1,gold);line((0,5,31),(0,-5,35),2,c)
 else:
  for k in range(8):ball(0,0,27+k,11-k*1.35,11-k*1.35,1,['f3c766','aa6032'][k%2])
 save('vendor'+str(idx))
# Chestnut war horse, four separate hind and fore limbs and tack.
for frame in range(17):
 new(49,63,51,4)
 f=(frame-1)*m.pi/4
 rear=max(0,(frame-8)/8)
 coat='9b4931';mane='271c2a';highlight='cb7541'
 bounce=0 if not frame else round(m.cos(2*f))
 for i in [-1,1]:
  for j in [-1,1]:
   a=f+(i<0)*m.pi+(j<0)*2.2
   step=m.sin(a)*8 if frame else 0;lift=max(0,m.cos(a))*6 if frame else 0
   if rear:
    step=rear*(6 if j>0 else -3);lift=(11+3*i)*rear if j>0 else 0
   q=(i*4.3,10*j,20+bounce)
   k=(i*4.6,11*j+step*.47+(2 if j==1 else -2),11+lift*.45)
   hoof=(i*5,11*j+step,2+lift)
   line(q,k,2.65,coat);line(k,hoof,1.75,mane)
   ball(i*5,11*j+step,4+lift,2,2,1.6,'fce8bb');box(i*5,11*j+step+.5,lift,4.5,5,2.5,mane)
 z=19+bounce
 ball(0,1,z,7.5,17,7.5,coat);ball(0,-10,z+1,7.7,8.8,7.6,coat)
 line((0,10,z),(0,18,z+13),5.2,coat)
 line((0,18,z+15),(0,25,z+10),3.7,highlight)
 ball(0,25,z+10,4,3.4,2.8,'412630')
 line((0,8,z+5),(0,16,z+17),2.6,mane)
 for i in [-1,1]:
  line((i*2,18,z+15),(i*3,17,z+20),1.25,coat)
  ball(i*3.7,21,z+14,.8,.9,.85,ink)
  line((i*4,19,z+16),(i*4,23,z+8),.72,red)
  line((i*4,23,z+9),(i*5,3,z+12),.55,'663130')
  ball(i*4,23,z+10,1,1,1,lit)
  box(i*7.3,-1,z-5,2,14,10,'6d192e')
  box(i*8,-1,z-5,1,14,1.5,gold)
  line((i*8,1,z+4),(i*8,1,z-6),.8,'49372b')
  box(i*8,1,z-6,1,4,1,lit)
 line((0,20,z+17),(0,25,z+13),.93,'fce8bb')
 ball(0,-2,z+6,7,9,2,'492638')
 for k in range(14):
  ball(m.sin(f)*k*.19,-16-k*.67,z+4-k*(.61 if frame else 1.03),2.35,2,2.6,mane)
 # Bridle discs, braided mane, cavalry saddlecloth and layered chest harness.
 for side in (-1,1):
  ball(side*2.37,27.48,z+10,.68,.59,.58,'241722')
  ball(side*4.17,21,z+14.28,.32,.44,.35,cream)
  line((side*4,24,z+10),(0,27,z+12),.52,gold)
  line((side*6,8,z+4),(side*4,16,z-1),.99,maroon)
  line((side*4,16,z-1),(0,17,z-2),1,gold)
  for j in range(3):
   line((side*8.44,-7+j*4,z+3),(side*8.44,-5+j*4,z-1),.4,gold)
   line((side*8.44,-5+j*4,z-1),(side*8.44,-3+j*4,z+3),.4,gold)
   ball(side*8.48,-5+j*4,z-4.38,.54,.72,.82,'39cdb9')
  for k in range(7):
   line((0,15-k,z+17-k*1.43),(side*3.4,12-k,z+14-k*1.28),1.12,'482634' if k%2 else mane)
  for j in range(4):
   ball(side*4.7,11+j,z+2-j*.5,.8,.81,.95,lit if j%2 else gold)
 ball(0,17,z-2,2,1.3,2,gold);ball(0,18,z-2,1.26,.82,1.28,'25c4ad')
 save('pony'+str(frame))
# Frontier, wreckage, sharpened stakes, banners
new(66,42,44,2)
for i in range(-24,25,8):
 line((i,-7,0),(i,10,28),2.7,'583530');line((i,8,24),(i,12,32),1.45,'d89652')
for z in [8,17]:box(0,7,z,57,4,4,'703c2a')
save('spikes')
new(64,34,78,2)
box(0,0,1,5,5,67,'562729');ball(0,0,70,2,2,4,lit)
for i in range(1,29):
 for j in range(32):
  if i>23 and j%6<2:continue
  k=round(m.sin(i*.25)*2)
  box(i,k,35+j+k,1,1,1,'daa454' if j in (1,30) or abs(14-i)+abs(16-j)==10 else '263450')
for x,z in [(-6,0),(6,0),(0,4),(0,-4)]:box(14+x,2,50+z,2 if x==0 else 4,2,3,lit)
save('song')
new(61,50,48,2)
box(0,0,6,42,22,9,'68322a')
for k in range(-18,19,5):box(k,0,9,3,25,9,'995632')
for i in (-13,13):
 ball(i,12,9,9,3,9,'371f29');ball(i,15,9,7,1,7,'834032');ball(i,16,9,3,2,3,gold)
line((4,0,14),(25,-4,28),2,'472738')
save('wreck')
# Vietnamese shallow-water skiff with a bamboo sail
new(117,45,96,2)
for i in range(-52,53):
 h=round((i/52)**4*11);w=round(16-12*(abs(i)/52)**2)
 box(i,0,h,1,w*2,9,'873e27')
 box(i,0,h+9,1,w*2,1,'d98b4c')
 for side in (-1,1):
  box(i,side*w,h+6,1,2,8,wood);box(i,side*w,h+13,1,2,1,gold)
box(0,0,8,4,4,78,'4a2223')
for j in range(60):
 for i in range(-16,round(29-15*(j/60)**2)):
  box(i,round(6*m.sin(m.pi*(i+16)/44)),19+j,1,1,1,'944627' if j%9==0 else ('dd702e' if i>2 else 'ffc768'))
line((-39,2,27),(-9,-20,0),1.8,wood)
save('skiff')
new(45,45,26,2)
for j in range(7):
 a=j*m.tau/7
 x,y=10*m.cos(a),10*m.sin(a)
 ball(x,y,2,9,8,1,'508e56')
 line((0,0,3),(x*.5,y*.5,13),1.4,'567c3e')
 line((x*.5,y*.5,11),(x*.87,y*.87,20),3,'fb7095')
 line((x*.5,y*.5,13),(x*.65,y*.65,22),2,'ffb7c8')
ball(0,0,17,5,5,4,'ffcd4a')
save('lotus')
new(47,47,123,2)
for j in range(5):
 box(0,0,4*j,43-4*j,43-4*j,4,['41404c','696270'][j%2])
box(0,0,20,18,18,78,'655d68')
for j in range(6):
 box(0,0,25+12*j,20,20,2,'968370')
for s in (-1,1):
 for t in (-1,1):
  box(8*s,8*t,20,3,3,79,'a09b90')
for j in range(3):box(0,0,97+4*j,28+3*j,28+3*j,4,[gold,wood,stone][j])
ball(0,0,113,8,8,7,'f7bc44')
save('pillar')
new(107,83,78,2)
for i in range(-48,49):
 z=round(5+42*(1-abs(i)/48))
 box(i,0,z,1,72,3,'bd7e54' if i%18 else '693523')
 if abs(i)>12:box(i,35,0,1,2,z,'91432a')
 box(i,-35,0,1,2,z,'843728')
for y in (-36,36):box(0,y,0,4,4,63,wood)
box(0,0,48,4,78,3,wood)
for s in (-1,1):box(12*s,36,0,3,4,38,red)
save('tent')
json.dump(spec,open('frontier.json','w'))
