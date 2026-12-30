const navy='#161b30',gold='#edb35a',off='#eadbbc'
function txt(s,x,y,size,c=white,align='center',weight=700,serif=false,edge=0){
 g.font=min(700,weight)+' '+size+'px Lora, serif'
 g.textAlign=align;g.textBaseline='middle';g.lineJoin='round'
 if(edge){g.strokeStyle=navy;g.lineWidth=edge;g.strokeText(s,x,y)}
 g.fillStyle=c;g.fillText(s,x,y)
}
function diamond(x,y,r,c){path([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],c)}
function emblem(i,x,y,c){
 g.save();g.translate(x,y)
 const line=(a,b,w,col)=>path([a,b],col,w)
 if(i===5){
  for(let k=0;k<4;k++)rect(-16+k*8,-14+abs(k-1)*2,7,18,c)
  rect(-15,3,30,9,c);rect(-9,11,21,6,gold);rect(-16,0,19,6,white)
 }else if(i===0){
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
 base(-1,'#060d18c4')
 base(0,stepGradient(y,y+h,active?['#ffecad','#d78b47','#ffce77']:['#be965d','#805c41']))
 base(2,stepGradient(y,y+h,active?['#ac3d2b','#731f21']:['#202735','#101522']))
 if(w>250&&h>180){
  base(5,'#755337');base(7,stepGradient(y,y+h,['#202639','#111425','#10121d']))
  for(let a of [x+19,x+w-19])for(let b of [y+19,y+h-19]){
   diamond(a,b,10,brass);diamond(a,b,6,'#922f27');diamond(a,b,3,ivory)
  }
 }
 if(active){for(let a of [x+12,x+w-12])diamond(a,y+h/2,4,ivory)}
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
 const crest=({heal:39,pack:40,horse:41,gem:42,shield:43,comet:44,flame:45,moon:46,palm:47})[i]
 if(i==='fan'||i==='thunder'){
  g.save();g.translate(x,y);g.scale(size,size)
  for(let j=-1;j<=1;j++){
   g.save()
   if(i==='fan'){
    g.translate(0,15);g.rotate(j*.62-.87);gearIcon(44,10,-8,26)
   }else{
    g.rotate(-.21);gearIcon(44,j*7,j*7,j?21:32)
   }
   g.restore()
  }
  g.restore();return
 }
 if(i==='dragon'){g.drawImage(art.dragon,x-23*size,y-24*size,46*size,48*size);return}
 if(crest)return gearIcon(crest,x,y,round(size*41))
 g.save();g.translate(x,y);g.scale(size,size)
 if(['book','lotus'].includes(i))sacredIcon(i,c)
 else if(typeof i==='number')emblem(i,0,0,c)
 else if(i==='strike'){
  path([[-8,5],[10,-15],[19,-19],[16,-10],[-4,9]],c)
  path([[-7,5],[15,-15]],'#c78842',2)
  path([[-16,17],[-5,6]],gold,5);path([[-14,2],[-1,15]],white,3)
 }else if(i==='dash'||i==='jump'){
  if(i==='jump')g.rotate(-PI/2)
  for(let j of [-15,0])path([[j,-13],[j+7,-13],[j+18,0],[j+7,13],[j,13],[j+9,0]],c)
 }else if(i==='pause'){rect(-10,-12,7,24,c);rect(3,-12,7,24,c)}
 else if(i==='cam'){
  oval(0,0,12,12,c,2.6);oval(0,0,3,3,c)
  for(let i=0;i<4;i++){rect(-1,-18,2,8,c);g.rotate(PI/2)}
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
 if(img==='rage'){
  if(lit){
   for(let i=0;i<8;i++){
    let a=i*PI/4+now*.56
    diamond(x+r*cos(a),y+r*sin(a),i%2?4:7,ivory)
   }
   gearIcon(45,x,y-r*.22,round(r*1.22))
  }else{
   g.save();g.globalAlpha=.28;gearIcon(45,x,y-r*.23,round(r*1.17));g.restore()
  }
 }else if(img==='heavy'&&equipped()){
  g.save();g.translate(x,y-r*.16)
  for(let side of [-1,1]){g.scale(-1,1);gearIcon(bag.worn[0],r*.06,0,round(r*1.1))}
  g.restore();diamond(x,y-r*.12,5,white)
 }else if(img==='strike'&&equipped())gearIcon(bag.worn[0],x,y-r*.18,round(r*1.21))
 else icon(img==='heavy'?5:img,x,y-(s?11:0),s?r/47:r/28,c)
 if(s)txt(s,x,y+r*.53,r>80?26:22,white,'center',700,false,4)
}
function minimap(city){
 let x=1485,y=148,r=112
 g.save();g.translate(1508,111);g.scale(.748,.748);g.translate(-x,-y)
 oval(x,y,r+6,r+6,'#141015');oval(x,y,r+3,r+3,brass,4)
 g.save();g.beginPath();g.arc(x,y,r,0,T);g.clip()
 rect(x-r,y-r,2*r,2*r,'#1b2425ec')
 let scale=city?.38:practice?.29:.142
 g.save();g.translate(x,y);g.rotate(-yaw);g.scale(scale,scale);g.translate(-hero.x,-hero.y)
 let R=bounds()
 rect(-R,-R,2*R,2*R,city?'#665041':'#514d3a')
 for(let i=-4;i<=4;i++){rect(-R,i*180,R*2,3,'#ffffff15');rect(i*180,-R,3,R*2,'#ffffff15')}
 if(city){rect(-47,-R,94,R*2,'#917454');rect(-R,-33,R*2,66,'#917454');oval(0,0,79,79,'#aa9063',6)}
 if(!city&&!practice){
  rect(-R,-R,2*R,2*R,region===0||region===3?'#204555':'#20202e')
  g.save();g.lineCap=g.lineJoin='round'
  for(let [size,color] of [[2,'#546148'],[.86,'#bd9057']])for(let road of fieldPlan.roads){
   path(road.points.map(q=>[q.x,q.y]),color,road.width*size)
  }
  if(moveGoal)path([hero,moveGoal,...marchPath].map(q=>[q.x,q.y]),'#ffe9a6',13)
  g.restore()
 }
 for(let o of props){
  if(o.broken||abs(o.x-hero.x)>r/scale||abs(o.y-hero.y)>r/scale)continue
  if(/^(tree|bamboo|fir|cactus|mangrove)/.test(o.n))oval(o.x,o.y,21,21,'#2c483c')
  else if(/gate|hut|hall|wall|stall|rock|mesa|spire|alp|tent/.test(o.n))rect(o.x-28,o.y-14,56,28,'#261b21')
 }
 g.restore()
 path([[x,y],[x-134,y-132],[x+134,y-132]],'#ffedaf29')
 function dot(a,c,rad){
  let dx=(a.x-hero.x)*scale,dy=(a.y-hero.y)*scale
  let k=min(1,100/(hypot(dx,dy)||1)),u=x+(dx*cos(yaw)+dy*sin(yaw))*k,v=y+(dy*cos(yaw)-dx*sin(yaw))*k
  oval(u,v,rad+2,rad+2,'#210f15');oval(u,v,rad,rad,c)
 }
 if(city)for(let a of [...dealers,mentor])dot(a,a.id===4?yellow:'#7cfce2',a.id===4?10:7)
 else for(let a of mobs)dot(a,a.r==='lord'?yellow:a.r==='bow'?'#ffae52':'#ff5941',a.r==='lord'?11:5.4)
 if(!city&&!practice){
  for(let door of doors)dot(door,'#ffbc79',5)
  dot(south(),'#7ae5df',7)
  if(cleared||returning)dot(beacon(),yellow,10)
 }
 if(!practice)dot(shrine(),'#33dfff',10)
 if(city)dot(envoy,'#ffdc6a',9)
 if(waypoint||targetMob||moveGoal)dot(waypoint||targetMob||moveGoal,white,6)
 g.translate(x,y);g.rotate(hero.d+PI/2-yaw)
 path([[0,-16],[12,13],[0,8],[-12,13]],white)
 g.restore()
 txt('B',x-sin(yaw)*100,y-cos(yaw)*100,21,yellow,'center',800,false,4)
 tablet(x-88,y+86,176,46)
 txt('BẢN ĐỒ',x,y+109,23,ivory)
 g.restore();roundHit(1508,111,104,atlas)
}
function joystick(){
 let x=200,y=699
 roundHit(x,y,164,(id,p)=>{if(stick.id===null)steerStick(p,id)})
 g.save();g.translate(x,y);g.scale(.82,.82);g.translate(-x,-y)
 oval(x,y,129,129,'#1b141e70');oval(x,y,129,129,'#ffda9191',3);oval(x,y,107,107,'#ffedc847',2)
 for(let i=0;i<8;i++){
  g.save();g.translate(x,y);g.rotate(PI*i/4)
  path([[-11,-96],[0,-112],[11,-96]],i%2?'#ffeca440':'#ffebbba8');g.restore()
 }
 let u=x+stick.x*76,v=y+stick.y*76
 oval(u,v,49,49,'#1b1929cb');oval(u,v,48,48,'#f9d082',4);oval(u,v,40,40,'#a17b4b',2)
 diamond(u,v,14,ivory);diamond(u,v,9,'#743422');g.restore()
}
function weaponRow(){
 for(let [i,item] of demoSlots.entries()){
  let x=816+(i-5.5)*79,active=studio.item===item,y=842-(active?9:0)
  zone(x-39,781,78,120,()=>equipSlot(i))
  tablet(x-37,y-42,74,84,active)
  gearIcon(item,x,y,68)
  if(active)diamond(x,y-42,7,ivory)
 }
}
function gameHUD(){
 let city=town&&!practice,z=zones[region],boss=mobs.find(a=>a.r==='lord')
 rect(0,0,1632,145,stepGradient(0,145,['#071421d6','#10101900']))
 txt((gender?'Ngọc Lan':'Thiên Sơn')+'   •   Cấp '+rank(),41,40,26,ivory,'left',700,false,4)
 txt(bag.gold+' đ',371,40,23,yellow,'right',700,false,4)
 meter(41,63,330,20,hero.hp/hero.maxHP,'#a00d26','#f75236')
 txt(ceil(hero.hp)+' / '+hero.maxHP,206,73,19,white,'center',700,false,3)
 meter(41,89,330,9,hero.energy/100,'#149276','#79ecb3')
 meter(41,103,330,9,hero.rage/100,'#1756da','#51daff')
 meter(41,117,330,4,rank()===50?1:bag.xp%400/400,'#cd790d','#ffe68b')
 orb(469,69,43,'','pause',pause)
 if(!practice)orb(1314,66,43,'','pack',()=>openShop(5))
 orb(1314,169,42,'','cam',recenter)
 minimap(city)
 if(!practice){
  const tracked=bag.accepted&&quest(),label=finished()?'Trả nhiệm vụ':tracked?quest()[0]+'  '+tally()+'/'+quest()[2]:'Nhiệm vụ'
  if(city||tracked){
   const w=finished()?260:tracked?397:212
   zone(28,135,w,74,()=>journeyPanel('journal'))
   rect(30,146,w,53,'#0f1626bb');icon('book',59,172,1.05,ivory)
   txt(label,91,172,24,finished()?yellow:white,'left')
  }
 }
 let title=practice?'Võ đài':city?'Đông Loan':boss?z.boss+'  ·  Cấp '+boss.lv+'  •  '+['','I','II','III'][boss.phase]:'Cửa '+(route+1)+'  ·  '+current().name
 txt(title,816,43,34,ivory,'center',700,true,5)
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
  if(!city&&!cleared&&!returning)txt(practice?'Thử bộ chiêu đang trang bị':'Đợt '+wave+' / '+current().count+'    •    '+(rounds[wave-1][1]-spawned+mobs.length)+' quân Tống',816,91,25,white,'center',700,false,5)
 }
 if(ttl>0&&(!boss||!boss.act)&&clock>.08)txt(notice,816,166,25,yellow,'center',800,false,6)
 gateHint();spiritHUD()
 if(targetMob){
  let q=project(targetMob.x,targetMob.y,targetMob.r==='lord'?80:48)
  if(q.depth>35&&q.y>173&&q.y<697){diamond(q.x,q.y,15,yellow);diamond(q.x,q.y,8,'#ff4234')}
 }
 if(combo>=3)txt(combo+' liên kích',45,239,30,yellow,'left',900,true,5)
 joystick()
 if(!practice)locationTags(city)
 if(city){
  panel(1314,785,260,86,'Trong thành',()=>journeyPanel('townMenu'),true,27)
  orb(1499,650,69,'Đánh','strike',id=>hold('KeyJ',id))
  orb(1335,676,59,riding?'Xuống':'Ngựa','horse',()=>bag.mount?ride():goTo(dealers[3]))
  orb(1499,495,59,'Trụ','gem',walkToShrine)
  if(waypoint)txt('Đang đi đến '+(waypoint.label||'điểm chọn'),816,859,24,white,'center',700,false,5)
 }else{
  orb(1479,739,95,'Đánh','strike',id=>hold('KeyJ',id),!!keys.KeyJ)
  orb(1296,811,62,'Né','dash',id=>hold('Space',id),hero.act==='dash')
  orb(1276,653,62,'Đỡ','shield',id=>hold('KeyL',id),hero.guard)
  g.save()
  const dragon=magic.find(p=>p.kind===8)
  if(dragon){
   const q=project(dragon.x,dragon.y,38)
   if(q.x>1070&&q.y>272&&q.y<642)g.globalAlpha=.23
  }
  orb(1406,543,65,'Chiêu','heavy',id=>hold('KeyK',id),hero.act===fightingStyle().heavy)
  const mountedArt=riding&&!equipped()?.rage
  orb(1543,421,62,mountedArt?'Long Mã':'Nộ',mountedArt?'horse':'rage',id=>hold('KeyU',id),hero.rage>=100,'#ff7423')
  if(hero.rage<100)txt(floor(hero.rage)+'%',1543,407,27,white,'center',800,false,5)
  let art=school[technique]
  orb(1229,483,72,art.short,art.icon,id=>hold('KeyO',id),!hero.skillCD,'#8effd1')
  if(hero.skillCD>0)txt(ceil(hero.skillCD)+'s',1229,473,33,white,'center',900,false,5)
  g.restore()
  orb(1139,769,57,'Nhảy','jump',id=>hold('KeyI',id))
  orb(402,800,57,riding?'Xuống':'Ngựa','horse',ride)
  orb(402,650,57,practice?'Lập trận':pots>0?ceil(pots)+'s':'× '+bag.bag,'heal',()=>practice?trainingLine():heal())
  if(!practice)orb(1520,272,49,'Trụ','gem',walkToShrine)
  if(practice){panel(50,214,226,74,'Diễn võ',demoToggle,true,28);panel(50,303,226,74,'Rời võ đài',trainingToggle);panel(50,392,226,74,slow?'Tốc độ ×0,44':'Tốc độ ×1',()=>{slow=!slow},slow,25)}
 }
}
function surveyInset(i){
 const {roads,exits}=survey(i)
 const points=roads.flatMap(r=>r.points)
 const scale=105/max(...points.flatMap(p=>[abs(p.x),abs(p.y)]))
 const xy=p=>[209+p.x*scale,308+p.y*scale]
 tablet(70,158,278,308)
 txt(stages[i].name,209,184,24,ivory)
 g.save();g.lineJoin=g.lineCap='round'
 for(let [width,color] of [[1.85,'#5c6850'],[.59,'#efbd7b']]){
  for(let r of roads)path(r.points.map(xy),color,max(3,r.width*scale*width))
 }
 exits.forEach((p,k)=>{
  const [x,y]=xy(p)
  diamond(x,y,11,'#251e21');diamond(x,y,8,k===0?yellow:k===3?'#7ae5df':'#ff785c')
 })
 if(!town&&route===i){let [x,y]=xy(hero);oval(x,y,7,7,white);oval(x,y,8,8,navy,2)}
 g.restore()
 for(let [x,c,label] of [[94,'#7ae5df','Nam'],[183,'#ff785c','Địch'],[268,yellow,'Bắc']]){
  diamond(x,441,7,c);txt(label,x+13,441,19,ivory,'left')
 }
}
function worldMap(){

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
  g.setLineDash([9,9]);path([[a.x,a.y-31],[b.x,b.y-31]],'#efd097',4);g.setLineDash([])
 }
 g.restore()
 txt('SƠN HÀ',816,88,43,ivory,'center',900,true,5)
 if(!town)panel(80,67,235,74,'Chỉ cổng Nam',()=>travelTo(-1))
 panel(1392,67,154,74,'Đóng',atlas)
 panel(71,501,216,78,'Đông Loan',()=>travelTo(-1))
 for(let [i,q] of zones.entries()){
  let active=i===floor(destination/3),done=bag.clears[3*i+2],locked=i*3>unlocked()
  let c=done?'#8dfbd1':locked?'#bcbbbb':ivory
  let x=q.x,y=q.y-31,w=i===9?269:207
  zone(x-w/2,y-52,w,124,()=>destination=i*3+clamp(unlocked()-i*3,0,2))
  if(active){oval(x,y,44,44,'#ffcc62',4);oval(x,y,48,48,'#ffdf8d72',3)}
  diamond(x,y,37,c);diamond(x,y,33,active?'#aa341c':'#271d1c')
  txt(done?'✓':i+1,x,y,26,c)
  txt(q.name,x,y+53,25,active?yellow:c,'center',800,false,5)
 }
 surveyInset(destination)
 let base=floor(destination/3)*3,stage=stages[destination],open=destination<=unlocked()
 rect(53,681,1526,186,'#130f1a');rect(53,681,1526,3,brass)
 for(let j=0;j<3;j++){
  let i=base+j,p=stages[i],x=77+360*j
  let over=zone(x,706,344,99,()=>destination=i)
  tablet(x,706,344,99,i===destination||over)
  txt((i+1)+'  '+p.name,x+172,737,25,i>unlocked()?dim:ivory)
  txt((bag.clears[i]?'✓  ':i>unlocked()?'Khóa   ':'')+(p.boss?'Trùm cấp '+(i+3):'Cấp '+p.lv)+'  •  '+p.count+' đợt',x+172,776,22,i>unlocked()?dim:yellow)
 }
 if(open&&(town||cleared||destination===route))panel(1171,706,373,99,!town&&!cleared?'Tiếp tục':'Đánh dấu cổng',()=>travelTo(destination),true,32)
 else{tablet(1171,706,373,99);txt(open?'Đang giao chiến':'Chưa mở',1358,756,29,dim)}
 txt(!open?'Cần thắng cửa '+destination+' trước':stage.boss?stage.boss+'   •   '+relics[stage.area]+'   •   '+arts[stage.area]:biomes[stage.area]+'   •   '+(bag.progress[destination]?'Tiếp tục đợt '+(1+bag.progress[destination]):'Đánh bại toàn bộ quân Tống'),80,840,24,white,'left')
 txt('Đã thắng '+bag.clears.filter(Boolean).length+' / 30',1522,840,24,ivory,'right')
}
function modal(){
 if(game==='shop'&&shop===5)return inventoryUI()
 rect(0,0,1632,918,'#0b0911b8');tablet(300,58,1032,802)
 let trade=game==='shop',inv=shop===5,paused=game==='pause'
 let s=trade?(inv?'Túi đồ':dealers[shop].label):paused?'Tạm dừng':'Thất thủ'
 txt(s,816,125,48,ivory,'center',900,true)
 if(!trade||shop!==1&&shop!==2)filigree(816,172,324)
 let z=zones[region]
 if(trade){
  panel(1133,88,155,76,'Đóng',closeMenu)
  const enchanting=shop===1&&collection===3
  if(shop===1||shop===2){
   const tabs=shop===1?[...traditions,'Phép']:traditions
   for(let [j,label] of tabs.entries())panel(349+j*190,166,181,63,label,()=>chooseCollection(j),collection===j,24)
   txt(bag.gold+' đồng',1280,202,26,yellow,'right')
  }else txt(dealers[shop].who+'     ◆     '+bag.gold+' đồng',816,215,28,yellow)
  if(enchanting)forgeHeader()
  else if(shop===2||shop===1&&collection>0||shop===3)shopDisplay()
  if(shop===3){
   txt('Màu lông chiến mã',963,455,28,ivory)
   for(let [j,label] of coats.entries()){
    let x=651+j%2*319,y=487+floor(j/2)*91
    panel(x,y,302,81,label,()=>chooseCoat(j),bag.coat===j,24)
    diamond(x+37,y+41,14,['#bc5834','#fff9e5','#42384a','#ffb530','#97adcb','#992849'][j])
   }
  }
  for(let [i,r] of actions().entries()){
   let y=(enchanting?324:239)+i*88
   let over=zone(349,y,934,81,()=>buy(i))
   tablet(349,y,934,81,over||i===choice)
   if(enchanting)icon(r.icon,413,y+40,1.51,r.color)
   else if(r.item!=null||shop===3||shop===0)gearIcon(r.item??(shop===3?41:39),413,y+39,75)
   else txt(i+1,410,y+46,28,brass)
   txt(r.name,473,y+30,27,r.color||(r.off?dim:white),'left')
   txt(r.desc,473,y+63,21,dim,'left')
   txt(r.button||(r.off?'—':r.price?r.price+' đ':'Dùng'),1241,y+45,26,r.price>bag.gold?'#ff977a':yellow,'right')
  }
  txt(menuMsg||(enchanting?'Mua một lần • Gắn lại miễn phí • Mỗi vũ khí một phép':(equipped()?.name||arms[selected].name)+'    •    '+stable[bag.mount]+'    •    '+bag.bag+'/12 bình thuốc'),816,791,25,yellow)
 }else{
  txt(paused?(practice?'Võ đài':town?'Thành Đông Loan':z.name+'  •  Quân Tống'):'Điểm tái đấu   •   '+(bag.stage===current().count?z.boss:'Đợt '+(bag.stage+1)),816,219,30,yellow)
  if(paused){
   for(let [i,line] of [
    'Kéo để xoay • Chụm để thu phóng • Chạm địch để bám đuổi',
    'WASD di chuyển    Z/X xoay    C đặt lại góc nhìn    Tab bản đồ',
    'J liên kích   K đòn mạnh   O võ công   I nhảy   U nộ   G ngựa',
    'L đỡ đòn cam    Space né đòn tím    R thuốc    B hành trang'
   ].entries())txt(line,816,288+i*48,25,off)
   panel(359,494,436,86,practice?'Rời võ đài':town?'Luyện võ':'Hành trang',()=>{resume();if(practice||town)trainingToggle();else openShop(5)})
   panel(836,494,436,86,muted?'Bật tiếng':'Tắt tiếng',()=>{muted=!muted;wake()})
   panel(359,598,436,86,town&&!practice?'Đổi tướng':practice?'Về thành':'Chỉ cổng Nam',()=>{if(practice){game='go';trainingToggle();home()}else if(town)selectGeneral();else withdraw()})
   panel(836,598,436,86,'Bản đồ tổng',atlas)
   panel(359,714,436,95,lightMode?'Hình ảnh  •  Nhẹ':'Hình ảnh  •  Chi tiết',switchQuality)
   panel(836,714,436,95,'Tiếp tục',resume,true,32)
  }else{
   txt(kills+' quân bị hạ    •    Chuỗi cao nhất '+streak+'    •    '+bag.gold+' đồng',816,325,28,off)
   panel(530,422,572,96,'Chọn chiêu và tái đấu',retryGate,true,31)
   panel(530,546,572,92,'Rút về cổng Nam',withdraw)
  }
 }
}
function HUD(){
 hits=[];g.setTransform(board.width/1632,0,0,board.height/918,0,0)
 if(game==='title')titleScreen()
 else if(game==='guide')guideUI()
 else if(game==='choose')pickHero()
 else if(['journal','travel','townMenu'].includes(game))journeyUI()
 else if(game==='atlas')worldMap()
 else if(game==='march'||game==='shop'&&shop===6)schoolUI()
 else if(game==='go')studio?demoUI():gameHUD()
 else modal()
}
