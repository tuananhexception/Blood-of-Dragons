// The ledger records accepted work separately from claimed rewards. Existing v3 saves inherit empty fields.
const envoy={id:7,x:57,y:-66,label:'Sứ quan',who:'Sứ quan Lê Duy'}
const contracts=[
 ['Ngọc dẫn đường','Kích hoạt trụ Đông Loan',1,120,60,'Đánh thức viên ngọc bên trái sân thành.'],
 ['Giữ đất biên thùy','Hạ quân địch ngoài thành',5,180,120,'Ra Cổng Bắc, chặn đội tiên phong của địch.'],
 ['Đường về cố quận','Kích hoạt trụ khác nhau',3,240,160,'Tìm trụ gần cổng Nam của từng cửa ải.'],
 ['Phá trận Bến Lau','Hạ một tướng địch',1,360,240,'Đánh thắng trùm ở cửa thứ ba của một vùng.']
]
const manual=i=>i!==6&&i!==7||bag.chapter>i-6
const quest=()=>contracts[bag.chapter]
const tally=()=>!quest()?0:min(quest()[2],[+bag.shrines.includes(-1),bag.hunt,bag.shrines.length,bag.hunt][bag.chapter])
const finished=()=>!!quest()&&bag.accepted&&tally()===quest()[2]
const shrineId=()=>town?-1:route
const shrineName=i=>i===-1?'Đông Loan':(i+1)+'. '+stages[i].name
function shrine(){
 return {x:town?-62:south().x+56,y:town?-15:south().y-155,id:8,label:'Trụ linh ngọc'}
}
const nearShrine=()=>!practice&&distance(hero,shrine())<44
let portalPage=0,arrival=-5
function discover(){
 const id=shrineId()
 if(game!=='go'||!hero.hp||!nearShrine()||bag.shrines.includes(id))return
 bag.shrines.push(id);persist();arrival=clock
 note('ĐÃ MỞ TRỤ  •  '+shrineName(id).toUpperCase(),2);sfx(375,1090,.63)
}
function hunt(e){
 if(!bag.accepted||finished())return
 if(bag.chapter===1||bag.chapter===3&&e.r==='lord'){
  bag.hunt++;persist()
  if(finished())note('ĐỦ ĐIỀU KIỆN  •  VỀ GẶP SỨ QUAN',2)
 }
}
function talk(){
 if(game!=='journal'||!town||practice||distance(hero,envoy)>48||!quest())return
 if(!bag.accepted){menuMsg='';bag.accepted=true;bag.hunt=0;sfx(420,627,.24)}
 else if(finished()){
  const [,,,gold,xp]=quest(),before=rank()
  bag.gold+=gold;bag.xp+=xp;bag.chapter++;bag.hunt=0;bag.accepted=false
  if(before!==rank()){hero.maxHP=hero.hp=maxLife();ascent()}
  menuMsg='Đã nhận '+gold+' đồng, '+xp+' KN'+(bag.chapter<3?' và bí kíp '+school[5+bag.chapter].short:'')
  sfx(538,1230,.56)
 }else return
 persist()
}
function journeyPanel(name){
 if(practice||game!=='go')return
 if(name==='travel'){
  if(!nearShrine()||!hero.hp)return
  discover();portalPage=0
 }
 resetControls();game=name;menuMsg=''
}
function walkToShrine(){
 const p=shrine()
 if(nearShrine())return journeyPanel('travel')
 if(town)return goTo(p)
 resetControls()
 // Stop at the interaction circle instead of walking into the base of the pillar.
 const stand={x:p.x-27,y:p.y+15}
 marchPath=routeOnFoot(hero,stand);moveGoal=marchPath.shift()||null
 if(!moveGoal)note('ĐƯỜNG BỊ CHẶN')
}
const destinations=()=>bag.shrines.filter(i=>Number.isInteger(i)&&i>=-1&&i<=unlocked()&&i!==shrineId()).sort((a,b)=>a-b)
function teleport(i){
 if(game!=='travel'||!nearShrine()||!destinations().includes(i)||!bag.shrines.includes(shrineId()))return
 persist()
 if(i===-1)home()
 else{configure(i);planned=i;deploy()}
 const p=shrine()
 hero.x=camera.x=p.x+(town?29:-29);hero.y=camera.y=p.y+16;hero.d=-PI/2
 hero.inv=1.45;arrival=clock;note('DỊCH CHUYỂN  •  '+shrineName(i).toUpperCase(),1.75);sfx(764,214,.66)
}
function relicScene(){
 if(practice)return
 const q=shrine(),lit=bag.shrines.includes(shrineId()),pos=project(q.x,q.y,32)
 if(pos.depth<35||pos.depth>900||pos.depth<cam.dist&&abs(pos.x-816)<pos.k*18)return
 const light=lit?1.16:.72
 part('shrine',[q.x,q.y,0],unitAxes,1,0,0,light)
 part('crystal',[q.x,q.y,52+sin(now*2.5)*2],handle(now,0),1,11,lit?0:2.79,lit?1.22:.86)
 if(!lit)return
 halo([q.x,q.y,2],22,1.34,2.62,.92)
 for(let i=0;i<11;i++){
  let a=i*2.4+now,z=(i*13+clock*24)%66
  lightRay([q.x+cos(a)*15,q.y+sin(a)*15,z],[0,0,1],1.33,10,2.55,.74)
 }
 const u=clock-arrival
 if(u>=0&&u<1.4)halo([hero.x,hero.y,3+u*46],28,2.74,2.7,1-u/1.4)
}
function journalAction(){
 if(!quest())return closeMenu()
 if(!town){closeMenu();if(bag.shrines.includes(-1))return walkToShrine();pinRoute(-1);return followGate()}
 if(distance(hero,envoy)>48){closeMenu();return goTo(envoy)}
 if(!bag.accepted||finished())return talk()
 closeMenu();bag.chapter===0?walkToShrine():followGate()
}

