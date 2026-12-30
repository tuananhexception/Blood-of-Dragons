// A charm is learned once at the forge; each weapon remembers one binding.
const charms=[
 ['Lửa','Thiêu đốt • 4 lần sát thương sau khi trúng.',100,'flame',0,'#ff9a46'],
 ['Băng','Làm chậm địch trong 2 giây.',110,'gem',2.85,'#75dfff'],
 ['Gió','Phóng kiếm khí xuyên địch xa 27 m.',135,'moon',1.87,'#78ffd0'],
 ['Lôi','Giật sét sang một địch gần mục tiêu.',165,'thunder',-1.64,'#db92ff'],
 ['Mộc','Hút sinh lực • Hồi 4 máu mỗi 0,6 giây khi đánh trúng.',150,'lotus',1.2,'#abff77']
].map(([name,desc,cost,icon,hue,color],id)=>({name:'Phép '+name,desc,cost,icon,hue,color,id}))
const boundCharm=i=>charms[bag.sockets[i]]
const activeCharm=()=>boundCharm(studio?studio.item:bag.worn[0])
let forgeItem=-1
function pickForgeWeapon(dir=0){
 const owned=demoSlots.filter(hasItem)
 if(!owned.length){forgeItem=-1;return}
 forgeItem=dir?owned[(owned.indexOf(forgeItem)+owned.length+dir)%owned.length]:equipped()?bag.worn[0]:owned[0]
 menuMsg=''
}
function charmOffers(){
 return charms.map(c=>{
  const active=boundCharm(forgeItem)===c,known=bag.charms.includes(c.id)
  return {...c,price:known?0:c.cost,button:active?'Tháo':known?'Gắn':c.cost+' đ',fn(){
   if(!known)bag.charms.push(c.id)
   if(active)delete bag.sockets[forgeItem]
   else bag.sockets[forgeItem]=c.id
   cue('charm');menuMsg=(active?'Đã tháo ':known?'Đã gắn ':'Đã mua và gắn ')+c.name+'  •  '+items[forgeItem].name
  }}
 })
}
function forgeHeader(){
 panel(355,242,78,72,'‹',()=>pickForgeWeapon(-1),false,36)
 panel(1199,242,78,72,'›',()=>pickForgeWeapon(1),false,36)
 const item=items[forgeItem],c=boundCharm(forgeItem)
 if(!item)return txt('Mua một vũ khí để gắn phép',816,277,26,yellow)
 gearIcon(forgeItem,502,276,69)
 txt(item.name+(worn(forgeItem)?'  •  Đang cầm':'  •  Trong túi'),817,261,25,white)
 txt(c?.name||'Chưa gắn phép',817,297,22,c?.color||brass)
}
function charmStrike(a){
 if(activeCharm()?.id!==2||a.nextGale>clock)return
 const d=a.d,dir=[cos(d),sin(d),0],hand=sockets(a,bodyFrame(a)).hold[0].hand
 magic.push({kind:9,d,dir,x:hand[0],y:hand[1],z:hand[2],speed:388,power:22,width:26,t:0,life:270/388,spent:new Set()})
 a.nextGale=clock+.27;cue('gale',.78)
}
function charmHit(e){
 const c=activeCharm()
 if(!c)return
 const at=[e.x,e.y,22+e.z]
 if(c.id===1)burstAt('snow',at,84,.81,0,1,.055)
 else if(c.id===3)burstAt('zap',at,81,.39,-.36,1,.07)
 else burstAt('stars',at,72,.45,c.hue,1,.04)
 if(c.id===0){e.burn=max(e.burn||0,4);e.burnAt=min(e.burnAt>clock?e.burnAt:Infinity,clock+.21)}
 if(c.id===1)e.frost=clock+2
 if(c.id===3&&!(hero.nextArc>clock)){
  const other=mobs.find(m=>m!==e&&!m.entry&&m.hp>0&&m.inv<=0&&distance(m,e)<96&&!blocked(e,m))
  if(!other)return
  hero.nextArc=clock+.32
  magic.push({arc:true,from:[e.x,e.y,21],to:[other.x,other.y,21],life:.24,t:0})
  burstAt('zap',[other.x,other.y,21],85,.43,-.36,1,.07)
  damageEnemy(other,26,aim(e,other),41,true);cue('block',.47,1.41)
 }
 if(c.id===4&&hero.hp>0&&hero.hp<hero.maxHP&&!(hero.nextSap>clock)){
  burstAt('grace',[hero.x,hero.y,hero.z],59,.64,1.27,.8)
  hero.hp=min(hero.maxHP,hero.hp+4);hero.nextSap=clock+.6;effect('heal',hero,.46,0,2.6)
 }
}
function drawArc(p){
 let prev=p.from
 for(let i=1;i<=8;i++){
  const q=mix3(p.from,p.to,i/8)
  if(i<8){q[0]+=6*sin(i*41);q[2]+=8*cos(i*2.4)}
  const axis=plus3(q,prev,-1)
  lightRay(mix3(prev,q,.5),axis,3.5,hypot(...axis)+4,-1.64,1-p.t/p.life);prev=q
 }
}
function enchantWeapon(hold,sz,c){
 for(const {wp,hand,basis} of hold){
  if(!wp)continue
  const axis=basis[1],len=(weaponLengths[wp]||14)*sz
  const blunt=wp==='mace'||wp==='waraxe',shaft=blunt||['lance','naginata','halberd'].includes(wp)
  for(const sign of wp==='lance'||wp==='waraxe'?[1,-1]:[1]){
   const start=shaft?.68:.26,reach=len*(1-start),thick=blunt?2.35:1.24
   const edge=u=>{
    if(wp==='waraxe')return plus3(hand,local3(basis,[0,18+20*u,sign>0?14:-10]),sz)
    if(wp==='mace')return plus3(hand,local3(basis,[9*cos(T*u),30,9*sin(T*u)]),sz)
    const p=plus3(hand,axis,sign*len*lerp(start,1,u))
    return ['katana','saber','naginata','twinblade'].includes(wp)?plus3(p,basis[2],(wp==='naginata'?6:3.5)*sz*u*u):p
   }
   const tip=edge(blunt?.52:.96)
   if(c.id===0){
    for(let i=0;i<3;i++)aura('flame',edge(.2+i*.35),clock/1.5+i*.37,(blunt?33:27)*sz,.95)
   }else if(c.id===1){
    aura('sun',tip,clock*.66,35*sz,.85,c.hue,clock)
    aura('snow',edge(.66),clock*.61,47*sz,.83)
   }else if(c.id===2){
    const at=edge(.5),a=project(...edge(.1)),b=project(...tip)
    aura('shield',at,clock*.91,58*sz,.82,c.hue,atan2(b.y-a.y,b.x-a.x),.41)
    aura('stars',tip,clock,43*sz,.79,c.hue)
   }else if(c.id===3){
    aura('zap',edge(.7),clock*1.72,46*sz,.94,-.36)
    aura('charge',tip,clock,38*sz,.87,-2.07)
   }else{
    aura('grace',edge(.22),clock*.58,28*sz,.89,c.hue)
    aura('stars',tip,clock*.82,47*sz,.89,c.hue)
   }
   part('flare',edge(.5),basis,thick,3.5,c.hue,1.32,.14,reach/(20*thick),2)
   for(const side of [-1,1]){
    const bevel=plus3(edge(.5),basis[0],side*1.46*sz)
    part('spark',bevel,basis,1.58,4,c.hue,1.27,.44,reach/31,1)
   }
   for(let j=0;j<5;j++){
    const u=(j+.4)/5,v=now*5+j*2.4,p=edge(u),r=blunt?7:3
    const radial=plus3(mult3(basis[0],cos(v)),basis[2],sin(v))
    if(c.id===0){
     const ember=(now*1.73+j*.39)%1
     lightRay(plus3(p,[sin(v)*3,cos(v)*2,ember*19]),[.14,0,1],1.15,5,0,1-ember)
    }else{
     const at=plus3(p,radial,r)
     lightRay(at,axis,1.35,reach*.44,c.hue,1)
     if(c.id===1&&j%2===0)part('crystal',at,along3(radial),.27,11,0,1.3)
     if(c.id===3)lightRay(at,plus3(axis,radial,.89),1.26,reach*.51,c.hue,.88)
    }
   }
  }
 }
}
