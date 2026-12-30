"""Detailed landscape XY stacks. One voxel per art unit, front +Y."""
exec(open('sculpt.py').read().split('def unit(')[0])
from math import sin,cos,pi
r=random.Random(414)
# Individual sediment beds with eroded bevels and stepped, offset cap-rocks.
for typ,palette in [('spire',['273451','394562','586585','8092a2','a4b4b8','7da34b']),('mesa',['692f36','994233','bd5937','e17a3f','ffb357','fbd583']),('alp',['303d64','445479','5d75a0','92abcc','c4dfef','f9fbff'])]:
 new(79,71,111)
 for bx,by,radius,H in [(1,-5,25,96),(-18,5,15,57),(14,7,17,44),(1,17,12,26)]:
  if typ=='mesa':H=round(H*.76)
  for j in range(H):
   u=j/H
   rad=radius*(.96-.41*u+.063*cos(j*.36)+.047*sin(j*.59) if typ!='mesa' else .96-.24*u+.14*cos(u*6)+.05*sin(j*.9))
   if typ=='alp':rad*=1.32-u
   if H-j<=4:rad*=.52+.1*(H-j)
   q=round(bx+2*sin(j*.106))
   for dy in range(-round(rad*.76),round(rad*.76)+1):
    edge=round(.91*rad-max(0,abs(dy)-rad*.32)*.71)
    tone=3 if j%12 in [8,9,10] else 2
    if typ!='mesa':tone=2 if j%15<11 else 1
    if j>H-6 or (typ=='alp' and u>.63+.11*cos(.24*dy)):tone=5 if j>=H-4 or typ=='alp' else 4
    box(q,by+dy,j,edge*2,1,1,palette[tone])
    if dy>rad*.46:
     for offset in [-.47,.23,.68]:
      x=q+round(edge*offset+1.5*sin(j*.08))
      idx=1 if (j+int(offset*10))%24<18 else 3
      box(x,by+dy+1,j,3,2,1,palette[idx if tone<4 else tone])
    if tone<4:box(q-edge,by+dy,j,2,1,1,palette[0 if j%13<8 else 1])
  if typ=='spire':
   for i in range(10):
    a=i*2.4
    ball(bx+cos(a)*radius*.39,by+sin(a)*radius*.34,H-2,5,4,r.uniform(2,5),r.choice(['39583e','59843b','92af42']))
    if sin(a)>0:line((bx+cos(a)*radius*.36,by+radius*.45,H-3),(bx+cos(a)*radius*.36,by+radius*.6,H-14-i),.92,'557546')
 save(typ)
for winter in [0,1]:
 new(57,57,89)
 line((0,0,1),(0,0,69),3.36,'503031')
 for level in range(5):
  for i in range(13):
   a=i*2.4+.47*level;d=(19-level*3)*r.uniform(.8,1.1)
   x,y=cos(a)*d,sin(a)*d
   z=24+level*11+2*sin(a*3)
   line((0,0,z+3),(x,y,z-3),1.17,'553031')
   for j in range(4):
    f=1-j/4
    ball(x*f,y*f,z+j*3,5.8-level*.44,5.8-level*.44,5,['123f40','19634b','298355','70a846'][j])
    if winter:ball(x*f,y*f,z+j*3+3,5,5,3,'d9f5ff' if j%2 else 'a0cce7')
   if not winter and i%3==0:ball(x,y,z+3,3,3,3,'90bf50')
 save('firSnow' if winter else 'fir')
new(49,39,59)
for x,y,z,h in [(0,0,0,45),(-13,1,16,32),(12,0,23,41)]:
 if x:line((0,0,z),(x,y,z+4),3.45,'2c7750')
 line((x,y,z+3),(x,y,h),4,'225e51')
 for i in [-2,1]:
  line((x+i,y+3,z+4),(x+i,y+3,h),1.22,'669634' if i==1 else 'a7bc43')
 for j in range(z+6,h,5):box(x+4,y,j,3,2,1,'f4cb6b')
 if x<=0:
  for i in [-1,1]:ball(x+i*2,y,h+4,2.33,2,2.72,'e33b3c')
  ball(x,y,h+6,1.74,1.8,1.42,'ffe871')
