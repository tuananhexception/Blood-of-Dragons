// The paper doll is the live rig, rendered against a neutral background in the same GL context.
let spinDoll=0
function doll(){
 let old=cam
 cam={x:0,y:0,cs:1,sn:0,angle:0,ct:1,st:0,a:252,h:selected===5?27:36,f:selected===5?975:743,off:0}
 gl.clearColor(.106,.093,.135,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 useProgram(stackProgram);resetParts()
 const a={x:0,y:0,z:0,r:'hero',bias:0,weapon:selected,curved:bag.curved}
 assemble(a,{p:arms[selected].id+'idle',d:1.97+spinDoll,z:0,roll:0,sz:1.37,name:gender?'lady':'hero',hue:0,light:1})
 flushParts();flushAuras();cam=old
 let k=surface.width/1632
 g.drawImage(surface,518*k,257*k,596*k,396*k,112,184,596,396)
}
// Use the in-game colours, grip and depth test for the shop display without changing the loadout.
function shopDisplay(){
 const old=cam,horse=shop===3,weapon=shop===1,k=surface.width/1632
 const width=horse?272:930,height=horse?227:192
 cam={x:0,y:0,cs:1,sn:0,angle:0,ct:1,st:0,a:245,h:horse?22:weapon?33:30,f:horse?968:616,off:0}
 gl.clearColor(.07,.077,.125,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 useProgram(stackProgram);resetParts()
 if(horse)stack('pony0',0,0,0,1.04,.48,0,bag.coat?-10-bag.coat:0,1.22,true)
 else for(let j=0;j<3;j++){
  const it=weapon?items[inventoryPages[collection][j]]:{weapon:5},id=it.weapon
  const a={x:(j-1)*123,y:0,z:0,r:'hero',bias:0,step:0,weapon:id,displayItem:it,displaySet:3*collection+(weapon?3:j+1)}
  assemble(a,{p:arms[id].id+'idle',d:1.94+(j-1)*.46,z:0,roll:0,sz:1,name:gender?'lady':'hero',hue:0,light:1})
 }
 flushParts();flushAuras();cam=old
 g.drawImage(surface,(816-width/2)*k,(459-height/2)*k,width*k,height*k,351,horse?478:513,width,height)
 if(horse)txt(coats[bag.coat],487,726,24,yellow)
 else for(let j=0;j<3;j++){
  const label=weapon?forms[items[inventoryPages[collection][j]].rage].name:sets[collection][j]
  txt(label,506+j*310,728,24,ivory)
 }
}
function gearIcon(i,x,y,size=78){
 g.save();g.imageSmoothingEnabled=false
 g.drawImage(art.crests,i%8*96,floor(i/8)*96,96,96,round(x-size/2),round(y-size/2),size,size)
 g.restore()
}
const redInk='#ee5042'
function inventoryUI(){
 let item=items[choice],owned=hasItem(choice)
 rect(0,0,1632,918,'#090914c4');tablet(49,29,1534,858)
 txt('HÀNH TRANG  ·  '+bag.owned.filter(Boolean).length+'/'+items.length,816,91,44,ivory,'center',900,true)
 panel(1352,60,174,70,'Đóng',closeMenu)
 txt(bag.gold+' đồng  •  '+bag.bag+' bình thuốc',108,92,26,yellow,'left')
 const category=item.culture||0
 for(let [i,title] of traditions.entries())panel(755+i*257,145,245,68,title,()=>chooseCollection(i),category===i)
 doll()
 txt((gender?'Ngọc Lan':'Thiên Sơn')+'  •  Cấp '+rank(),410,211,28,ivory,'center',800,true)
 panel(127,337,69,75,'‹',()=>spinDoll-=PI/3,false,37)
 panel(622,337,69,75,'›',()=>spinDoll+=PI/3,false,37)
 txt('Máu '+maxLife()+'   •   Giảm sát thương '+defence()+'%',410,517,24,white)
 meter(167,545,486,10,rank()===50?1:bag.xp%400/400,'#0c897d','#44eaca')
 txt(rank()===50?'Cấp tối đa':(bag.xp%400)+' / 400 kinh nghiệm',410,579,23,dim)
 for(let s=0;s<4;s++){
  let x=114+300*(s%2),y=611+floor(s/2)*103,i=bag.worn[s]
  tablet(x,y,289,93,i>=0&&i===choice)
  if(i>=0)zone(x,y,289,93,()=>{choice=i;menuMsg=''})
  txt(slots[s],x+16,y+25,21,brass,'left')
  txt(i>=0?items[i].name:s?'Trống':'Tay không',x+16,y+60,24,i>=0?white:dim,'left')
 }
 let visible=inventoryPages[category]
 for(let [j,i] of visible.entries()){
  let x=755+j%5*154,y=230+floor(j/5)*113
  let over=zone(x,y,143,103,()=>{choice=i;menuMsg=''})
  tablet(x,y,143,103,choice===i||over)
  g.globalAlpha=hasItem(i)?1:.28
  gearIcon(i,x+71,y+52,94);g.globalAlpha=1
  if(worn(i))txt('✓',x+121,y+21,24,'#85fbd0')
  if(items[i].tier)txt(['','I','II','III'][items[i].tier],x+20,y+22,19,brass)
  else if(bag.owned[i]>1)txt('+'+(bag.owned[i]-1),x+22,y+23,20,yellow)
 }
 txt(item.name+(boundCharm(choice)?'  •  '+boundCharm(choice).name:''),762,613,32,yellow,'left',900,true)
 txt(worn(choice)?'Đang dùng':owned?'Đã có':'Chưa có',1504,613,24,worn(choice)?'#94ebd2':dim,'right')
 txt(itemInfo(choice),762,659,25,ivory,'left')
 txt(menuMsg||(!town?'Về thành để thay đồ':!owned?'Nhặt rương hoặc mua ở '+(item.slot?'Giáp phường':'Lò rèn'):'Đồ đang dùng sẽ được giữ suốt trận'),762,705,23,dim,'left')
 if(town&&owned)panel(756,750,751,77,worn(choice)?'Tháo xuống':'Trang bị',()=>dress(choice),true,29)
 else if(town)panel(756,750,751,77,item.slot?'Đến Giáp phường':'Đến Lò rèn',()=>{closeMenu();goTo(dealers[item.slot?2:1])})
 else txt('Trang bị đã khóa',1130,786,27,brass)
}
