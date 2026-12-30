// t (seconds), pose, relative yaw, forward rotation in sixteenths of a turn.
// The time between keys controls the hold, rotation is interpolated at 120 Hz.
const forms={
 pursuit:{
  name:'Truy Ảnh',hint:'Chém thấp • Đâm xuyên',color:'#8de6ff',duration:1.64,
  poses:[[0,'coil'],[.18,'skim'],[.29,'whip'],[.336,'twist'],[.37,'hit'],[.412,'lock'],[.48,'end'],[.59,'drag'],[.71,'skim'],[.86,'left'],[.94,'skim'],[1.02,'pierce'],[1.32,'drag'],[1.52,'low']],
  travel:[[.21,.42,209],[.64,1,92],[1,1.22,324]],
  hits:[[.38,99,2.3,39,200,'sword-slash'],[1.04,104,1.4,96,392,'thrust'],[1.21,67,2.3,48,300,'thrust']]},
 quake:{
  name:'Phá Sơn',hint:'Giáng chùy • Hất tung • Nện đất',color:'#ffac68',duration:2.06,
  poses:[[0,'load'],[.22,'swing'],[.285,'fall'],[.335,'strike'],[.37,'crash'],[.61,'haul'],[.69,'heave'],[.764,'fall'],[.83,'toss'],[1.04,'fly'],[1.34,'swing'],[1.41,'fall'],[1.465,'strike'],[1.52,'crash'],[1.85,'haul'],[1.97,'load']],
  travel:[[.22,.38,150],[.73,.84,80],[1.05,1.52,43]],
  hits:[[.38,97,1.9,29,35,'heavy-cleave'],[.82,105,2.3,31,30,'uppercut'],[1.52,126,PI,115,470,'ground-slam']]},
 volley:{
  name:'Song Nỗ',hint:'Lộn chống tay • Bắn liên hoàn',color:'#5ff6d7',duration:1.94,
  poses:[[0,'spread'],[.13,'sight'],[.24,'recoil'],[.36,'sight'],[.43,'recoil'],[.47,'coilbow'],[.534,'spring'],[.58,'roll',0,0],[.77,'split',.22,5],[.93,'plant',.32,8],[1.14,'plant',.32,8],[1.22,'split',.2,10],[1.37,'roll',0,13],[1.47,'coilbow',0,16],[1.56,'spread'],[1.72,'recoil'],[1.83,'sight']],
  travel:[[.53,1.5,72]],hits:[[.235],[.42],[.8],[1],[1.26],[1.66]]},
 sweep:{
  name:'Long Thương',hint:'Đảo thương • Quét hai đầu',color:'#adf28e',duration:1.92,
  poses:[[0,'pin',0],[.19,'wheelA',-.6],[.27,'ready',1],[.37,'wheelB',3],[.56,'wheelC',T],[.68,'vault',T],[.9,'wheelC',3],[1.06,'wheelA',0],[1.24,'wheelB',3],[1.4,'pin',T],[1.51,'reach',T],[1.76,'pin',T]],
  travel:[[.2,1.38,24],[1.42,1.56,183]],
  hits:[[.29,113,PI,26,-64,'spear-sweep'],[.56,113,PI,24,-78,'spin-slash'],[.83,113,PI,26,-62,'spear-sweep'],[1.17,116,PI,33,86,'spin-slash'],[1.52,140,1.3,82,380,'thrust']]},
 storm:{
  name:'Lạc Hồng Vũ',hint:'Xoáy lửa • Lộn bổ đao',color:'#ff826f',duration:1.85,
  poses:[[0,'coil'],[.16,'whip'],[.34,'cut',3],[.53,'end',T],[.71,'cut',9],[.9,'draw',2*T],[1,'tuck',2*T,1],[1.23,'tuck',2*T,9],[1.34,'unfold',2*T,14],[1.43,'cleave',2*T,16],[1.68,'drag',2*T],[1.78,'low',2*T]],
  travel:[[.14,.86,34],[.98,1.42,65]],
  hits:[[.24,127,PI,32,45,'spin-slash'],[.52,127,PI,32,45,'spin-slash'],[.81,127,PI,32,45,'spin-slash'],[1.44,140,PI,92,560,'ground-slam']]}
}
forms.fists={name:'Hổ Quyền',hint:'Ba đấm • Chấn địa',color:'#ffd782',duration:1.24,
 poses:[[0,'guard'],[.13,'twist'],[.19,'hit'],[.33,'lock'],[.39,'hit'],[.53,'twist'],[.62,'hit'],[.74,'draw'],[.94,'cleave'],[1.15,'low']],
 travel:[[.05,.63,91],[.78,.95,121]],hits:[[.19,60,2,27,28,'blunt-hit'],[.39,62,2.1,28,35,'blunt-hit'],[.62,68,2,32,48,'blunt-hit'],[.94,92,PI,66,325,'ground-slam']]}
