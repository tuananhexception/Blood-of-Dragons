function startJourney(){
 if(bag.entered)chooseGeneral(bag.gender)
 else selectGeneral()
}
function titleScreen(){
 g.drawImage(art.dawn,0,0,1632,918)
 for(let i=0;i<37;i++){
  let t=i*3.7+now,x=(1780+i*193-now*(17+i%5*6)%1780)%1780,y=(i*137+now*(23+4*(i%3)))%952-16
  if(x<740&&y>112&&y<777)continue
  g.save();g.translate(x+24*sin(t*.72),y);g.rotate(t*.81);g.scale(.66+.4*cos(t),1)
  path([[-10,0],[-3,-4],[9,-2],[0,4]],i%3?'#eb5233':'#f7ac46');g.restore()
 }
 const x=395
 filigree(x,174,157)
 txt('L Ạ C   H Ồ N G   T Ư Ớ N G',x,135,25,gold)
 txt('Đông Loan',x,270,113,stepGradient(197,344,['#fffce7','#ffe7ac','#db9342']))
 txt('B L O O D   O F   D R A G O N S',x,366,30,ivory)
 panel(153,465,484,97,bag.entered?'Tiếp tục   ›':'Bắt đầu   ›',startJourney,true,36)
 if(bag.entered)panel(153,580,484,84,'Chọn tướng',selectGeneral,false,29)
 else panel(153,580,484,84,'Cách chơi',()=>game='guide',false,29)
 txt(bag.entered?(gender?'Ngọc Lan':'Thiên Sơn')+'    •    Cấp '+rank()+'    •    '+bag.clears.filter(Boolean).length+' / 30 cửa':'',x,716,25,off)
 if(bag.entered)panel(760,789,242,73,'Cách chơi',()=>game='guide',false,23)
 panel(95,789,275,73,muted?'Âm thanh: Tắt':'Âm thanh: Bật',()=>{muted=!muted;wake()},false,23)
 panel(390,789,312,73,lightMode?'Hình ảnh: Nhẹ':'Hình ảnh: Full HD',switchQuality,false,23)
}
function guideUI(){
 g.drawImage(art.dawn,0,0,1632,918);rect(0,0,1632,918,'#08111ab3');tablet(230,81,1172,756)
 txt('CÁCH CHƠI',816,166,46,ivory);filigree(816,219,234)
 for(const [i,[head,line]] of [
  ['Di chuyển','Dùng cần trái hoặc WASD. Kéo để xoay, chụm để thu phóng.'],
  ['Nhiệm vụ','Chạm Sứ quan để nhận việc và quay lại nhận thưởng.'],
  ['Linh ngọc','Lại gần trụ để mở. Chạm Dịch chuyển để chọn nơi đến.'],
  ['Võ công','Đến Võ sư học chiêu. Chọn chiêu khi qua Cổng Bắc.'],
  ['Chiến đấu','J đánh   •   K chiêu   •   O võ công   •   U nộ   •   Space né'],
  ['Tiện ích','V nhiệm vụ   •   T trụ   •   B túi   •   G ngựa   •   Esc tạm dừng']
 ].entries()){
  txt(head,300,294+i*66,26,gold,'left');txt(line,515,294+i*66,25,white,'left')
 }
 panel(573,706,486,87,'Quay lại',()=>game='title',true,30)
}
function pickHero(){
 rect(0,0,1632,210,stepGradient(0,210,['#0a101efc','#0b1322ba','#110e1900']))
 rect(0,620,1632,310,stepGradient(620,930,['#11132600','#0f131ef9','#0a1019']))
 panel(46,37,189,76,'‹ Menu',()=>{gender=bag.gender;game='title'})
 txt('CHỌN CHỦ TƯỚNG',816,70,46,ivory,'center',700,true,4);filigree(816,126,204)
 for(let i of [0,1]){
  let x=i?1112:520
  let over=zone(i?816:138,158,678,672,()=>chooseGeneral(i))
  tablet(x-219,691,438,125,over||gender===i)
  txt(i?'Ngọc Lan':'Thiên Sơn',x,733,41,i?'#a2fff0':'#ffdc8d')
  txt((i?'Nữ':'Nam')+' tướng    •    Chọn  ›',x,784,25,white)
 }
 txt(savable?'Hai tướng dùng chung hành trang và tiến trình':'Trình duyệt chặn bộ nhớ. Tiến trình chỉ giữ trong phiên này.',816,866,25,off)
}
function sacredIcon(i,c){
 if(i==='moon'){
  path([[-19,11],[1,8],[13,-4],[18,-18],[17,0],[8,11],[-5,16]],c)
  diamond(-3,-6,5,white);diamond(7,-15,3,white)
 }else if(i==='lotus'){
  for(let j=-2;j<=2;j++){
   g.save();g.translate(0,12);g.rotate(j*.62);path([[0,0],[-7,-13],[0,-27],[7,-13]],j?'#ff87ad':'#ffe1e7');g.restore()
  }
 }else if(i==='palm'){
  for(let j=0;j<4;j++)rect(-11+j*6,-19+abs(j-1)*3,5,24,'#ffcf5f')
  oval(0,5,12,11,'#ffbf42');path([[-9,1],[-19,-7],[-18,2],[-6,12]],yellow);oval(0,4,6,6,white,2)
 }else if(i==='gem'){
  path([[0,-20],[13,-1],[0,20],[-13,-1]],'#30bcdc');path([[0,-20],[13,-1],[0,20]],'#a7fff0')
 }else if(i==='book'){
  rect(-12,-14,24,28,c);rect(-16,-16,32,4,gold);rect(-16,12,32,4,gold)
  for(let j=-1;j<2;j++)rect(-7,j*6-1,14,2,navy)
 }
}
