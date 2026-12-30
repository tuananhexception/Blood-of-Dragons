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
const outposts=[
 ['Bãi Sậy','Cầu Gỗ'],['Lối Tre','Dốc Đá'],['Đường Mỏ','Hầm Lò'],['Đầm Cạn','Đảo Nhỏ'],['Khe Lá','Cốc Phong'],
 ['Chân Ải','Cổng Tây'],['Dốc Tuyết','Đỉnh Gió'],['Bãi Than','Kho Lương'],['Rừng Sương','Trạm Đêm'],['Đông Môn','Trại Tiền Phong']
]
const relics=['Đao Thủy Nguyệt','Thương Ba Chạc','Chùy Nham Thạch','Nỗ Bạch Liên','Song Đao Phượng','Chùy Hộ Thành','Giáo Móc Băng','Đao Răng Lửa','Song Liêm Tím','Kiếm Long Nha']
const arts=['Triều Dâng','Trúc Xuyên','Toái Thạch','Liên Hoa Tiễn','Hồng Diệp Vũ','Thiết Trận','Băng Hà','Biển Lửa','Ảnh Tập','Thiên Long Giáng']
const biomes=['Đồng lau','Rừng trúc','Núi đá','Đầm lầy','Rừng lá đỏ','Sa mạc','Núi tuyết','Doanh trại','Vực tối','Thành lũy']
const stages=zones.flatMap((z,i)=>[...outposts[i],z.name].map((name,k)=>({
 name,area:i,lv:3*i+k+1,boss:k===2?z.boss:null,count:k===0?1+(i>=4):k===1?2+(i>=6):z.count
})))
let region=0,route=0,gender=0,lookTimer=0
const current=()=>stages[route]
const unlocked=()=>{let n=bag.clears.findIndex(x=>!x);return n<0?29:n}
const bounds=()=>town&&!practice?830:practice?290:fieldPlan.span
const bossWave=()=>current().count+1
function configure(i){
 route=i;region=floor(i/3)
 let z=zones[region];levels[2]=[current().name,z.boss,220,round(z.hp*(1.58+region*.049))]
 for(let k=0;k<5;k++){
  let amount=10+floor(i*.83)+k*5
  rounds[k]=[['Tiền quân','Tiễn trận','Thiết vệ','Vây thành','Quyết tử'][k],amount,56+4*i+9*k,min(12,1+floor(i*.19)+k)]
 }
 bag.stage=clamp(bag.progress[i]||0,0,current().count-(current().boss?0:1))
}
function travelTo(i){return pinRoute(i)}
let destination=0,atlasReturn='go'
function atlas(){
 if(game==='atlas'){resetControls();game=atlasReturn;return}
 if(practice){game='go';trainingToggle()}
 if(game!=='go'&&game!=='shop'&&game!=='pause')return
 atlasReturn=game;destination=town||cleared?planned:route;resetControls();game='atlas'
}
function chooseGeneral(i){
 gender=i;bag.gender=i;bag.entered=true;home();resetControls()
 note(gender?'NGỌC LAN  •  ĐÔNG LOAN':'THIÊN SƠN  •  ĐÔNG LOAN',1.2)
}
function selectGeneral(){
 if(practice){game='go';trainingToggle()}
 resetControls();home();game='choose'
}
function landscape(){
 props.length=fires.length=0
 let seed=4321+(town?0:route*89)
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
   for(let y of [-174,71,278])fires.push({x:s*65,y,s:.43,n:'torch'})
  }
  for(let q of dealers.slice(0,4)){
   put('stall'+q.id,q.x,q.y-33,1.19)
   put('vendor'+q.id,q.x,q.y,1.13)
  }
  put('envoy',envoy.x,envoy.y,1.09,1.91)
  put('mentor',mentor.x,mentor.y,1.33,1.03)
  put('woodenMan',-129,-148,1.32,.61)
  put('woodenMan',-169,-148,1.12,.54)
  put('pony0',197,119,1.13,2.68)
  put('gate',0,410,1.52,-PI/2)
  // Western shrine garden, eastern drill yard and the southern market street.
  put('hall',-656,-103,1.38,0);put('hall',603,-436,1.23,2.35)
  for(let k=0;k<7;k++){
   put('bamboo',-736,307-k*109,1.32,.3*k)
   put('lamp',-575,305-k*102,1.12)
   put('woodenMan',612+(k%2)*81,286-k*71,1.19,PI)
   put('flag1',737,304-k*87,1.08,PI)
   put('stall'+k%4,-568+178*k,661,1.24,-PI/2)
  }
  for(let k=0;k<4;k++){
   put('lotus',-684+k*28,175+sin(k)*42,1.14)
   put('hut',-511+274*k,-662,1.33)
   put('tree1',-484+277*k,526,1.21)
  }
 }else if(practice){
  for(let s of [-1,1]){
   put('flag'+s,s*124,-158,1.2);put('gate',0,s*259,1.55)
   for(let j=-2;j<=2;j++)trees(243*s,j*116,2,32)
  }
 }else{
  // The centre remains a passable crossroads. Each flank has a different silhouette and cover.
  function pass(g,k){
   let N=cos(g.d),M=sin(g.d),size=k===0?2.28:1.69
   function local(n,x,y,s=1,d=g.d){
    put(n,g.x+x*M+y*N,g.y-x*N+y*M,s,d)
   }
   local('gate',0,0,size)
   if(k!==3)local('passage',0,-45,k===0?1.6:1.18)
   for(let sign of [-1,1]){
    local('torchpost',sign*54,25,.78)
    local(k===3?'flag'+sign:'song',sign*(k===0?114:88),24,1.46)
    for(let i=0;i<3;i++)local('wall',sign*(size*59+68*i),-4,1.32)
   }
  }
  doors.forEach(pass);pass({...south(),d:-PI/2},3)
  buildCorridors()
  dressField(put,fire,rnd)
 }
 indexTerrain()
}
