"""Kinematic checks run on the bundled executable, including demos and touch input."""
from inspect_game import *
import base64,tempfile
with sync_playwright() as p,tempfile.TemporaryDirectory() as temp:
 t=page(p);js=t.evaluate
 js('chooseGeneral(0);trainingToggle();paint()')
 t.mouse.click(120,248)
 assert js('!!studio')
 def picture(i,cmd):
  v=js("()=>{"+cmd+"; paint();return [studio?.mode,selected,hero.act,hero.t,gl.getError(),board.toDataURL('image/jpeg',.97).split(',')[1]]}")
  print(i,v[:5],flush=True);assert v[4]==0
  (Path(temp)/('studio%d.jpg'%i)).write_bytes(base64.b64decode(v[5]))
 picture(0,'step(.31)')
 picture(1,'step(1.24)')
 t.mouse.click(1486,846)
 t.mouse.move(900,524);t.mouse.down();t.mouse.move(735,582);t.mouse.up()
 assert js('studio.still')
 frozen=js('hero.t')
 picture(2,'step(1)')
 assert js('hero.t')==frozen
 t.mouse.click(776,842)
 assert js('bag.curved&&selected===0')
 picture(3,'step(.59)')
 for i in range(1,5):
  for j in range(4):
   picture(4*i+j,'yaw=-.45;equipSlot(%d);demoLoop(%d);step((.29+%s)/.44)'%(i,j,[.14,.24,.344,.698][j]))
   js('step(6.33)')
 js('demoToggle()')
 assert js('!studio&&mobs.length===10')
 print(js("""()=>{
 let count=0
 function check(a){
  let unit=bodyFrame(a),r=sockets(a,unit)
  for(let h of r.hold){
   if(![...h.hand,...h.basis.flat()].every(Number.isFinite))throw Error(a.act+' NaN')
   if(h.wp&&!stacks[h.wp])throw Error('missing '+h.wp)
   if(h.wp){
    for(let v of h.basis)if(Math.abs(hypot(...v)-1)>.0001)throw Error('axis '+a.act)
   }
  }
  if(a===hero&&(a.weapon===1||a.weapon===3)&&a.act!=='dash'&&a.act!=='school8'){
   let delta=plus3(r.hold[0].hand,r.hold[1].hand,-1)
   if(hypot(...cross3(r.hold[0].basis[1],delta))>.0001)throw Error('offset '+a.act)
  }
  count++
 }
 for(let g=0;g<2;g++){
  gender=g
  for(let i=0;i<6;i++){
   selected=i
   for(let n of [...arms[i].chain,arms[i].heavy,order[i],...school.map(s=>s.id),'cavalry','counter','jump','flip','dive','chase','rush','dash']){
    riding=n==='cavalry';cast(hero,n)
    for(let t=0;t<moves[n][0];t+=1/60){hero.t=t;check(hero)}
   }
  }
 }
 trainingToggle();travelTo(0);followGate();step(3);confirmMarch(0)
 for(let i=0;i<10;i++){
  configure(i*3+2);enterDuel()
  for(let n in threats){
   let b=mobs[0];windup(b,n)
   for(let t=0;t<moves[n][0];t+=1/60){b.t=t;check(b)}
  }
 }
 return count
 }"""))
