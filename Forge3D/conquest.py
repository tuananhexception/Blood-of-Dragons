"""Simulate a campaign from a fresh save without changing the loadout in combat."""
from inspect_game import *
with sync_playwright() as p:
 t=page(p)
 t.evaluate(Path('tactics.js').read_text()+';window.play=playField;void 0')
 t.evaluate("""()=>{
 let n=5142
 Math.random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 chooseGeneral(1)
 }""")
 for i in range(30):
  result=t.evaluate("""i=>{
  function shopAt(id,index){openShop(id);buy(index);closeMenu()}
  if(i){
   yaw=0
   // Return to the south gate under control, even from a distant flank.
   travelTo(-1);followGate()
   for(let j=0;j<1200&&!town;j++)step(1/30)
   if(!town)throw Error('South gate '+JSON.stringify([i,hero.x,hero.y,moveGoal,marchPath,hero.act,notice,nearby(hero).filter(o=>penetration(hero,o,15)).map(o=>[o.o.n,o.x,o.y])]))
  }
  keys={};yaw=0
  enterSchool();learn(1);closeMenu()
  if(unlocked()!==i||i<29&&travelTo(i+1))throw Error('stage lock '+i)
  if(bag.bag<=6&&i)shopAt(0,2)
  if(bag.owned[3]<3)shopAt(1,3)
  if(!worn(3))shopAt(5,3)
  for(let s of [2,1,3]){
   shopAt(2,s-1)
   let best=items.findLastIndex((e,j)=>e.slot===s&&hasItem(j))
   if(best>=0&&!worn(best))shopAt(5,best)
  }
  let equipped=bag.worn.join()
  travelTo(i)
  press('KeyW');step(2)
  if(game!=='march')throw Error('Gate '+i)
  confirmMarch(1)
  let retries=0
  // The final siege has 220 soldiers and long approaches. Keep a separate
  // time limit for each attempt and fail on a stalled wave.
  let lastKill=0,progressAt=0
  for(let k=0;k<18000;k++){
   if(kills!==lastKill){lastKill=kills;progressAt=k}
   if(k-progressAt>3600)break
   play();step(1/30)
   if(selected!==3||bag.worn.join()!==equipped)throw Error('loadout changed')
   if(cleared)break
   if(game==='loss'){
    if(++retries>5)break
    retryGate();confirmMarch(1);progressAt=k
   }
  }
  return [route+1,wave,cleared?"win":game,kills,hero.hp,retries,rank(),bag.bag,bag.medals,
    mobs.length?[hero.x,hero.y,mobs.length,mobs[0].x,mobs[0].y,mobs[0].hp]:[]]
  }""",i)
  print(result,flush=True)
  assert result[2]=='win' and result[8]==(i+1)//3
