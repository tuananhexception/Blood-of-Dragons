// The campaign test uses only movement, attacks, dodges, potions and blocking in combat.
function playField(){
 keys={}
 if(game!=='go'||town||!mobs.length)return
 if(hero.hp<hero.maxHP*.78&&!hero.skillCD&&!hero.act)pending.KeyO=clock+.22
 else if(hero.hp<=hero.maxHP-85)heal()
 let n=mobs.reduce((a,b)=>distance(a,hero)<distance(b,hero)?a:b)
 let r=distance(hero,n),d=aim(hero,n)-yaw
 for(let o of [...omens,...hazards])if(o.t<.25&&distance(hero,o)<(o.r||43)+5){
  d=aim(o,hero)-yaw
  keys[abs(cos(d))>.7?(cos(d)>0?'KeyD':'KeyA'):(sin(d)>0?'KeyS':'KeyW')]=1
  if(o.t<.14)pending.Space=clock+.15
  return
 }
 if(n.entry&&r<154)return
 if(n.r==='lord'){
  let s=threats[n.act]
  if(s&&n.t<s.wind&&inDanger(n,s,hero)){
   if((s.wind-n.t)/n.rate<.135){
    if(!s.breaks)keys.KeyL=1
    else pending.Space=clock+.15
   }
   return
  }
 }
 if(!hero.act&&hero.rage===100&&r<105)pending.KeyU=clock+.2
 else if(!hero.act&&n.r!=='lord'&&mobs.some(e=>e.act&&e.r==='foe'&&distance(e,hero)<74&&abs(e.t-moves[e.act][1])<.15))keys.KeyL=1
 else if(r<85&&!blocked(hero,n)){
  if(n.stagger>.52&&hero.energy>40)pending.KeyK=clock+.16
  else keys.KeyJ=1
 }else{
  if(blocked(hero,n))d+=1.06
  if(abs(cos(d))>.4)keys[cos(d)>0?'KeyD':'KeyA']=1
  if(abs(sin(d))>.4)keys[sin(d)>0?'KeyS':'KeyW']=1
  if(nearby(hero).some(o=>o.brittle&&!o.o.broken&&penetration(hero,o,9)))keys.KeyJ=1
 }
}
