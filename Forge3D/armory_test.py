"""Exercise the same saved inventory, touch zones and damage paths as the standalone game."""
from inspect_game import *
with sync_playwright() as p:
 b=launch(p)
 t=b.new_page(viewport={'width':1024,'height':576},has_touch=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.add_init_script('window.requestAnimationFrame=()=>1')
 t.goto(Path('../index.html').resolve().as_uri())
 def loaded():t.wait_for_function('!document.querySelector("b")',polling=50)
 loaded();js=t.evaluate
 def tap(x,y):t.touchscreen.tap(round(x*1024/1632),round(y*576/918));js('paint()')
 js('''()=>{
  const old=fresh();old.owned=Array(15).fill(1);old.worn=[3,8,11,14];old.gold=30000;delete old.coat
  // pagehide persists the current bag before reload, just like the previous version.
  bag=old;persist()
 }''')
 t.reload();loaded()
 assert js('bag.owned.length===39&&bag.worn.join()==="3,8,11,14"&&hasItem(14)&&!hasItem(15)&&bag.coat===0')
 js('chooseGeneral(0);openShop(1);paint()')
 for x in [656,890]:
  tap(x,190)
  for i in range(3):tap(844,277+i*88)
 js('closeMenu();openShop(2);paint()')
 for x in [670,891]:
  tap(x,188)
  for i in range(3):
   for tier in range(3):tap(874,277+i*88)
 assert js('bag.owned.every(Boolean)')
 js('closeMenu();openShop(3);paint()');tap(518,274);tap(810,705)
 js('closeMenu();openShop(5);paint()');tap(1376,176);tap(813,276);tap(1112,791)
 t.reload();loaded()
 assert js('bag.coat===4&&worn(18)&&bag.mount===1&&bag.owned.every(Boolean)')
 print(js('''()=>{
  chooseGeneral(1);trainingToggle()
  const check=(ok,msg)=>{if(!ok)throw Error(msg)},seen=new Set()
  for(let i=15;i<=20;i++)for(let mount of [false,true]){
   trainingLine();riding=mount;bag.worn=i<18?[i,23,26,29]:[i,32,35,38];applyOutfit()
   let e=man(hero.x+60,hero.y,'foe',1500,PI);e.hurt=5;mobs=[e]
   hero.rage=100;press('KeyU');step(.09);let id=hero.act;seen.add(id)
   check(id===items[i].rage&&sockets(hero,bodyFrame(hero)).hold[0].wp===items[i].model,'rage '+i)
   const elapsed=hero.t
   for(let t=0;t<forms[id].duration;t+=.05){
    hero.t=t
    const pose=bodyFrame(hero),rig=sockets(hero,pose),[a,b]=rig.hold
    if(i!==20)check(hypot(...cross3(a.basis[1],plus3(b.hand,a.hand,-1)))<.001,'shaft '+id)
    for(const h of rig.hold)check(hypot(...plus3(h.hand,h.sh,-1))<16.25*pose.sz,'reach '+id)
   }
   hero.t=elapsed;step(forms[id].hits[0][0]);paint();step(forms[id].duration+.35)
   check(e.hp<1500&&!hero.act&&gl.getError()===0,'impact '+id)
  }
  check(seen.size===6,'duplicate rage')
  riding=false;bag.learned=school.map((_,i)=>i)
  for(let i of [0,2,4,5,6,7]){
   trainingLine();hero.skillCD=0;technique=i
   let e=man(hero.x,hero.y-186,'foe',1000,0);e.hurt=4;mobs=[e]
   press('KeyO');step(.2);check(e.hp===1000,'early hit');step(1.63)
   check(e.hp<1000,'missed ranged '+i)
  }
  trainingLine();hero.hp=78;hero.skillCD=0;technique=1;press('KeyO');step(4.7)
  check(hero.hp===150,'lotus regeneration '+hero.hp)
  return 'Save migration, 39 items, mounted and foot rage, ranged auto-aim, regen OK'
 }'''))
 assert not errors,errors
