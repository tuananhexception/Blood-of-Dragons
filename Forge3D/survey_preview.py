"""Capture the actual WebGL view at the first bend of each region and around both rigs."""
from inspect_game import page,sync_playwright
from PIL import Image
import io

with sync_playwright() as p:
 t=page(p)
 def shot(cmd):
  assert t.evaluate('()=>{'+cmd+';paint();return gl.getError()}')==0
  return Image.open(io.BytesIO(t.screenshot())).convert('RGB')
 shot('').save('generals.png')
 t.evaluate('chooseGeneral(0);bag.owned.fill(1);bag.clears.fill(1);bag.worn=[0,8,11,14];home()')
 board=Image.new('RGB',(3*480,4*270))
 for k,i in enumerate([-1,0,1,4,7,11,14,17,20,23,26,29]):
  frame=shot('''let i=%d
   if(i>=0){
    configure(i);deploy();bag.weatherTime=30
    const road=fieldPlan.roads[0].points,a=road[1],b=road[2]
    hero.d=aim(a,b);yaw=hero.d+PI/2+.31
    hero.x=camera.x=lerp(a.x,b.x,.3);hero.y=camera.y=lerp(a.y,b.y,.3)
    if(i===1){hero.x=camera.x=0;hero.y=camera.y=280;yaw=0;hero.d=-PI/2}
   }
   ttl=0;pitch=.41;boom=298;riding=i%%2===1;gender=+(i%%3===2)
  '''%i)
  board.paste(frame.resize((480,270)),(k%3*480,k//3*270))
 board.save('regions.png')
 t.evaluate('home();trainingToggle();demoToggle();demoLoop(3);step(1.68);studio.still=true;boom=144;pitch=.21')
 turns=Image.new('RGB',(4*390,4*219))
 for i in range(16):
  frame=shot('yaw=%d*PI/8;gender=%d'%(i,i//8))
  if i==14:frame.save('rider.png')
  turns.paste(frame.resize((390,219)),(i%4*390,i//4*219))
 turns.save('turns.png')
 shot('demoToggle();trainingToggle();atlas();destination=29').save('atlas.png')