function journeyUI(){
 const travel=game==='travel',city=game==='townMenu'
 rect(0,0,1632,918,'#080d19c9');tablet(226,82,1180,754)
 txt(travel?'TRỤ LINH NGỌC':city?'THÀNH ĐÔNG LOAN':'SỔ NHIỆM VỤ',816,160,45,ivory)
 panel(1192,120,167,78,'Đóng',closeMenu);filigree(816,220,366)
 if(city){
  const rows=[...dealers.slice(0,4),mentor,envoy,shrine()]
  for(const [i,d] of rows.entries())panel(289+i%2*551,271+floor(i/2)*126,500,98,d.label,()=>{closeMenu();goTo(d)})
  panel(840,649,500,98,'Luyện võ',()=>{closeMenu();trainingToggle()},true)
  return
 }
 if(travel){
  const locs=destinations(),start=portalPage*10
  txt('Đang ở '+shrineName(shrineId())+'    •    Đã mở '+bag.shrines.length+' / 31',816,267,26,'#92efde')
  if(!locs.length){
   icon('gem',816,407,2.26,'#98f9e5')
   txt('Chưa có trụ nào khác',816,506,36,ivory)
   txt(town?'Qua Cổng Bắc, tìm trụ ở bên phải điểm xuất quân.':'Về thành và đến gần trụ bên trái sân Đông Loan.',816,571,26,dim)
  }
  for(const [i,id] of locs.slice(start,start+10).entries()){
   panel(293+i%2*543,315+floor(i/2)*76,506,68,shrineName(id),()=>teleport(id),id===-1)
  }
  if(start)panel(279,722,169,72,'‹ Trước',()=>portalPage=max(0,portalPage-1))
  if(start+10<locs.length)panel(1186,722,169,72,'Sau ›',()=>portalPage=min(floor((locs.length-1)/10),portalPage+1))
  txt('Đến gần để mở trụ. Khi trở lại, bạn bắt đầu từ đợt đã lưu.',816,759,23,dim)
  return
 }
 const q=quest(),near=town&&distance(hero,envoy)<=48
 txt(envoy.who+'   •   '+(q?'Hồi '+(bag.chapter+1)+' / '+contracts.length:'Hoàn thành'),816,279,26,gold)
 txt(q?q[0]:'Đông Loan ghi công',816,356,43,white)
 if(q){
  txt(q[5],816,430,28,off)
  const state=!bag.accepted?'Chưa nhận':finished()?'Có thể trả nhiệm vụ':tally()+' / '+q[2]
  txt(q[1]+'   •   '+state,816,508,28,'#89ebcf')
  meter(470,548,692,10,bag.accepted?tally()/q[2]:0,'#1e8178','#75f6bf')
  txt('Thưởng: '+q[3]+' đồng, '+q[4]+' KN'+(bag.chapter<2?' và bí kíp '+school[6+bag.chapter].short:''),816,614,26,yellow)
 }
 txt(menuMsg||(!town?'Về Đông Loan để gặp Sứ quan.':'Bí kíp được truyền dạy tại Võ đường.'),816,673,23,dim)
 const label=!q?'Đóng':!town?(bag.shrines.includes(-1)?'Tìm trụ':'Đến cổng Nam'):!near?'Gặp Sứ quan':!bag.accepted?'Nhận nhiệm vụ':finished()?'Nhận thưởng':bag.chapter?'Đến cổng Bắc':'Tìm trụ'
 panel(566,713,500,86,label,journalAction,true,31)
}
function locationTags(city){
 const q=shrine(),near=nearShrine()
 if(city){
  for(let d of [...dealers.slice(0,4),mentor,envoy]){
   const p=project(d.x,d.y,d===envoy?54:49),close=distance(d,hero)<48
   if(p.depth<72||p.depth>412||p.y<134||p.y>613||p.x<117||p.x>1437)continue
   if(!close&&d!==envoy&&d!==mentor)continue
   let label=d.label+(d===envoy&&quest()?(finished()?'  ✓':!bag.accepted?'  !':''):'')
   zone(p.x-101,p.y-33,202,82,()=>close?openShop(d.id):goTo(d))
   txt(label,p.x,p.y,26,d===envoy?yellow:ivory,'center',700,false,6);diamond(p.x,p.y+27,7,gold)
  }
 }
 const pos=project(q.x,q.y,73)
 if(!near&&pos.depth>66&&pos.depth<485&&pos.x>125&&pos.x<1450&&pos.y>119&&pos.y<568){
  zone(pos.x-102,pos.y-32,204,85,walkToShrine)
  txt(bag.shrines.includes(shrineId())?'Linh ngọc':'Mở trụ',pos.x,pos.y,25,'#aaffec','center',700,false,6)
  diamond(pos.x,pos.y+24,7,'#abffe8')
 }
 if(near)panel(663,740,306,80,'Dịch chuyển',walkToShrine,true,29)
}