const order=Object.keys(forms)
for(let id of order)moves[id]=[forms[id].duration,forms[id].hits[0][0]]
// Mounted special stays in the saddle through the rear, run and landing.
forms.cavalry={name:'Long Mã',color:'#ffbb56',duration:1.92,poses:[[0,'wind'],[.42,'raise'],[.6,'hit'],[.95,'cut'],[1.25,'end'],[1.49,'raise'],[1.66,'slam'],[1.84,'idle']],
 travel:[[.45,1.44,257]],
 hits:[[.46,105,PI,53,112,'ground-slam'],[.67,96,PI,42,96,'spin-slash'],[.92,112,PI,41,163,'spear-sweep'],[1.18,116,PI,44,187,'spin-slash'],[1.56,155,PI,142,568,'ground-slam']]}
moves.cavalry=[1.92,.46]
let selected=0,practice=false,slow=false,saved=null
function chooseSkill(i){
 let next=(i+order.length)%order.length
 if(next!==selected){hero.seq=0;hero.link=0}
 selected=next
 sfx(410+selected*50,710,.097,.052)
}
function poseAt(frames,t){
 let i=0
 while(i+1<frames.length&&frames[i+1][0]<=t)i++
 let [start,pose,d=0,p=0]=frames[i]
 if(i===frames.length-1)return [pose,d,p%16]
 let [end,next,angle=0,pitch=0]=frames[i+1],u=clamp((t-start)/(end-start),0,1)
 return [pose,lerp(d,angle,u),p===16||!['tuck','split','roll','plant','unfold'].includes(pose)?0:lerp(p,pitch,u)%16]
}
function startArt(a){
 a.inv=forms[a.act].duration+.24;a.rage=practice?100:0;a.link=0;a.seq=0
 a.vx=a.vy=0;a.history=[];ttl=0
 if(a.act==='cavalry'){effect('fire-ring',a,1.3,0,2.72);sfx(423,113,.47,.15)}
 if(a.act==='storm')effect('fire-ring',a,1.34,0,2.05)
 if(!forms[a.act].school)cue('charm',.74,.78)
}
function leap(a,start,end,height){
 let t=clamp((a.t-start)/(end-start),0,1)
 a.z=4*height*t*(1-t)
}
function perform(a){
 let id=a.act,skill=forms[id],t=a.t
 for(let [start,end,speed] of skill.travel)if(t>=start&&t<end)move(a,a.d,speed)
 if(id==='cavalry'){
  leap(a,1.2,1.56,23)
  if(t>.45&&t<1.5&&Math.random()<.62)burst(a.x,a.y,4,'impact')
 }
 if(id==='judgment')leap(a,.82,1.23,31)
 if(id==='inferno')leap(a,1.05,1.58,39)
 if(id==='lotusDance')leap(a,.23,.76,22)
 if(id==='quake')leap(a,.96,1.52,38)
 if(id==='storm')leap(a,.91,1.44,39)
 if(id==='volley'){
  if(t<.94)leap(a,.53,.94,26)
  else leap(a,1.11,1.5,21)
  if(t>.85&&t<1.24)a.z=max(a.z,9)
 }
 if(id==='sweep')leap(a,.55,.94,16)
 if(a.fired<skill.hits.length&&t>=skill.hits[a.fired][0]){
  if(id==='volley')shootFan(a,a.fired++)
  else strike(a,a.fired++)
 }
}
function artFx(a,n,range){
 let [scale,speed]=({'blunt-hit':[.65,2.9],'sword-slash':[1.1,2],'heavy-cleave':[.84,3.6],uppercut:[.79,2.3],
  'spear-sweep':[1.15,3.1],'ground-slam':[1.12,3.3],'spin-slash':[1.23,2.32],thrust:[range/145,1.95]})[n]
 let flat=['ground-slam','spin-slash','spear-sweep'].includes(n)
 effect(n,a,scale,0,speed,a.z)
 let e=fx.at(-1)
 if(a===hero&&forms[a.act]?.hue!=null){e.art=a.act;e.angle=a.d}
 if(n==='thrust'){
  e.volley=a.act==='volleyBoss'
  if(a===hero){
   let blade=sockets(a,bodyFrame(a)).sweep[0]
   if(blade)e.tip=blade.tip
  }
 }
 if(n==='ground-slam'){
  e.x+=cos(a.d)*45;e.y+=sin(a.d)*45
 }
 if(!flat){
  e.face=a.d
 }
 e.t=FX[n].act?.hits?.[0]?.t||0
}
function shootFan(a,i){
 let targets=mobs.filter(e=>e.hp>0&&distance(e,a)<260)
 targets.sort((b,c)=>cos(aim(a,c)-a.d)-cos(aim(a,b)-a.d))
 let tips=muzzles(a)
 let count=i===5?12:i===3?5:7
 for(let j=0;j<count;j++){
  let d=i<2?a.d+(j-3)*.23:a.d+T*j/count
  if(j<targets.length&&(i>=2||cos(aim(a,targets[j])-a.d)>.5))d=aim(a,targets[j])
  let z=a.z+(i===3?15:20)
  arrows.push({friendly:true,muzzle:tips[(i+j)%tips.length],x:a.x+16*cos(d),y:a.y+16*sin(d),z,d,t:0,spent:new Set(),power:i===5?32:18})
 }
 charmStrike(a);cue('bolt')
}
function flyBolt(p){
 move(p,p.d,408);p.t+=dt;if(blockBolt(p)){p.t=2;return}p.z=max(13,p.z-dt*120)
 for(let e of mobs){
  if(e.hp<=0||e.entry||e.inv>0||p.spent.has(e)||distance(p,e)>17)continue
  p.spent.add(e)
  if(e.lastBolt>clock)continue
  e.lastBolt=clock+.089
  damageEnemy(e,p.power,p.d,p.power>20?128:43,!p.basic);charmHit(e)
  effect('hit-spark',e,.52,p.d,2.1,15);shake=1.2;cue('hit',.53)
 }
}
function damageEnemy(e,damage,d,kb,ultimate,burn=false){
 if(e.hp<=0||e.entry)return
 if(e.kind==='shield'&&!ultimate&&!burn&&cos(d-e.d)<-.17&&!['heavy','quakeAxe','pike','crusher','guardBreak','siegebreak','saiBarrage'].includes(hero.act)){
  damage*=.42;effect('parry',e,.32,0,3,14)
 }
 let boss=e.r==='lord'
 if(!burn&&e.hp>0){
  burst(e.x,e.y,ultimate?8:5,'spark')
  if(hero.weapon===1)effect('blunt-hit',e,.75,0,2.4,17)
 }
 if(!practice)damage=round(damage*strength())
 if(boss&&!burn){
  if(e.stagger>0)damage=round(damage*1.33)
  else{
   if(e.act&&e.t<threats[e.act].wind)damage=round(damage*.76)
   e.poise-=hero.act==='quakeAxe'?48:hero.act==='heavy'?29:hero.act==='school4'?35:ultimate?4:damage*.136
   if(e.poise<=0)staggerBoss(e,.79)
  }
 }
 e.hp=max(0,e.hp-damage);e.flash=.079
 if(!burn&&(!boss||e.hp<=0)&&(!e.elite||e.act!=='breach'||ultimate||e.hp<=0)){
  e.hurt=boss?.134:e.elite?.21:.31;e.act='';e.t=0
  push(e,d,boss?kb*.38:kb)
 }
 if(!ultimate)hero.rage=min(100,hero.rage+(boss?5:2.65))
 combo++;streak=max(streak,combo);comboTime=1.64
 if(!e.hp){
  kills++;reward(e)
  if(!practice&&(kills%16===0||boss))loot.push({x:e.x,y:e.y})
  fallen.push({...e,fall:0,dir:d})
 }
}
function trainingLine(){
 auraBursts.length=0;magic=[];arrows=[];mobs=[];fallen=[];fx=[];shake=hitStop=0
 Object.assign(hero,{ward:0,x:-30,y:Y(0),d:0,z:0,act:'',t:0,history:[],walking:false,guard:false})
 for(let [x,y] of [[60,0],[92,-30],[87,40],[-54,-43],[-64,35],[12,-77],[8,73],[145,0],[137,62],[136,-63]])
  mobs.push(man(hero.x+x,hero.y+y,'foe',90,atan2(-y,-x)))
 timer=0;combo=comboTime=0;camera.x=hero.x;camera.y=hero.y-36
}
function togglePractice(){
 if(!practice){
  saved={particles,oldYaw:yaw,riding,hazards,pots,arena,checkpoint,hero,arrows,mobs,fallen,fx,loot,level,cleared,kills,spawned,wave,timer,combo,comboTime,hitStop,shake,clock,notice,ttl,streak,travel,started,acc,cam:{...camera}}
  init();particles=[];riding=false;hazards=[];practice=true;started=true;trainingLine()
  Object.assign(camera,{x:hero.x,y:hero.y-34,zoom:1.92})
 }else{
  applyOutfit()
  yaw=saved.oldYaw
  ;({particles,riding,hazards,pots,arena,checkpoint,hero,arrows,mobs,fallen,fx,loot,level,cleared,kills,spawned,wave,timer,combo,comboTime,hitStop,shake,clock,notice,ttl,streak,travel,started,acc}=saved)
  auraBursts.length=0;magic=[]
  Object.assign(camera,saved.cam);saved=null;practice=slow=false
 }
 map();keys={};pending={}
}

