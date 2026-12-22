const navy='#161b30',gold='#edb35a',off='#eadbbc'
function txt(s,x,y,size,c=white,align='center',weight=700,serif=false,edge=0){
 g.font=weight+' '+size+'px '+(serif?'Georgia, "DejaVu Serif", serif':'Arial, "DejaVu Sans", sans-serif')
 g.textAlign=align;g.textBaseline='middle';g.lineJoin='round'
 if(edge){g.strokeStyle=navy;g.lineWidth=edge;g.strokeText(s,x,y)}
 g.fillStyle=c;g.fillText(s,x,y)
}
function diamond(x,y,r,c){path([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],c)}
function emblem(i,x,y,c){
 g.save();g.translate(x,y)
 const line=(a,b,w,col)=>path([a,b],col,w)
 if(i===0){
  for(let j=0;j<3;j++)line([-17,8-j*7],[-4,8-j*7],2,c)
  path([[-13,12],[9,-14],[18,-17],[14,-8],[-9,15]],c)
  line([-11,13],[12,-11],2,white)
 }else if(i===1){
  line([-15,16],[9,-10],5,gold)
  g.translate(6,-6)
  for(let j=0;j<7;j++){g.rotate(T/7);path([[-4,-6],[0,-15],[4,-6]],white)}
  oval(0,0,10,10,c);oval(2,-3,5,4,white)
 }else if(i===2){
  for(let s of [-1,1]){
   line([0,14],[13*s,-13],3,c)
   path([[s*8,-11],[s*16,-18],[s*15,-7]],white)
   path([[-16,6],[-12,-2],[0,-6],[12,-2],[16,6]],gold,3)
  }
 }else if(i===3){
  line([-13,13],[13,-13],4,gold)
  for(let s of [-1,1])path([[5*s,-13*s],[18*s,-18*s],[13*s,-5*s]],c)
  path([[-17,-1],[-8,4],[11,4],[17,-2]],white,2)
 }else{
  path([[0,17],[-13,9],[-16,-4],[-7,0],[1,-18],[5,-8],[5,0],[12,-7],[15,5],[9,14]],c)
  path([[-7,9],[-1,-4],[7,9],[1,16]],yellow)
 }
 g.restore()
}
const brass='#c8974f',ivory='#ffe6ad',dim='#c8b59c',ebony='#151216'
let hits=[],pointer={x:-1,y:-1}
function zone(x,y,w,h,fn){
 hits.push({x,y,w,h,fn})
 return pointer.x>=x&&pointer.x<x+w&&pointer.y>=y&&pointer.y<y+h
}
function stepGradient(x,y,stops){
 let a=g.createLinearGradient(0,x,0,y)
 stops.forEach((c,i)=>a.addColorStop(i/(stops.length-1),c));return a
}
function tablet(x,y,w,h,active=false,cut=10){
 function base(n,c){
  let l=x+n,t=y+n,r=x+w-n,b=y+h-n,k=cut
  path([[l+k,t],[r-k,t],[r,t+k],[r,b-k],[r-k,b],[l+k,b],[l,b-k],[l,t+k]],c)
 }
 base(-2,'#0b090b')
 base(0,stepGradient(y,y+h,active?['#fff3bd','#c77f38','#ffcb67']:['#e7c58c','#785537','#a47c46','#4a2d20']))
 base(2,'#312420')
 base(4,active?'#d59547':'#705337')
 base(5,stepGradient(y,y+h,active?['#682d23','#361b18','#61291d']:['#2c2626','#181517','#110f12']))
 for(let a of [x+7,x+w-7])for(let b of [y+7,y+h-7])diamond(a,b,2.1,ivory)
}
function filigree(x,y,w){
 for(let i of [-1,1]){
  let a=x+i*w
  path([[x,y],[a,y],[a+i*12,y-6],[a+i*28,y-6],[a+i*16,y],[a+i*5,y+1],[a-i*6,y+6],[x,y+1]],brass)
  diamond(a,y,5,'#754323');diamond(a,y,3,ivory)
 }
 diamond(x,y,7,brass);diamond(x,y,4,'#722121')
}
function panel(x,y,w,h,s,fn,active=false,size=26){
 let over=zone(x,y,w,h,fn)
 tablet(x,y,w,h,active||over)
 txt(s,x+w/2,y+h/2+1,size,active?yellow:ivory)
}
function roundHit(x,y,rad,fn){hits.push({x,y,rad,fn})}
function meter(x,y,w,h,p,c,c2){
 rect(x-2,y-2,w+4,h+4,'#110e15')
 rect(x,y,w,h,'#493334')
 rect(x,y,w*clamp(p,0,1),h,stepGradient(y,y+h,[c2,c]))
 rect(x,y,w*p,2,'#ffedc392')
}
function icon(i,x,y,size,c=ivory){
 g.save();g.translate(x,y);g.scale(size,size)
 if(typeof i==='number')emblem(i,0,0,c)
 else if(i==='strike'){
  path([[-8,5],[10,-15],[19,-19],[16,-10],[-4,9]],c)
  path([[-7,5],[15,-15]],'#c78842',2)
  path([[-16,17],[-5,6]],gold,5);path([[-14,2],[-1,15]],white,3)
 }else if(i==='shield'){
  path([[-15,-10],[0,-16],[15,-10],[13,5],[0,17],[-13,5]],c)
  path([[0,-12],[11,-8],[9,4],[0,12]],'#3d4757')
 }else if(i==='dash'||i==='jump'){
  if(i==='jump')g.rotate(-PI/2)
  for(let j of [-15,0])path([[j,-13],[j+7,-13],[j+18,0],[j+7,13],[j,13],[j+9,0]],c)
 }else if(i==='heal'){
  path([[-6,-14],[6,-14],[6,-6],[13,0],[13,10],[8,15],[-8,15],[-13,10],[-13,0],[-6,-6]],'#f45340')
  rect(-8,-16,16,5,ivory);rect(-2,-4,4,16,white);rect(-8,2,16,4,white)
 }else if(i==='pack'){
  rect(-15,-9,30,23,c);rect(-7,-15,14,7,c);rect(-4,-12,8,3,brown)
  rect(-15,0,30,3,brown);rect(-3,-3,6,9,gold)
 }else if(i==='pause'){rect(-10,-12,7,24,c);rect(3,-12,7,24,c)}
 else if(i==='cam'){
  oval(0,0,12,12,c,2.6);oval(0,0,3,3,c)
  for(let i=0;i<4;i++){rect(-1,-18,2,8,c);g.rotate(PI/2)}
 }else if(i==='horse'){
  path([[-14,14],[-10,3],[-9,-5],[-15,-1],[-10,-12],[-2,-15],[6,-11],[9,-17],[11,-7],[18,3],[13,9],[4,5],[6,15]],c)
  rect(7,-5,3,3,brown)
 }
 g.restore()
}
function orb(x,y,r,s,img,fn,lit=false,c=ivory){
 roundHit(x,y,r+5,fn)
 let hover=hypot(pointer.x-x,pointer.y-y)<r
 if(lit)oval(x,y,r+7,r+7,'#ffbe4075',6)
 oval(x,y,r+1,r+1,'#140e179c')
 oval(x,y,r,r,lit?'#ffdd82':'#c8a068',3)
 oval(x,y,r-5,r-5,lit||hover?stepGradient(y-r,y+r,['#ad522d','#58161cdf']):'#15152399')
 oval(x,y,r-6,r-6,'#efcc875d',1.6)
 icon(img,x,y-(s?11:0),s?r/47:r/28,c)
 if(s)txt(s,x,y+r*.53,r>80?26:22,white,'center',700,false,4)
}
function pickHero(){
 rect(0,0,1632,183,stepGradient(0,183,['#130d17d1','#130d1700']))
 rect(0,575,1632,350,stepGradient(575,925,['#130d1700','#150d16f7']))
 txt('DONGLOAN',816,53,65,ivory,'center',900,true,7)
 txt('BLOOD OF DRAGONS',816,112,31,yellow,'center',900,true,5)
 txt('CHỌN CHỦ TƯỚNG',816,151,25,white,'center',700,false,5)
 for(let i of [0,1]){
  let x=i?1091:541
  let over=zone(i?816:110,181,706,635,()=>chooseGeneral(i))
  tablet(x-217,663,434,125,over||gender===i)
  txt(i?'Ngọc Lan':'Thiên Sơn',x,704,41,i?'#a2fff0':'#ffdc8d','center',900,true)
  txt((i?'Nữ':'Nam')+' tướng    •    Chọn  ›',x,755,25,white)
 }
 txt(savable?'Chung kho đồ và tiến trình  •  Có thể đổi tướng khi về thành':'Trình duyệt chặn bộ nhớ. Tiến trình chỉ giữ trong phiên chơi này.',816,853,26,off,'center',700,false,3)
}
function minimap(city){
 let x=1485,y=148,r=112
 oval(x,y,r+6,r+6,'#141015');oval(x,y,r+3,r+3,brass,4)
 g.save();g.beginPath();g.arc(x,y,r,0,T);g.clip()
 rect(x-r,y-r,2*r,2*r,'#1b2425ec')
 let scale=city?.44:.29
 g.save();g.translate(x,y);g.rotate(-yaw);g.scale(scale,scale);g.translate(-hero.x,-hero.y)
 let R=bounds()
 rect(-R,-R,2*R,2*R,city?'#665041':'#514d3a')
 for(let i=-4;i<=4;i++){rect(-R,i*180,R*2,3,'#ffffff15');rect(i*180,-R,3,R*2,'#ffffff15')}
 if(city){rect(-47,-R,94,R*2,'#917454');rect(-R,-33,R*2,66,'#917454');oval(0,0,79,79,'#aa9063',6)}
 for(let o of props){
  if(abs(o.x-hero.x)>410||abs(o.y-hero.y)>410)continue
  if(o.n.startsWith('tree')||o.n==='bamboo')oval(o.x,o.y,21,21,'#2c483c')
  else if(/gate|hut|hall|wall|stall|rock/.test(o.n))rect(o.x-28,o.y-14,56,28,'#261b21')
 }
 g.restore()
 path([[x,y],[x-134,y-132],[x+134,y-132]],'#ffedaf29')
 function dot(a,c,rad){
  let dx=(a.x-hero.x)*scale,dy=(a.y-hero.y)*scale
  let k=min(1,100/(hypot(dx,dy)||1)),u=x+(dx*cos(yaw)+dy*sin(yaw))*k,v=y+(dy*cos(yaw)-dx*sin(yaw))*k
  oval(u,v,rad+2,rad+2,'#210f15');oval(u,v,rad,rad,c)
 }
 if(city)for(let a of dealers)dot(a,a.id===4?yellow:'#7cfce2',a.id===4?10:7)
 else for(let a of mobs)dot(a,a.r==='lord'?yellow:a.r==='bow'?'#ffae52':'#ff5941',a.r==='lord'?11:5.4)
 if(waypoint||targetMob||moveGoal)dot(waypoint||targetMob||moveGoal,white,6)
 g.translate(x,y);g.rotate(hero.d+PI/2-yaw)
 path([[0,-16],[12,13],[0,8],[-12,13]],white)
 g.restore()
 txt('B',x-sin(yaw)*100,y-cos(yaw)*100,21,yellow,'center',800,false,4)
 tablet(x-88,y+86,176,46)
 txt('BẢN ĐỒ',x,y+109,23,ivory)
 roundHit(x,y,141,atlas)
}
function joystick(){
 let x=200,y=699
 roundHit(x,y,164,(id,p)=>{if(stick.id===null)steerStick(p,id)})
 oval(x,y,129,129,'#1b141e70');oval(x,y,129,129,'#ffda9191',3);oval(x,y,107,107,'#ffedc847',2)
 for(let i=0;i<8;i++){
  g.save();g.translate(x,y);g.rotate(PI*i/4)
  path([[-11,-96],[0,-112],[11,-96]],i%2?'#ffeca440':'#ffebbba8');g.restore()
 }
 let u=x+stick.x*76,v=y+stick.y*76
 oval(u,v,49,49,'#1b1929cb');oval(u,v,48,48,'#f9d082',4);oval(u,v,40,40,'#a17b4b',2)
 diamond(u,v,14,ivory);diamond(u,v,9,'#743422')
}
function weaponRow(){
 for(let i=0;i<5;i++){
  let x=816+(i-2)*106,owned=practice||bag.gear[i]
  let active=selected===i
  zone(x-52,786,104,118,()=>equipSlot(i))
  tablet(x-46,808-(active?8:0),92,91,active)
  if(owned)icon(i,x,853-(active?8:0),1.69,forms[order[i]].color)
  else{
   g.globalAlpha=.42;icon(i,x,853,1.65,dim);g.globalAlpha=1
   oval(x+22,864,8,10,ivory,3);rect(x+10,864,24,17,brass);rect(x+20,868,4,9,ebony)
  }
  if(active)diamond(x,799,8,ivory)
 }
}
function gameHUD(){
 let city=town&&!practice,z=zones[region],boss=mobs.find(a=>a.r==='lord'),a=arms[selected]
 rect(0,0,1632,166,stepGradient(0,166,['#101019b0','#10101900']))
 tablet(30,29,402,124)
 txt((gender?'Ngọc Lan':'Thiên Sơn')+'  •  Cấp '+rank(),51,56,25,ivory,'left')
 txt(bag.gold+' đ',409,56,23,yellow,'right')
 meter(51,79,357,23,hero.hp/hero.maxHP,'#a00d26','#f75236')
 txt(ceil(hero.hp)+' / '+hero.maxHP,230,91,19,white,'center',700,false,3)
 meter(51,111,357,10,hero.energy/100,'#149276','#79ecb3')
 meter(51,128,357,10,hero.rage/100,'#1756da','#51daff')
 orb(496,77,44,'','pause',pause)
 if(!practice)orb(1309,73,44,'','pack',()=>openShop(5))
 orb(1309,178,44,'','cam',recenter)
 minimap(city)
 let title=practice?'Võ đài':city?'Đông Loan':boss?z.boss+'  •  '+['','I','II','III'][boss.phase]:z.name
 txt(title,816,49,39,ivory,'center',900,true,6)
 if(boss){
  meter(569,84,494,22,boss.hp/boss.maxHP,'#9a1526','#fc4934')
  txt(boss.hp+' / '+boss.maxHP,816,95,20,white,'center',700,false,3)
  meter(569,112,494,8,max(0,boss.poise)/100,brass,ivory)
  let s=threats[boss.act]
  if(s&&boss.t<s.wind){
   txt(s.name+'  •  '+(s.breaks?'NÉ':'ĐỠ'),816,151,30,s.breaks?'#ffc4ff':'#ffcb6c','center',850,false,6)
   meter(676,175,280,7,boss.t/s.wind,'#ff760d',ivory)
  }else if(boss.stagger>0)txt('PHÁ THẾ',816,152,28,yellow,'center',850,false,5)
 }else{
  filigree(816,82,158)
  txt(city?'Thành trì':practice?'Chạm lại ô đầu để đổi kiếm và đao':'Đợt '+wave+' / '+z.count+'    •    '+(rounds[wave-1][1]-spawned+mobs.length)+' quân Tống',816,111,25,white,'center',700,false,5)
 }
 if(ttl>0&&(!boss||!boss.act)&&clock>.08)txt(notice,816,183,27,yellow,'center',800,false,6)
 if(targetMob){
  let q=project(targetMob.x,targetMob.y,targetMob.r==='lord'?80:48)
  if(q.depth>35&&q.y>173&&q.y<697){diamond(q.x,q.y,15,yellow);diamond(q.x,q.y,8,'#ff4234')}
 }
 if(combo>=3)txt(combo+' liên kích',50,183,31,yellow,'left',900,true,5)
 joystick()
 if(city){
  for(let q of dealers.slice(0,4)){
   let p=project(q.x,q.y,53)
   if(p.depth<85||p.depth>440||p.y<180||p.y>566||p.x<112||p.x>1239)continue
   let near=distance(q,hero)<49
   panel(p.x-100,p.y-29,200,58,q.label,()=>near?openShop(q.id):goTo(q),near,24)
   diamond(p.x,p.y+33,9,gold)
  }
  for(let i=0;i<4;i++)panel(397+213*i,791,199,90,dealers[i].label,()=>goTo(dealers[i]),false,26)
  orb(1454,730,113,'Xuất trận','strike',atlas,true)
  orb(1268,633,70,riding?'Xuống':'Ngựa','horse',()=>bag.mount?ride():goTo(dealers[3]))
  panel(1346,311,249,74,'Luyện võ',trainingToggle,false)
  txt(waypoint?'Đang đi đến '+(waypoint.label||'điểm chọn'):'Kéo để xoay góc nhìn',816,742,25,white,'center',700,false,5)
 }else{
  weaponRow()
  txt(a.name,816,763,26,ivory,'center',700,false,5)
  orb(1454,724,100,'Đánh','strike',id=>hold('KeyJ',id),!!keys.KeyJ)
  orb(1261,789,71,'Né','dash',id=>hold('Space',id),hero.act==='dash')
  orb(1248,610,74,'Đỡ','shield',id=>hold('KeyL',id),hero.guard)
  orb(1391,517,76,'Chiêu',selected,id=>hold('KeyK',id),hero.act===a.heavy)
  orb(1542,417,73,riding?'Long Mã':'Nộ',4,id=>hold('KeyU',id),hero.rage>=100,'#ff7423')
  if(hero.rage<100)txt(floor(hero.rage)+'%',1542,404,26,white,'center',800,false,5)
  orb(1107,708,60,'Nhảy','jump',id=>hold('KeyI',id))
  orb(426,785,66,riding?'Xuống':'Ngựa','horse',ride)
  orb(419,616,65,practice?'Lập trận':pots>0?ceil(pots)+'s':'× '+bag.bag,'heal',()=>practice?trainingLine():heal())
  if(practice){panel(50,214,226,74,'Diễn võ',demoToggle,true,28);panel(50,303,226,74,'Rời võ đài',trainingToggle);panel(50,392,226,74,slow?'Tốc độ ×0,44':'Tốc độ ×1',()=>{slow=!slow},slow,25)}
 }
}
function worldMap(){
 let z=zones[destination]
 rect(0,0,1632,918,'#0e0b18df');tablet(36,26,1560,868)
 rect(53,45,1526,693,stepGradient(45,738,['#192b32','#33423e','#172e36']))
 g.save();g.beginPath();g.rect(54,45,1524,693);g.clip()
 for(let i=-15;i<58;i++){
  let x=i*35+30
  let y=350+sin(i*.36)*125
  path([[x-28,0],[x+282,y-140],[x-177,y+365],[x+278,842]],'#658a9740',3)
 }
 for(let i=0;i<182;i++){
  let x=i*677%1590,y=i*331%806
  if(hypot(x-835,(y-413)*1.83)>719)continue
  oval(x,y,100+sin(i*19)*38,64,'#495945')
 }
 for(let i=0;i<2;i++){
  let p=[]
  for(let j=0;j<48;j++)p.push([645+i*510+54*cos(j*.22+i)+71*sin(j*.13-i),j*18])
  path(p,'#2c474c',17);path(p,'#537676',9)
 }
 for(let i=0;i<89;i++){
  let x=i*673%1540,y=i*331%788,w=14+i%6*5
  if(hypot(x-835,(y-413)*1.83)>732)continue
  path([[x-w,y],[x,y-w*1.32],[x+w,y]],'#263d37')
  path([[x-w,y],[x,y-w*1.32],[x-w*.24,y-6]],'#87916a')
 }
 let nodes=[{x:179,y:538},...zones]
 for(let i=1;i<nodes.length;i++){
  let a=nodes[i-1],b=nodes[i]
  g.setLineDash([9,9]);path([[a.x,a.y],[b.x,b.y]],'#efd097',4);g.setLineDash([])
 }
 g.restore()
 txt('SƠN HÀ',816,88,43,ivory,'center',900,true,5)
 panel(80,67,222,74,'Về thành',()=>travelTo(-1))
 panel(1392,67,154,74,'Đóng',atlas)
 panel(71,501,216,78,'Đông Loan',()=>travelTo(-1))
 for(let [i,q] of zones.entries()){
  let active=i===destination,c=bag.clears[i]?'#8dfbd1':ivory
  let x=q.x,y=q.y,w=i===9?269:207
  zone(x-w/2,y-52,w,124,()=>destination=i)
  if(active){oval(x,y,44,44,'#ffcc62',4);oval(x,y,48,48,'#ffdf8d72',3)}
  diamond(x,y,40,c);diamond(x,y,36,active?'#aa341c':'#271d1c')
  txt(bag.clears[i]?'✓':i+1,x,y,28,c)
  txt(q.name,x,y+62,27,active?yellow:white,'center',800,false,6)
 }
 rect(53,740,1526,3,brass)
 txt((destination+1)+'. '+z.name+'   •   '+z.boss+'   •   '+z.hp+' HP',90,792,29,ivory,'left')
 txt((destination<3?'Dễ':destination<6?'Vừa':destination<9?'Khó':'Tử chiến')+'    /    '+(bag.progress[destination]===z.count?'Gặp tướng':'Đợt '+(bag.progress[destination]+1)+' trên '+z.count)+'    /    Thắng '+bag.clears[destination]+' trận',90,844,25,off,'left')
 panel(1150,765,395,98,'Dịch chuyển  ›',()=>travelTo(destination),true,32)
}
function modal(){
 rect(0,0,1632,918,'#0b0911b8');tablet(300,58,1032,802)
 let trade=game==='shop',inv=shop===5,paused=game==='pause',win=game==='win'
 let s=trade?(inv?'Túi đồ':dealers[shop].label):paused?'Tạm dừng':win?'Đại thắng':'Thất thủ'
 txt(s,816,125,48,ivory,'center',900,true)
 filigree(816,172,324)
 let z=zones[region]
 if(trade){
  panel(1133,88,155,76,'Đóng',closeMenu)
  txt((inv?'Cấp '+rank():dealers[shop].who)+'     ◆     '+bag.gold+' đồng',816,215,28,yellow)
  for(let [i,r] of actions().entries()){
   let y=255+i*98
   let over=zone(349,y,934,90,()=>buy(i))
   tablet(349,y,934,90,over||i===choice)
   if(inv||shop===1)icon(i,413,y+45,1.6,forms[order[i]].color)
   else txt(i+1,410,y+46,28,brass)
   txt(r.name,473,y+30,27,r.off?dim:white,'left')
   txt(r.desc,473,y+63,21,dim,'left')
   txt(r.off?'—':r.price?r.price+' đ':'Dùng',1241,y+45,26,r.price>bag.gold?'#ff977a':yellow,'right')
  }
  txt(menuMsg||armor[bag.coat]+'    •    '+stable[bag.mount]+'    •    '+bag.bag+'/12 bình thuốc',816,791,25,yellow)
 }else{
  txt(paused?(practice?'Võ đài':town?'Thành Đông Loan':z.name+'  •  Quân Tống'):win?'Đã hạ '+z.boss+' tại '+z.name:'Điểm tái đấu   •   '+(bag.stage===z.count?z.boss:'Đợt '+(bag.stage+1)),816,219,30,yellow)
  if(paused){
   for(let [i,line] of [
    'Kéo để xoay • Chụm để thu phóng • Chạm địch để bám đuổi',
    'WASD di chuyển    Z/X xoay    C đặt lại góc nhìn    Tab bản đồ',
    'Giữ J liên kích    K kỹ năng    I nhảy    U nộ    G cưỡi ngựa',
    'L đỡ đòn cam    Space né đòn tím    R thuốc    Q/E đổi vũ khí'
   ].entries())txt(line,816,288+i*48,25,off)
   panel(359,494,436,86,practice?'Rời võ đài':'Luyện võ',()=>{resume();trainingToggle()})
   panel(836,494,436,86,muted?'Bật tiếng':'Tắt tiếng',()=>{muted=!muted;wake()})
   panel(359,598,436,86,town&&!practice?'Đổi tướng':'Về thành',()=>{if(practice){game='go';trainingToggle();home()}else if(town)selectGeneral();else home()})
   panel(836,598,436,86,'Bản đồ tổng',atlas)
   panel(359,714,436,95,lightMode?'Hình ảnh  •  Nhẹ':'Hình ảnh  •  Chi tiết',switchQuality)
   panel(836,714,436,95,'Tiếp tục',resume,true,32)
  }else{
   txt(kills+' quân bị hạ    •    Chuỗi cao nhất '+streak+'    •    '+bag.gold+' đồng',816,325,28,off)
   panel(530,422,572,96,win?'Về thành':'Tái đấu',resume,true,33)
   panel(530,546,572,92,'Bản đồ tổng',atlas)
   if(!win)panel(530,663,572,92,'Về thành',home)
  }
 }
}
function HUD(){
 hits=[];g.setTransform(1,0,0,1,0,0)
 if(game==='choose')pickHero()
 else if(game==='atlas')worldMap()
 else if(game==='go')studio?demoUI():gameHUD()
 else modal()
}
