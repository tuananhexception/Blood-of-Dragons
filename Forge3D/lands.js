// Region data includes palette, boss stats, opening & enraged attack strings, and map location.
const zones=[
 ['Bến Lau','Lục Thủy',400,0,.77,[.86,1.26,.91],[.99,.79,.61],'cpc','pcr',.45,408,602],
 ['Đồi Trúc','Đàm Phong',550,3,.81,[.76,1.28,1.16],[.68,.85,.79],'pcp','prm',1.45,520,411],
 ['Trại Đá','Thiết Nham',705,1,.86,[.94,1.14,1.47],[.74,.77,.86],'mcp','mpcm',-1.29,351,260],
 ['Hồ Sen','Bạch Liên',860,2,.90,[.84,1.16,1.32],[.98,.74,.83],'vpc','evpr',2.59,715,195],
 ['Rừng Đỏ','Hỏa Diệp',1030,4,.95,[1.38,1,.84],[1,.62,.4],'rcrp','crmp',-.55,778,437],
 ['Thạch Môn','Huyền Giáp',1220,1,1,[.93,.89,1.26],[.68,.62,.79],'mrcp','memr',2.91,782,634],
 ['Đèo Mây','Tạ Vân',1400,3,1.04,[1.33,1.51,1.69],[.85,.90,.95],'epcr','pvre',-2.03,999,476],
 ['Doanh Lửa','Xích Lang',1590,0,1.075,[1.29,.75,.62],[.9,.43,.29],'vpmc','rmve',.25,1200,626],
 ['Vực Đêm','Dạ Xoa',1820,4,1.11,[.66,.73,1.09],[.42,.41,.65],'ervp','ercrv',-1.31,1308,401],
 ['Đông Lan Loạn','Triệu Vận',2150,0,1.15,[1.15,1.03,.98],[.99,.75,.59],'epcmv','prevcm',-2.28,1147,205]
].map(([name,boss,hp,weapon,rate,tint,fog,p1,p2,hue,x,y],i)=>({name,boss,hp,weapon,rate,tint,fog,p1,p2,hue,x,y,
 count:i===9?5:i<3?2:i<7?3:4}))
