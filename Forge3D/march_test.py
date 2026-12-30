"""Verify actual gates, queues, independent technique cooldowns and fixed boss entrances."""
from inspect_game import *
with sync_playwright() as p:
 t=page(p)
 status=t.evaluate("""()=>{
  function check(q,str){if(!q)throw Error(str)}
  chooseGeneral(0);enterSchool();learn(1);learn(2)
  check(knows(1)&&!knows(2),'level required')
  bag.xp=20*400;bag.gold=2000
  for(let i=0;i<6;i++)learn(i)
  check(bag.gold===720&&bag.learned.length===6,'price or double charge')
  closeMenu();home()
  for(let i=0;i<6;i++){
   if(!town)home()
   travelTo(0);check(town&&hero.y===0,'map moved player')
   followGate();step(2.8);check(game==='march'&&gateLatch,'missing prompt')
   if(!i){cancelMarch();followGate();step(2)}
   confirmMarch(i)
   check(!town&&technique===i&&mobs.every(e=>e.entry>0),'gate')
   let hp=hero.hp-=120
   hero.rage=72;press('KeyO');step(.32);paint()
   check(hero.act===school[i].id&&hero.skillCD>6&&hero.rage===72,'skill '+i)
   step(1.46)
   if(i===1)check(hero.hp>hp,'healing')
   if(i===3)check(hero.ward>0&&suffer(100)<50,'ward')
   press('KeyO');step(.05)
   check(!hero.act&&gl.getError()===0,'cooldown or webgl '+i)
   check(mobs.every(e=>e.entry>0||distance(e,doors[e.gate])>37),'column')
  }
  for(let weapon=0;weapon<6;weapon++)for(let mounted of [false,true]){
   selected=weapon;riding=mounted
   for(let f of school){
    cast(hero,f.id)
    for(let t=0;t<forms[f.id].duration;t+=1/30){
     hero.t=t
     let pose=bodyFrame(hero),rig=sockets(hero,pose)
     check(stacks[pose.name+'_'+pose.p]&&rig.hold.every(h=>h.hand.every(Number.isFinite)),'weapon pose '+f.id)
    }
   }
  }
  riding=false
  // Keep all combatants at their live coordinates when a boss is called.
  home();bag.clears[0]=bag.clears[1]=1;travelTo(2)
  followGate();step(3);confirmMarch(0)
  let spot={x:hero.x,y:hero.y}
  enterDuel();let b=mobs[0],y=b.y
  check(b.entry&&b.y<north().y&&distance(spot,hero)===0,'teleport')
  step(1.72);check(b.y>north().y+39&&b.y-y<256,'boss walk')
  check(!travelTo(3),'stage skip')
  // Complete the phase, walk through the open gate and make a fresh selection.
  mobs=[];advance()
  check(cleared&&route===2&&planned===3&&game==='go','auto-transition')
  followGate();step(40)
  check(game==='march'&&route===2&&hero.y<=north().y+5,'north threshold')
  confirmMarch(4);check(route===3&&technique===4&&!cleared,'next')
  travelTo(-1);check(!town,'instant recall')
  followGate();step(2);check(town,'return')
  return '6 skills, separate cooldown, no teleport, gate unlock and return OK'
 }""")
 print(status)
