"""Regression tests on the JavaScript embedded in the standalone release."""
from inspect_game import *

with sync_playwright() as p:
 t=page(p)
 js=t.evaluate
 def check(label,body):
  result=js('()=>{const assert=(q,msg)=>{if(!q)throw Error(msg)};'+body+';return true}')
  assert result
  print(label,'OK',flush=True)
 check('New characters and bare-handed combat',"""
 for(let i of [1,0]){
  chooseGeneral(i)
  assert(selected===5&&!bag.owned.some(Boolean)&&bag.worn.every(x=>x<0),'fresh loadout')
  assert(!sockets(hero,bodyFrame(hero)).hold.some(h=>h.wp),'held weapon')
  travelTo(0);followGate();step(3);confirmMarch(0)
  const e=mobs[0];Object.assign(e,{x:0,y:hero.y-30,inv:0,entry:0})
  press('KeyJ');step(.12);assert(e.hp<e.maxHP&&hero.act==='punch','punch')
  keys={};press('KeyU');step(2);paint()
  assert(kills>=1&&hasItem(0)&&selected===5,'collect sword without equipping')
  bag=fresh();configure(0);home()
 }
 """)
 check('Buildings, trees and shrubs',"""
 const face=o=>{hero.x=o.x;hero.y=o.y;resolveTerrain(hero);hero.d=aim(hero,o)}
 const all=[...new Set([...cells.values()].flat())]
 let house=all.find(b=>b.o.n==='hut'&&b.y===336)
 face(house)
 assert(!penetration(hero,house,7),'hut interior')
 let start={...hero}
 for(let i=0;i<120;i++){move(hero,hero.d,230);limit(hero)}
 assert(distance(hero,start)<1,'walked through hut')
 press('KeyJ');step(1.5);keys={};step(.55)
 assert(!house.o.broken&&!penetration(hero,house,7),'indestructible')
 for(let type of ['bush','tree']){
  let b=all.find(b=>b.o.n.startsWith(type)&&!b.o.broken&&brittleOnly(b))
  function brittleOnly(c){return c.brittle&&nearby(c).every(x=>x===c||!penetration(c,x,24))}
  if(!b)b=all.find(b=>b.o.n.startsWith(type)&&!b.o.broken)
  face(b)
  assert(distance(hero,b)>8&&!penetration(hero,b,7),'no collision '+type)
  press('KeyJ');step(1.9);keys={};step(.52)
  assert(b.o.broken,'still standing '+type)
  if(brittleOnly(b)){face(b);assert(distance(hero,b)<1,'invisible barrier')}
 }
 """)
 check('Inventory, armor stats, level, keyboard locks',"""
 home();bag.gold=9999
 for(let s of [1,2]){openShop(s);for(let j=0;j<(s===1?6:3);j++)buy(j);closeMenu()}
 assert(selected===5&&defence()===0,'shop auto-equipped')
 openShop(5)
 for(let id of [0,6,9,12])dress(id)
 assert(maxLife()===241&&defence()===11&&speed()===135,'armor totals')
 for(let i of [1,2,3,4,5,0]){
  dress(i);paint()
  assert(worn(i)&&selected===items[i].weapon,'equip '+i)
  assert(sockets(hero,bodyFrame(hero)).hold[0].wp===['jian','mace','crossbow','lance','twinblade','saber'][i],'blade '+i)
 }
 dress(0);assert(selected===5,'unequip')
 dress(0);closeMenu();travelTo(0);followGate();step(3);confirmMarch(0)
 for(let code of ['KeyE','KeyQ','Digit3','KeyH','KeyY','KeyB','Digit4','Enter','Escape'])
  onkeydown({code,preventDefault(){}})
 assert(!town&&!practice&&game==='go'&&selected===0&&worn(0),'keyboard changed weapon')
 openShop(5);for(let i of [1,6,9,12])dress(i);closeMenu()
 assert(worn(0)&&defence()===11,'battle dress')
 let hp=maxLife(),atk=strength();bag.xp=399;reward(mobs[0])
 assert(rank()===2&&maxLife()===hp+6&&strength()>atk,'level up')
 """)
 check('Weather cycle, ten bosses and seven troop types',"""
 let kinds=new Set(),patterns=new Set()
 for(let i=0;i<4;i++){
  bag.weatherTime=weatherPeriod*(i+1)-.2
  assert(skyPhase()===i,'weather '+i)
  step(.4);paint()
  assert(skyPhase()===(i+1)%4,'weather cycle')
 }
 for(let i=0;i<30;i++){
  if(i)bag.clears[i-1]=1
  home();assert(travelTo(i),'stage '+i);assert(town,'map teleported')
  followGate();step(3);assert(game==='march','north gate');confirmMarch(0)
  for(let a of mobs)assert(a.entry&&distance(a,doors[a.gate])<100,'entrance')
  step(2.46)
  assert((i%3===2)===!!current().boss,'boss schedule')
  mobs.forEach(e=>kinds.add(e.kind))
  assert(mobs.every(e=>e.lv===i+1),'soldier level')
  if(i%3!==2)continue
  enterDuel()
  let b=mobs[0];assert(b.lv===i+3&&stacks['relic'+region],'boss gear')
  assert(b.entry&&distance(b,doors[0])<100,'boss gate')
  step(1.52);hero.x=b.x;hero.y=b.y+130;b.lookAt=0
  b.artCD=b.wait=0;step(.05)
  assert(omens.length>0,'art '+region)
  patterns.add(omens.map(o=>[o.x,o.y,o.r,o.life].join()).join('/'))
  step(1.65);paint()
  assert(gl.getError()===0,'GL')
 }
 assert(kinds.size===7&&patterns.size===10,'type variety '+[...kinds]+' '+patterns.size)
 """)
