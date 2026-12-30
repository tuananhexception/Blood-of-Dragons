// Obstacles use ground footprints in the same local axes as the stacked models.
const cells=new Map(), cellSize=96
let splinters=[],omens=[]
function cellKey(x,y){return floor(x/cellSize)+256*floor(y/cellSize)}
function nearby(a){return cells.get(cellKey(a.x,a.y))||[]}
function indexTerrain(){
 cells.clear();resetRoutes();splinters=[];omens=[]
 if(practice)return
 function index(o,x,y,w,h,brittle=0){
  let c=sin(o.d),s=-cos(o.d),obj={o,x,y,c,s,w,h,brittle}
  let half=hypot(w,h)+21
  for(let i=floor((x-half)/cellSize);i<=floor((x+half)/cellSize);i++){
   for(let j=floor((y-half)/cellSize);j<=floor((y+half)/cellSize);j++){
    let k=i+256*j
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(obj)
   }
  }
 }
 for(let o of props){
  let {x,y,n,s,d}=o
  let shape=({spire:[21,21],mesa:[21,21],alp:[26,24],woodenMan:[9,8],hut:[55,18],hall:[69,18],tent:[30,27],wall:[26,6],pillar:[10,10]})[n]
  if(n.startsWith('stall'))shape=[31,16]
  if(!town&&/^(rock.|spikes|wreck)$/.test(n))shape=n==='spikes'?[27,10]:[14,12]
  if(shape)index(o,x,y,shape[0]*s,shape[1]*s)
  if(n==='gate')for(let p of [-1,1])index(o,x+sin(d)*38*s*p,y-cos(d)*38*s*p,16*s,15*s)
  if(n==='passage'){
   for(let p of [-1,1])index(o,x+sin(d)*28*s*p,y-cos(d)*28*s*p,3*s,37*s)
   index(o,x-cos(d)*33*s,y-sin(d)*33*s,30*s,3*s)
  }
  if(/^(cactus|reed|mangrove|fir|firSnow)$/.test(n)||n.startsWith('tree')||n==='bamboo'||n==='bush'||n==='rice'){
   let soft=n==='bush'||n==='rice'||n==='reed'
   o.hp=o.full=soft?14:n==='bamboo'?32:49
   index(o,x,y,(soft?13:9)*s,(soft?12:9)*s,o.full)
  }
 }
}
function penetration(a,b,r){
 let x=a.x-b.x,y=a.y-b.y
 let u=x*b.c+y*b.s,v=y*b.c-x*b.s
 let w=b.w+r-abs(u),h=b.h+r-abs(v)
 if(w<=0||h<=0)return null
 let dx=w<h?(u<0?-1:1):0,dy=w<h?0:v<0?-1:1
 return [dx*b.c-dy*b.s,dx*b.s+dy*b.c,min(w,h)]
}
function resolveTerrain(a){
 if(practice)return
 let r=a===hero?(riding?10:7):a.r==='lord'?10:6
 for(let iter=0;iter<3;iter++){
  bankLimit(a,r)
  let corrected=false
  for(let b of nearby(a)){
   if(b.o.broken)continue
   let hit=penetration(a,b,r)
   if(!hit)continue
   let [nx,ny,p]=hit
   a.x+=nx*(p+.01);a.y+=ny*(p+.01);corrected=true
   if(iter||!a.walking||a.act)continue
   if(a===hero){
    if(waypoint?.id===undefined&&waypoint&&distance(a,waypoint)<32)waypoint=null
    if(b.brittle&&ttl<=0)note('ĐÁNH ĐỂ MỞ ĐƯỜNG',.8)
   }else{
    // Footmen hack through thickets and follow the wall tangent round solid buildings.
    if(b.brittle&&clock>=(a.chopAt||0)){
     a.chopAt=clock+.7;breakPlant(b.o,18)
    }else if(!b.brittle){
     let sign=(hero.y-a.y)*nx-(hero.x-a.x)*ny>=0?1:-1
     a.x-=ny*sign*94*dt;a.y+=nx*sign*94*dt
    }
   }
  }
  if(!corrected)break
 }
}
function breakPlant(o,damage){
 if(o.broken||!o.full)return
 o.hp-=damage;o.shiver=clock+.15
 if(o.hp>0){burst(o.x,o.y,3,'dust');sfx(220,94,.084,.04);return}
 o.broken=true
 burst(o.x,o.y,9,'dust')
 for(let i=0;i<9;i++){
  let d=i*2.4
  splinters.push({x:o.x,y:o.y,h:o.full>20?19:6,t:clock,d})
 }
 sfx(187,44,.18,.06,'sawtooth')
}
function cutBrush(a,r,arc,power){
 if(practice||!(power>0))return
 for(let o of props){
  if(o.broken||!o.full||distance(a,o)>r+12||cos(aim(a,o)-a.d)<cos(arc)||blocked(a,o))continue
  breakPlant(o,power*strength())
 }
}
function blockBolt(p){
 for(let b of nearby(p)){
  if(b.o.broken||!penetration(p,b,1))continue
  if(b.brittle)breakPlant(b.o,p.power||15)
  return true
 }
 return false
}
function blocked(a,b){
 let n=ceil(distance(a,b)/10)
 for(let j=1;j<n;j++){
  let p={x:lerp(a.x,b.x,j/n),y:lerp(a.y,b.y,j/n)}
  if(clearance(p.x,p.y)<0||nearby(p).some(o=>!o.brittle&&penetration(p,o,0)))return true
 }
 return false
}
const skyCycle=['Mưa','Gió mạnh','Tuyết','Bão cát']
const weatherPeriod=112
function skyWeight(){
 const t=bag.weatherTime%weatherPeriod
 return min(1,t/9,(weatherPeriod-t)/9)
}
function skyPhase(){return town||practice||game==='choose'?-1:floor(bag.weatherTime/weatherPeriod)%4}
function weatherLight(){
 let id=skyPhase()
 if(id<0)return
 let fogs=[[.48,.64,.79],[.99,.86,.64],[.84,.92,1],[.94,.62,.34]]
 let hues=[[.68,.8,.95],[1.04,1.04,.97],[1.17,1.26,1.45],[1.22,.86,.58]]
 activeSky=mix3(activeSky,fogs[id],.75*skyWeight())
 scene={...scene,tint:mix3(scene.tint,hues[id],.61*skyWeight())}
 if(id===0&&skyWeight()===1&&bag.weatherTime%23<.12)scene.tint=mult3(scene.tint,1.51)
}
function climate(){
 let id=skyPhase(),t=bag.weatherTime
 if(id<0)return
 let N=[238,84,198,166][id]*skyWeight()
 for(let j=0;j<N*(lightMode?.48:1);j++){
  let speed=[93,246,32,294][id]*(1+.16*sin(j))
  let x=cam.x+((j*97.27+t*speed-cam.x)%590+590)%590-295
  let y=cam.y+((j*319.31+t*21-cam.y)%540+540)%540-270
  let z=((j*37.5-t*[256,37,29,20][id])%156+156)%156
  if(id===0){
   part('spark',[x,y,z],along3([.32,.08,-1]),.48,4,10,1,.152,1.4,1)
   if(z<9)part('spark',[x,y,1],unitAxes,.55,4,10,1,.21,.4,1)
  }
  if(id===1){
   part('leaf',[x,y,z*.66],handle(j+t*5,t,j),.83,4,.47)
   if(j%3===0)part('spark',[x,y,z*.66],along3([1,.11,.12*sin(j+t)]),.52,4,10,1,.038,3.6,1)
  }
  if(id===2)part('spark',[x,y+6*sin(t+j),z],unitAxes,.95,4,11,1,.3,.099,1)
  if(id===3){
   if(j%5===0)part('dust',[x,y,z*.36],handle(j,t*.23),3.6,3,0,1,.032,1.44,1)
   else part('spark',[x,y,z*.68],along3([1,.14,-.04]),.67,4,0,1,.094,.72,1)
  }
 }
}
function looseLeaves(){
 splinters=splinters.filter(s=>clock-s.t<.76)
 for(let s of splinters){
  let t=clock-s.t
  part('leaf',[s.x+t*64*cos(s.d),s.y+t*64*sin(s.d),s.h+64*t-147*t*t],handle(t*12,s.d,t*8),1.01,4,1.18)
 }
}
// A named relic has its own attack footprint and delay sequence.
function summonArt(b){
 let d=aim(b,hero),origin={x:hero.x,y:hero.y}
 const mark=(x,y,r,t)=>{
  omens.push({x:origin.x+cos(d)*x-sin(d)*y,y:origin.y+sin(d)*x+cos(d)*y,r,t,life:t,b})
 }
 switch(region){
  case 0:for(let j=-1;j<=1;j++)mark(j*59,0,35,.9+.16*j);break
  case 1:for(let j=-2;j<=2;j++)mark(0,j*43,25,.81);break
  case 2:mark(0,0,63,1.21);mark(0,0,78,1.96);break
  case 3:for(let j=0;j<7;j++)mark(68*cos(T*j/7),68*sin(T*j/7),29,.69);mark(0,0,42,1.52);break
  case 4:for(let j=0;j<6;j++)mark((5-j)*12*cos(j*2), (5-j)*12*sin(j*2),36,.65+.17*j);break
  case 5:for(let j=-2;j<=2;j++)for(let s of [-1,1])mark(j*47,s*35,36,.88+j*.09);break
  case 6:for(let j=-2;j<=2;j++)for(let s of [-1,1])if(j||s===1)mark(j*43,j*43*s,33,1.04);break
  case 7:for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)mark(j*65,i*65,39,1.1+.27*i);break
  case 8:for(let j=0;j<4;j++){mark(0,0,41,.81+j*.55);omens.at(-1).track=true}break
  case 9:for(let j=0;j<12;j++){let a=j*1.591,r=114-j*9;mark(r*cos(a),r*sin(a),44,.73+j*.118)}mark(0,0,84,2.47)
 }
 note(arts[region].toUpperCase(),1);sfx(122,522,.44,.13)
}
function updateDangers(){
 for(let o of omens){
  if(!o.b.hp||o.b.stagger>0){o.t=0;continue}
  o.t-=dt
  if(o.track&&o.t>.58){o.x=hero.x;o.y=hero.y}
  if(o.t>0)continue
  effect('ground-slam',o,o.r/82,0,3.7);fx.at(-1).curse=o.r
  if(region%2)effect('fire-ring',o,o.r/69,0,3.1)
  burst(o.x,o.y,10,'impact');shake=3
  if(distance(o,hero)<o.r&&hero.inv<=0&&hero.z<20){
   hero.hp=max(0,hero.hp-suffer(51+region*10));hero.flash=.13;hero.inv=.45
   hero.act='';hero.history=[];hero.z=0;hero.hurt=.19;push(hero,aim(o,hero),188)
  }
 }
 omens=omens.filter(o=>o.t>0)
}
