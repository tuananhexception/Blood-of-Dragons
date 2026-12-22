// Simulated key presses shared by campaign tests and the gameplay recording.
function playDuel(b){
 keys={}
 if(hero.act||hero.hurt>0)return
 let s=threats[b.act],until=s?(s.wind-b.t)/b.rate:Infinity,r=distance(hero,b)
 if(s&&until>0){
  if(until<.125){
   if(!s.breaks&&r<81)keys.KeyL=1
   else if(inDanger(b,s,hero)&&hero.energy>=23)pending.Space=clock+.16
  }
  return
 }
 if(hero.rage===100&&r<109){selected=3;pending.KeyU=clock+.22;return}
 if(b.stagger>.55&&hero.energy>45&&r<99){selected=bag.gear[1]?1:0;pending.KeyK=clock+.16;return}
 if(b.stagger>.16||s&&b.t<s.wind+s.recover*.51&&b.phase===1){
  selected=r>88&&bag.gear[2]?2:3
  if(hero.energy>34)keys.KeyJ=1
 }else if(r>73&&!b.act&&hero.energy>47){selected=bag.gear[2]?2:3;keys.KeyJ=1}
}
function playField(){
 keys={}
 if(game!=='go'||town||!mobs.length)return
 if(hero.hp<hero.maxHP-89)heal()
 if(wave===bossWave())return playDuel(mobs[0])
 let n=mobs.reduce((a,b)=>distance(a,hero)<distance(b,hero)?a:b)
 let r=distance(hero,n)
 if(!hero.act&&hero.rage===100&&r<114){
  selected=3;pending.KeyU=clock+.2
 }else if(r>85){
  let x=n.x-hero.x,y=n.y-hero.y
  if(abs(x)>35)keys[x>0?'KeyD':'KeyA']=1
  if(abs(y)>35)keys[y>0?'KeyS':'KeyW']=1
 }else{
  selected=3;keys.KeyJ=1
 }
}