// The base move order is also the saved stance index. Extra forms are keyed by item.
function weaponArt(id,name,hue,duration,poses,travel,hits){
 forms[id]={name,hue,duration,poses,travel,hits}
 moves[id]=[duration,hits[0][0]]
}
weaponArt('tidal','Thủy Triều',2.13,1.67,
 [[0,'low'],[.18,'skim'],[.31,'cut',-1],[.48,'hit',-3],[.68,'end',-T],[.91,'drag',-T],[1.02,'strike',-T],[1.18,'raise',-T],[1.31,'slam',-T],[1.67,'idle',-T]],
 [[.18,.64,103],[1.03,1.31,174]],[[.33,105,PI,42,-52,'spin-slash'],[.62,109,PI,43,-84,'spin-slash'],[1.02,97,2.24,39,36,'uppercut'],[1.31,127,2.71,87,374,'heavy-cleave']])
weaponArt('judgment','Thiên Phán',3.04,1.78,
 [[0,'coil'],[.25,'wind',-.69],[.38,'hit'],[.54,'end',.72],[.86,'draw'],[1.04,'raise'],[1.23,'cleave'],[1.46,'drag'],[1.78,'idle']],
 [[.27,.46,182],[.88,1.21,85]],[[.38,114,2.36,66,71,'heavy-cleave'],[1.23,146,PI,139,405,'ground-slam']])
