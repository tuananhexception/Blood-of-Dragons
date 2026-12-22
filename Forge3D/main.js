let previous=0,acc=0,ready=false,stick={id:null,x:0,y:0},touches=new Map(),zoomGap=0
function resetControls(){
 keys={};pending={};touches.clear();stick={id:null,x:0,y:0};zoomGap=0
 waypoint=moveGoal=targetMob=null
}
function pause(){
 resetControls()
 if(game==='pause')game='go'
 else if(game==='go')game='pause'
}
function resume(){
 if(game==='pause')pause()
 else if(game==='loss')deploy()
 else if(game==='win')home()
}
function trainingToggle(){
 if(game!=='go')return
 if(studio)demoToggle()
 resetControls();togglePractice()
}
function paint(){drawScene();HUD()}
function step(elapsed){
 if(game==='choose'){now+=elapsed;return}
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
 let delta=clamp((t-previous)/1000,0,.1);previous=t
 if(lightMode&&delta<.030&&(game==='go'||game==='choose')){previous=t-delta*1000;requestAnimationFrame(run);return}
 if(game==='go'||game==='choose'){lastMenu='';step(delta);paint()}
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
 if(game==='choose'){
  if(num===0||num===1||k==='Enter')chooseGeneral(num<0?gender:num)
  return
 }
 if(game==='atlas'){
  if(k==='Escape'||k==='Tab')atlas()
  if(k==='Enter')travelTo(destination)
  if(k==='ArrowRight'||k==='ArrowLeft')destination=(destination+(k==='ArrowLeft'?9:1))%10
  return
 }
 if(game==='shop'){
  let count=actions().length
  if(num>=0)buy(num)
  if(k==='KeyF'||k==='Escape'||k==='KeyB')closeMenu()
  if(k==='Enter')buy(choice)
  if(k==='ArrowUp'||k==='ArrowDown')choice=(choice+(k==='ArrowUp'?-1:1)+count)%count
  return
 }
 if(k==='Tab'){atlas();return}
 if(k==='KeyP'||k==='Escape'){pause();return}
 if(k==='Enter'&&game!=='go'){resume();return}
 if(k==='KeyV'&&!town&&!practice&&game!=='go'){home();return}
 if(game!=='go')return
 if(k==='KeyC'){recenter();return}
 if(k==='KeyH'){trainingToggle();return}
 if(k==='KeyF'&&town&&!practice){openShop(closest()?.id);return}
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
 waypoint=moveGoal=null;targetMob=chosen
 if(chosen)return
 let loc=unproject(p.x,p.y)
 if(!loc)return
 loc.x=clamp(loc.x,-bounds(),bounds());loc.y=clamp(loc.y,-bounds(),bounds())
 if(town&&!practice)goTo(loc);else moveGoal=loc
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
 await loadStacks()
 loadSave();selectGeneral();ready=true;paint()
 document.querySelector('b').remove();requestAnimationFrame(run)
}
boot().catch(e=>{document.querySelector('b').textContent=e.message;console.error(e);throw e})
let lastMenu=''
function menuDirty(){
 let state=[game,choice,menuMsg,muted,lightMode,bag.gold,bag.bag,selected,destination,pointer.x,pointer.y].join('/')
 if(lastMenu===state)return false
 lastMenu=state;return true
}
