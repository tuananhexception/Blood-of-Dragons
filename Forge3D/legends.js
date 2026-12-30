// Each projectile is born at a fixed combat tick. The hand, not the camera, is the emitter.
let magic=[]
// Speed, reach, half-width, damage and colour. Auto-aim uses the same range.
const spellStats={
 0:[510,420,11,109,0],2:[420,320,10,54,1.31],4:[690,480,15,65,.84],
 5:[388,370,14,47,-2.6],6:[452,366,56,93,0],7:[289,283,18,132,0],8:[264,460,27,175,0]
}
function releaseMagic(a){
 const kind=Number(a.act.slice(6)),palm=kind===7
 const hand=sockets(a,bodyFrame(a)).hold[0].hand
 burstAt('stars',hand,kind>=7?105:65,.46,spellTint[kind],.93,.04)
 cue(kind===8?'dragon':kind===1||kind===3?'charm':'gale')
 if(kind===1){
  a.hp=min(a.maxHP,a.hp+ceil(a.maxHP*.24));magic.push({bloom:true,t:0,life:4.01})
  effect('heal',a,1.12,0,1.43);return
 }
 if(kind===3||palm)a.ward=max(a.ward||0,palm?3:8)
 if(kind===3)return
 const [speed,range,width,power,hue]=spellStats[kind]
 let fan=kind===2?2:kind===5?1:0
 for(let i=-fan;i<=fan;i++){
  const d=a.d+i*.235,dir=[cos(d),sin(d),0],at=plus3(hand,dir,4)
  magic.push({kind,palm,d,dir,speed,width,power,hue:hue+i*.52,x:at[0],y:at[1],z:at[2],t:0,life:range/speed,spent:new Set()})
 }

}
function stepMagic(){
 for(let i=auraBursts.length-1;i>=0;i--){
  const b=auraBursts[i]
  if(clock-b.born>=b.life)auraBursts.splice(i,1)
 }
 for(const p of magic){
  p.t+=dt
  if(p.arc)continue
  if(p.bloom){
   if(floor(p.t)>floor(p.t-dt)&&hero.hp>0)hero.hp=min(hero.maxHP,hero.hp+round(hero.maxHP*.03))
   continue
  }
  move(p,p.d,p.speed)
  if(clearance(p.x,p.y)<0||blockBolt(p)){
   p.t=p.life;impactAura(p,p);effect('hit-spark',p,.84,p.d,2.5,21);continue
  }
  for(const e of mobs){
   if(e.entry||!e.hp||e.inv>0||p.spent.has(e))continue
   const dx=e.x-p.x,dy=e.y-p.y,side=abs(dy*p.dir[0]-dx*p.dir[1]),ahead=dx*p.dir[0]+dy*p.dir[1]
   const size=magicScale(p)
   if(side>10+size*p.width||ahead< -26||ahead>15+(p.palm?0:17*size)||blocked(p,e))continue
   p.spent.add(e);impactAura(p,e);damageEnemy(e,p.power,p.d,p.palm?455:175,true)
   effect('hit-spark',e,.74,p.d,2.5,22);shake=p.palm?4:1.6
   if(p.kind===5){e.burn=10;e.burnAt=clock+.21}
   if(p.palm)effect('ground-slam',e,.51,0,3.3)
   if(p.kind===8){effect('ground-slam',e,.48,0,3);shake=4}
   cue(p.kind===8?'crush':'hit',.63)
  }
 }
 magic=magic.filter(p=>p.t<p.life)
}
function magicScale(p){return (p.palm?1.46:1.16)*min(1,.21+p.t*5.1,(p.life-p.t)*6)}
function drawMagic(){
 castAuras()
 for(const p of magic){
  let t=p.t,u=t/p.life
  if(p.arc){drawArc(p);continue}
  if(p.kind===8){drawDragon(p);continue}
  if(p.kind===9){
   const s=.51*magicScale(p),b=handle(PI/2-p.d,0,.29*sin(t*12))
   const at=[p.x,p.y,lerp(p.z,21,min(1,t*6))]
   boltTrail(at,p,108*s,1.89)
   part('moonWave',at,b,s,6,-.48,1.21)
   for(let i=-3;i<=3;i++)lightRay(plus3(at,local3(b,[i*8,-14-i*i,0])),p.dir,1.56,32,1.9,.7)
   continue
  }
  if(p.bloom){
   const center=[hero.x,hero.y,1+hero.z],open=min(1,t*2.7),s=open*min(1,(1-u)*3.2)
   aura('grace',center,t/3,94,.85*s,1.38)
   aura('seal',center,t/4,137,.79*s,-.98,0,clamp(cam.st/.3,.68,1.65))
   for(let ring=0;ring<2;ring++)for(let j=0;j<9;j++){
    let a=t*(ring?-.75:.55)+j*T/9+ring*.34,axis=handle(a,1.24-open*(ring?.72:1.19)+.08*sin(t*6+j))
    const root=plus3(center,[sin(a),cos(a),.08],s*(ring?8:15)),size=s*(ring?1.02:1.21)
    part('petal',plus3(root,axis[1],15*size),axis,size,1,ring?-.32:0,1.22)
   }
   halo(center,51*s,2.1,1.67,s)
   for(let j=0;j<21;j++){
    let a=j*2.4+t,r=36+6*sin(j),h=(t*53+j*7)%76
    lightRay(plus3(center,[cos(a)*r,sin(a)*r,h]),[0,0,1],1.8,13,1.69,(1-h/76)*s)
   }
   continue
  }
  const size=magicScale(p),basis=handle(PI/2-p.d,0,p.palm?0:.26*sin(t*6)),at=[p.x,p.y,lerp(p.z,p.palm?34:28,min(1,t*5))]
  if(p.kind<6){
   if(p.kind!==5)part('comet',at,basis,size,5,p.hue,1.36)
   else aura('sun',at,t,40*size,.94,-.24,t*4)
   boltTrail(at,p,(p.kind===5?113:72)*size,p.kind===2?p.hue:p.kind===5?0:spellTint[p.kind])
   if(p.kind===4){
    let last=at
    for(let j=1;j<9;j++){
     let next=plus3(at,local3(basis,[7*sin(j*3.8+t*47),-j*9,6*cos(j*4+t*32)])),v=plus3(next,last,-1)
     lightRay(mix3(next,last,.5),v,2.9,hypot(...v),-1.33,1);last=next
    }
   }
   for(let j=0;j<6;j++){
    const a=j*T/6+t*11,tail=plus3(at,local3(basis,[cos(a)*5,-19,sin(a)*5]),size)
    lightRay(tail,p.dir,1.5,42*size,p.hue+2.58,.85)
   }
   continue
  }
  if(p.palm){
   aura('sun',at,t*.62,151*size,.91,-1.15,-t*.55,1,24*size)
   aura('shield',at,t,86*size,.94,-.27,t*1.25,1,22*size)
   for(let i=0;i<6;i++){
    const a=i*T/6+t*2.3
    const gem=plus3(at,local3(basis,[cos(a)*32,-4,sin(a)*32]),size)
    aura('sun',gem,t+i*.14,27*size,.9,i%2?-1.31:0,a)
   }
  }else boltTrail(at,p,108*size,2.34)
  if(!p.palm)part('moonWave',at,handle(PI/2-p.d,0,-.51),size,6,.76,1.1)
  part(p.palm?'buddha':'moonWave',at,basis,size,p.palm?23:6,0,p.palm?.91:1.16)
  for(let i=0;i<22;i++){
   const a=i*T/22,v=sin(a),w=cos(a),len=15+23*(1+sin(t*19+i*7))
   const offset=p.palm?[v*24,0,w*24]:[v*53,9-39*v*v,w*3]
   const pos=plus3(at,local3(basis,offset),size)
   if(p.palm)lightRay(pos,local3(basis,[w,0,-v]),1.61,12*size,0,.94)
   lightRay(plus3(pos,p.dir,-len*.5),p.dir,1.78,len,p.palm?-.85:2.79,.77*min(1,size))
  }
 }
}

