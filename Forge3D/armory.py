"""Horizontal sprite strips for three armour traditions. Neck pivot 8, breast 10, belt 8."""
exec(open('sculpt.py',encoding='utf8').read().split('def unit(')[0])
from math import cos,sin,pi,tau
white='fff6d7';ice='bdffff';iron='3e516b';black='17132b';ruby='fa354f';aqua='22e8cb'
palettes=[
 [('6a3732','de8746','ffce73','e94727'),('184d52','eb9c33','ffec9f','14ffdc'),('78212b','f6b534','fff6b5','43ffe8')],
 [('4a536d','93acbd','cee0ec','406dc4'),('354670','c8e9fc','fcffff','4594fd'),('323251','ffbb52','fff2bc','9c6bff')],
 [('322849','a45935','ffcd6b','f64957'),('30243c','e0473e','ffa24c','fdf2d1'),('811e39','e5a534','ffeab3','ff572b')]]
for culture,pal in enumerate(palettes):
 viet,knight,sam=[culture==k for k in range(3)]
 for tier,(base,rim,shine,gem) in enumerate(pal,1):
  key=str(3*culture+tier)
  new(37,45,32,4)
  ball(0,-.48,13,9.12,8.91,6.7,base)
  for i in range(10):
   a=i*pi/5
   for b in np.linspace(0,1.52,21):
    ball(9.04*sin(a)*cos(b),8.83*cos(a)*cos(b)-.48,13+6.64*sin(b),.41,.41,.48,rim)
  for j in range(3):ball(0,0,10.7+j*.74,9.81-j*.36,9.85-j*.22,.65,[rim,base,shine][j])
  for s in [-1,1]:
   for j in range(3):
    box(8.63*s,-.5,5+j*1.7,1.84,11,1.92,base)
    box(9.37*s,-.5,5+j*1.7,.65,11,.48,rim)
   if viet:
    for j in range(tier+1):
     line((s*4,8,11+j),(s*(11-j*.64),5,12+j*2),.86,rim)
     line((s*(11-j*.64),5,12+j*2),(s*(14-j),2,15+2*j),.6,shine)
    for j in range(4):ball(s*(j+1)*1.58,9.52-j*.63,11.46,.44,.58,.42,shine)
   if knight:
    box(0,8.52,4,15,3,5.55,base);box(0,9.39,9.46,15,1.21,.98,ink)
    line((0,10.55,9),(7*s,9.75,8.56),.48,shine)
    for j in range(3):box(s*(1.8+j*1.74),10.1,4.43,.74,.68,3,black)
    line((0,10.16,4),(0,10.32,11),.72,rim)
    if tier>1:
     for j in range(tier):line((s*8,0,11+j),(s*(12+j),-4,14+j*2),.95,rim if j!=1 else gem)
   if sam:
    for j in range(4):
     ball(s*(8+j*.8),-2,10-j*1.82,2.08,7.6,1.44,base)
     line((s*(9.77+j*.8),-6,10-j*1.82),(s*(9.77+j*.8),3,10-j*1.82),.55,rim)
    box(s*8,6,11,3,2,4,rim);ball(s*8,7,13,1,.5,1,gem)
    for j in range(24):
     u=j/23;ball(s*(1+11*sin(u*1.47)),9-u*4,12+u*u*(9+tier*1.98),1.84-u*1.47,1.04,1.57-u*.81,shine if u>.76 else gold)
  if not sam:
   for k in range(32):
    u=k/32
    ball(0,2-u*(15+2*tier),19.6+(3+tier)*sin(u*4.3),2.25-u,1.29,2.6-1.28*u,gem)
    ball(0,2-u*(15+2*tier),21.87+(3+tier)*sin(u*4.3),1.17-u*.51,1,.58,shine)
  else:
   for j in range(4):box(0,-7.2-j*.68,10-j*1.77,18+j,3,1.86,base);box(0,-8.73-j*.68,10-j*1.77,18+j,.52,.55,rim)
  for s in [-1,1]:line((0,9.54,11),(s*3,8.8,15),.66,rim)
  ball(0,9.4,13,2.22,1.02,2.43,rim);ball(0,10.25,13,1.18,.75,1.48,gem);ball(-.4,10.87,13.41,.42,.35,.43,white)
  save('crown'+key)
  new(37,39,23,4)
  ball(0,0,8,7.6,6.08,6.32,base)
  for s in [-1,1]:
   for j in range(4):
    w=5.18-j*.27
    if sam:
     box(s*(10-j*.58),0,5+j*2,6.4,12,2.17,base);box(s*(10-j*.58),0,5+j*2,6.76,12.43,.61,rim)
     for k in [-4,0,4]:ball(s*(13-j*.58),k,6+j*2,.66,.59,.69,gem)
    else:
     x=s*(8.86-j*.21);z=7+j*1.74
     ball(x,0,z,w,5.42,1.85,base);ball(x,0,z-.73,w+.22,5.57,.74,rim)
     for k in [-1,0,1]:ball(x+1.77*k,5.2,z+.27,.43,.52,.44,shine)
   for k in [-1,1]:
    for j in range(5):
     if knight:
      ball(s*3,k*4.1,9,4.22,2.66,4.44,base)
      line((0,7*k,6+j*.61),(s*6.2,5.8*k,8+j*.76),.39,rim if j in [0,4] else iron)
     else:
      box(s*3,5.56*k,4+j*1.79,6.11,1.76,1.81,base)
      box(s*3,6.38*k,4+j*1.79,6.11,.59,.47,rim)
      for x in [1,3,5]:ball(s*x,6.68*k,5.21+j*1.79,.33,.41,.46,gem if sam else shine)
   line((s*6,4,13),(0,7,10),.68,shine)
   if tier>1:
    for j in range(tier-1):line((s*(10+j),0,13),(s*(13+j),-2,15+j*2),.96,rim)
  for s in [-1,1]:
   ball(0,s*6.84,8.41,3.02,1.24,3.05,rim)
   ball(0,s*7.74,8.41,2.53,.56,2.52,base)
   for j in range(8 if viet else 4 if knight else 3):
    a=tau*j/(8 if viet else 4 if knight else 3)
    line((0,s*8.21,8.41),(2.11*sin(a),s*8.21,8.41+2.11*cos(a)),.35 if viet else .59,shine)
   ball(0,s*8.52,8.41,.93,.64,1,gem)
  save('chest'+key)

  new(27,27,16,4)
  for k in range(8):
   a=k*pi/4
   for j in range(4):
    r=9.42-j*.7;z=1.16+j*1.98+(.94*(k%2) if knight else 0)
    for t in np.linspace(-.334,.334,19):
     x,y=r*sin(a+t),r*cos(a+t)
     ball(x,y,z,.77,.77,1.74 if knight else 1.32,base)
     ball(x,y,z-.96,.85,.85,.4,rim)
     if abs(t)<.03 or .25<abs(t)<.29:ball(x*1.08,y*1.08,z+.12,.41,.41,.51,gem if sam else shine)
  ball(0,0,9,8.52,8.24,1.77,rim);ball(0,8,9,2.6,1.31,1.85,shine);ball(0,9,9,1.56,.92,1.2,gem)
  save('skirt'+key)
  for name,pivot in [('shin',5),('guard',4)]:
   new(11,13,12,5)
   for j in range(4):
    w=(3.38 if name=='shin' else 2.92)-j*.19
    y=j*1.9-2.8
    if sam:box(0,y,pivot-w,w*2,2.54,w*2,base)
    else:ball(0,y,pivot,w,1.98,w,base)
    ball(0,y-.88,pivot,w+.25,.49,w+.24,rim)
    for s in [-1,1]:
     ball(0,y,pivot+w*s,.63,1.25,.59,shine)
     ball(w*s,y,pivot,.41,.52,.53,gem)
   if knight:ball(0,-3,pivot+2.77,2.46,2,1.43,rim)
   save(name+key)
