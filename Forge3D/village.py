exec(open('sculpt.py').read().split('def unit(')[0])
ri=random.randint;pick=random.choice
stone='837c72';cream='ffdea0';wood='77312c'
def roof(w,d,z,c):
 # Raised tiled eaves and recurved gable ends
 for x in range(-w,w+1):
  for y in range(-d,d+1):
   u=abs(x)/w;r=abs(y)/d
   h=z+round(5*u**8+4*u**16*r**2+(1-r)**1.5*d*.7)-int(x%4==1)
   if abs(x)>w-3 and r<.62:continue
   box(x,y,h-3,1,1,4,c[x%4] if abs(y)%6 else c[1])
   if y%6==0:box(x,y,h-.4,1,.8,.8,c[0])
   if abs(y)==d:
    box(x,y,h-3,1,1,1,gold);box(x,y,h-1,1,1,1,c[3])
 h=z+round(.7*d)
 box(0,0,h,2*w-5,4,3,maroon)
 box(0,0,h+2,2*w-5,3,1,gold)
 for i in [-1,1]:
  for y in [-d,d]:
   line((i*(w-7),y,z+2),(i*(w+2),y,z+10),1.5,maroon)
   line((i*(w+2),y,z+9),(i*(w+3),y,z+14),1.1,gold)
  line((i*(w-12),0,h+2),(i*(w-1),0,h+8),2,maroon)
  ball(i*(w-1),0,h+10,2,2,3,gold)
def lantern(x,y,z):
 line((x,y,z+5),(x,y,z+13),.5,ink)
 ball(x,y,z,5,5,6,'d62127')
 ball(x,y,z,4.1,5.35,5.5,'ff5826')
 box(x,y,z-7,5,5,2,gold);box(x,y,z+5,5,5,2,gold)
 box(x,y,z-12,2,2,5,red)
tile=['b64023','973222','cc5029','e76832']
for typ in ['gate','hall','hut']:
 new(165,65,102,1.5)
 w=69 if typ=='hall' else 55
 if typ!='gate':
  box(0,0,0,2*w,35,6,stone);box(0,0,5,2*w,36,2,'c1ac88')
  box(0,-3,6,2*w-6,26,37,wood)
  for i in range(-w+7,w-5,4):
   box(i,11,11,3,3,21,maroon);box(i,12,20,2,2,12,cream)
   for z in (20,24,28,32):box(i,13,z,4,1,1,wood)
  for i in (-1,1):box(i*9,12,6,17,5,30,red);box(i*3,16,17,2,2,3,gold)
 for x in [-w+7,-27,27,w-7]:
  for y in (-9,10):
   box(x,y,0,12,12,5,stone);box(x,y,4,11,11,3,'bda282');box(x,y,7,8,8,35,wood)
   box(x-1,y+4,7,5,1,34,red)
   for j in [8,34,37,41]:box(x,y,j,10,10,2,gold if j!=37 else maroon)
 for j in range(4):box(0,0,36+j*2,2*w+j*3,28+j*3,2,[wood,red,gold,maroon][j])
 for x in [-38,38]:lantern(x,16,28)
 box(0,18,32,36,3,11,gold);box(0,20,33,34,1,9,'303142')
 for i in range(-1,2):
  ball(i*10,21,37,3,1,3,gold);box(i*10,22,37,3,1,1,red)
 for side in [-1,1]:
  for j in range(4):
   x=side*(23+j*9)
   box(x,15,35,4,6,2,'3c5c59');box(x,16,37,7,6,2,cream)
   box(x,17,39,9,6,2,wood);box(x,19,39,2,2,2,gold)
  for x in [27,48]:
   for h in (11,28):box(side*x,14,h,8,1,1,'ffad39')
  if typ!='gate':
   for j in range(3):
    box(0,18+j*3,0,35+j*3,4,6-2*j,'ceac83' if j%2 else 'af8366')
   for j in range(4):
    for k in range(3):ball(side*(4+j*3.4),15.5,10+k*6,.68,.72,.72,gold)
 roof(w+7,23,44,tile if typ!='hut' else ['243948','2e5664','377573','55968b'])
 if typ=='hall':
  box(0,0,57,80,20,13,red)
  for x in range(-35,36,7):
   box(x,11,60,5,2,8,'45243b');box(x,12,61,3,1,6,'ffb559');box(x,13,64,5,1,1,wood)
  roof(48,18,70,tile)
 save(typ)
