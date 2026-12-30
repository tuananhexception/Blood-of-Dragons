"""Touch purchases, offline saves, controls and actual hits in the packed game."""
from inspect_game import *
with sync_playwright() as p:
 b=launch(p)
 t=b.new_page(viewport={'width':816,'height':459},has_touch=True,is_mobile=True,offline=True)
 errors=[];js=t.evaluate
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.add_init_script('window.requestAnimationFrame=()=>1')
 t.goto(Path('../index.html').resolve().as_uri())
 def wait(q):t.wait_for_function(q,polling=50,timeout=15000)
 def tap(x,y):t.touchscreen.tap(round(x/2),round(y/2));js('paint()')
 wait('ready');js('chooseGeneral(0);openShop(1);paint()');tap(475,280);tap(995,190);tap(793,363)
 assert js('bag.gold===150&&bag.sockets[0]===0&&bag.charms.length===1')
 tap(714,360);tap(714,360);tap(1180,115)
 js('openShop(5);paint()');tap(806,278);tap(1121,784);tap(1441,91)
 js('enterSchool();paint()');tap(378,809);tap(970,748)
 assert js('bag.gold===30&&technique===8&&knows(8)&&worn(0)')
 t.reload();wait('ready')
 assert js('bag.gold===30&&activeCharm().id===0&&technique===8&&worn(0)')
 t.keyboard.press('Enter');wait('Object.values(samples).flat().length===37')
 js('updateMusic()');assert js('scoreName==="river"&&scoreSource.src.loop&&audio.state==="running"')
 print(js('''()=>{
  const ok=(q,msg)=>{if(!q)throw Error(msg)}
  trainingToggle();const seen=new Set(),finish=new Set(),rage=new Set()
  for(const item of demoSlots){
   bag.worn[0]=item;applyOutfit();trainingLine();mobs=[];keys={};pending={};hero.seq=0
   const style=fightingStyle();seen.add(style.chain.join());finish.add(style.heavy);rage.add(rageId())
   for(const move of [...style.chain,style.heavy,rageId()]){
    const key=move===rageId()?'KeyU':move===style.heavy?'KeyK':'KeyJ'
    press(key);tick();delete keys[key];ok(hero.act===move,item+' expected '+move+' got '+hero.act)
    let frames=0
    while(hero.act&&frames++<370){
     tick();const pose=bodyFrame(hero),r=sockets(hero,pose)
     ok(r.hold.every(h=>h.hand.every(Number.isFinite)),move+' hand')
     if(hero.fired&&frames%9===0&&!hero.contact){paint();hero.contact=true}
    }
    ok(!hero.act&&hero.fired>0&&gl.getError()===0,move+' strike')
   }
  }
  ok(seen.size===12&&finish.size===12&&rage.size===12,'reused style')
  function reset(id){
   bag.worn[0]=0;applyOutfit();trainingLine();hero.hp=100;hero.maxHP=200;hero.vx=hero.vy=0;hero.skillCD=0
   bag.sockets[0]=id;const m=man(hero.x+48,hero.y,'foe',500,PI);mobs=[m];return m
  }
  for(let i=0;i<5;i++){
   const e=reset(i),far=man(hero.x+134,hero.y,'foe',500,PI);mobs.push(far)
   cast(hero,'cut',0);step(.3);paint();const hp=e.hp
   ok(hp<500,'missed slash')
   if(i===0){step(.6);ok(e.hp<hp,'fire')}
   if(i===1){const start=e.x;move(e,0,120);ok(e.x-start<.51&&e.frost>clock,'ice')}
   if(i===2){step(.32);ok(far.hp===478,'wind '+far.hp)}
   if(i===3)ok(far.hp===474,'arc')
   if(i===4)ok(hero.hp===104,'drain')
  }
  for(const mount of [false,true]){
   const e=reset(2);riding=mount;const f=man(hero.x+190,hero.y,'foe',500,PI);mobs.push(f)
   hero.rage=55;useTechnique(hero,0);ok(hero.rage===55,'rage');step(.5);ok(f.hp===500&&e.hp===500,'early')
   step(.74);paint();ok(e.hp===325&&f.hp===325,'dragon line '+e.hp+'/'+f.hp)
   step(.17);press('KeyO');step(.09);ok(!hero.act&&hero.skillCD>0,'cooldown')
  }
  keys={KeyW:1};step(.45);ok(lastCue.hoof>=0,'hoof');keys={}
  trainingToggle();home();followGate();step(3);confirmMarch(8);ok(technique===8&&!town,'sortie');hero.rage=55;press('KeyO');step(.09);ok(hero.rage===55&&hero.skillCD>13,'dragon cooldown');enterDuel();updateMusic();ok(scoreName==='siege','battle music');mobs=[];updateMusic();ok(scoreName==='river','return')
  return [seen.size,finish.size,rage.size,gl.getError(),Object.keys(lastCue)]
 }'''))
 t.keyboard.press('m');assert js('muted&&lastMix==="silent"')
 t.keyboard.press('m');assert js('!muted&&lastMix==="play"')
 assert not errors,errors
 b.close()