weapons=['claymore','waraxe','halberd','katana','naginata','sai']
for i,name in enumerate(weapons):
 new(23,121,31,2)
 pole=i in (2,4);root=[7,28,33,6,31,4][i];end=[46,38,56,37,57,26][i];t=[-11,-16,-34,-10,-31,-7][i]
 rim=[gold,'cc7348',lit,'ffe483',gold,'eba956'][i];gem=['6ecaff','ff6032','924efd','ff2344','24ffde','ca84ff'][i]
 line((0,t,12),(0,root,12),1.33,maroon if pole else ink)
 for j in range(t+1,root,2):
  ball(0,j,12,1.43,.42,1.45,rim if j%6 in (1,2) else iron)
  if i>=3:line((1.26,j-1,11),(1.26,j+1,13),.36,lit)
 for y in (t,root):
  ball(0,y,12,2.1,1.57,2.19,rim);ball(0,y,12,2.34,1,1.13,gem)
 if i==1:
  for s in [-1,1]:
   for k in range(24):
    u=k/23;z=12+s*(11 if s<0 else 15)*u
    ball(0,31-u*3,z,2.48-u,3+u*u*7,1.18,iron if k<19 else steel if k<22 else white)
    ball(0,31-u*3,z,2.67-u,.94+u,1,rim if k<16 else gem)
 elif i==5:
  for s in [-1,1]:
   line((0,4,12),(0,6,12+5*s),1.02,rim);line((0,6,12+5*s),(0,14,12+4*s),.77,steel)
 elif i==0:
  for s in [-1,1]:
   line((0,7,12),(0,6,12+s*7),1.34,rim);line((0,6,12+s*7),(0,9,12+s*9),.92,lit)
 elif i==2:
  for j in range(18):
   u=j/17
   ball(0,33-u*2,12-10*u,1.91-u,3+4*u,1.15,rim if j==0 else steel if j<15 else white)
   ball(0,33,12+u*9,1.87-u,6-5*u,1,iron if j<14 else gem)
 else:ball(0,root,12,4.18,.74,4.63,rim)
 if i!=1:
  for j in range((end-root)*2):
   u=j/((end-root)*2);w=[3.16,0,2.47,1.65,2.56,1.19][i]*min(1,(1-u)*(3 if i==2 else 7));z=12+(6*u*u if i==4 else 3.5*u*u if i==3 else 0)
   y=root+j*.5
   ball(0,y,z,1.18-u*.53,.86,w,steel);ball(0,y,z-w,.63,.7,.61,white)
   ball(0,y,z+w*.3,1.35-u*.59,.66,w*.4+.1,iron if i!=3 else '523653')
   if u<.76:ball(0,y,z,1.47-u*.58,.62,.4,gem)
 ball(0,root,12,2.42,2.44,2.62,rim);ball(0,root,12,2.71,1.29,1.53,gem)
 save(name)

