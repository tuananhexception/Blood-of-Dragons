// The practice viewer reuses live casts, clock, rig history, projectiles and terrain.
let studio=null
function demoLoop(mode){
 let s=studio
 resetControls();trainingLine()
 mobs=[];particles=[];timer=0;ttl=0;acc=0
 Object.assign(hero,{x:-55,y:0,d:0,inv:0,hurt:0,flash:0,vx:0,vy:0,rage:100,seq:0,link:0,mountAt:clock-1})
 camera.x=hero.x;camera.y=hero.y
 riding=mode===3
 s.mode=mode;s.pos=0;s.still=false;s.rest=.29
 s.actions=[fightingStyle().chain,[fightingStyle().heavy],[rageId()],[equipped().rage||'cavalry']][mode]
}
function demoToggle(){
 if(studio){
  let old=studio
  studio=null;applyOutfit()
  ;({yaw,pitch,boom,riding,slow}=old)
  resetControls();trainingLine();particles=[]
  hero.vx=hero.vy=hero.inv=0;hero.mountAt=clock-3
  return
 }
 if(!practice)return
 studio={yaw,pitch,boom,riding,slow,item:max(0,bag.worn[0])}
 chooseSkill(equipped().weapon)
 yaw=.24;pitch=.214;boom=137;slow=true
 demoLoop(2)
}
function demoTick(){
 const s=studio
 if(!hero.act&&(s.rest-=dt)<=0){
  if(s.pos===s.actions.length){demoLoop(s.mode);return}
  cast(hero,s.actions[s.pos++],0)
  s.rest=s.pos===s.actions.length?.47:dt
 }
 tick()
}
function demoKey(k,num){
 if(k==='Escape'||k==='KeyH'||k==='KeyY')demoToggle()
 else if(k==='KeyT')slow=!slow
 else if(k==='Space')studio.still=!studio.still
 else if(k==='KeyZ'||k==='KeyX')keys[k]=1
 else if(num>=0)equipSlot(num===0&&studio.item===0?5:num)
 else if(k==='KeyQ'||k==='KeyE')equipSlot((demoSlots.indexOf(studio.item)+(k==='KeyQ'?11:1))%12)
 else if(['KeyJ','KeyK','KeyU','KeyG'].includes(k))demoLoop(['KeyJ','KeyK','KeyU','KeyG'].indexOf(k))
}
function demoUI(){
 const s=studio,n=fightingStyle()
 rect(0,0,1632,176,stepGradient(0,176,['#141021ca','#14102100']))
 rect(0,681,1632,237,stepGradient(681,918,['#14102100','#141021bd']))
 panel(40,40,219,78,'‹  Võ đài',demoToggle,false,28)
 const label=[n.style,n.skill,forms[rageId()].name,equipped().rage?'Kỵ chiến':'Long Mã'][s.mode]
 txt(equipped().name+'   ·   '+label,816,62,43,ivory,'center',900,true,6)
 filigree(816,106,155)
 panel(1366,40,226,78,slow?'Tốc độ ×0,44':'Tốc độ ×1',()=>slow=!slow,slow,25)
 for(let [i,label] of ['Liên kích','Chiêu','Nộ',equipped().rage?'Kỵ chiến':'Long Mã'].entries()){
  panel(1366,277+96*i,226,80,label,()=>demoLoop(i),s.mode===i,27)
 }
 panel(1366,803,226,80,s.still?'Tiếp tục':'Dừng hình',()=>s.still=!s.still,s.still,26)
 txt('Kéo để xoay góc nhìn',46,853,26,ivory,'left',700,false,5)
 txt('Q / E   •   Đổi vũ khí',816,756,23,white,'center',700,false,4)
 weaponRow()
}
