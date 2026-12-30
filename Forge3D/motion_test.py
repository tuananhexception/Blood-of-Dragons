from inspect_game import *
import base64
with sync_playwright() as p:
 t=page(p);js=t.evaluate
 def shot(i,commands):
  q=js("()=>{"+commands+";paint();return [hero.act,hero.t,hero.history.length,gl.getError(),board.toDataURL('image/png').split(',')[1]]}")
  print(i,q[:4],flush=True)
  assert q[3]==0
  Path('/tmp/motion%d.png'%i).write_bytes(base64.b64decode(q[-1]))
 shot(0,'')
 shot(1,"chooseGeneral(1);openShop(1);buy(0);closeMenu();openShop(5);dress(0);closeMenu();trainingToggle();yaw=-.67;pitch=.22;boom=150;step(.28)")
 shot(2,"press('KeyU');step(.4)")
 shot(3,"step(.113)")
 shot(4,"step(.81)")
 for k,(w,n,sec,yaw) in enumerate([(0,'heavy',.38,-.26),(0,'cut',.16,1.9),(1,'quake',.36,-.64),(1,'quake',1.68,.5),(3,'sweep',.373,.35),(4,'storm',.328,1.1),(4,'storm',1.37,2.2),(2,'volley',1.09,-1),(1,'cavalry',.74,2.48),(4,'cavalry',.49,1.34),(0,'flip',.44,-.8)]):
  shot(k+5,"keys={};pending={};trainingLine();yaw=%s;chooseSkill(%s);riding=%s;pitch=.29;boom=183;cast(hero,'%s');step(%s)"%(yaw,w,str(n=='cavalry').lower(),n,sec))
 shot(16,"trainingToggle();bag.clears.fill(1,0,8);travelTo(8);followGate();step(3);confirmMarch(0);step(3.2)")
 shot(17,"enterDuel();step(5.1)")
 shot(18,"home();step(.5)")