new(19,19,39,3)
for z,w,h,c in [(0,6,2,iron),(2,5,2,gold),(4,4,4,ink),(7,2,23,'753639'),(9,2.6,2,lit),(22,2.6,2,lit),(26,3,3,gold),(29,4,2,iron),(34,5,1.2,gold)]:ball(0,0,z+h/2,w,w,h*.73,c)
for k in range(8):
 a=k*pi/4;line((2*sin(a),2*cos(a),28),(6*sin(a),6*cos(a),37),.76,iron)
 ball(5*sin(a),5*cos(a),34,.84,.84,.84,lit)
save('sconce')
for k in range(10):
 new(53,39,39,3)
 rim,gem=[(gold,ruby),('8e59cd','fd74fc'),(steel,aqua),('aa2432','ff932e'),('d3c2b1','a5ff47')][k%5]
 ball(0,-2,10,10,8,11,ink);ball(0,3,9,8,6,8,black)
 for s in [-1,1]:
  for j in range(4):
   line((4*s,2,10+j*2),((13+j)*s,-5,j*3),2,rim if j%2 else dark)
  for b in range(1+(k%3)):
   for j in range(33):
    u=j/32;w=3.33-u*3
    x=7+sin(u*(1.85+k*.14))*(10+3*b);z=13-b*4+u*u*(13+k%4*3)+u*4
    ball(s*x,-u*8+b*4,z,w,w,w,lit if j>27 else rim if j%8>1 else ink)
  line((s*1,9,10),(7*s,7,13),1.79,rim);line((s*2,9.42,8.77),(s*6,8.52,10.49),.95,gem)
  line((s*2,10,8.77),(s*5,9,10),.42,white)
  line((s*7,6,8),(s*3,9,3),1.61,rim)
  for j in range(12):ball(s*(4+j*.17),10,3+j*.51,1.49-j*.11,1.16-j*.09,.85,white)
  for j in range(3):line((0,8,13+j*2),(s*(9+j*2),1,16+j*3),1,rim)
 ball(0,8,15,1.52,1.4,2.74,gem);save('demon'+str(k))
new(11,43,10,3)
for j in range(39):
 u=j/38;w=sin(pi*u)*1.6+(.8 if j<29 else (38-j)*.52)
 ball(0,j-19,5,w,1,w,'3fb5ff');ball(0,j-19,5,w+.18,.9,w*.42,white)
save('comet')
new(17,9,22,3)
for j in range(20):
 w=min(7,1+j*.81,21-j);box(0,0,j,2*w,2,1,lit);box(0,1,j,1.63*w,1,1,'398bed')
for s in [-1,1]:line((0,2,6),(s*4,2,13),.68,ice)
save('aegis')
new(25,25,59,2)
for j in range(57):
 w=10*(1-j/57)**.7
 ball(0,0,j,w,w,1.2,ink);ball(0,0,j,w+.3,w*.42,1,'bf174b');ball(0,0,j,w+.53,w*.16,.78,'ffb66b')
save('fang')
Path('armory.json').write_text(json.dumps(spec))
