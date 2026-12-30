// One martial technique per sortie. It occupies its own cooldown, independent of weapon rage.
const school=[
 ['Tinh Tiễn','Lưu Tinh Tiễn',1,0,8,'comet','Bắn tên ánh sao xuyên địch xa 42 m.'],
 ['Sen Ngọc','Liên Hoa Tái Sinh',1,0,18,'lotus','Hồi 24% máu ngay, thêm 12% trong 4 giây.'],
 ['Vũ Tiễn','Ngũ Sắc Tiễn',3,130,11,'fan','Phóng năm luồng sáng hình quạt, xa 32 m.'],
 ['Hộ Giáp','Thiên Cương Giáp',6,220,16,'shield','Giảm thêm 52% sát thương nhận vào trong 8 giây.'],
 ['Lôi Xuyên','Tử Điện Xuyên Vân',12,350,13,'thunder','Ba tia sét xuyên hàng địch xa 48 m.'],
 ['Long Viêm','Cửu Long Hỏa Vũ',20,580,15,'flame','Ba loạt cầu lửa, thiêu đốt trong 3 giây.'],
 ['Trăng Khuyết','Song Nguyệt Trảm',1,0,7,'moon','Hai cánh kiếm khí giao nhau, xuyên địch xa 36 m.'],
 ['Kim Chưởng','Kim Thân Phật Chưởng',1,0,11,'palm','Đẩy lùi địch và tăng giáp trong 3 giây.'],
 ['Hàn Long','Hàn Long Khổng',1,120,14,'dragon','Chưởng rồng vàng xuyên hàng địch xa 46 m.']
].map(([short,name,lv,cost,cd,icon,desc],i)=>({short,name,lv,cost,cd,icon,desc,id:'school'+i}))
const martialData=[
 [.78,[[0,'low'],[.17,'coil'],[.32,'pierce'],[.78,'idle']],[],[[.32]]],
 [.93,[[0,'guard'],[.31,'coil'],[.46,'hit'],[.79,'low']],[],[[.45]]],
 [.96,[[0,'wind'],[.24,'cut',-.58],[.39,'hit'],[.61,'end',.62],[.96,'idle']],[],[[.39]]],
 [.72,[[0,'coil'],[.16,'guard'],[.43,'hit'],[.67,'guard']],[],[[.32]]],
 [1.14,[[0,'low'],[.16,'draw'],[.28,'hit'],[.46,'lock'],[.51,'hit'],[.67,'coil'],[.74,'pierce'],[1.14,'idle']],[],[[.28],[.51],[.74]]],
 [1.38,[[0,'wind'],[.26,'pierce'],[.47,'coil'],[.61,'hit'],[.84,'draw'],[.96,'cleave'],[1.38,'low']],[],[[.26],[.61],[.96]]],
 [.89,[[0,'coil'],[.21,'wind',-.44],[.33,'cut',-.25],[.4,'hit'],[.59,'end',.38],[.89,'idle']],[],[[.4]]],
 [1.12,[[0,'guard'],[.29,'coil'],[.45,'twist'],[.54,'hit'],[.7,'pierce'],[1.12,'idle']],[],[[.54]]],
 [1.31,[[0,'low'],[.18,'guard',-.32],[.34,'coil',-.5],[.46,'twist',-.23],[.54,'hit'],[.72,'pierce'],[1.02,'guard'],[1.31,'idle']],[],[[.54]]]
]
school.forEach(({id,name},i)=>{
 let [duration,poses,travel,hits]=martialData[i]
 forms[id]={name,duration,poses,travel,hits,school:true}
 moves[id]=[duration,hits[0][0]]
})
let technique=0,focusSkill=0,pupil=false,levelTime=0
const mentor={label:'Võ sư',who:'Võ sư Trần Vân',x:-55,y:-116,id:6}
const knows=i=>bag.learned.includes(i)
function learn(i){
 let s=school[i]
 if(!town||game!=='shop'||shop!==6||!s||knows(i))return
 if(!manual(i)){menuMsg='Trả nhiệm vụ cho Sứ quan để nhận bí kíp';return}
 if(rank()<s.lv){menuMsg='Cần đạt cấp '+s.lv;return}
 if(bag.gold<s.cost){menuMsg='Cần thêm '+(s.cost-bag.gold)+' đồng';return}
 bag.gold-=s.cost;bag.learned.push(i);technique=bag.technique=i;persist()
 sfx(415,830,.25);menuMsg='Đã học '+s.name
}
function enterSchool(){
 resetControls();shop=6;game='shop';focusSkill=school.findIndex((s,i)=>!knows(i)&&manual(i)&&rank()>=s.lv)
 if(focusSkill<0)focusSkill=0
 menuMsg='';pupil=true
}
function lessonAction(){
 if(pupil&&knows(focusSkill)){
  technique=bag.technique=focusSkill;persist();menuMsg='Đã chọn '+school[technique].short
 }else if(pupil)learn(focusSkill)
 else if(knows(focusSkill))confirmMarch(focusSkill)
}
function schoolUI(){
 rect(0,0,1632,918,'#070b15cd');tablet(122,52,1388,813)
 txt(pupil?'VÕ ĐƯỜNG':'CHỌN VÕ CÔNG',816,124,45,ivory,'center',900,true)
 panel(1274,87,181,73,pupil?'Đóng':'Quay lại',pupil?closeMenu:cancelMarch)
 txt(pupil?'Trần Vân    ◆    Cấp '+rank()+'    •    '+bag.gold+' đồng':'Cửa '+(planned+1)+'    ◆    '+stages[planned].name+'    •    '+biomes[stages[planned].area]+'    •    Chọn một chiêu',816,193,28,yellow)
 filigree(816,234,422)
 for(let i=0;i<school.length;i++){
  const s=school[i],x=194,y=245+66*i,ok=knows(i)
  const over=zone(x,y,521,62,()=>{focusSkill=i;menuMsg=''})
  tablet(x,y,521,62,i===focusSkill||over)
  icon(s.icon,x+44,y+31,1.12,ok?yellow:dim)
  txt(s.short,x+91,y+31,28,ok?white:dim,'left')
  txt(ok?(technique===i?'Đang chọn':'Đã học'):!manual(i)?'Bí kíp':rank()<s.lv?'Cấp '+s.lv:pupil?(s.cost?s.cost+' đ':'Miễn phí'):'Chưa học',x+490,y+31,23,ok?'#86edca':brass,'right')
 }
 const f=school[focusSkill],ready=knows(focusSkill),allowed=ready||pupil&&manual(focusSkill)&&rank()>=f.lv&&bag.gold>=f.cost
 oval(1072,351,79,79,'#382321');oval(1072,351,78,78,gold,3);icon(f.icon,1072,351,2.6,yellow)
 txt(f.name,1072,485,35,ivory,'center',900,true)
 txt(f.desc,1072,545,f.desc.length>46?20:23,white)
 txt('Hồi '+f.cd+' giây   •   Phím O   •   Dùng được trên ngựa',1072,599,22,brass)
 const message=!manual(focusSkill)?'Nhận bí kíp từ nhiệm vụ '+(focusSkill-5)+' của Sứ quan':pupil?(ready?'Có thể chọn ở cổng thành':rank()<f.lv?'Yêu cầu cấp '+f.lv:bag.gold<f.cost?'Cần thêm '+(f.cost-bag.gold)+' đồng':f.cost?'Tốn '+f.cost+' đồng':'Võ sư truyền dạy miễn phí'):ready?'Giữ nguyên chiêu cho đến hết trận':'Gặp võ sư Trần Vân ở Đông Loan để học'
 txt(menuMsg||message,1072,664,23,dim)
 if(allowed)panel(778,709,588,79,pupil?(ready?'Chọn võ công':'Học võ công'):'Ra trận  ›',lessonAction,true,31)
 else{tablet(778,709,588,79);txt(ready?'Đã lĩnh hội':'Chưa thể dùng',1072,750,26,dim)}
}
function useTechnique(a,d){
 if(a.skillCD>0){note('HỒI CHIÊU  •  '+ceil(a.skillCD)+'s',.55);return}
 const f=school[technique]
 if(!knows(technique))return
 const savedRage=a.rage
 cast(a,f.id,d);a.skillCD=practice?1.7:f.cd;a.rage=savedRage
 note(f.name.toUpperCase(),.84)
}
function ascent(){
 levelTime=2.28
 effect('heal',hero,1.5,0,1.15)
 for(let f of [392,494,587,784])sfx(f,f*1.35,.58,.04)
}
function spiritFX(){
 let center=[hero.x,hero.y,hero.z+1]
 if(hero.ward>0){
  const glow=min(1,hero.ward*2)
  aura('shield',plus3(center,[0,0,22]),clock/2.4,96,.53*glow,2.51)
  halo(center,30,1.3,2.04,glow)
  for(let i=0;i<5;i++){
   let a=clock*1.62+i*T/5
   part('aegis',plus3(center,[29*sin(a),29*cos(a),22+4*sin(a*2)]),handle(a,0),.94,10,0,1.23,.29*glow,1,1)
  }
 }
 if(levelTime>0){
  let t=2.28-levelTime,f=min(1,levelTime*1.6)
  for(let i=0;i<3;i++)halo(plus3(center,[0,0,(t*54+i*19)%63]),23+6*sin(t*5+i),.96,.41,.9*f)
  for(let i=0;i<32;i++){
   let a=i*2.4+t*3,r=15+i%7*3,z=(t*75+i*17)%93
   lightRay(plus3(center,[r*cos(a),r*sin(a),z]),[0,0,1],1.44,8+i%5,.5,f)
  }
 }
}
function spiritHUD(){
 if(hero.ward>0)txt('Giáp 52%  ·  '+ceil(hero.ward)+'s',478,137,21,'#95edff','center',800,false,4)
 if(levelTime<=0)return
 let s=school.find((q,i)=>q.lv===rank()&&!knows(i))
 g.save();g.globalAlpha=min(1,levelTime*2)
 txt('✦   LÊN CẤP '+rank()+'   ✦',816,298,50,yellow,'center',900,true,7)
 txt(s?'Mở khóa '+s.name+'  •  Gặp võ sư để học':'+6 máu tối đa    •    +3,4% sát thương',816,356,25,white,'center',800,false,5)
 g.restore()
}