new(53,21,32)
box(0,0,0,53,10,20,'c3a37c')
for z in [1,5,9,13,17]:
 for x in range(-25+z%8,27,11):box(x,5,z,10,2,3,pick(['ccb696','d4ae82','c79f76','d8b88f']))
for i in range(-26,27):
 for j in range(-9,10):
  box(i,j,24-abs(j)//2,1,1,3,tile[i%4])
save('wall')
for i in range(3):
 new(43,41,30)
 for j in range(7):
  x=ri(-11,11);y=ri(-10,10)
  ball(x,y,3,ri(4,9),ri(5,9),ri(3,10),pick(['53665b','657570','919278','596868']))
 save('rock'+str(i))
new(51,51,32)
for i in range(43):
 x=ri(-18,18);y=ri(-15,15)
 ball(x,y,ri(3,12),ri(3,7),5,4,pick(['456323','708c2c','8fa431','477229']))
 if i%4==0:ball(x,y,16,1.6,1.6,2,pick(['ff9433','ffd553','fff9b0']))
save('bush')
new(87,79,105)
for i in range(8):
 x=ri(-18,18);y=ri(-12,12);h=ri(51,82);dx=ri(-13,13)
 line((x,y,1),(x+dx,y,h),1.7,'47652a')
 for j in range(1,h,9):ball(x+dx*j/h,y,j,2,2,1,'96af3b')
 for j in range(9):
  z=h-ri(0,32);p=(x+dx*z/h,y,z)
  end=(p[0]+ri(-15,15),y+ri(-12,12),z+ri(3,9))
  line(p,end,.7,'375a23')
  for k in range(5):line(end,(end[0]+ri(-9,9),end[1]+ri(-7,7),end[2]+ri(-10,3)),1.2,pick(['8bac33','48772b','99ac3e','2c6021','6a9c32']))
save('bamboo')
for i in range(2):
 new(107,103,100)
 line((0,0,0),(4,3,54),6,'653932')
 for j in range(19):
  x,y=ri(-29,29),ri(-26,26);h=71-(x*x+y*y)//49+ri(-6,6)
  line((3,0,22),(x,y,h),2.7,'583433')
  ball(x,y,h,16,15,11,'275533')
  for k in range(13):
   col=pick(['a9b933','57982d','70a831','488733','94ad34']) if not i else pick(['e2592e','dc3f28','ef7a29','bc3526'])
   ball(x+ri(-13,13),y+ri(-11,11),h+ri(1,10),ri(5,9),ri(4,7),ri(4,7),col)
 save('tree'+str(i))
for i in [-1,1]:
 new(63,19,76)
 box(0,0,0,9,9,4,stone);box(0,0,3,6,6,4,wood);box(0,0,5,3,3,60,'853c25')
 box(0,0,59,5,5,3,gold);ball(0,0,66,2,2,4,gold)
 for x in range(2,28):
  for z in range(27):
   y=round(2*m.sin(x*.26))
   col=red
   if min(x-2,27-x,z,26-z)<2:col=['da3825','ffbd39'][min(x-2,27-x,z,26-z)]
   elif abs(x-14)+abs(z-13) in [8,9] or (x-14)**2+(z-13)**2<17:col='ffde59'
   box(i*x,y,32+z+round(2*m.cos(x*.24)),1,1,1,col)
 for j in [34,58]:box(i*23,0,j,15,1,2,red)
 save('flag'+str(i))
new(27,29,55)
box(0,0,0,9,9,4,stone);box(0,0,3,3,3,43,wood);box(4,0,45,19,3,2,wood);lantern(8,0,32)
save('lamp')
new(41,41,26)
for i in range(25):
 x,y=ri(-13,13),ri(-12,12);h=ri(7,16)
 line((x,y,1),(x+ri(-3,3),y,h),1,pick(['99a436','ae9629','d5a637']))
 line((x,y,h),(x+ri(-4,4),y,h-4),1,'ffcc47')
save('rice')
json.dump(spec,open('village.json','w'))
