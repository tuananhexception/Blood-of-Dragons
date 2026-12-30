"""Exercise discovery, save/reload, quest hand-in, combat, and mobile journey controls offline."""
from inspect_game import *
with sync_playwright() as p:
 b=launch(p)
 t=b.new_page(viewport={'width':816,'height':459},has_touch=True,is_mobile=True,offline=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.add_init_script('window.requestAnimationFrame=()=>1')
 def load():
  t.goto(Path('../index.html').resolve().as_uri())
  t.wait_for_function('!document.querySelector("b")',polling=50,timeout=30000)
 js=t.evaluate
 def tap(x,y,advance=0):
  t.touchscreen.tap(x,y);js('dt=>{step(dt);paint()}',advance)
 def expect(cond):
  assert js(cond),(cond,js('[game,hero.x,hero.y,bag.chapter,bag.shrines,menuMsg]'),errors)
 load();expect('savable && game==="title" && !bag.entered')
 tap(200,250);tap(552,353);expect('town && gender===1 && bag.shrines.length===0')
 tap(70,83);tap(400,378,2);expect('game==="journal" && distance(hero,envoy)<48')
 tap(400,378);expect('bag.accepted && !finished()')
 tap(400,378,2);expect('game==="travel" && finished() && destinations().length===0')
 tap(639,76);tap(71,86);tap(400,378,2);tap(400,378)
 expect('bag.gold===460 && bag.chapter===1 && !knows(6) && manual(6)')
 tap(400,378);expect('bag.gold===460 && bag.accepted && !finished()')
 tap(643,78);tap(731,411);tap(267,280,3);tap(215,336);tap(527,374)
 expect('knows(6) && technique===6 && !manual(7)')
 js('learn(7)');expect('!knows(7)')
 tap(676,60);tap(412,50,4);tap(535,375);expect('!town && bag.shrines.length===1 && technique===6')
 tap(760,135,1);expect('nearShrine() && destinations().join() === "-1"')
 tap(409,388);expect('game==="travel"')
 js('teleport(1)');expect('route===0 && game==="travel"')
 tap(267,174);expect('town && nearShrine() && destinations().join()==="0"')
 t.reload();t.wait_for_function('!document.querySelector("b")',polling=50)
 tap(205,256);expect('game==="go" && gender===1 && knows(6) && bag.accepted && technique===6 && bag.shrines.length===2')
 tap(752,246,2);tap(257,175);expect('!town && nearShrine() && route===0 && wave===1')
 print('Touch quest, single reward, manual, return, offline save OK',flush=True)
 js("""()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 mobs=[];spawned=rounds[0][1]
 for(let i=0;i<5;i++)mobs.push(man(hero.x,hero.y-46-i*43,'foe',80,PI/2))
 for(const e of mobs)e.hurt=4
 hero.d=-PI/2;press('KeyO');step(1.38)
 check(finished() && bag.hunt===5 && cleared,'wave piercing or kills '+bag.hunt)
 home();goTo(envoy);step(2);talk();closeMenu();enterSchool();learn(7);learn(1)
 check(knows(7)&&knows(1),'new skills');closeMenu();trainingToggle()
 for(let i of [7,6]){
  trainingLine();hero.skillCD=0;technique=i
  const e=man(hero.x+132,hero.y,'foe',500,PI),miss=man(hero.x+100,hero.y-90,'foe',500,PI)
  mobs=[e,miss];press('KeyO');step(.2);check(e.hp===500,'early release');step(.91)
  check(e.hp===(i===7?368:407)&&miss.hp===500&&e.x>102,'one hit & push '+i+' '+e.hp)
 }
 trainingLine();hero.skillCD=0;hero.hp=95;technique=1;press('KeyO');step(.64)
 check(hero.hp===143&&magic.some(p=>p.bloom),'lotus heal')
 trainingToggle();goTo(envoy);step(3);talk();closeMenu();bag.clears.fill(1)
 for(let i=0;i<30;i++){
  configure(i);deploy();check(!nearShrine(),'spawn unlock '+i)
  walkToShrine();step(1);check(bag.shrines.includes(i)&&nearShrine(),'inaccessible shrine '+i)
 }
 check(finished()&&destinations().length===30,'all shrines')
 journeyPanel('travel');teleport(-1);goTo(envoy);step(3);talk();talk();closeMenu();configure(2);deploy()
 reward({r:'lord'});check(finished(),'boss objective');home();goTo(envoy);step(2);talk()
 check(bag.chapter===4&&!quest(),'final hand-in');paint()
 check(gl.getError()===0,'WebGL')
 }""")
 assert not errors,errors
 print('Four contracts, both spells, lotus, 31 shrines OK')
