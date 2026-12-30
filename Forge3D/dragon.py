"""Golden river dragon. Flexible particle spine, front +Y. Each stack has an axial centre at z=12."""
import sys
sys.path.insert(0,sys.argv[1])
exec(open('sculpt.py',encoding='utf8').read().split('def unit(')[0])
from bake import load,render
pearl='fffbd3'; sun='ffde4a'; fire='ff8d0c'; rust='aa3717'; jade='10fff6'
def quill(a,b,r,c,tip=pearl):
 for j,t in enumerate(np.linspace(0,1,26)):
  w=r*(1-.89*t)
  ball(*np.add(a,np.subtract(b,a)*t),w,w,w,c if j<17 else tip)
def crest(s,x,y,z):
 quill((s*x,y,z),(s*(x+2),y-8,z+7),2.3,fire,sun)
 quill((s*x,y,z+1),(s*(x+2),y-7,z+8),1.5,sun)
new(55,57,38,3)
# Vermilion mouth, curling beard and a high cheek ridge.
ball(0,-2,12,11,11,10,rust);ball(0,0,14,10.5,11,9,sun)
ball(0,10,10,7,11,6,fire);ball(0,14,8,6,9,3.4,'6c1630')
ball(0,14,5,6,10,2.1,sun);ball(0,17,6,4.9,6.5,1.1,'ff4521')
ball(0,13,14,6.7,10,4.5,sun);ball(0,21,14,7,4,4,fire)
for s in [-1,1]:
 for i in range(6):
  a=i*1.22;crest(s,8+1.2*m.sin(a),2-i*1.9,6+i*2)
  quill((s*7,1-i*1.4,6+i*2),(s*(15+2*m.cos(a)), -11-i*1.5,3+i*3.6),3.4,fire,sun)
 # Antlers and secondary tines
 for a,b,r in [((6,-4,20),(10,-12,29),2.2),((10,-12,29),(14,-23,33),1.65),((10,-12,28),(14,-12,35),1.3),((12,-18,31),(11,-19,37),1.2)]:
  quill((a[0]*s,*a[1:]),(b[0]*s,*b[1:]),r,sun)
 ball(8*s,7,16.4,3.6,3.3,3.6,'712223');ball(8.6*s,8,16.4,2.8,3.1,2.4,jade)
 ball(9*s,9.5,16.3,1.4,1.8,2,ink);ball(9.8*s,10,17,1.1,1,1,pearl)
 quill((s*4,10,18),(s*14,-3,26),2.3,fire)
 quill((s*4,11,18.7),(s*14,-2,26.5),1.65,pearl)
 ball(s*3.6,22,17,1.7,1.95,1.3,rust)
 for y in (13,17,21):quill((s*5.4,y,11.8),(s*5.6,y+1,7 if y==21 else 9),1.1,pearl)
 for t in np.linspace(0,1,96):
  r=.91-.46*t
  ball(s*(4+19*t+2*m.sin(t*7)),21+4*m.sin(6*t)-18*t*t,13-8*m.sin(t*5),r,r,r,pearl)
 quill((s*3,17,4),(s*10,5,.8),1.86,fire,sun)
for y in range(4,-10,-4):crest(1,0,y,20)
ball(0,9,20,2.9,3.1,2.4,rust);ball(0,10,21,2.1,2.7,2,jade)
save('longHead')
new(21,23,27,2)
ball(0,0,12,7.3,7.5,7,rust);ball(0,0,11,7,7.2,6,sun)
for j in range(3):ball(0,3*j-3,8,5.7,1.85,3,pearl)
for j in range(-3,4):
 a=j*.61
 x,z=6*m.sin(a),12+6*m.cos(a)
 for y in (-2.1,2.1):
  ball(x,y,z,2.2,3.6,2.2,fire);ball(x,y+.7,z+.38,2.18,3.2,2.2,sun)
quill((0,1,18),(0,-8,26),2.9,fire,sun);quill((0,2,18),(0,-5,25),1.58,pearl)
save('longScale')
new(29,45,25,2)
for j in range(-2,3):
 quill((0,5,12),(j*6,-20+abs(j)*3,16+j*3),4.8,fire,sun)
 quill((0,6,14),(j*6,-19+abs(j)*3,17+j*3),3,sun)
save('longTail')
# A bent foreleg with three hooked talons. Mirror the stack across the spine in the renderer.
new(49,29,25,3)
line((0,0,12),(10,-5,11),2.9,fire);line((0,0,13),(10,-5,12),2.22,sun)
line((10,-5,11),(14,4,7),2.4,fire);line((10,-5,12),(14,4,8),1.74,sun)
quill((9,-4,12),(16,-11,17),2.3,sun)
ball(15,5,7,3.45,3,2.6,sun)
for i in range(3):
 x,y=13+4*i,11-2*i
 line((15,5,7),(x,y,6),1.41,fire);quill((x,y,6),(x-1,y+1,1.5),1.3,pearl)
save('longClaw')
Path('dragon.json').write_text(json.dumps(spec))
review=Image.new('RGB',(1024,4*188),'#201a32')
for row,(name,dims) in enumerate(spec.items()):
 for j in range(8):
  pic=render(load(name,dims),m.pi*j/4,R=dims[-1])[0];pic=pic.crop(pic.getbbox())
  if row==0 and j==1:pic.save('assets/dragon.png')
  pic.thumbnail((126,183),Image.Resampling.NEAREST)
  review.paste(pic,(128*j+(128-pic.width)//2,row*188+(188-pic.height)//2),pic)
review.save('dragon-review.png')
