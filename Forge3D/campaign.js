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
const stable=['Đi bộ','Xích Phong','Hỏa Kỳ']
const saveKey='DongLoan.rpg.v3'
const slots=['Vũ khí','Mũ','Áo giáp','Giáp hông']
const traditions=['Đại Việt','Châu Âu','Nhật Bản']
const sets=[['Lạc Việt','Đông Sơn','Kim Long'],['Kỵ sĩ','Thánh vệ','Sư vương'],['Ashigaru','Samurai','Shōgun']]
const coats=['Hồng mao','Bạch tuyết','Ô vân','Hoàng kim','Xám bạc','Huyết dụ']
let collection=0
const items=['Thanh Kiếm','Thiết Chùy','Song Nỗ','Thiết Thương','Song Đao','Thanh Đao'].map((name,i)=>({
 name,slot:0,weapon:i===5?0:i,price:[90,150,180,175,230,110][i],icon:i===5?0:i
}))
Object.assign(items[5],{model:'saber',rage:'tidal'})
function addSet(culture){
 for(let s=1;s<=3;s++)for(let t=1;t<=3;t++)items.push({name:slots[s]+' '+sets[culture][t-1],slot:s,tier:t,culture,price:[0,90,260,520][t]+(s===2?40:0)})
}
addSet(0)
for(let [name,model,weapon,price,rage,culture] of [
 ['Đại kiếm','claymore',0,240,'judgment',1],['Rìu chiến','waraxe',1,260,'inferno',1],['Kích dài','halberd',3,280,'eclipsePike',1],
 ['Katana','katana',0,245,'iaido',2],['Naginata','naginata',3,285,'lotusDance',2],['Song Sai','sai',4,265,'phantom',2]
])items.push({name,model,weapon,price,rage,culture,slot:0})
addSet(1);addSet(2)
const equipped=()=>items[studio?studio.item:bag.worn[0]]
const rageId=()=>equipped()?.rage||order[selected]
const gearKey=s=>tierOf(s)+3*(items[bag.worn[s]]?.culture||0)
const inventoryPages=traditions.map((_,c)=>items.map((item,i)=>i).filter(i=>(items[i].culture||0)===c))
function chooseCollection(c){
 const count=traditions.length+(shop===1?1:0)
 collection=(c+count)%count
 if(collection===3)pickForgeWeapon()
 choice=shop===5?inventoryPages[collection][0]:0;menuMsg=''
}
function chooseCoat(i){
 bag.coat=(i+coats.length)%coats.length;menuMsg='Đã đổi màu lông chiến mã';persist()
}
const hasItem=i=>bag.owned[i]>0
const worn=i=>bag.worn[items[i].slot]===i
const tierOf=s=>items[bag.worn[s]]?.tier||0
function fresh(){return {progress:Array(30).fill(0),clears:Array(30).fill(0),route:0,gender:0,gold:340,bag:3,mount:0,coat:0,owned:Array(items.length).fill(0),worn:[-1,-1,-1,-1],xp:0,stage:0,medals:0,weatherTime:0,entered:false,charms:[],sockets:{},learned:[0],technique:0,chapter:0,hunt:0,accepted:false,shrines:[]}}
let targetMob=null,moveGoal=null
let bag=fresh(),town=true,riding=false,shop=-1,choice=0,menuMsg='',pots=0,hazards=[],salvo=4,hoof=0,savable=true,waypoint=null
function persist(){
 if(practice)return
 bag.route=route;bag.progress[route]=bag.stage;bag.gender=gender
 try{localStorage.setItem(saveKey,JSON.stringify(bag))}catch{savable=false}
}
function applyOutfit(){
 const i=bag.worn[0]
 bag.curved=i===5
 selected=items[i]?.weapon??5
}
function loadSave(){
 try{
  const data=JSON.parse(localStorage.getItem(saveKey))
  if(data?.owned?.length>=15&&data.clears?.length===30)bag={...fresh(),entered:true,...data,owned:items.map((_,i)=>data.owned[i]||0)}
  else{
   const old=JSON.parse(localStorage.getItem('DongLoan.mobile.v2'))
   if(old?.gear?.length===5){
    bag.entered=true
    for(let key of ['gold','gender','bag','mount','xp','medals'])bag[key]=old[key]??bag[key]
    old.gear.forEach((v,i)=>bag.owned[i]=v)
    bag.owned[5]=old.gear[0]
    if(old.coat){bag.worn[2]=8+old.coat;bag.owned[bag.worn[2]]=1}
    for(let i=0;i<10&&old.clears?.[i];i++)bag.clears.fill(old.clears[i],i*3,i*3+3)
    // The old free sword is kept in the bag. Start the new equipment system unarmed.
   }
  }
 }catch{savable=false}
 technique=school[bag.technique]&&knows(bag.technique)?bag.technique:0
 applyOutfit();gender=bag.gender||0;configure(min(unlocked(),bag.route||0))
}
const rank=()=>1+min(49,floor(bag.xp/400))
const defence=()=>tierOf(1)*3+tierOf(2)*6+tierOf(3)*2
const maxLife=()=>200+6*(rank()-1)+tierOf(1)*12+tierOf(2)*21+tierOf(3)*8
function suffer(power){return max(1,round(power*(1-defence()/100)*(hero.ward>0?.48:1)))}
function strength(){return 1+.034*(rank()-1)+.13*max(0,(bag.owned[bag.worn[0]]||1)-1)+(riding?.08:0)}
function itemInfo(i){
 let a=items[i],t=a.tier
 if(a.slot)return '+'+[0,12,21,8][a.slot]*t+' HP   •   Giảm '+[0,3,6,2][a.slot]*t+'% sát thương'+(a.slot===3?'   •   +'+(t*4)+' tốc độ':'')
 const upgrade=bag.owned[i]>1?'   •   +'+13*(bag.owned[i]-1)+'% sát thương':''
 return fightingStyle(a).skill+'   •   Nộ: '+forms[a.rage||order[a.weapon]].name+upgrade
}
function dress(i){
 if(!town||practice||game!=='shop'||shop!==5||!hasItem(i))return
 let item=items[i],take=worn(i)
 bag.worn[item.slot]=take?-1:i;applyOutfit()
 hero.maxHP=hero.hp=maxLife();hero.act='';hero.history=[];hero.seq=0;hero.link=0
 menuMsg=(take?'Đã tháo ':'Đã mặc ')+item.name
 if(!take&&!item.slot)menuMsg='Đã cầm '+item.name
 sfx(360,740,.12);persist()
}
function reward(e){
 if(practice||town)return
 hunt(e)
 let r=rank()
 bag.gold+=e.r==='lord'?240:e.elite?9:3
 bag.xp+=e.r==='lord'?235:e.elite?25:12
 if(rank()>r){
  hero.maxHP=maxLife();hero.hp=min(hero.maxHP,hero.hp+38)
  ascent()
 }
 if(e.r==='lord'||kills%13===1){
  let grade=min(3,1+floor(route/10))
  let first=[0,1,2,3,4,5,15,16,17,18,19,20][route%12]
  let slot=e.r==='lord'?region%3:floor(rand(0,3))
  let id=kills===1&&e.r!=='lord'?first:[6,21,30][region%3]+slot*3+grade-1
  loot.push({x:e.x,y:e.y,item:id})
 }
}
function collectDrop(o){
 if(o.take||o.item===undefined)return
 let i=o.item
 if(!hasItem(i)){bag.owned[i]=1;note('NHẬN  •  '+items[i].name.toUpperCase(),1.1)}
 else{bag.gold+=22;note('ĐỒ TRÙNG   •   +22 ĐỒNG',.7)}
 o.take=true;sfx(496,940,.12);persist()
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
 return [envoy,...dealers,mentor].find(e=>distance(hero,e)<(e.id===4?52:48))
}
function actions(id=shop){
 let rows=[]
 const add=(name,desc,price,fn,off=false)=>rows.push({name,desc,price,fn,off})
 if(id===0){
  for(let k of [1,3,6])add(k+' bình hồi huyết','Hồi 85 HP mỗi bình  •  Hồi chiêu 4 giây',[0,30,0,78,0,0,140][k],()=>bag.bag+=k,bag.bag+k>12)
 }
 if(id===1){
  if(collection===3)return charmOffers()
  for(let i of inventoryPages[collection]){
   let a=items[i],lv=bag.owned[i]
   if(a.slot)continue
   add(a.name+(lv>1?'  +'+(lv-1):''),lv?(lv===3?'Đã rèn tối đa':'Rèn thêm 13% sát thương'):'Nộ • '+forms[a.rage||order[a.weapon]].name,lv?[0,170,340,0][lv]:a.price,()=>bag.owned[i]++,lv>=3)
   rows.at(-1).item=i
  }
 }
 if(id===2)for(let s=1;s<=3;s++){
  let start=inventoryPages[collection].find(i=>items[i].slot===s),i=start
  while(bag.owned[i]&&i<start+2)i++
  add(items[i].name,itemInfo(i),items[i].price,()=>bag.owned[i]=1,hasItem(i))
  rows.at(-1).item=i
 }
 if(id===5)return items.map((a,i)=>({name:a.name,fn:()=>dress(i)}))
 if(id===3)for(let i=1;i<=2;i++)add(stable[i],(i===1?'Nhanh hơn 52%':'Nhanh hơn 83%')+'  •  Lướt húc địch',i===1?190:510,()=>{bag.mount=i;riding=true;hero.mountAt=clock},bag.mount>=i)
 return rows
}
function openShop(id){
 if(practice||(!town&&id!==5))return
 if(town&&hero.act){hero.act='';hero.z=0;hero.history=[]}
 if(id===7)return journeyPanel('journal')
 if(id===8)return journeyPanel('travel')
 if(id===4){atlas();return}
 if(id===6){enterSchool();return}
 resetControls()
 if(id===undefined){note('ĐẾN GẦN NPC HOẶC CỔNG BẮC');return}
 collection=0;hero.walking=false;shop=id;game='shop';choice=id===5?max(0,bag.owned.findIndex(Boolean)):0;menuMsg='';keys={};pending={};waypoint=null
}
function closeMenu(){resetControls();game='go';shop=-1;menuMsg='';keys={};pending={}}
function buy(i){
 if(game!=='shop')return
 if(shop===5){choice=i;return dress(i)}
 let a=actions()[i]
 if(!a)return
 choice=i
 if(shop===1&&collection===3&&!items[forgeItem]){menuMsg='Hãy mua một vũ khí trước';return}
 if(a.off){menuMsg=shop===0?'Túi chỉ chứa 12 bình':'Đã sở hữu trang bị tương đương hoặc tốt hơn';return}
 if(bag.gold<a.price){menuMsg='Cần thêm '+(a.price-bag.gold)+' đồng';return}
 bag.gold-=a.price
 a.fn()
 if(shop===1&&collection===3){persist();return}
 sfx(480,995,.21)
 menuMsg=a.name+'   •   '+(shop===1||shop===2?'Đã cất vào túi':'Đã mua');persist()
}
function resetMap(isTown){
 applyOutfit()
 resetControls();hoof=0;particles=[];targetMob=moveGoal=null;lookTimer=0;yaw=0;pitch=.30;boom=212
 arrival=-5;levelTime=0;returning=false;gateLatch=false;nextEntry=0;makeDoors()
 init();level=2;town=isTown;started=true;shop=-1;hazards=[];waypoint=null;pots=0;salvo=3.6
 hero.y=0;hero.hp=hero.maxHP=maxLife()
 camera.x=camera.y=0
 map()
}
function home(){
 resetMap(true);planned=unlocked();hero.d=-PI/2;camera.zoom=1;persist()
}
function startAtSouth(){
 hero.x=camera.x=south().x;hero.y=camera.y=south().y-109
}
function deploy(){
 if(route>unlocked())return home()
 resetMap(false);startAtSouth();hero.d=-PI/2;kills=rounds.slice(0,bag.stage).reduce((a,b)=>a+b[1],0);beginWave();persist()
}
function beginWave(){
 wave=bag.stage+1;timer=spawned=0;nextEntry=clock;salvo=5.5;hazards=[];arrows=[];fallen=[];loot=[]
 if(wave===bossWave()){enterDuel();return}
 note(current().name.toUpperCase()+'   •   ĐỢT '+wave+'   •   '+rounds[wave-1][0].toUpperCase(),1.65)
 raiseColumn();sfx(118,54,.46,.125,'sawtooth')
}
function advance(){
 if(town||cleared)return
 if(!hero.hp){game='loss';sfx(235,45,.9);persist();return}
 if(wave<bossWave()){
  let goal=rounds[wave-1][1]
  raiseColumn()
  if(spawned<goal||mobs.length){
   if(wave>=2)bombard()
   return
  }
 }else if(mobs.length)return
 if(timer===0){
  hazards=[];arrows=[]
  for(let o of loot)collectDrop(o)
  loot=loot.filter(o=>!o.take)
  if(wave===bossWave()||(!current().boss&&wave===current().count)){
   bag.stage=0;bag.clears[route]++;if(current().boss)bag.medals++
   bag.gold+=50+5*region;persist();cleared=true
   planned=min(29,route+1);returning=route===29;sfx(349,1160,.75)
   note(route===29?'ĐẠI THẮNG  •  QUA CỔNG NAM KHẢI HOÀN':'ĐÃ HẠ QUÂN ĐỊCH  •  MỞ CỔNG BẮC',3)
   return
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
function speed(){return riding?(bag.mount===2?240:199):131+tierOf(3)*4}
function steer(i){
 if(studio)equipSlot(i)
 else if(town&&!practice){openShop(5);choice=i}
 else note('CHỈ ĐỔI ĐỒ TẠI ĐÔNG LOAN',.71)
}
function cycle(dir){steer((selected+dir+5)%5)}
// Use the collision footprints for all shop and training routes, including on horseback.
function goTo(dest){
 const route=routeOnFoot(hero,dest)
 if(!route.length&&dest.id!==undefined){note('ĐƯỜNG BỊ CHẶN  •  THỬ ĐI RA LỐI CHÍNH');return}
 route.pop()
 waypoint={...dest,via:route.shift(),route}
}
