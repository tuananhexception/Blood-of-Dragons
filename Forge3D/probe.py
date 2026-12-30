from inspect_game import *
with sync_playwright() as p:
 t=page(p)
 print(t.evaluate("""()=>{
 let missing=new Set()
 chooseGeneral(1);travelTo(0);followGate();step(3);confirmMarch(0)
 function check(a,n,pfx){
 a.act=n
 for(let j=0;j<110;j++){
 a.t=moves[n][0]*j/110
 let pose=frame(a).p,name=pfx(pose)+'_'+pose
 if(!stacks[name])missing.add(name)
 }}
 for(let i=0;i<6;i++){
 selected=hero.weapon=i
 for(let n of [...arms[i].chain,arms[i].heavy,order[i],'cavalry','counter','jump','flip','dive','chase','rush','dash'])for(let id of ['hero','lady'])check(hero,n,x=>id)
 }
 for(let i=0;i<10;i++){
 configure(3*i+2);enterDuel()
 for(let n of Object.keys(threats))check(mobs[0],n,q=>zones[region].weapon||q==='sight'?'hero':'lord')
 }
 return [...missing]
 }"""))
 for i,s in enumerate(['bag.clears.fill(1);home();atlas()','travelTo(14);followGate();step(3);confirmMarch(0);enterDuel();step(4);windup(mobs[0],"piercer");mobs[0].t=.52','home();openShop(1)','buy(1);closeMenu();openShop(5);dress(1);closeMenu();trainingToggle();ride();yaw=1.03;step(.2)','press("KeyU");step(.6)','step(.66)','trainingToggle();travelTo(9);followGate();step(3);confirmMarch(0);riding=true;hero.d=-PI/2;step(2)']):
  t.evaluate(s+';paint()')
  t.screenshot(path=f'/tmp/probe{i}.png')
