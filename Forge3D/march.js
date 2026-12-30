// Map selection only pins a destination. Crossing the actual threshold opens the sortie menu.
let planned=0,returning=false,gateLatch=false,doors=[],nextEntry=0
const north=()=>town?{x:0,y:-225}:doors[0]
const south=()=>fieldPlan.exits[3]
const beacon=()=>!town&&returning?south():north()
function makeDoors(){
 fieldPlan=survey(route)
 doors=fieldPlan.exits.slice(0,3).map((p,i)=>({...p,d:[PI/2,0,PI][i]}))
}
function pinRoute(i){
 if(!Number.isInteger(i)||i< -1||i>unlocked())return false
 if(!['atlas','pause','go'].includes(game))return false
 if(game==='atlas'&&atlasReturn==='pause')atlasReturn='go'
 resetControls();game='go'
 if(i<0&&town)return true
 if(!town&&!cleared&&i>=0){
  if(i!==route){note('THẮNG TRẬN HOẶC QUA CỔNG NAM VỀ THÀNH');return false}
  returning=false;return true
 }
 returning=i<0
 if(i>=0)planned=i
 note(returning?'ĐI QUA CỔNG NAM ĐỂ VỀ THÀNH':'ĐẾN CỔNG BẮC  •  '+stages[planned].name.toUpperCase(),1.6)
 return true
}
function meetGate(){
 if(practice||game!=='go'||hero.hp<=0)return
 const N=north(),S=south()
 const atNorth=abs(hero.x-N.x)<(town?27:34)&&hero.y<=N.y+5&&hero.y>N.y-37
 const atSouth=!town&&abs(hero.x-S.x)<32&&hero.y>=S.y-5&&hero.y<S.y+48
 if(!atNorth&&!atSouth){gateLatch=false;return}
 if(gateLatch)return
 if(atSouth){
  home();hero.y=-174;hero.d=PI/2;camera.y=hero.y;yaw=PI
  note('ĐÔNG LOAN  •  ĐÃ VỀ THÀNH');return
 }
 if(!town&&!cleared)return
 if(returning||planned>unlocked())return
 gateLatch=true;resetControls();hero.walking=false
 game='march';focusSkill=knows(technique)?technique:0;pupil=false;menuMsg=''
}
function cancelMarch(){
 resetControls();game=hero.hp?'go':'loss';gateLatch=false
 if(hero.hp){hero.y=north().y+35;hero.d=PI/2}
}
function confirmMarch(i){
 if(game!=='march'||!knows(i)||planned>unlocked()||!gateLatch)return
 technique=bag.technique=i
 configure(planned);deploy()
}
function retryGate(){
 planned=route;pupil=false;focusSkill=technique;menuMsg='';gateLatch=true
 resetControls();game='march'
}
function withdraw(){
 // A defeated party regroups in the same field and must leave by its southern gate.
 if(game==='loss'){
  resetMap(false);startAtSouth();hero.d=PI/2;yaw=PI
  returning=true;cleared=true;planned=route;wave=1;note('RÚT QUÂN  •  ĐI QUA CỔNG NAM')
 }else pinRoute(-1)
}
function gateHint(){
 if(practice)return
 if(!town&&!cleared&&!returning)return
 const target=beacon(),back=target.y>0
 let d=aim(hero,target)-yaw+PI/2
 let x=816+sin(d)*259,y=mobs[0]?.r==='lord'?224:99
 let caption=(back?'Cổng Nam  •  Đông Loan':'Cổng Bắc  •  '+stages[planned].name)+'   '+ceil(distance(hero,target)/10)+' m'
 rect(589,y-28,454,57,'#101929b8')
 zone(563,y-37,506,80,followGate)
 txt(caption,816,y,24,yellow,'center',800,false,3)
 g.save();g.translate(x,y-30*cos(d));g.rotate(d)
 path([[0,-15],[12,12],[0,6],[-12,12]],yellow);g.restore()
}
function gateLights(){
 if(practice)return
 const goal=beacon()
 if(town||cleared||returning){
  let p=[goal.x,goal.y,3]
  halo(p,25+sin(clock*4)*3,1.54,.4,.96)
  for(let i=0;i<14;i++){
   let d=i*2.4,h=(clock*26+i*4)%53
   lightRay(plus3(p,[cos(d)*22,sin(d)*18,h]),[0,0,1],1.5,11,.51,1-h/56)
  }
 }
}
// A column starts in a roofed tunnel. Walk forward until clear of the posts before joining combat.
function enlist(e,gate,lane=0){
 const g=doors[gate],x=cos(g.d),y=sin(g.d)
 let depth=e.r==='lord'?94:77
 Object.assign(e,{x:g.x-depth*x-lane*y,y:g.y-depth*y+lane*x,d:g.d,gate,entry:depth+43,walking:true,inv:1})
 return e
}
function marchIn(e){
 const pace=e.r==='lord'?101:126+region*3
 e.d=doors[e.gate].d;e.walking=true;e.step+=dt*(e.r==='lord'?8:12)
 move(e,e.d,pace);e.entry=max(0,e.entry-pace*dt);e.inv=e.entry>14?.09:0
 if(!e.entry){e.walking=false;e.wait=.18;e.inv=0}
}
function raiseColumn(){
 const [name,total,hp,bows]=rounds[wave-1]
 if(clock<nextEntry||spawned>=total||mobs.length>=20+min(10,region*2))return
 nextEntry=clock+max(.49,.91-region*.035-wave*.036)
 let size=min(total-spawned,route===0?2:3+floor(region/4))
 for(let j=0;j<size;j++){
  let gate=spawned<2||spawned%5===0?0:1+spawned%2
  if(doors[gate].busy>clock)gate=doors.findIndex(q=>!(q.busy>clock))
  if(gate<0)break
  let archer=floor((spawned+1)*bows/total)>floor(spawned*bows/total)
  let kind=archer?(route>=13&&spawned%2?'repeater':'archer'):
   route>=19&&spawned%9===3?'mauler':route>=10&&spawned%6===4?'assassin':
   route>=6&&spawned%5===2?'shield':route>=3&&spawned%4===0?'runner':'foot'
  let tough=!archer&&(kind==='mauler'||wave>=2&&spawned%6===1)
  let e=man(0,0,archer?'bow':'foe',round(hp*(archer?.79:tough?2.17:kind==='shield'?1.38:1)),0)
  e.elite=tough;e.kind=kind;e.lv=current().lv;e.strikePower=12+round(route*.98+wave*2.5)
  e.flank=spawned%2?1:-1;e.slot=spawned;e.reaction=clock+1.5
  doors[gate].busy=clock+.24
  mobs.push(enlist(e,gate,spawned%3*13-13));spawned++
 }
}
