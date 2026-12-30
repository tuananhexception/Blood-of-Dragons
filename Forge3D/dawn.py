"""Native pixel art, title panorama of the citadel above the sea of clouds."""
import math as m,random as r
from PIL import Image,ImageDraw
r.seed(740);R=r.randint
W,H=960,540
im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
def blend(a,b,t):return tuple(int(i+(j-i)*min(1,max(0,t))) for i,j in zip(bytes.fromhex(a),bytes.fromhex(b)))
def poly(c,*pts):d.polygon(pts,'#'+c)
def line(c,*pts,w=1):d.line(pts,'#'+c,w)
def orb(x,y,r,c):d.ellipse((x-r,y-r,x+r,y+r),'#'+c)
for y in range(H):
 for x in range(W):
  h=m.hypot(x-715,y-202)
  t=.83-y/360-(1-h/324)*.56
  im.putpixel((x,y),blend('ffba69','183155',round(t*40)/40) if t>0 else blend('ffba69','ffefd0',-t*2.4))
orb(715,202,97,'ffde87');orb(715,202,93,'fff3bc')
for i in range(62):
 x=R(40,980);y=R(30,265)
 for j in range(R(4,18)):
  z=y+R(-3,3);a=x+R(-20,64);line(r.choice(['fba574','ffe7a1','ffd18e']) if y>120 else 'ca8071',(a,z),(a+R(8,75),z))
for k,c in enumerate(['d2866d','a35f60','754558','4a354b','2b283e']):
 base=271+k*36
 for x in range(-40,1040,57):
  h=R(55,145)+int(.23*abs(x-721));a=x+R(-35,25);y=base-h
  poly(c,(a-115,base),(a-40,y+38),(a-19,y+15),(a,y),(a+25,y+27),(a+85,base))
  for j in range(35):
   dx=R(-38,37);z=y+abs(dx)+R(0,16)
   poly(c,(a+dx,z),(a+dx+R(6,13),z+5),(a+dx+R(11,37),base),(a+dx-25,base))
   if j%4==0:line(['efab7b','d37c63','9a5761','684052','49334a'][k],(a+dx,z),(a+dx-6,z+17),(a+dx-18,z+32))
 d.rectangle((0,base,W,H),'#'+c)
 for j in range(195):
  x=R(-50,W);y=base+R(-13,15);s=R(15,98)
  d.ellipse((x-s,y,x+s,y+R(2,21)),blend(c,'ffc290',.39 if k<3 else .14))
# Citadel roofs curl upward at each ridge end.
def temple(x,y,s,n):
 def p(a,b):return round(x+a*s),round(y+b*s)
 for i in range(n):
  w=55-5*i;h=-i*29
  poly('391e35',p(-w+20,h),p(w-20,h),p(w-20,h-27),p(-w+20,h-27))
  for v in range(-w+22,w-21,7):
   line('b94b32',p(v,h),p(v,h-21),w=2)
   for u in [2,4]:line('ffb53d',p(v+u,h-4),p(v+u,h-16))
  for a in [-1,1]:
   poly('231c32',p(0,h-17),p(a*(w-10),h-16),p(a*(w+4),h-27),p(a*w,h-27),p(a*(w-14),h-24),p(0,h-41))
   line('ef8944',p(a*(w+4),h-28),p(a*(w-9),h-24),p(0,h-42))
   line('cf6536',p(a*(w+2),h-25),p(a*(w-10),h-17),p(0,h-18))
   for v in range(5,w-8,6):line('473146',p(a*v,h-20),p(a*v*.6,h-33+v*.17))
   orb(*p(a*(w-15),h-12),max(1,round(s*2)),'ff571d')
 line('3b2138',p(0,h-37),p(0,h-66),w=2);orb(*p(0,h-54),3,'3b2138')
for i in range(28):
 x=R(410,1010);y=R(327,395);temple(x,y,r.uniform(.42,.87),R(1,2))
temple(822,320,1.51,4);temple(920,323,1.2,3);temple(745,339,1.11,2)
for x in range(705,999,18):
 line('231e32',(x,342),(x,357),w=7)
poly('1d1c30',(686,351),(960,350),(960,540),(515,540))
for i in range(380):
 x=R(545,982);y=R(354,538)
 if x+y<1062:continue
 line(r.choice(['412337','674036','2c273c']),(x,y),(x+R(5,25),y),w=R(1,3))
# A lone traveller at the mountain pass, looking into the morning sun.
poly('111425',(0,491),(463,480),(583,431),(654,429),(707,453),(831,481),(960,452),(960,540),(0,540))
for i in range(260):
 x=R(370,964);y=int(435+abs(x-620)*.18+R(-7,46));line('281e30',(x,y),(x+R(2,26),y-R(0,5)),w=R(1,3))
ink='161524'
poly(ink,(602,291),(644,290),(671,363),(644,357),(667,419),(637,408),(635,436),(622,436),(621,391),(589,438),(576,438),(588,400),(544,413),(582,359),(574,371))
orb(624,278,18,ink);poly(ink,(575,277),(623,251),(669,276),(641,280),(604,281))
line('ffc668',(623,251),(669,276),(641,278));line('ee9856',(646,294),(671,363),(657,359))
line(ink,(691,318),(538,410),w=7);line('ffce7c',(642,347),(538,410),w=2);line(ink,(646,332),(666,362),w=5)
for j in range(6):line('3d2633',(622-j*3,324),(594-j*6,395-j))
for i in range(2):
 pts=[(640-j,round(293-12*m.sin(j*.057)-j*.24+14*sin)) for j in range(190) for sin in [m.sin(j*.018+i*.72)]]
 poly('b51e2e' if i else 'ee3623',*pts,*[(x,y+int(14*(x-450)/190)) for x,y in reversed(pts)])
for i in range(17):
 x=R(475,770);y=R(102,198);s=R(3,9);line('412739',(x-s,y-2),(x,y+2),(x+s,y-4),w=2)
# Maple boughs framing the outer edge.
for x,y,sign in [(955,14,-1),(21,8,1),(942,503,-1)]:
 for j in range(18):
  q=x+sign*R(10,261);v=y+R(-28,71);line(ink,(x,y),((x+q)//2,y+22),(q,v),w=R(2,9))
  for k in range(42):
   a=q+R(-32,32);b=v+R(-13,21);s=R(1,8)
   poly(r.choice(['671e32','aa2330','cd3127','fa4c23','f88838']),(a-s,b),(a+s,b-3),(a+1,b+s))
for x in range(670):
 t=max(0,(x-290)/380)**1.6
 for y in range(H):
  k=.12+.88*t
  im.putpixel((x,y),tuple(round(a*k+b*(1-k)) for a,b in zip(im.getpixel((x,y)),(11,18,32))))
im.save('assets/dawn.png')
