const PI=Math.PI,T=2*PI,S=.75,dt=1/120
const {sin,cos,atan2,hypot,abs,min,max,round,floor,ceil}=Math
const clamp=(a,l,r)=>max(l,min(a,r)),lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a)
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y),aim=(a,b)=>atan2(b.y-a.y,b.x-a.x)
const levels=[null,null,['Đông Lan Loạn','Triệu Vận',220,1960]]
const Y=()=>0
const moves={
 cut:[.32,.114,70,2.08,24,96],cross:[.31,.106,73,2.14,27,120],wheel:[.49,.16,84,PI,37,268],
 heavy:[.72,.37,86,1.67,60,315],dash:[.23,1,0,0,0,0],rush:[.31,.114,75,2.22,30,105],
 chase:[.39,.113,74,1.9,39,285],jump:[.61,1,0,0,0,0],flip:[.79,.523,79,2.42,51,310],
 dive:[.63,.311,94,PI,62,336],
 counter:[.42,.108,80,PI,55,339],shot:[1.18,.67,0,0,0,0],thrust:[.89,.48,49,.85,11,83],breach:[1.26,.71,92,.78,22,215]
}
let arrows,hero,mobs,fallen,fx,loot,game,level,cleared,kills,spawned,wave,timer,combo,comboTime,hitStop,shake,stamp,clock,keys={},pending={},notice,ttl,streak,travel,started
let audio,muted=false
function wake(){if(!muted&&window.AudioContext){audio??=new AudioContext();audio.resume()}}
function sfx(a,b,d=.13,volume=.065,type='triangle'){
 if(!audio||muted)return
 let t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain()
 o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d)
 v.gain.setValueAtTime(volume,t);v.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(v);v.connect(audio.destination);o.start();o.stop(t+d)
}
function note(str,t=1.45){notice=str;ttl=t}
function effect(n,a,s=1,dir=0,speed=1,h=0){
 fx.push({n,x:a.x,y:a.y,z:h,s,dir,t:0,speed})
}
function man(x,y,r,hp,d){
 return {x,y,r,hp,maxHP:hp,d,t:0,walking:false,step:0,act:'',z:0,vx:0,vy:0,hurt:0,flash:0,inv:0,guard:false,wait:rand(.48,1.82),bias:rand(-1,1),history:[]}
}
function init(){
 checkpoint=null;arena=false;level=0;game='go';started=false;hero=man(0,Y(0),'hero',200,1.96)
 Object.assign(hero,{rage:100,energy:100,rest:0,cool:0,seq:0,link:0,parry:0})
 keys={};pending={};arrows=[];mobs=[];fallen=[];fx=[];loot=[];cleared=false
 kills=wave=spawned=timer=combo=comboTime=hitStop=shake=clock=ttl=streak=travel=0
 acc=0;camera.zoom=1;camera.x=0;camera.y=hero.y-59
}
function cast(a,n,d=a.d){
 if(a===hero&&riding&&order.includes(n))n='cavalry'
 if(a===hero&&['heavy','hew','chop','quakeAxe','dive','cavalry'].includes(n))sfx(127,41,.32,.12,'triangle')
 if(a===hero){a.weapon=selected;a.curved=!!bag.curved}
 a.history=[];a.act=n;a.d=d;a.t=0;a.fired=0;a.originZ=a.z;a.contact=false;a.walking=a.guard=false
 if(n==='dash'){a.rammed=new Set();a.cool=.67;sfx(287,43,.2);a.inv=.22}
 if(forms[n])startArt(a)
 if(n==='flip'||n==='dive')a.inv=.24
 if(n==='jump')sfx(190,450,.17)
}
function push(a,d,p){a.vx=p*cos(d);a.vy=p*sin(d)}
function move(a,d,p){a.x+=p*cos(d)*dt;a.y+=p*sin(d)*dt}
function strike(a,count){
 let n=a.act,[dur,hit,range,arc,damage,kb]=moves[n]
 if(n==='breach')artFx(a,'thrust',98)
 if(n==='shot'){
  arrows.push({x:a.x,y:a.y,d:a.d,t:0,muzzle:muzzles(a)[0]})
  sfx(651,102,.13,.043)
  return
 }
 let good=a===hero,smash=['heavy','dive'].includes(n),spin=['storm','counter','wheel'].includes(n)
 let ultimate=forms[n]
 if(good&&['bolt','twin','scatter'].includes(n)){fireCrossbow(a,n,count);return}
 if(good&&a.weapon===2&&['flip','dive','rush','chase'].includes(n)){fireCrossbow(a,'scatter',0);return}
 if(ultimate){
  let [,radius,angle,power,force,visual]=ultimate.hits[count]
  range=radius;arc=angle;damage=power;kb=force
  smash=visual==='ground-slam'||visual==='heavy-cleave'
  artFx(a,visual,radius)
 }else if(attackPoses[n]){
  smash=['hew','chop','quakeAxe'].includes(n)
  spin=['fireSpin','swing','flurry'].includes(n)
  if(n==='fireSpin'&&!count)effect('fire-ring',a,.85,0,4.2)
  artFx(a,smash?'heavy-cleave':n==='lift'?'uppercut':n==='swing'?'spear-sweep':spin?'spin-slash':['jab','jab2','pike'].includes(n)?'thrust':'sword-slash',range)
 }else if(smash){
  let spot={x:a.x+cos(a.d)*(n==='heavy'?40:0),y:a.y+sin(a.d)*(n==='heavy'?40:0)}
  effect('ground-slam',spot,n==='heavy'?.57:.79,0,2.85)
 }else if(spin)effect('spin-slash',a,.96,0,1.72)
 else if(good)effect('sword-slash',a,.9,a.d,2.05,13)
 sfx(smash?115:365,40,.17,.08,smash?'sawtooth':'triangle')
 let hits=0
 for(let e of good?mobs:[hero]){
  if(e.hp<=0||e.inv>0)continue
  let d=aim(a,e)
  if(n==='pursuit'&&count>0){
   // Include bodies passed by the leading edge during the dash.
   const offset=distance(a,e)*cos(d-a.d)
   if(offset<-(count===1?43:64)||offset>range||abs(sin(d-a.d)*distance(a,e))>41)continue
   d=a.d
  }else if(distance(a,e)>range+6||cos(d-a.d)<cos(arc))continue
  if(!good&&(e.z>18||e.act==='dash'))continue
  if(!good&&e.guard){
   effect('parry',e,.55,0,2.2,14);sfx(980,320,.17)
   if(e.parry>0){cast(e,'counter',d+PI);e.inv=.46;note('PHẢN ĐÒN',.64);hitStop=.057}
   else {push(e,d,64);e.rage=min(100,e.rage+5)}
   continue
  }
  a.contact=true;hits++
  let boss=e.r==='lord'
  if(good){
   if(!boss&&((n==='quake'&&count===1)||n==='lift'||n==='quakeAxe')){e.vz=n==='lift'?118:256;e.z=3}
   if(n==='quake'&&count===2){e.vz=0;e.z=0}
   if(n==='fireSpin'){e.burn=3;e.burnAt=clock+.21}
   damageEnemy(e,damage,d,kb,ultimate)
  }else{
   e.hp=max(0,e.hp-suffer(a.elite?damage+8:damage));e.flash=.091
   e.hurt=.185;e.act='';e.t=0;e.z=0;push(e,d,kb)
   e.inv=.52;e.rage=min(100,e.rage+damage*.78);e.seq=0
  }
  if(hits<=7)effect('hit-spark',e,boss?.85:.58,d,1.65,e.z+18)
 }
 if(hits){
  if(good){
   burst(a.x+cos(a.d)*32,a.y+sin(a.d)*32,smash?43:13,smash?'impact':'spark')
   if(smash){
    effect('heavy-landing',{x:a.x+cos(a.d)*35,y:a.y+sin(a.d)*35},.94,0,2.35)
    sfx(89,23,.4,.32,'triangle')
   }
  }
  hitStop=smash?.119:spin?.055:.046;shake=smash?6:spin?2.8:1.9
  sfx(good?163:92,32,.19,.21,'square')
 }
}
function autoDir(){
 let e=null,r=selected===2?264:selected===3?155:110
 for(let x of mobs)if(x.hp>0&&distance(hero,x)<r){e=x;r=distance(hero,x)}
 return e?aim(hero,e):hero.d
}
function consume(k){let b=pending[k]>clock;pending[k]=0;return b}
function control(a){
 let x=+(!!(keys.KeyD||keys.ArrowRight))-(!!(keys.KeyA||keys.ArrowLeft))
 let y=+(!!(keys.KeyS||keys.ArrowDown))-(!!(keys.KeyW||keys.ArrowUp))
 x+=stick.x;y+=stick.y
 let wx=x*cos(yaw)-y*sin(yaw),wy=x*sin(yaw)+y*cos(yaw)
 x=wx;y=wy
 if(town&&!practice){townWalk(a,x,y);return}
 if(x||y||keys.KeyJ||pending.KeyK>clock||keys.KeyL||pending.Space>clock)moveGoal=targetMob=null
 if(targetMob&&(!targetMob.hp||!mobs.includes(targetMob)))targetMob=null
 let autoStrike=false
 if(targetMob){
  if(distance(a,targetMob)<[65,73,228,92,51][selected])autoStrike=true
  else{x=targetMob.x-a.x;y=targetMob.y-a.y}
 }else if(moveGoal){
  if(distance(moveGoal,a)<4)moveGoal=null
  else{x=moveGoal.x-a.x;y=moveGoal.y-a.y}
 }
 let d=targetMob?aim(a,targetMob):x||y?atan2(y,x):autoDir()
 let lock=keys.ShiftLeft||keys.ShiftRight
 let attackDir=(lock||stick.id!==null)&&mobs.length?aim(a,mobs.reduce((b,c)=>distance(a,c)<distance(a,b)?c:b)):d
 a.cool-=dt;a.link-=dt;a.parry-=dt;a.rest-=dt
 if(a.rest<=0&&!a.act&&a.hurt<=0)a.energy=min(100,a.energy+dt*(a.guard?10:39))
 if(a.energy>32)a.gasp=false
 let gear=arms[selected]
 if(a.hurt>0)return
 if(pending.KeyU>clock&&a.rage>=100&&!forms[a.act]&&a.z===0){
  consume('KeyU');cast(a,order[selected],attackDir);return
 }
 let j=autoStrike||keys.KeyJ||pending.KeyJ>clock,k=pending.KeyK>clock
 if(a.act==='dash'&&a.t>.045&&j){consume('KeyJ');cast(a,'rush',a.d);return}
 if(a.act==='jump'&&a.t>.083&&(k||j)){consume('KeyJ');consume('KeyK');cast(a,k?'dive':'flip',d);return}
 if(a.act){
  if(pending.Space>clock&&!forms[a.act]&&a.cool<=0&&a.t>moves[a.act][0]*.8&&a.z===0&&charge(a,23)){
   consume('Space');cast(a,'dash',d)
  }
  return
 }
 a.walking=false
 if(consume('KeyU')){
  note('CHƯA ĐỦ NỘ',.55)
 }
 if(consume('Space')&&a.cool<=0&&charge(a,23)){cast(a,'dash',d);return}
 if(consume('KeyI')&&charge(a,12)){cast(a,'jump',d);return}
 if(keys.KeyL||pending.KeyL>clock){
  if(!a.guard)a.parry=.17
  a.guard=true;a.d=d;return
 }
 a.guard=false
 if(consume('KeyK')&&charge(a,gear.cost)){cast(a,gear.heavy,attackDir);return}
 if(j&&charge(a,[7,11,8,8,5][selected])){
  consume('KeyJ')
  if(a.link<=0)a.seq=0
  cast(a,gear.chain[a.seq],attackDir)
  a.seq=(a.seq+1)%3;a.link=.85;return
 }
 if(x||y){a.d=lock?attackDir:d;move(a,d,speed());a.walking=true;a.step+=dt*13}
}
function ai(e){
 if(e.hurt>0||e.act)return
 e.wait-=dt
 let d=aim(e,hero),r=distance(e,hero)
 e.d=d;e.walking=false
 if(e.r==='bow'){
  if(r<225&&e.wait<=0){cast(e,'shot');e.wait=rand(.9,1.7)}
  else if(r>143){move(e,d,55);e.step+=dt*9;e.walking=true}
  return
 }
 let reach=e.elite?80:42
 if(r<reach&&e.wait<=0){
  if(mobs.filter(x=>x.act==='thrust'&&x.t<.55).length<4){
   cast(e,e.elite?'breach':'thrust');e.wait=rand(.48,1.38);return
  }
 }
 if(r>reach-9){move(e,d+e.bias*min(.53,r/140),54+wave*3+e.bias*12);e.step+=dt*10;e.walking=true}
 else if(r<22)move(e,d+PI,25)
}
function process(a){
 a.hurt-=dt;a.flash-=dt;a.inv-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vx*=.945;a.vy*=.945
 if(a.burn>0&&clock>=a.burnAt){
  a.burn--;a.burnAt=clock+.29;damageEnemy(a,8,a.d,0,true,true)
  effect('hit-spark',a,.39,0,2.6,16)
  if(!a.hp)return
 }
 if(a.r==='lord'){bossTurn(a);return}
 if(a===hero)control(a)
 else if(a.z>0||a.vz>0){
  a.vz-=648*dt;a.z=max(0,a.z+a.vz*dt);a.hurt=max(a.hurt,.1)
 }else if(!practice)ai(a)
 let n=a.act
 if(!n)return
 let [dur,hit]=moves[n]
 a.t+=dt
 let u=clamp(a.t/dur,0,1)
 if(n==='dash'){
  move(a,a.d,(riding?738:490)*(1-u*.73))
  if(riding)for(let e of mobs){
   if(!e.hp||a.rammed.has(e)||distance(a,e)>34)continue
   a.rammed.add(e);damageEnemy(e,bag.mount===2?35:24,a.d,216,true)
   effect('hit-spark',e,.51,a.d,2,14)
  }
 }
 if(n==='rush'||n==='chase')move(a,a.d,(n==='rush'?327:248)*max(0,1-u*1.65))
 if(n==='jump'){a.z=51*sin(PI*u);move(a,a.d,103)}
 if(n==='flip'||n==='dive'){
  let t=min(1,u/(n==='flip'?.75:.51))
  a.z=a.originZ*(1-t)+(n==='flip'?47:36)*sin(t*PI);if(t<1)move(a,a.d,142)
 }
 if(['heavy','cut','cross'].includes(n)&&a.t<hit+.03)move(a,a.d,68)
 if(attackPoses[n])processWeapon(a,n)
 else if(forms[n])perform(a)
 else if(!a.fired&&a.t>=hit)strike(a,a.fired++)
 if(n==='rush'&&a.t>.245&&a.contact)cast(a,'chase',autoDir())
 else if(u>=1){a.act='';a.z=0}
}
function limit(a){
 let townMap=town&&!practice,r=bounds()
 a.x=clamp(a.x,-r,r)
 a.y=clamp(a.y,-r,r)
 if(townMap)for(let e of dealers.slice(0,4)){
  let dx=a.x-e.x,dy=a.y-e.y+33
  if(abs(dx)<44&&abs(dy)<18){
   if(44-abs(dx)<18-abs(dy))a.x=e.x+Math.sign(dx||1)*44
   else a.y=e.y-33+Math.sign(dy||1)*18
  }
 }
}
function missiles(){
 for(let p of arrows){
  if(p.friendly){flyBolt(p);continue}
  move(p,p.d,211);p.t+=dt
  if(hero.inv>0||hero.z>14||distance(hero,p)>13)continue
  p.t=2
  if(hero.guard){
   sfx(938,270,.18);effect('parry',hero,.44,0,2.4,14);hero.rage=min(100,hero.rage+7)
  }else{
   hero.hp=max(0,hero.hp-suffer(14));hero.flash=.08;hero.inv=.45
   hero.rage=min(100,hero.rage+6)
   effect('hit-spark',hero,.54,p.d,1.7,18);sfx(120,51,.16,.1);shake=1.65
  }
 }
 arrows=arrows.filter(p=>p.t<(p.friendly?.76:1.38))
}
function tick(){
 if(hitStop>0){hitStop-=dt;return}
 particlesStep();pots-=dt;clock+=dt;ttl-=dt;comboTime-=dt;shake*=.89
 if(comboTime<0)combo=0
 for(let e of fx)e.t+=dt*e.speed
 fx=fx.filter(e=>e.t*30<FX[e.n].frames)
 for(let e of fallen){e.fall+=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=.96;e.vy*=.96}
 fallen=fallen.filter(e=>e.fall<.54)
 for(let e of loot)if(distance(hero,e)<24&&hero.hp<hero.maxHP){
  e.take=true;hero.hp=min(hero.maxHP,hero.hp+18);sfx(442,951,.22);note('+18 HP',.65)
 }
 loot=loot.filter(e=>!e.take)
 process(hero)
 if(riding&&hero.walking&&clock>=hoof){hoof=clock+.173;sfx(112,48,.07,.063,'square')}
 mobs=mobs.filter(e=>e.hp>0)
 for(let i=0;i<mobs.length;i++){
  let e=mobs[i];process(e)
  for(let j=-1;j<i;j++){
   let b=j<0?hero:mobs[j],r=distance(e,b),gap=j<0?23:21
   if(r<gap&&r>.01){
    let f=(gap-r)/r*(j<0?.45:.21)
    let x=(e.x-b.x)*f,y=(e.y-b.y)*f
    e.x+=x;e.y+=y;if(j>=0){b.x-=x;b.y-=y}
   }
  }
  limit(e)
 }
 missiles();limit(hero)
 traceMotion(hero)
 for(let m of mobs)if(m.r==="lord"||m.act)traceMotion(m)
 mobs=mobs.filter(e=>e.hp>0)
 if(practice){
  hero.rage=100;hero.energy=100
  if(hero.act||hero.walking)timer=0
  else if(mobs.length<10||mobs.some(e=>e.hp<90))timer+=dt
  if(timer>.78&&!studio)trainingLine()
  return
 }
 advance()
}
