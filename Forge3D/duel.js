// Boss telegraphs and hit tests share their ground-space shape and locked target.
const threats={
 volleyBoss:{name:'Xuyên vân',shape:'arc',reach:256,arc:.39,wind:.89,recover:.68,power:53},
 cleaver:{name:'Hoành trảm',shape:'arc',reach:89,arc:1.92,wind:.61,recover:.56,power:43},
 piercer:{name:'Xuyên tâm',shape:'lane',reach:183,width:23,wind:.72,recover:.56,power:52},
 maul:{name:'Địa chấn',shape:'circle',reach:84,wind:1.08,recover:.89,power:69,breaks:true},
 reverse:{name:'Hồi đao',shape:'arc',reach:93,arc:2.59,wind:.47,recover:.63,power:38},
 eclipse:{name:'Lôi phạt',shape:'target',reach:59,wind:1.16,recover:.79,power:63,breaks:true}
}
for(let [id,s] of Object.entries(threats))moves[id]=[s.wind+s.recover,s.wind]
const bossMoves={m:'maul',c:'cleaver',p:'piercer',r:'reverse',e:'eclipse',v:'volleyBoss'}
let arena=false,checkpoint=null
function enterDuel(){
 let boss=enlist(man(0,0,'lord',levels[level][3],PI/2),0)
 Object.assign(boss,{phase:1,index:0,lv:current().lv+2,artCD:2.15,wait:.41,stagger:0,poise:100})
 mobs=[boss];arrows=[];fallen=[];fx=[];loot=[];wave=bossWave();timer=0
 hero.hp=min(hero.maxHP,hero.hp+40);hero.energy=100
 if(!arena)checkpoint={level,kills,streak}
 note(levels[level][1].toUpperCase()+'  •  QUYẾT ĐẤU',1)
 sfx(144,56,.58,.14,'sawtooth')
}
function windup(b,n){
 cast(b,n,aim(b,hero))
 b.origin={x:b.x,y:b.y};b.target={x:hero.x,y:hero.y}
 b.locked=false
 b.rate=zones[region].rate*1.13+(b.phase===3?.2:b.phase===2?.12:0)
 sfx(threats[n].breaks?132:240,threats[n].breaks?67:440,.34,.09)
}
function bossTurn(b){
 b.stagger=max(0,b.stagger-dt)
 if(b.hurt>0||b.stagger>0)return
 if(b.phase===1&&b.hp<=b.maxHP*.5&&!b.act){
  b.phase=2;b.index=0;b.wait=.6;b.poise=100
  note('GIAI ĐOẠN II   •   CUỒNG NỘ',.8);effect('fire-ring',b,.88,0,3.1);sfx(96,364,.51,.16)
 }
 if(b.phase===2&&region>=5&&b.hp<=b.maxHP*.24&&!b.act){
  b.phase=3;b.index=0;b.wait=.49;b.poise=100
  effect('fire-ring',b,1,0,3);note(zones[region].boss.toUpperCase()+'  •  TỬ CHIẾN',.9);sfx(198,43,.65)
 }
 b.artCD-=dt
 if(!b.act){
  if(b.artCD<=0&&b.wait<=0&&distance(hero,b)<315&&sightLine(b)){
   summonArt(b);b.artCD=7.6-region*.27-b.phase*.54;b.wait=1.05;b.walking=false
   return
  }
  let d=aim(b,hero),r=distance(b,hero)
  b.wait-=dt;b.d=d;b.walking=false
  if(!sightLine(b)||r>310){
   chase(b,b.covered?b.pathDir:d,159+region*6);return
  }
  let z=zones[region],list=b.phase===3?z.p2+'vrem':b.phase===2?z.p2:z.p1,n=bossMoves[list[b.index%list.length]]
  if(r>117&&n!=='eclipse'&&n!=='volleyBoss')n=region>=4&&r>174?'eclipse':'piercer'
  if(hero.guard&&r<90&&b.index%2===1)n='maul'
  if(hero.act&&hero.t>moves[hero.act][1]&&r<79&&b.phase>1&&b.index%3===0)n='reverse'
  if(hero.energy<24&&r>99&&r<168)n='piercer'
  if(b.wait<=0&&(n==='eclipse'||r<threats[n].reach-13)){
   b.index++;windup(b,n);return
  }
  if(r>47||b.wait>.15){
   move(b,d+(r<62?1.8:.08)*(b.index%2?1:-1),85+region*4+10*b.phase)
   b.walking=true;b.step+=dt*11
  }
  return
 }
 let s=threats[b.act]
 b.t+=dt*b.rate
 let u=b.t/s.wind
 if(u<.59){b.d=aim(b,hero);b.target={x:hero.x,y:hero.y}}
 if(!b.locked&&u>=.59){b.locked=true;sfx(s.breaks?420:690,113,.16,.069)}
 if(s.shape==='lane'&&u>.83&&u<=1){
  let f=clamp((u-.83)/.17,0,1)
  b.x=b.origin.x+cos(b.d)*f*136;b.y=b.origin.y+sin(b.d)*f*136
 }
 if(s.shape==='target'){
  let f=clamp((u-.48)/.52,0,1)
  b.x=lerp(b.origin.x,b.target.x,f);b.y=lerp(b.origin.y,b.target.y,f);b.z=59*sin(PI*f)
 }
 if(u>=1&&!b.fired){b.fired=1;bossImpact(b,s)}
 if(!b.act)return
 let chain=b.phase>=2&&['cleaver','piercer'].includes(b.act)
 if(b.t>=s.wind+(chain?.19:s.recover)){
  b.act='';b.wait=chain?.01:.21-.045*level;b.z=0;b.walking=false
 }
}
function inDanger(b,s,p){
 let center=s.shape==='target'?b.target:b.origin,d=aim(center,p)-b.d,r=distance(center,p)
 if(s.shape==='lane')return r*cos(d)>=-4&&r*cos(d)<=s.reach&&abs(r*sin(d))<=s.width
 return r<=s.reach&&(s.shape!=='arc'||cos(d)>=cos(s.arc))
}
function staggerBoss(b,duration){
 b.act='';b.z=0;b.hurt=b.stagger=duration;b.wait=.12;b.poise=100
 effect('parry',b,.74,0,2,24);sfx(910,115,.3,.13);note('VỠ THẾ   •   PHẢN CÔNG',.8)
}
function bossImpact(b,s){
 let spot=s.shape==='target'?b.target:b.origin
 if(b.act==='volleyBoss'){for(let i=-3;i<=3;i++)artFx({...b,d:b.d+i*.121},'thrust',240)}
 else if(s.breaks)effect('ground-slam',spot,s.reach/95,0,2.6)
 else if(s.shape==='lane')artFx({...b.origin,d:b.d,z:0},'thrust',176)
 else artFx(b,'sword-slash',92)
 shake=s.breaks?4:2.2;sfx(128,32,.27,.13,'sawtooth')
 if(!inDanger(b,s,hero)||blocked(b,hero))return
 if(hero.inv>0){
  if(hero.act==='dash'){hero.rage=min(100,hero.rage+14);effect('parry',hero,.5,0,2.6);note('NÉ CHUẨN',.44)}
  return
 }
 let d=aim(b,hero)
 if(!s.breaks&&hero.guard&&hero.parry>0){
  staggerBoss(b,.85);hero.rage=min(100,hero.rage+23);cast(hero,'counter',d+PI);hero.inv=.49;hitStop=.09;return
 }
 let power=round(s.power*(1.05+region*.162))+(b.phase===3?17:b.phase===2?9:0)
 if(hero.guard&&!s.breaks&&hero.energy>=41){
  charge(hero,41);hero.hp=max(0,hero.hp-6);push(hero,d,165);effect('parry',hero,.69,0,2.1,17);hero.inv=.25
  note('ĐỠ ĐÒN   −6',.39);return
 }
 if(hero.guard)hero.energy=0
 hero.act='';hero.guard=false;hero.hurt=.31;hero.flash=.14;hero.inv=.54;hero.z=0
 hero.hp=max(0,hero.hp-suffer(power));hero.rage=min(100,hero.rage+power*.43);hero.rest=.5
 push(hero,d,s.breaks?334:198);effect('hit-spark',hero,.93,d,1.8,20)
 hitStop=.086;shake=5.1;sfx(126,28,.31,.19,'square');note('−'+suffer(power)+' HP',.5)
}
