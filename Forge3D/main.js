let previous=0,acc=0,ready=false,stick={id:null,x:0,y:0},touches=new Map(),zoomGap=0
function resetControls(){
 keys={};pending={};touches.clear();stick={id:null,x:0,y:0};zoomGap=0
 marchPath=[];waypoint=moveGoal=targetMob=null
}
function pause(){
 resetControls()
 if(game==='pause')game='go'
 else if(game==='go')game='pause'
}
function resume(){
 if(game==='pause')pause()
 else if(game==='loss')retryGate()
}
function trainingToggle(){
 if(game!=='go')return
 if(studio)demoToggle()
 resetControls();togglePractice()
}
function paint(){drawScene();HUD()}
function step(elapsed){
 if(game==='title'||game==='choose'){now+=elapsed;return}
 if(game!=='go')return
 if(!studio?.still)now+=elapsed*(studio&&slow?.44:1)
 lookTimer-=elapsed
 let pan=+!!keys.KeyX-!!keys.KeyZ
 if(pan){yaw+=pan*elapsed*2.35;lookTimer=3}
 if(studio?.still)return
 acc+=elapsed*(slow?.44:1)
 while(acc>=dt&&game==='go'){acc-=dt;studio?demoTick():tick()}
 if(game!=='go'){resetControls();return}
 let r=1-Math.exp(-elapsed*13)
 camera.x=lerp(camera.x,hero.x,r);camera.y=lerp(camera.y,hero.y,r)
 let boss=mobs[0]?.r==='lord'?mobs[0]:null
 if(boss&&lookTimer<=0&&!hero.walking&&distance(hero,boss)>40&&!hero.act){
  let a=aim(hero,boss)+PI/2-yaw
  yaw+=atan2(sin(a),cos(a))*(1-Math.exp(-elapsed*3.4))
 }
 if(lookTimer<=0&&hero.walking&&(waypoint||targetMob||moveGoal)){
  let a=hero.d+PI/2-yaw
  yaw+=atan2(sin(a),cos(a))*(1-Math.exp(-elapsed*3.6))
 }
}
function run(t){
 updateMusic()
 let delta=clamp((t-previous)/1000,0,.1);previous=t
 if(lightMode&&delta<.030&&(game==='go'||game==='choose'||game==='title')){previous=t-delta*1000;requestAnimationFrame(run);return}
 if(game==='go'||game==='choose'||game==='title'){lastMenu='';step(delta);paint()}
 else if(menuDirty())paint()
 requestAnimationFrame(run)
}
function recenter(){yaw=hero.d+PI/2;pitch=.30;boom=212;lookTimer=2}
function press(k){keys[k]=1;pending[k]=clock+(k==='KeyU'?.46:.23)}
onkeydown=e=>{
 if(!ready)return
 let k=e.code
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Tab'].includes(k))e.preventDefault()
 if(e.repeat)return
 wake()
 if(k==='KeyM'){muted=!muted;wake();return}
 let num=/^Digit[1-5]$|^Numpad[1-5]$/.test(k)?Number(k.at(-1))-1:-1
 if(studio&&game==='go'){demoKey(k,num);return}
 if(game==='guide'){if(k==='Escape'||k==='Enter')game='title';return}
 if(game==='title'){
  if(k==='Enter'||k==='Space')startJourney()
  if(k==='KeyC')selectGeneral()
  return
 }
 if(['journal','travel','townMenu'].includes(game)){
  if(k==='Escape'||k==='KeyF'||k==='KeyV'||k==='KeyT')closeMenu()
  else if(game==='journal'&&k==='Enter')journalAction()
  else if(game==='travel'){
   const target=destinations()
   if(k==='ArrowLeft')portalPage=max(0,portalPage-1)
   if(k==='ArrowRight'&&target.length>10*(portalPage+1))portalPage++
   if(/^Digit[0-9]$/.test(k))teleport(target[portalPage*10+(Number(k.at(-1))+9)%10])
  }
  return
 }
 if(game==='choose'){
  if(k==='Escape'){gender=bag.gender;game='title';return}
  if(k==='ArrowRight'||k==='ArrowLeft')gender=1-gender
  if(num===0||num===1||k==='Enter')chooseGeneral(num<0?gender:num)
  return
 }
 if(game==='march'||game==='shop'&&shop===6){
  if(k==='Escape')pupil?closeMenu():cancelMarch()
  else if(k==='Enter')lessonAction()
  else if(k==='ArrowDown'||k==='ArrowUp')focusSkill=(focusSkill+(k==='ArrowUp'?school.length-1:1))%school.length
  else if(/^Digit[1-9]$/.test(k))focusSkill=Number(k.at(-1))-1
  return
 }
 if(game==='atlas'){
  if(k==='Escape'||k==='Tab')atlas()
  if(k==='Enter')travelTo(destination)
  if(k==='ArrowRight'||k==='ArrowLeft')destination=(destination+(k==='ArrowLeft'?29:1))%30
  return
 }
 if(game==='shop'){
  let count=actions().length
  if(shop===5){
   if(k==='KeyB'||k==='Escape')closeMenu()
   if(k==='Enter')dress(choice)
   const culture=items[choice].culture||0,ids=inventoryPages[culture]
   const dir=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5})[k]
   if(k==='KeyQ'||k==='KeyE')chooseCollection(culture+(k==='KeyQ'?-1:1))
   else if(num>=0)choice=ids[num]
   else if(dir){choice=ids[(ids.indexOf(choice)+dir+ids.length)%ids.length];menuMsg=''}
   return
  }
  if(k==='ArrowLeft'||k==='ArrowRight'||k==='KeyQ'||k==='KeyE'){
   const dir=k==='ArrowLeft'||k==='KeyQ'?-1:1
   if(shop===1||shop===2)chooseCollection(collection+dir)
   if(shop===3)chooseCoat(bag.coat+dir)
  }
  if(shop===1&&collection===3&&(k==='BracketLeft'||k==='BracketRight'))pickForgeWeapon(k==='BracketLeft'?-1:1)
  if(num>=0)buy(num)
  if(k==='KeyF'||k==='Escape'||k==='KeyB')closeMenu()
  if(k==='Enter')buy(choice)
  if(k==='ArrowUp'||k==='ArrowDown')choice=(choice+(k==='ArrowUp'?-1:1)+count)%count
  return
 }
 if(k==='Tab'){atlas();return}
 if(k==='KeyP'||k==='Escape'){pause();return}
 if(k==='Enter'&&game!=='go'){resume();return}
 if(k==='KeyV'&&!town&&!practice&&game!=='go'){withdraw();return}
 if(game!=='go')return
 if(k==='KeyV'&&!practice)return journeyPanel('journal')
 if(k==='KeyT'&&!practice)return walkToShrine()
 if(k==='KeyF'&&nearShrine())return journeyPanel('travel')
 if(k==='KeyN'&&town&&!practice){goTo(mentor);return}
 if(k==='KeyC'){recenter();return}
 if(k==='KeyH'){if(town||practice)trainingToggle();else note('VỀ THÀNH ĐỂ LUYỆN VÕ');return}
 if(k==='KeyF'&&!practice){let q=town&&closest();if(q&&q.id!==4)openShop(q.id);else followGate();return}
 if(k==='KeyB'&&!practice){openShop(5);return}
 if(k==='KeyG'){ride();return}
 if(k==='KeyY'&&practice){demoToggle();return}
 if(k==='KeyT'&&practice){slow=!slow;return}
 if(k==='KeyR'){practice?trainingLine():heal();return}
 if(num>=0){equipSlot(num);return}
 if(k==='KeyQ'||k==='KeyE'){cycle(k==='KeyQ'?-1:1);return}
 press(k)
}
onkeyup=e=>delete keys[e.code]
window.addEventListener("pagehide",()=>{if(ready)persist()})
onblur=()=>{if(game==='go')pause();else resetControls()}
document.onvisibilitychange=()=>{if(document.hidden)onblur()}
function point(e){
 let b=board.getBoundingClientRect()
 return matchMedia('(orientation:portrait)').matches?
 {x:(e.clientY-b.top)*1632/b.height,y:(b.right-e.clientX)*918/b.width}:
 {x:(e.clientX-b.left)*1632/b.width,y:(e.clientY-b.top)*918/b.height}
}
function findHit({x,y}){return hits.findLast(a=>a.rad?hypot(x-a.x,y-a.y)<=a.rad:x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)}
function steerStick(p,id){
 let x=p.x-200,y=p.y-699,r=hypot(x,y)
 stick={id,x:r<20?0:x/r,y:r<20?0:y/r}
}
function hold(k,id){
 if(!k)return
 touches.set(id,{k});press(k)
}
function tapGround(p){
 if(studio)return
 let best=70,chosen=null
 for(let a of mobs){
  let q=project(a.x,a.y,a.r==='lord'?31:17),r=distance(p,q)
  if(q.depth>28&&r<best){chosen=a;best=r}
 }
 marchPath=[];waypoint=moveGoal=null;targetMob=chosen
 if(chosen)return
 let loc=unproject(p.x,p.y)
 if(!loc)return
 loc.x=clamp(loc.x,-bounds(),bounds());loc.y=clamp(loc.y,-bounds(),bounds())
 if(town&&!practice)goTo(loc)
 else if(clearance(loc.x,loc.y)>=12){
  marchPath=routeOnFoot(hero,loc);moveGoal=marchPath.shift()||null
 }
}
board.oncontextmenu=e=>e.preventDefault()
board.onwheel=e=>{e.preventDefault();if(game==='go')boom=clamp(boom+e.deltaY*.21,studio?108:150,330)}
board.onpointerdown=e=>{
 if(!ready)return
 e.preventDefault();board.setPointerCapture(e.pointerId)
 wake();let p=point(e),h=findHit(p)
 if(h){h.fn(e.pointerId,p);return}
 if(game!=='go')return
 if(e.button===2&&!studio){hold('KeyK',e.pointerId);return}
 touches.set(e.pointerId,{p,origin:p})
 const pair=[...touches.values()].filter(a=>a.p)
 if(pair.length===2){zoomGap=distance(pair[0].p,p);pair.forEach(a=>a.moved=true)}
}
board.onpointermove=e=>{
 let p=point(e),id=e.pointerId,q=touches.get(id)
 if(e.pointerType==='mouse'){pointer=p;board.style.cursor=findHit(p)?'pointer':'grab'}
 if(id===stick.id)return steerStick(p,id)
 if(!q?.p||game!=='go')return
 if(!q.moved&&distance(q.origin,p)<9)return
 q.moved=true;lookTimer=4
 const other=[...touches.values()].find(a=>a!==q&&a.p)
 if(other){
  let gap=distance(other.p,p)
  if(zoomGap)boom=clamp(boom*zoomGap/max(2,gap),studio?108:150,330)
  zoomGap=gap
 }else{
  yaw-=(p.x-q.p.x)*.0048;pitch=clamp(pitch-(p.y-q.p.y)*.0023,.13,.78)
 }
 q.p=p
}
board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{
 let id=e.pointerId,q=touches.get(id)
 if(id===stick.id)stick={id:null,x:0,y:0}
 touches.delete(id)
 if(q?.k&&![...touches.values()].some(t=>t.k===q.k))delete keys[q.k]
 if(q?.p&&!q.moved&&e.type==='pointerup'&&game==='go')tapGround(q.p)
}
async function boot(){
 await Promise.all(Object.keys(images).map(async k=>{
  let i=art[k]=new Image();i.src=images[k];await i.decode()
 }))
 await document.fonts.load('700 26px Lora')
 await loadStacks()
 await loadAuras()
 loadSave();selectGeneral();game='title';ready=true;paint()
 document.querySelector('b').remove();requestAnimationFrame(run)
}
boot().catch(e=>{document.querySelector('b').textContent=e.message;console.error(e);throw e})
let lastMenu=''
function menuDirty(){
 let state=[game,shop,forgeItem,bag.sockets[forgeItem],gender,portalPage,bag.chapter,bag.accepted,bag.technique,focusSkill,planned,bag.learned.join(),spinDoll,collection,bag.coat,bag.worn.join(),bag.owned.join(),choice,menuMsg,muted,lightMode,bag.gold,bag.bag,selected,destination,pointer.x,pointer.y].join('/')
 if(lastMenu===state)return false
 lastMenu=state;return true
}