// Sample the same helix in world space at successively older flight distances.
// Growing from the palm prevents the tail spawning behind the caster.
function drawDragon(p){
 const s=min(1,.2+p.t*4.5,(p.life-p.t)*5),dist=p.t*p.speed
 const axis=handle(PI/2-p.d,0),root=[p.x,p.y,p.z]
 function spine(back){
  const age=max(0,dist-back),open=min(1,age/65),phase=age*.055-p.t*5
  const radius=open*(22+min(1,back/39)*9)
  return plus3(root,local3(axis,[radius*sin(phase),-back,open*(39+12*max(0,1-back/84)-p.z)+.72*radius*cos(phase)]))
 }
 const head=spine(0),dir=normal3(plus3(head,spine(6),-1))
 const facing=along3(mix3(p.dir,dir,.74))
 if(!Number.isFinite(s)||s<.01)return
 part('longHead',head,facing,s*1.22,12,0,.96)
 const orb=plus3(head,facing[1],37*s)
 aura('sun',orb,p.t*.73,85*s,.93,2.26,-p.t)
 aura('pearl',orb,p.t*.71,54*s,.98,2.21)
 aura('sun',head,p.t*.35,96*s,.49,1.94,p.t,1,19*s)
 const length=min(155,dist),step=lightMode?5:4
 let prev=head
 for(let j=step;j<=length;j+=step){
  const at=spine(j),v=plus3(prev,at,-1),b=along3(v),u=j/155
  const scale=s*(1.11-.5*u*u)*min(1,.21+(dist-j)/26)
  part('longScale',at,b,scale,12,0,.98,1,max(1,hypot(...v)/(8*scale)))
  if(j%20===0){
   const a=p.t*6+j*.12
   const pt=plus3(at,local3(b,[18*cos(a),0,18*sin(a)]),scale)
   aura('sun',pt,p.t+j*.01,40*scale,.91,j%40?1.88:.08,a)
   aura('stars',at,.19+.55*u,95*scale,.93,2.21,a)
  }
  if(j===40||j===100)for(const side of [-1,1]){
   const foot=handle(.31*sin(p.t*12+side+j),-.29).map(a=>local3(b,a))
   foot[0]=mult3(foot[0],side)
   part('longClaw',at,foot,scale*1.34,12,0,1.17)
  }
  if(j%2===0){
   part('flare',at,b,3.7*scale,3.5,.15,1.16,.024,.48,2)
   lightRay(plus3(at,b[2],13*scale),b[1],1.35,18*scale,.27,.94)
  }
  if(j+step>length&&length>115)part('longTail',at,b,s*.86*min(1,(length-115)/30),12,0,1.21)
  prev=at
 }
 for(let j=0;j<12;j++){
  const a=j*T/12+p.t*6
  const pt=plus3(head,local3(facing,[22*cos(a),-21,22*sin(a)]),s)
  lightRay(pt,p.dir,1.8,26*s,.22,.86)
 }
}
