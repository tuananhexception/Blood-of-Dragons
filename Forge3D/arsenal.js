// The equipped weapon is latched when an action starts. Q/E only affects the next action.
const arms=[
 {get name(){return bag.curved?'Thanh Đao':'Thanh Kiếm'},skill:'Bổ dọc',style:'Chém liên hoàn',id:'',chain:['cut','cross','wheel'],heavy:'heavy',cost:22},
 {name:'Thiết Chùy',skill:'Khai Sơn',style:'Phá thế • Hất tung',id:'axe',chain:['hew','lift','chop'],heavy:'quakeAxe',cost:32},
 {name:'Song Nỗ',skill:'Tán Tiễn',style:'Bắn xuyên • Giãn cách',id:'bow',chain:['bolt','bolt','twin'],heavy:'scatter',cost:25},
 {name:'Thiết Thương',skill:'Đột Kích',style:'Quét rộng • Đâm xa',id:'spear',chain:['jab','swing','jab2'],heavy:'pike',cost:24},
 {name:'Song Đao',skill:'Hỏa Luân',style:'Đánh nhanh • Thiêu đốt',id:'dual',chain:['slice','back','flurry'],heavy:'fireSpin',cost:29}
]
// Duration, first impact, radius, half angle, damage and impulse.
Object.assign(moves,{
 hew:[.58,.327,78,1.9,51,134],lift:[.51,.24,80,1.8,44,94],chop:[.66,.33,86,2,66,214],
 quakeAxe:[1.09,.61,108,2.1,135,420],
 bolt:[.34,.13,0,0,23,0],twin:[.44,.145,0,0,31,0],scatter:[.74,.26,0,0,42,0],
 jab:[.36,.14,106,.64,30,105],swing:[.42,.19,91,PI,29,130],jab2:[.46,.21,122,.91,43,230],pike:[.61,.29,130,.8,68,305],
 slice:[.22,.08,54,1.9,16,44],back:[.23,.09,58,2.42,17,47],flurry:[.35,.13,64,PI,28,97],fireSpin:[.77,.19,86,PI,26,48]
})
const attackPoses={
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
 {wind:'dualwind',hit:'dualhit',cut:'dualcut',end:'dualend',draw:'dualraise',unfold:'dualhit',cleave:'dualslam',drag:'duallow',tuck:'dualtuck',whip:'dualcut',skim:'duallow',pierce:'dualhit',coil:'dualwind'}
]
function armedFrame(a,p,pitch,d){
 let id=a.act?a.weapon??selected:selected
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
 sfx(904,91,.14,.084,'sawtooth')
 if(fan&&!count)push(a,a.d,-243)
}
function processWeapon(a,n){
 let [dur,hit]=moves[n]
 if(n==='pike'&&a.t>.12&&a.t<.33)move(a,a.d,359)
 if(['hew','lift','chop','slice','back','jab','jab2'].includes(n)&&a.t<hit)move(a,a.d,52)
 let count=n==='fireSpin'?3:n==='scatter'?2:1
 if(a.fired<count&&a.t>=hit+a.fired*.184)strike(a,a.fired++)
}
function equipSlot(i){
 if(i===0&&selected===0){
  bag.curved=!bag.curved;note(arms[0].name.toUpperCase(),.55);persist()
 }else steer(i)
 if(studio)demoLoop(studio.mode)
}
