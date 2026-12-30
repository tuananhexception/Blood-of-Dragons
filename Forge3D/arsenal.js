// The equipped weapon is latched when an action starts. Only the town inventory changes the loadout.
// Slow the action clock, so impacts, moving grips, traces and recovery stay synchronized.
function attackTempo(n){
 if(cuts[n])return .83
 if(['jump','dash','counter','dive','flip','rush','chase'].includes(n))return 1
 if(forms[n])return forms[n].school?1:.92
 if(['bolt','twin','scatter'].includes(n))return .86
 return ['heavy','quakeAxe','chop','pike','crusher'].includes(n)?.73:.77
}
const arms=[
 {get name(){return bag.curved?'Thanh Đao':'Thanh Kiếm'},skill:'Bổ dọc',style:'Chém liên hoàn',id:'',chain:['cut','cross','wheel'],heavy:'heavy',cost:22},
 {name:'Thiết Chùy',skill:'Khai Sơn',style:'Phá thế • Hất tung',id:'axe',chain:['hew','lift','chop'],heavy:'quakeAxe',cost:32},
 {name:'Song Nỗ',skill:'Tán Tiễn',style:'Bắn xuyên • Giãn cách',id:'bow',chain:['bolt','bolt','twin'],heavy:'scatter',cost:25},
 {name:'Thiết Thương',skill:'Đột Kích',style:'Quét rộng • Đâm xa',id:'spear',chain:['jab','swing','jab2'],heavy:'pike',cost:24},
 {name:'Song Đao',skill:'Hỏa Luân',style:'Đánh nhanh • Thiêu đốt',id:'dual',chain:['slice','back','flurry'],heavy:'fireSpin',cost:29},
 {name:'Tay không',skill:'Phá quyền',style:'Liên hoàn quyền',id:'',chain:['punch','hook','palm'],heavy:'crusher',cost:18}
]
// Duration, first impact, radius, half angle, damage and impulse.
Object.assign(moves,{
 punch:[.24,.081,43,1.63,18,39],hook:[.265,.105,46,1.88,21,55],palm:[.38,.166,52,1.95,29,145],crusher:[.54,.245,58,2.18,44,246],
 hew:[.58,.327,78,1.9,51,134],lift:[.51,.24,80,1.8,44,94],chop:[.66,.33,86,2,66,214],
 quakeAxe:[1.09,.61,108,2.1,135,420],
 bolt:[.34,.13,0,0,23,0],twin:[.44,.145,0,0,31,0],scatter:[.74,.26,0,0,42,0],
 jab:[.36,.14,106,.64,30,105],swing:[.42,.19,91,PI,29,130],jab2:[.46,.21,122,.91,43,230],pike:[.61,.29,130,.8,68,305],
 slice:[.22,.08,54,1.9,16,44],back:[.23,.09,58,2.42,17,47],flurry:[.35,.13,64,PI,28,97],fireSpin:[.77,.19,86,PI,26,48]
})
const attackPoses={
 punch:['guard','twist','hit','hit','guard'],hook:['guard','lock','hit','cut','guard'],palm:['low','coil','hit','end','guard'],crusher:['coil','low','strike','cleave','guard'],
 hew:['load','swing','fall','crash','haul'],lift:['haul','heave','fall','toss','toss'],chop:['load','fall','strike','crash','haul'],
 quakeAxe:['load','swing','strike','crash','haul'],
 bolt:['sight','sight','sight','recoil','sight'],twin:['coilbow','sight','sight','recoil','spread'],scatter:['coilbow','spread','sight','recoil','spread'],
 jab:['pin','ready','reach','reach','pin'],swing:['pin','wheelA','wheelB','wheelC','pin'],jab2:['wheelC','pin','reach','reach','ready'],pike:['pin','ready','reach','reach','wheelA'],
 slice:['dualwind','dualcut','dualhit','dualend','duallow'],back:['dualend','dualhit','dualcut','dualwind','duallow'],
 flurry:['dualwind','dualhit','dualcut','dualend','duallow'],fireSpin:['duallow','dualwind','dualhit','dualcut','dualend']
}
const variations=[
 {},
 {wind:'load',hit:'strike',cut:'heave',end:'haul',draw:'load',unfold:'fall',cleave:'crash',drag:'haul',tuck:'fly',whip:'fall',skim:'haul',pierce:'strike',coil:'load'},
 {wind:'spread',hit:'sight',cut:'recoil',end:'spread',draw:'spring',unfold:'sight',cleave:'coilbow',drag:'spread',tuck:'roll',whip:'recoil',skim:'coilbow',pierce:'sight',coil:'coilbow'},
 {wind:'pin',hit:'reach',cut:'wheelA',end:'wheelC',draw:'vault',unfold:'ready',cleave:'reach',drag:'wheelA',tuck:'vault',whip:'wheelB',skim:'pin',pierce:'reach',coil:'pin'},
 {wind:'dualwind',hit:'dualhit',cut:'dualcut',end:'dualend',draw:'dualraise',unfold:'dualhit',cleave:'dualslam',drag:'duallow',tuck:'dualtuck',whip:'dualcut',skim:'duallow',pierce:'dualhit',coil:'dualwind'},{}
]
function armedFrame(a,p,pitch,d){
 let id=a.act?a.weapon??selected:selected
 if(cuts[a.act])return cutFrame(a,d)
 if(attackPoses[a.act]){
  let [dur,hit]=moves[a.act],t=a.t
  p=attackPoses[a.act][t<hit*.54?0:t<hit*.86?1:t<hit?2:t<hit+(dur-hit)*.65?3:4]
  if(['flurry','swing','fireSpin'].includes(a.act))d+=T*(a.act==='fireSpin'?2:1)*clamp((t-.04)/(dur-.1),0,1)
 }else if(!forms[a.act]||a.act==='storm'){
  if(id){
   if(['idle','left','right','mid','mid2','guard','jump','low','hurt'].includes(p))p=arms[id].id+p
   else p=variations[id][p]||p
   if(p!=='dualtuck')pitch=0
  }
 }
 return [p,pitch,d]
}
function charge(a,cost){
 if(!practice&&a.energy<cost){if(!a.gasp){note('HẾT THỂ LỰC',.44);a.gasp=true}return false}
 a.energy=max(0,a.energy-cost);a.rest=.41;return true
}
function fireCrossbow(a,n,count){
 let tips=muzzles(a)
 let fan=n==='scatter',num=fan?7:n==='twin'?3:1
 for(let i=0;i<num;i++){
  let d=a.d+(i-(num-1)/2)*(fan?.27:.17)
  arrows.push({friendly:true,basic:true,muzzle:tips[(i+count)%tips.length],x:a.x+10*cos(d),y:a.y+10*sin(d),z:18+a.z,d,t:0,spent:new Set(),power:moves[n][4]})
 }
 charmStrike(a);cue('bolt')
 if(fan&&!count)push(a,a.d,-243)
}
function processWeapon(a,n){
 let [dur,hit]=moves[n]
 const cut=cuts[n]
 if(cut){
  if(a.t<hit)move(a,a.d,cut.advance*attackTempo(n)/hit)
  if(cut.lift&&!riding)leap(a,0,hit+.04,cut.lift)
  if(a.t>=cut.times[a.fired])strike(a,a.fired++)
  return
 }
 if(a.weapon===5&&a.t<=hit)move(a,a.d,n==='crusher'?145:93)
 if(n==='pike'&&a.t>.12&&a.t<.33)move(a,a.d,359)
 if(['hew','lift','chop','slice','back','jab','jab2'].includes(n)&&a.t<hit)move(a,a.d,52)
 let count=n==='fireSpin'?3:n==='scatter'?2:1
 if(a.fired<count&&a.t>=hit+a.fired*.184)strike(a,a.fired++)
}
const demoSlots=[0,1,2,3,4,5,15,16,17,18,19,20]
function equipSlot(i){
 if(!studio)return steer(i)
 studio.item=demoSlots[i]
 bag.curved=studio.item===5
 chooseSkill(equipped().weapon)
 demoLoop(studio.mode)
}