weaponArt('inferno','Hỏa Ngục',-.41,1.88,
 [[0,'load'],[.23,'heave'],[.41,'swing',2],[.68,'fall',T],[.78,'crash',T],[1.08,'haul',T],[1.36,'fly',T],[1.54,'strike',T],[1.65,'crash',T],[1.88,'load',T]],
 [[.28,.68,107],[1.22,1.58,88]],[[.44,112,PI,42,-82,'spin-slash'],[.76,99,2,55,72,'heavy-cleave'],[1.58,143,PI,116,372,'ground-slam']])
weaponArt('eclipsePike','Nhật Thực',-1.64,1.71,
 [[0,'pin'],[.24,'ready'],[.39,'reach'],[.65,'wheelA',-.81],[.92,'wheelB',2.7],[1.15,'wheelC',T],[1.29,'pin',T],[1.42,'reach',T],[1.71,'ready',T]],
 [[.28,.43,266],[1.29,1.45,327]],[[.39,139,1.2,48,28,'thrust'],[.91,134,PI,62,-108,'spear-sweep'],[1.42,160,1.38,104,470,'thrust']])
weaponArt('iaido','Nhất Thiểm',-.86,1.36,
 [[0,'low'],[.25,'coil',-.84],[.35,'whip'],[.408,'hit'],[.52,'end',.86],[.77,'lock'],[.85,'hit'],[.96,'cut',-.8],[1.36,'idle']],
 [[.31,.53,492],[.78,.94,243]],[[.39,103,2.6,63,85,'sword-slash'],[.51,103,PI,44,63,'spin-slash'],[.86,117,PI,91,381,'heavy-cleave']])
weaponArt('lotusDance','Vũ Điệu Anh Đào',1.93,1.93,
 [[0,'pin'],[.24,'vault'],[.51,'wheelA',3],[.73,'wheelC',T],[1.04,'wheelB',9],[1.23,'wheelA',2*T],[1.43,'ready',2*T],[1.58,'reach',2*T],[1.93,'pin',2*T]],
 [[.34,1.26,53],[1.46,1.66,177]],[[.42,116,PI,36,-76,'spear-sweep'],[.76,127,PI,39,-87,'spin-slash'],[1.13,125,PI,44,54,'spear-sweep'],[1.58,130,PI,92,318,'ground-slam']])
weaponArt('phantom','Ảnh Sát',-1.31,1.47,
 [[0,'dualwind'],[.22,'dualhit'],[.36,'dualcut',-.8],[.52,'dualhit'],[.65,'dualend',.71],[.81,'dualcut'],[.98,'dualraise'],[1.17,'dualslam'],[1.47,'dualidle']],
 [[.08,.84,136],[1.07,1.19,177]],[[.22,81,2,37,69,'thrust'],[.53,85,2,37,61,'sword-slash'],[.81,87,2.4,41,86,'spin-slash'],[1.17,116,2.8,91,440,'heavy-cleave']])