let region=0,gender=0,lookTimer=0
const bounds=()=>town&&!practice?590:practice?290:820+region*24
const bossWave=()=>zones[region].count+1
function configure(i){
 region=i
 let z=zones[i];levels[2]=[z.name,z.boss,220,z.hp]
 for(let k=0;k<5;k++){
  let amount=i===9?28+k*8:12+2*i+k*7
  rounds[k]=[['Tiền quân','Tiễn trận','Thiết vệ','Vây thành','Quyết tử'][k],amount,31+i*3+5*k,min(11,2+floor(i*.49)+k)]
 }
 bag.stage=bag.progress[i]||0
}
function travelTo(i){
 if(practice){game='go';trainingToggle()}
 if(i<0){home();return}
 configure(i);deploy()
}
let destination=0,atlasReturn='go'
function atlas(){
 if(game==='atlas'){resetControls();game=atlasReturn;return}
 if(practice){game='go';trainingToggle()}
 if(game!=='go'&&game!=='shop'&&game!=='win'&&game!=='pause'&&game!=='loss')return
 atlasReturn=game;destination=region;resetControls();game='atlas'
}
function chooseGeneral(i){
 gender=i;bag.gender=i;home();resetControls()
 note(gender?'NGỌC LAN  •  ĐÔNG LOAN':'THIÊN SƠN  •  ĐÔNG LOAN',1.2)
}
function selectGeneral(){
 if(practice){game='go';trainingToggle()}
 resetControls();home();game='choose'
}
function landscape(){
 props.length=fires.length=0
 let seed=4321+region*89
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function put(n,x,y,s=1,d=PI/2,hue=0){props.push({n,x,y,s,d,hue})}
 function fire(x,y,s=.55,type='brazier'){fires.push({x,y,s,n:type})}
 function trees(x,y,n,r=84){
  for(let i=0;i<n;i++){
   let a=T*rnd(),b=r*rnd(),p=x+b*cos(a),q=y+b*sin(a)
   let kind=town||practice?i%2:region===1?'bamboo':region===4?1:region%2
   put(kind==='bamboo'?kind:'tree'+kind,p,q,.85+rnd()*.76,rnd()*T,town?0:[.14,0,-.4,1.3,0,-.7,.12,-.23,1.28,0][region])
   put('bush',p+12,q+8,.84+rnd()*.6)
  }
 }
 const city=town&&!practice
 if(city||game==='choose'){
  put('gate',0,-225,1.42);put('hall',0,-353,1.75)
  for(let s of [-1,1]){
   for(let i=0;i<7;i++)put('wall',s*(108+i*56),-228,1.1)
   put('flag'+s,s*79,-201,1.25);put('lamp',s*71,51)
   trees(s*227,-171,3,45);trees(s*245,83,3,39)
   put('hall',s*328,-185,1.38,PI/2+s*PI/4)
   put('hut',s*324,24,1.43,PI/2+s*PI/2)
   for(let j=0;j<3;j++)put('hut',s*(120+154*j),336,1.14,-PI/2)
   for(let j=0;j<7;j++){
    put('lamp',s*89,j*108-533,1,j%2*PI)
    put('lamp',s*(184+j*58),-125,1)
   }
   for(let j=0;j<6;j++){
    trees(s*522,j*207-515,3)
    put('rice',s*(394+j*24),186,1.32)
   }
   for(let j=0;j<6;j++)put('bamboo',s*(261+j*28),-302,1.4)
   for(let y of [-174,71,278])fire(s*65,y)
  }
  for(let q of dealers.slice(0,4)){
   put('stall'+q.id,q.x,q.y-33,1.19)
   put('vendor'+q.id,q.x,q.y,1.13)
  }
  put('pony0',197,119,1.13,2.68)
  put('gate',0,410,1.52,-PI/2)
 }else{
  let R=bounds(),biome=region%5
  for(let s of [-1,1]){
   for(let i=-4;i<=4;i++){
    let x=R*i*.23
    trees(x,s*(R+28),2,54);trees(s*(R+22),x,2,51)
    put('rock'+(abs(i)%3),s*(R-15),x,1.8)
   }
   for(let j=0;j<6;j++){
    let a=region*.42+j*1.74,x=s*(372+185*cos(a)),y=s*(382+240*sin(a))
    if(hypot(x,y)<388||abs(x)<292)continue
    if(biome===0)for(let k=0;k<6;k++)put('rice',x+32*k,y,1.23)
    if(biome===1||biome===3)for(let k=0;k<5;k++)put('bamboo',x+26*k,y,1+rnd())
    if(biome===2)for(let k=0;k<4;k++)put('rock'+k%3,x+41*k,y,1+rnd()*2)
    if(biome===4)put('hut',x,y,1.24,a)
    trees(x,y,2)
    put('song',x-42,y+33,1.3,a)
    if(biome===4||biome===2)fire(x-12,y+56,1.15,'campfire')
   }
   for(let j=0;j<5;j++){
    let y=-420+j*222
    put('song',s*(267+region*6),y,1.2)
    if(region>1)put('wreck',s*(268+region*6),y+62,1.13,s*1.23)
    fire(s*(269+region*6),y+60,.96,'campfire')
   }
   put('flag'+s,s*80,-411,1.7)
   if(region>3)for(let j=0;j<6;j++)put('spikes',s*(137+j*68),-465,1.17)
  }
  if(!practice)for(let s of [-1,1]){
   // The ford and the lotus lake have shallow, traversable banks.
   if(region===0||region===3){
    put('skiff',s*247,-286,1.29,s*.94)
    for(let j=0;j<21;j++){
     let y=j*53-483
     if(!region)put('rice',s*(162+rnd()*50),y,.95+rnd()*.61)
     else put('lotus',s*(159+rnd()*78),y,.43+rnd()*.66)
    }
   }
   if(region===1||region===4){
    for(let j=0;j<5;j++)trees(s*(163+rnd()*101),-290+j*142,region===1?6:2,54)
    fire(s*117,-137,.91,'leaf-storm')
   }
   if(region===2||region===5||region===8){
    for(let j=-3;j<=3;j++){
     let x=s*(region===5?147:204)
     if(region===2)put('rock'+(j+3)%3,x,j*124,2.78+j*.3)
     else put('pillar',x,j*154,region===8?.93:1.31)
     fire(x-s*27,j*154+9,.9)
    }
    if(region===5)put('gate',0,-307,2.19)
   }
   if(region===6){
    for(let i=0;i<6;i++){
     put('rock'+i%3,s*249,-440+i*181,4+i*.36)
     put('bamboo',s*148,-257+i*137,1.4)
    }
   }
   if(region===7||region===9){
    for(let i=-3;i<4;i++){
     put('tent',s*(238+i*15),i*185,1.21,PI/2+s*1.3)
     fire(s*163,i*185+53,region===7?1.69:1.07,'campfire')
     put('song',s*157,i*185+48,1.2)
    }
    if(region===9)for(let j=0;j<7;j++)put('wall',s*(141+j*90),-476,1.79)
   }
  }
  if(![0,3,6,8].includes(region))put(region%2?'hall':'gate',0,-482,1.88)
  put('gate',0,R-20,1.46,-PI/2)
 }
}
