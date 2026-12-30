"""Traverse every battlefield in the built HTML and audit all three reinforcements."""
from inspect_game import page,sync_playwright
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path

with sync_playwright() as p:
 t=page(p)
 result=t.evaluate('''()=>{
  chooseGeneral(0);bag.clears.fill(1)
  const errors=[],plans=[]
  for(let i=0;i<30;i++){
   configure(i);resetMap(false);startAtSouth();cleared=true;planned=i
   const layout={name:current().name,roads:fieldPlan.roads,exits:fieldPlan.exits,span:bounds(),region}
   plans.push(layout)
   for(let g of doors){
    const start={x:g.x+cos(g.d)*55,y:g.y+sin(g.d)*55}
    flowDirection(start,0)
    let k=round(start.x/cellStep)+paths.half+(round(start.y/cellStep)+paths.half)*paths.n
    if(paths.field[k]===30000)errors.push([i+1,'column',g.x,g.y])
   }
   for(let mounted of [false,true]){
    riding=mounted;startAtSouth();game='go';gateLatch=returning=false
    followGate();let ticks=0
    while(ticks<6500&&game==='go'){step(.1);ticks+=10}
    if(game!=='march')errors.push([i+1,'north',mounted,hero.x,hero.y,moveGoal])
    if(!mounted)layout.seconds=ticks/100
   }
   cancelMarch();returning=true;followGate();step(65)
   if(!town)errors.push([i+1,'south',hero.x,hero.y,moveGoal])
  }
  // Dốc Đá: a hero beside the bank may round to an inaccessible flow cell.
  configure(4);deploy();hero.x=884;hero.y=1069
  step(35)
  if(hero.hp===hero.maxHP&&!mobs.some(e=>distance(e,hero)<160))errors.push('shore pursuit')
  return {plans,errors}
 }''')
 plans=result['plans']
 assert len({str(q['roads']) for q in plans})==30
 print('Walking times:',[q['seconds'] for q in plans])
 board=Image.new('RGB',(1500,1800),'#101623');draw=ImageDraw.Draw(board)
 font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf' if Path('C:/Windows/Fonts/arialbd.ttf').exists() else 'DejaVuSans.ttf',18)
 for i,plan in enumerate(plans):
  cx,cy=150+i%5*300,132+i//5*300
  def pos(q):return (round(cx+q['x']*.06),round(cy+q['y']*.06))
  tone=['#55887a','#42855d','#827275','#3e918d','#bc5b37','#d78e4c','#87bde4','#984737','#745694','#9a7867'][i//3]
  draw.rounded_rectangle((cx-145,cy-126,cx+145,cy+160),radius=14,fill='#1c2635',outline='#394457')
  for width,col in [(2,tone),(.45,'#ffda92')]:
   for road in plan['roads']:
    coords=list(map(pos,road['points']));r=round(road['width']*.03*width)
    draw.line(coords,col,r*2,joint='curve')
    for x,y in coords:draw.ellipse((x-r,y-r,x+r,y+r),col)
  for q,c in zip(plan['exits'],['#ffdd83','#f27861','#f27861','#64f6d7']):
   x,y=pos(q);draw.ellipse((x-6,y-6,x+6,y+6),c,'#16232f',2)
  draw.text((cx,cy+137),f"{i+1:02}   {plan['name']}",font=font,anchor='mm',fill='#ffe9c0')
 board.save('battlefields.png')
 assert not result['errors'],result['errors']
 print('30 distinct fields, 90 column routes, 60 north traversals and 30 returns OK')
