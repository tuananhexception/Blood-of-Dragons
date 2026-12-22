// Đông Loan • a wave is the smallest resumable campaign checkpoint.
const rounds=[
 ['Tiền quân',28,40,3],['Tiễn trận',36,46,7],['Thiết vệ',44,53,5],
 ['Vây thành',52,56,8],['Quyết tử',60,62,9]
]
const dealers=[
 ['Dược đường','Y sư An',-120,-42],['Lò rèn','Thợ rèn Lực',120,-42],
 ['Giáp phường','Thợ giáp Lam',-138,122],['Mã trại','Quản mã Sơn',138,122],
 ['Xuất trận','Đông Lan Loạn',0,-190]
].map(([label,who,x,y],id)=>({label,who,x,y,id}))
const armor=['Áo vải','Giáp da','Giáp vảy','Giáp huyền thiết']
const stable=['Đi bộ','Xích Phong','Hỏa Kỳ']
const saveKey='DongLoan.mobile.v2'
function fresh(){return {progress:Array(10).fill(0),clears:Array(10).fill(0),region:0,gender:0,gold:820,bag:3,coat:0,mount:0,gear:[1,0,0,0,0],xp:0,stage:0,medals:0,equipped:0}}
let targetMob=null,moveGoal=null
let bag=fresh(),town=true,riding=false,shop=-1,choice=0,menuMsg='',pots=0,hazards=[],salvo=4,reinforce=0,hoof=0,savable=true,waypoint=null
function persist(){
 if(practice)return
 bag.equipped=selected;bag.region=region;bag.progress[region]=bag.stage;bag.gender=gender
 try{localStorage.setItem(saveKey,JSON.stringify(bag))}catch{savable=false}
}
function loadSave(){
 try{
  let data=JSON.parse(localStorage.getItem(saveKey))
  if(data&&data.gear?.length===5&&data.stage>=0&&data.stage<=5)bag={...fresh(),...data}
 }catch{savable=false}
 selected=bag.equipped||0;gender=bag.gender||0;configure(bag.region||0)
}
const rank=()=>1+min(9,floor(bag.xp/320))
const maxLife=()=>200+8*(rank()-1)+[0,20,40,60][bag.coat]
function suffer(power){return max(1,round(power*(1-[0,.06,.12,.18][bag.coat])))}
function strength(){return 1+.037*(rank()-1)+.13*max(0,bag.gear[hero.act?hero.weapon:selected]-1)+(riding?.08:0)}
function reward(e){
 if(practice||town)return
 let r=rank()
 bag.gold+=e.r==='lord'?420:e.elite?16:6
 bag.xp+=e.r==='lord'?180:e.elite?26:12
 if(rank()>r){
  hero.maxHP=maxLife();hero.hp=min(hero.maxHP,hero.hp+38)
  effect('heal',hero,1.1,0,1.65);note('LÊN CẤP '+rank()+'   •   +38 HP');sfx(410,1060,.38)
 }
}
function heal(){
 if(town||practice||game!=='go'||pots>0||hero.hp>=hero.maxHP||!hero.hp)return
 if(!bag.bag){note('HẾT THUỐC  •  VỀ DƯỢC ĐƯỜNG');return}
 bag.bag--;pots=4;hero.hp=min(hero.maxHP,hero.hp+85);effect('heal',hero,.83,0,1.9);sfx(363,875,.32);persist()
}
function ride(){
 if(!bag.mount&&!practice){note('MUA NGỰA Ở MÃ TRẠI',1);return}
 if(hero.act||hero.hurt>0)return
 riding=!riding;hero.mountAt=clock;hero.history=[];sfx(riding?110:220,riding?305:88,.24)
 note(riding?stable[bag.mount||1].toUpperCase():'XUỐNG NGỰA',.7)
}
function closest(){
 return dealers.find(e=>distance(hero,e)<(e.id===4?52:48))
}
function actions(id=shop){
 let rows=[]
 const add=(name,desc,price,fn,off=false)=>rows.push({name,desc,price,fn,off})
 if(id===0){
  for(let k of [1,3,6])add(k+' bình hồi huyết','Hồi 85 HP mỗi bình  •  Hồi chiêu 4 giây',[0,30,0,78,0,0,140][k],()=>bag.bag+=k,bag.bag+k>12)
 }
 if(id===1||id===5)arms.forEach((a,i)=>{
  let lv=bag.gear[i],upgrade=lv&&id===1&&selected===i
  let price=lv?upgrade?[0,180,360,0][lv]:0:[0,150,180,175,230][i]
  let name=a.name+(lv?'  +'+(lv-1):'')
  let info=upgrade?(lv===3?'Đã tối đa':'Rèn thêm 13% sát thương'):lv?(selected===i?'Đang dùng':'Trang bị'):'Mua tại lò rèn'
  add(name,(lv||id===5?info+'  •  ':'')+a.skill+' / '+forms[order[i]].name,price,()=>{
   if(!lv||upgrade)bag.gear[i]++
   chooseSkill(i)
  },id===5?!lv||selected===i:upgrade&&lv>=3)
 })
 if(id===2)for(let i=1;i<=3;i++)add(armor[i],'+'+20*i+' HP tối đa  •  Giảm '+6*i+'% sát thương',[0,120,330,710][i],()=>{bag.coat=i;hero.maxHP=hero.hp=maxLife()},bag.coat>=i)
 if(id===3)for(let i=1;i<=2;i++)add(stable[i],(i===1?'Nhanh hơn 52%':'Nhanh hơn 83%')+'  •  Lướt húc địch • Nộ Long Mã',i===1?190:510,()=>{bag.mount=i;riding=true;hero.mountAt=clock},bag.mount>=i)
 return rows
}
function openShop(id){
 if(id===4){atlas();return}
 resetControls()
 if(id===undefined){note('ĐẾN GẦN NPC HOẶC CỔNG BẮC');return}
 hero.walking=false;shop=id;game='shop';choice=0;menuMsg='';keys={};pending={};waypoint=null
}
function closeMenu(){resetControls();game='go';shop=-1;menuMsg='';keys={};pending={}}
function buy(i){
 if(game!=='shop')return
 let a=actions()[i]
 if(!a)return
 choice=i
 if(a.off){menuMsg=shop===0?'Túi chỉ chứa 12 bình':shop===5?'Chọn vũ khí khác đã mua':'Đã sở hữu trang bị tương đương hoặc tốt hơn';return}
 if(bag.gold<a.price){menuMsg='Cần thêm '+(a.price-bag.gold)+' đồng';return}
 bag.gold-=a.price
 a.fn();sfx(480,995,.21)
 if(game==='shop'){menuMsg=a.name+'   •   '+(a.price?'Đã mua':'Đã trang bị');persist()}
}
function resetMap(isTown){
 resetControls();hoof=0;particles=[];targetMob=moveGoal=null;lookTimer=0;yaw=0;pitch=.30;boom=212
 init();level=2;town=isTown;started=true;shop=-1;hazards=[];waypoint=null;pots=0;reinforce=0;salvo=3.6
 hero.y=0;hero.hp=hero.maxHP=maxLife()
 camera.x=camera.y=0
 map()
}
function home(){
 resetMap(true);hero.d=-PI/2;camera.zoom=1;persist()
}
function deploy(){
 resetMap(false);hero.d=-PI/2;kills=rounds.slice(0,bag.stage).reduce((a,b)=>a+b[1],0);beginWave();persist()
}
function beginWave(){
 wave=bag.stage+1;timer=spawned=reinforce=0;salvo=1.3;hazards=[];arrows=[];fallen=[];loot=[]
 if(wave===bossWave()){enterDuel();return}
 note(zones[region].name.toUpperCase()+'   •   ĐỢT '+wave+'   •   '+rounds[wave-1][0].toUpperCase(),1.65)
 spawnRank(min(rounds[wave-1][1],23+wave*3));sfx(118,54,.46,.125,'sawtooth')
}
function spawnRank(count){
 const [name,total,hp,bows]=rounds[wave-1]
 for(let i=0;i<count&&spawned<total;i++){
  let a=T*i/count+wave*.47
  let radius=216+rand(-45,145)+(i%4===2?region*19+wave*41:0)
  let x=clamp(hero.x+cos(a)*radius,-bounds()+15,bounds()-15),y=clamp(hero.y+sin(a)*radius,-bounds()+15,bounds()-15)
  if(distance({x,y},hero)<110){x=hero.x-cos(a)*radius;y=hero.y-sin(a)*radius}
  let archer=floor((spawned+1)*bows/total)>floor(spawned*bows/total)
  let tough=!archer&&wave>=2&&spawned%6===1
  let e=man(x,y,archer?'bow':'foe',archer?hp-10:tough?hp*3:hp,a+PI)
  e.elite=tough;e.wait=.68+rand(0,1.24);e.inv=.14
  mobs.push(e);spawned++
 }
}
function advance(){
 if(town)return
 if(!hero.hp){game='loss';sfx(235,45,.9);persist();return}
 if(wave<bossWave()){
  let goal=rounds[wave-1][1]
  reinforce-=dt
  if(spawned<goal&&mobs.length<22&&reinforce<0){spawnRank(12);reinforce=.76}
  if(spawned<goal||mobs.length){
   if(wave>=2)bombard()
   return
  }
 }else if(mobs.length)return
 if(timer===0){
  hazards=[];arrows=[]
  if(wave===bossWave()){
   bag.stage=0;bag.clears[region]++;bag.medals++;persist();game='win';sfx(349,1160,.75);return
  }
  bag.stage=wave;bag.gold+=60;hero.hp=min(hero.maxHP,hero.hp+32);hero.energy=100
  persist();note('ĐÃ GIỮ TRẬN   •   +60 ĐỒNG    +32 HP',1.7)
 }
 timer+=dt
 if(timer>2.1)beginWave()
}
function bombard(){
 salvo-=dt
 if(salvo<=0){
  salvo=5.7-wave*.48
  for(let j=0;j<min(5,wave);j++){
   let a=T*j/wave+clock
   hazards.push({x:hero.x+cos(a)*(j?78:0),y:hero.y+sin(a)*(j?78:0),t:1.32+j*.115})
  }
  sfx(655,176,1,.05)
 }
 for(let h of hazards){
  h.t-=dt
  if(h.t>0)continue
  effect('ground-slam',h,.51,0,3.45);effect('fire-ring',h,.43,0,3.25);shake=3.7
  sfx(104,32,.28,.075,'sawtooth')
  if(distance(h,hero)<43&&hero.inv<=0){hero.hp=max(0,hero.hp-suffer(38));hero.inv=.46;hero.flash=.12}
  for(let e of mobs)if(e.hp>0&&distance(e,h)<43)damageEnemy(e,27,aim(h,e),164,true)
 }
 hazards=hazards.filter(h=>h.t>0)
}
function townWalk(a,x,y){
 if(x||y)waypoint=null
 if(waypoint?.via&&distance(a,waypoint.via)<4)waypoint.via=waypoint.route.shift()
 if(waypoint&&!waypoint.via&&distance(a,waypoint)<(waypoint.id===undefined?3:31)){
  let id=waypoint.id;waypoint=null
  if(id!==undefined)openShop(id)
  return
 }
 a.walking=!!(x||y||waypoint)
 if(a.walking){
  let d=waypoint?aim(a,waypoint.via||waypoint):atan2(y,x)
  a.d=d;move(a,d,speed());a.step+=dt*13
 }
}
function speed(){return riding?(bag.mount===2?240:199):131}
function steer(k){
 if(practice||bag.gear[k]){chooseSkill(k);persist()}
 else note('MUA '+arms[k].name.toUpperCase()+' Ở LÒ RÈN',1)
}
function cycle(dir){
 for(let j=1;j<=5;j++){
  let i=(selected+j*dir+5)%5
  if(practice||bag.gear[i]){steer(i);return}
 }
}

// Route across the central aisle when crossing a row of stalls.
function goTo(dest){
 let route=[]
 if(abs(hero.x)>185&&dealers.slice(0,4).some(e=>abs(hero.y-e.y+33)<19))route.push({x:hero.x,y:hero.y+21})
 if(abs(hero.x)>93&&abs(hero.y-dest.y)>40)route.push({x:Math.sign(hero.x)*72,y:route[0]?.y??hero.y})
 if(abs(dest.x)>94&&abs(dest.y-hero.y)>40)route.push({x:Math.sign(dest.x)*72,y:dest.y})
 waypoint={...dest,via:route.shift(),route}
}