save('cactus')
new(45,45,39)
for i in range(28):
 a=i*2.4;x=cos(a)*r.uniform(6,18);y=sin(a)*r.uniform(6,18);z=r.uniform(9,23)
 line((x*.43,y*.43,0),(x,y,z),1.01,r.choice(['436039','9ab143','5d873e']))
 if i%4==1:
  line((x,y,z),(x,y,z+7),1.6,'af582b')
  ball(x,y,z+8,1,1,2,'f4e09b')
save('reed')
new(71,71,86)
line((1,0,0),(-3,0,47),5,'4b2b38')
for j in range(9):
 a=j*2.4
 x,y=cos(a)*21,sin(a)*21;z=39+r.uniform(0,21)
 line((0,0,21),(x,y,z),3,'643936')
 line((0,0,16),(x*.6,y*.6,7),2.25,'512e31')
 line((x*.6,y*.6,7),(x*.85,y*.85,0),1.84,'512e31')
 ball(x,y,z,13,12,9,'123943');ball(x,y,z+5,11,10,7,'21614b')
 ball(x-2,y,z+8,9,8,6,'48854f')
 for k in range(4):
  xx=x+r.uniform(-9,9)
  line((xx,y+6,z+2),(xx,y+7,z-r.uniform(9,28)),1.25,r.choice(['376342','92a638']))
save('mangrove')
# Gate interior: deep wooden tunnel, tall exit, darkness at the far end.
new(65,83,55)
box(0,-34,0,58,5,45,'140f23')
for i in [-1,1]:
 box(i*28,0,0,6,72,45,'361e2d')
 for j in range(-30,37,8):box(i*27,j,0,7,3,44,'673239')
box(0,0,43,64,79,5,'3f2b32')
for j in range(-35,39,7):box(0,j,48,64,2,2,'794331')
save('passage')
new(23,23,45)
line((0,0,0),(0,0,28),4.5,'81402a')
for j in [6,23]:ball(0,0,j,5.6,5.6,1.5,gold)
for i in range(6):
 a=i*pi/3
 line((0,0,30),(cos(a)*9,sin(a)*9,33),1.6,maroon)
line((0,0,30),(0,0,36),7,'ffa132');ball(0,0,35,5.5,5.5,5,'ffed95')
save('torchpost')
new(31,35,46)
for s in (-1,1):
 line((s*4,0,1),(s*4,0,14),2.7,ink)
 box(s*4,1,0,5,7,3,'38283a')
for i in range(16):
 box(0,0,8+i,16-abs(i-4)*.47,11,1.5,'266077' if i not in [0,5,6] else gold)
for s in [-1,1]:
 line((s*7,0,21),(s*10,4,14),3,'245268')
 line((s*10,4,14),(s*2,9,18),2.8,'e5cb9b')
 line((s*7,5,22),(0,5,15),1.2,'ffe7a3')
ball(0,1,28,7.5,7,7.84,'eee1c7')
box(0,6,25,12,4,7,'e0a46e')
for s in [-1,1]:
 box(s*3,8,28,2,2,1,ink)
 line((s,8,29),(s*6,7,31),1,'fff4d4')
 line((s,8,26),(s*6,8,22),1,'fceacc')
for j in range(9):box(0,j*.35+8,25-j,9-j*.8,3,1,'f9e6bf')
ball(0,-1,37,4,4,4,'e7ded3');box(0,-1,35,11,10,1.6,maroon)
line((12,4,0),(12,4,39),1.2,'92471f');ball(12,4,38,2.4,2.4,3,gold)
save('mentor')
new(39,35,48)
line((0,0,0),(0,0,39),4,'804131')
for j in [5,19,27,31,35]:ball(0,0,j,4.6,4.6,1.48,'deab58')
for i in [-1,1]:
 line((0,0,19),(i*14,8,23),2.3,'9f5835')
 line((0,0,6),(i*12,7,0),2.34,'552e27')
line((0,0,12),(0,14,9),2.4,'b46d37')
save('woodenMan')
json.dump(spec,open('highlands.json','w'))
