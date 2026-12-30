// A weapon family determines the grip. The equipped item determines the move list.
const styles={},cuts={}
function fightingStyle(item=equipped()){
 return styles[item?.model]||arms[item?.weapon??selected]
}
function style(model,style,skill,cost,rows){
 const names=[]
 for(const [id,dur,hit,range,angle,power,push,fx,poses,advance,turn=0,repeat=[],lift=0] of rows){
  const times=[hit,...repeat],keys=poses.split(' ')
  names.push(id);moves[id]=[dur,hit,range,angle,power,push];attackPoses[id]=keys
  cuts[id]={times,fx,advance,turn,lift}
  // The same key times drive torso, wrist, trail and hit detection.
  const [a,b,c,d,e]=keys
  wristKeysForCut(id,[[0,a],[hit*.56,b],[hit,c],[hit+(dur-hit)*.4,d],[dur,e]],repeat)
 }
 styles[model]={style,skill,cost,heavy:names.pop(),chain:names}
}
const cutPoses={}
function wristKeysForCut(id,keys,repeat){
 if(repeat.length){
  const [a,b,c,d,e]=keys
  keys=[a,b,c]
  for(let time of repeat){keys.push([(keys.at(-1)[0]+time)/2,d[1]],[time,c[1]])}
  keys.push(e)
 }
 cutPoses[id]=keys
}
function cutFrame(a,d){
 const n=a.act,t=a.t,[dur,hit]=moves[n],{turn}=cuts[n]
 const p=poseAt(cutPoses[n],t)[0]
 const f=clamp((t-hit*.3)/(dur-hit*.45),0,1)
 d+=abs(turn)>=T?turn*f:turn*sin(T*f-PI/2)*sin(PI*t/dur)
 return [p,0,d]
}
style('saber','Đảo đao • Quét thấp','Hồi Phong',23,[
 ['crescent',.3,.12,74,2.32,23,60,'sword-slash','low skim hit lock end',16,.6],
 ['returnCut',.36,.16,78,2.61,32,86,'uppercut','drag end strike raise wind',9,-.7],
 ['turnCut',.49,.18,88,PI,22,78,'spin-slash','wind cut hit end low',20,-T,[.35]],
 ['windmill',.72,.24,91,PI,36,152,'spin-slash','skim whip hit lock low',41,T,[.5]]])
style('claymore','Trảm chéo • Bổ dọc','Phá Thành',31,[
 ['guardBreak',.49,.24,89,1.9,46,93,'heavy-cleave','guard raise hit drag low',17,.52],
 ['halfSword',.42,.19,102,.8,42,86,'thrust','low twist pierce lock guard',26],
 ['greatChop',.68,.39,97,2.1,69,286,'ground-slam','guard draw cleave drag low',14],
 ['siegebreak',.91,.54,118,PI,107,363,'ground-slam','coil draw slam cleave low',45,0,[],27]])
style('waraxe','Móc kéo • Xoáy rìu','Bạt Sơn',30,[
 ['hookAxe',.5,.27,84,1.48,39,-165,'heavy-cleave','axeidle fall haul heave axelow',14,.4],
 ['axeRise',.47,.21,77,2.26,43,73,'uppercut','crash haul heave toss load',9,-.66],
 ['axeOrbit',.62,.23,91,PI,32,118,'spin-slash','load maul2 strike axeguard axeidle',22,T,[.46]],
 ['axeSplit',.94,.37,105,2,54,111,'heavy-cleave','axeidle fly crash swing haul',36,.45,[.72],16]])
style('halberd','Quét móc • Phóng kích','Câu Liêm',25,[
 ['billSweep',.41,.17,107,2.37,31,65,'spear-sweep','pin wheelA reach wheelC ready',10,.72],
 ['billHook',.48,.23,120,1.14,39,-201,'thrust','ready vault reach pin spearlow',-6,-.36],
 ['billSmash',.59,.3,116,2,57,236,'heavy-cleave','pin vault reach wheelB pin',19],
 ['billCharge',.76,.22,135,1,42,154,'thrust','pin ready reach pin wheelA',66,0,[.48]]])
style('katana','Rút kiếm • Chém ngược','Yến Phản',24,[
 ['drawCut',.26,.116,74,1.79,26,53,'sword-slash','low coil hit end lock',26,.34],
 ['reverseDraw',.25,.094,71,2,21,69,'sword-slash','end lock hit cut low',5,-.56],
 ['risingDraw',.39,.178,84,1.74,36,187,'uppercut','skim whip strike raise guard',14,.45],
 ['swallow',.55,.147,88,1.86,37,83,'sword-slash','coil skim hit raise low',46,-.42,[.361],12]])
style('naginata','Vờn nguyệt • Đảo cán','Liên Trảm',26,[
 ['reedCut',.38,.14,105,2.65,28,61,'spear-sweep','wheelC ready reach wheelA pin',14,-.88],
 ['reedVault',.52,.25,97,PI,38,93,'spin-slash','pin vault wheelA wheelB wheelC',22,-T,[],15],
 ['reedRise',.48,.21,119,1.98,44,186,'uppercut','wheelC pin reach vault ready',25,.46],
 ['reedDance',.84,.19,112,PI,28,65,'spear-sweep','ready wheelC wheelA wheelB pin',27,2*T,[.41,.64]]])
style('sai','Khóa tay • Đâm đôi','Xuyên Giáp',21,[
 ['saiLeft',.193,.075,59,1.18,17,26,'thrust','dualidle dualcut dualhit dualend duallow',12],
 ['saiRight',.208,.083,61,1.33,19,32,'thrust','dualend dualend dualhit dualwind duallow',11,-.57],
 ['saiLock',.32,.14,65,1.94,28,-90,'sword-slash','dualwind dualcut dualhit dualraise duallow',7,.5],
 ['saiBarrage',.58,.11,74,1.43,23,49,'thrust','duallow dualwind dualhit dualcut dualidle',35,0,[.257,.409]]])
