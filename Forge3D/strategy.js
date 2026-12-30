// A shared reverse flood from the player's cell gives the whole formation a way around cover.
// Foliage is deliberately passable in this graph. Soldiers cut it when they reach it.
const cellStep=24
let paths
function resetRoutes(){paths=null}
function flowDirection(a,d){
 if(!paths){
  let half=ceil(bounds()/cellStep),n=2*half+1,N=n*n
  let solid=new Uint8Array(N)
  for(let i=0;i<N;i++){
   let p={x:(i%n-half)*cellStep,y:(floor(i/n)-half)*cellStep}
   if(clearance(p.x,p.y)<15){solid[i]=1;continue}
   for(let b of nearby(p))if(!b.brittle&&penetration(p,b,11)){solid[i]=1;break}
  }
  paths={n,half,solid,field:new Int16Array(N),queue:new Int32Array(N),target:-1}
 }
 let {n,half,solid,field,queue}=paths
 function key(p){return clamp(round(p.x/cellStep)+half,0,n-1)+clamp(round(p.y/cellStep)+half,0,n-1)*n}
 let target=key(hero)
 if(target!==paths.target&&clock>=(paths.refresh||0)){
  paths.target=target;paths.refresh=clock+.23
  // An actor can stand closer to the bank than a 24-unit cell centre.
  // Seed the nearest open cell, even in a corner between a wall and water.
  if(solid[target]){
   let best=Infinity,seed=target
   for(let dx=-4;dx<=4;dx++)for(let dy=-4;dy<=4;dy++){
    let j=target+dx+n*dy
    if(j<0||j>=solid.length||solid[j]||abs(j%n-target%n)>4)continue
    let p={x:(j%n-half)*cellStep,y:(floor(j/n)-half)*cellStep}
    let score=distance(hero,p)+(blocked(hero,p)?200:0)
    if(score<best){best=score;seed=j}
   }
   target=seed
  }
  field.fill(30000);field[target]=0;queue[0]=target
  let end=1
  for(let start=0;start<end;start++){
   let i=queue[start]
   for(let j of [i-n,i+n,i-1,i+1]){
    if(j<0||j>=field.length||solid[j]||field[j]!==30000||abs(i%n-j%n)>1)continue
    field[j]=field[i]+1;queue[end++]=j
   }
  }
 }
 let i=key(a),best=field[i],dir=d
 if(solid[i]){
  // Recover when a shove leaves the soldier on the edge of the flow grid.
  let nearest=Infinity
  for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){
   let j=i+x+y*n
   if(j<0||j>=field.length||solid[j]||field[j]===30000||abs(i%n-j%n)>3)continue
   let p={x:(j%n-half)*cellStep,y:(floor(j/n)-half)*cellStep}
   let score=distance(a,p)+field[j]*12
   if(score<nearest&&clearPassage(a,p,6)){nearest=score;dir=aim(a,p)}
  }
  return dir
 }
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
  let j=i+dx+dy*n
  if(j<0||j>=field.length||solid[j]||abs(j%n-i%n)>1||dx&&dy&&(solid[i+dx]||solid[i+dy]))continue
  let gx=(j%n-half)*cellStep,gy=(floor(j/n)-half)*cellStep
  let score=field[j]+.2*(1-cos(atan2(gy-a.y,gx-a.x)-d))
  if(score<best){best=score;dir=atan2(gy-a.y,gx-a.x)}
 }
 return dir
}
function clearPassage(a,b,r){
 let n=ceil(distance(a,b)/5)
 for(let j=1;j<=n;j++){
  let p={x:lerp(a.x,b.x,j/n),y:lerp(a.y,b.y,j/n)}
  if(clearance(p.x,p.y)<r||nearby(p).some(q=>!q.brittle&&penetration(p,q,r)))return false
 }
 return true
}
function sightLine(e){
 if((e.lookAt??0)<=clock){
  e.covered=distance(e,hero)<58?blocked(e,hero):!clearPassage(e,hero,6);e.lookAt=clock+(e.covered?.075:.16)
  if(e.covered){
   e.pathDir=flowDirection(e,aim(e,hero))
   // Re-plan a short detour only for a unit pinned between a rock and the bank.
   if(!e.checkpoint||clock>=e.checkpoint.t){
    if(e.checkpoint&&distance(e,e.checkpoint)<18){
     let detour=routeOnFoot(e,hero)
     e.detour=detour.length?detour[0]:null
    }else e.detour=null
    e.checkpoint={x:e.x,y:e.y,t:clock+1.1}
   }
   if(e.detour&&distance(e,e.detour)>10)e.pathDir=aim(e,e.detour)
  }else e.detour=e.checkpoint=null
 }
 return !e.covered
}
function chase(e,d,speed){
 move(e,d,speed);e.walking=true;e.step+=dt*min(17,speed*.12)
}
function ai(e){
 if(e.hurt>0||e.act)return
 let d=aim(e,hero),r=distance(e,hero),kind=e.kind,side=e.flank
 e.wait-=dt;e.walking=false;e.d=d
 let fast=kind==='runner'||kind==='assassin',bow=e.r==='bow'
 let speed=(fast?117:kind==='shield'?61:77)+region*2.8+wave*3+e.bias*9
 if(!sightLine(e)){chase(e,e.pathDir,speed*1.17);return}
 if(e.evade>clock){chase(e,e.evadeDir,speed*1.31);return}
 if((fast||bow)&&clock>=e.reaction&&hero.act&&r<99&&cos(aim(hero,e)-hero.d)>.4&&hero.t<moves[hero.act][1]){
  e.evade=clock+.32;e.evadeDir=d+side*(bow?2.77:1.47)
  e.reaction=clock+3.6-region*.12;return
 }
 if(bow){
  if(r<85&&(!e.retreat||clock>e.retreat+2.13))e.retreat=clock+.86
  if(e.retreat>clock&&r<121){chase(e,d+side*2.78,speed*1.2);return}
  if(r<261&&e.wait<=0){
   cast(e,'shot',intercept(e,220+region*5));e.wait=rand(.62,1.31);return
  }
  if(r>191)chase(e,d+side*.18,speed*1.19)
  else chase(e,d+side*(r<134?1.97:1.15),speed*.68)
  return
 }
 let reach=e.elite?82:fast?53:45
 if(r<reach&&e.wait<=0){
  let engaged=0
  for(let friend of mobs)if((friend.act==='thrust'||friend.act==='breach')&&friend.t<moves[friend.act][1])engaged++
  if(engaged<2+min(3,floor(route/7))){
   cast(e,e.elite?'breach':'thrust',d)
   e.wait=rand(.33,1.01)*(fast?.67:1);return
  }
 }
 // Front rank pins the hero. Every third fighter tries a different entry angle.
 let around=cos(d-hero.d+PI)>.06&&(fast||e.slot%3===2)
 if(r>reach-6){
  let h=around&&r<155&&r>reach+16?1.02:r>160?.13:0
  chase(e,d+side*h,speed*(r>160?1.52:1))
 }else if(e.wait>.13||r<26)chase(e,d+side*(fast?2.3:1.8),speed*.64)
}
function intercept(e,speed){
 let lead=hero.walking?min(.56,distance(e,hero)/speed)*min(154,Math.hypot(hero.dx||0,hero.dy||0)):0
 let angle=atan2(hero.dy||0,hero.dx||0)
 return atan2(hero.y-e.y+sin(angle)*lead,hero.x-e.x+cos(angle)*lead)
}
// A player may tap the compass prompt to walk the route. Manual input cancels immediately.
let marchPath=[]
function clearSegment(a,b){
 let n=ceil(distance(a,b)/7)
 for(let i=1;i<=n;i++){
  let p={x:lerp(a.x,b.x,i/n),y:lerp(a.y,b.y,i/n)}
  if(clearance(p.x,p.y)<(riding?13:10)||nearby(p).some(q=>!q.o.broken&&penetration(p,q,riding?10:7)))return false
 }
 return true
}
function routeOnFoot(start,goal){
 if(clearSegment(start,goal))return [goal]
 // Flood outward in a 16-unit lattice only on explicit request, then merge straight segments.
 let unit=16,width=ceil(bounds()/unit)*2+1,n=width*width,half=(width-1)/2
 let prev=new Int32Array(n).fill(-1),q=new Int32Array(n)
 const point=i=>({x:(i%width-half)*unit,y:(floor(i/width)-half)*unit})
 let source=round(start.x/unit)+half+(round(start.y/unit)+half)*width
 // Never round a wall-adjacent start into a sealed cell. Seed every visible exit instead.
 let end=0
 for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){
  let i=source+x+y*width
  if(i<0||i>=n||abs(i%width-source%width)>3)continue
  let p=point(i)
  if(clearance(p.x,p.y)<16||nearby(p).some(o=>!o.o.broken&&penetration(p,o,13))||!clearSegment(start,p))continue
  prev[i]=source;q[end++]=i
 }
 prev[source]=source
 for(let i=0;i<end;i++){
  const a=q[i],pos=point(a)
  if(distance(pos,goal)<55&&clearSegment(pos,goal)){
   let line=[goal],path=[]
   for(let at=a;at!==source;at=prev[at])line.push(point(at))
   for(let k=line.length-1;k>=0;k--){
    if(k>0&&clearSegment(start,line[k-1]))continue
    start=line[k];path.push(start)
   }
   return path
  }
  for(let j of [a+1,a-1,a+width,a-width]){
   if(j<0||j>=n||abs(j%width-a%width)>1||prev[j]!==-1)continue
   let p=point(j)
   prev[j]=a
   if(clearance(p.x,p.y)<16||nearby(p).some(o=>!o.o.broken&&penetration(p,o,13)))continue
   q[end++]=j
  }
 }
 return []
}
function followGate(){
 if(practice||game!=='go'||!town&&!cleared&&!returning)return
 const g=beacon()
 let approach={x:g.x,y:g.y+(g.y>0?-57:57)}
 resetControls()
 marchPath=routeOnFoot(hero,approach)
 if(!marchPath.length){note('HÃY ĐI RA KHOẢNG TRỐNG RỒI THỬ LẠI');return}
 marchPath.push({x:g.x,y:g.y})
 if(town)waypoint={x:g.x,y:g.y,via:marchPath.shift(),route:marchPath}
 else moveGoal=marchPath.shift()
}
