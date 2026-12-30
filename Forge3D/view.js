const board=document.querySelector('canvas'),g=board.getContext('2d',{alpha:false})
g.imageSmoothingEnabled=false
const W=544,H=306,camera={x:0,y:0,zoom:1},art={},props=[]
const drawables=[],brown='#281a30',yellow='#ffda77',white='#fff3d5'
let now=0,cx,cy
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function path(p,c,stroke=0){
 g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
 if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function oval(x,y,w,h,c,stroke=0){
 g.beginPath();g.ellipse(x,y,w,h,0,0,T)
 if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=c;g.fill()}
}
const fires=[]
function map(){landscape()}
function frame(a){
 let n=a.act,u=n?min(1,a.t/moves[n][0]):0,d=a.d,p='idle',pitch=0
 if(a.hurt>0||a.fall!==undefined)p='hurt'
 else if(a.guard)p='guard'
 else if(!n&&a.walking)p=['left','mid','right','mid2'][floor(a.step)%4]
 else if(threats[n]){
  let t=a.t/threats[n].wind
  p=t<.45?'wind':t<.89?(n==='piercer'?'low':n==='reverse'?'end':'raise'):t<1.17?'hit':threats[n].breaks?'slam':'end'
  if(n==='cleaver'||n==='reverse')d+=(clamp((t-.84)/.32,0,1)*2-1)*(n==='reverse'?1:-1)*.54
 }
 else if(forms[n]){
  let [pose,yaw,rot]=poseAt(forms[n].poses,a.t)
  p=pose;d+=yaw;pitch=rot
 }
 else if(n==='jump')p=u<.8?'jump':'low'
 else if(n==='dash')p='low'
 else if(n==='shot')p=u<.56?'wind':u<.72?'hit':'idle'
 else if(n==='thrust'||n==='breach')p=u<.54?'wind':u<.8?'hit':'idle'
 else if(n==='flip'){
  let [pose,yaw,rot]=poseAt([[0,'draw'],[.09,'tuck',0,1],[.34,'tuck',0,9],[.44,'unfold',0,13],[.52,'cleave',0,16],[.67,'drag'],[.74,'low']],a.t)
  p=pose;pitch=rot
 }
 else if(n==='heavy'||n==='dive')p=u<.17?'coil':u<.4?'draw':u<.5?'unfold':u<.77?'cleave':u<.9?'drag':'low'
 else if(['wheel','counter'].includes(n)){
  p=u<.105?'wind':u<.9?'cut':'idle';d+=clamp((u-.1)/.8,0,1)*T
 }else if(n==='rush')p=u<.24?'skim':u<.38?'whip':u<.6?'hit':'end'
 else if(n==='chase')p=u<.21?'skim':u<.71?'pierce':'drag'
 else if(n==='cut'||n==='cross'){
  let back=n==='cross'
  p=u<.18?(back?'end':'wind'):u<.27?(back?'lock':'cut'):u<.345?(back?'end':'twist'):u<.47?'hit':u<.59?(back?'twist':'lock'):u<.85?(back?'cut':'end'):'idle'
 }
 if(a.r==='hero')[p,pitch,d]=armedFrame(a,p,pitch,d)
 if(a===hero){
  if(n==='quakeAxe'||n==='hew'||n==='chop'){
   let hit=moves[n][1]
   let phase=a.t/hit
   p=phase<1?'maul'+min(6,floor(7*phase*phase)):u<.79?'crash':'haul'
   d-=.32*sin(u*T)
  }
  if(n==='wheel'||n==='counter')p='spin'+min(4,floor(u*5))
  if(n==='cavalry'){
   let w=a.weapon===5?0:a.weapon
   p=[['wind','hit','cut','raise','slam'],['load','strike','heave','swing','crash'],['spread','sight','recoil','spread','sight'],['vault','reach','wheelA','pin','reach'],['dualwind','dualhit','dualcut','dualraise','dualslam']][w][a.t<.4?0:a.t<.75?1:a.t<1.3?2:a.t<1.52?3:4]
   d+=.58*sin(a.t*11)
  }
  if(n==='heavy'&&u<.57)d-=.48*sin(u*5.51)
  if(n==='cut'||n==='cross')d+=(n==='cut'?1:-1)*.39*sin(u*T-PI/2)
 }
 if(a.r==='lord'){
  let weapon=zones[region].weapon
  if(weapon){
   const base=['idle','mid','mid2','left','right','hurt','low']
   p=base.includes(p)?arms[weapon].id+p:variations[weapon][p]||({raise:['raise','load','spread','vault','dualraise'],slam:['slam','crash','sight','reach','dualslam']}[p]?.[weapon]||'idle')
  }
  if(weapon===2&&n==='volleyBoss'&&a.t<.94)p='sight'
 }
 return {p,d,roll:-pitch*PI/8}
}
let particles=[]
function burst(x,y,count,type){
 for(let j=0;j<count;j++){
  let a=rand(0,T),dust=type==='dust'||type==='impact'&&j%2
  let v=rand(25,dust?62:154)
  particles.push({x,y,z:dust?2:13,dx:cos(a)*v,dy:sin(a)*v,dz:rand(13,dust?52:133),life:rand(.26,.65),t:0,dust})
 }
 if(particles.length>220)particles.splice(0,particles.length-220)
}
function particlesStep(){
 if((hero.walking||hero.act==='dash')&&Math.random()<(riding?.55:.2))burst(hero.x-9*cos(hero.d),hero.y-9*sin(hero.d),riding?2:1,'dust')
 for(let p of particles){
  p.x+=p.dx*dt;p.y+=p.dy*dt;p.z+=p.dz*dt;p.dz-=dt*(p.dust?72:361);p.t+=dt
 }
 particles=particles.filter(p=>p.t<p.life&&p.z>=0)
}
function bodyFrame(a,draw=false){
 let {p,d,roll}=frame(a),z=a.z,hue=0,sz=1.16
 let name=a.r
 if(a===hero){
  if(a.walking&&!a.act&&!riding&&!a.guard&&!(a.hurt>0)){
   p='run'+round(a.step*4)%16
   d+=.057*sin(a.step*PI/2)
  }
  name=gender?'lady':'hero'
  if(riding){
   let age=clock-(a.mountAt??-8),cavalry=a.act==='cavalry',run=a.walking||a.act==='dash'||cavalry
   let t=cavalry?a.t:age
   let rear=t<.47?sin(t*PI/.47):0
   let trot=run?18:4
   let stride=1+floor(clock*trot)%8
   let phase=rear>.1?8+ceil(8*rear):run?stride:0
   let bob=run?1.4*sin(clock*trot*PI/2):.7*sin(clock*4)
   let lift=rear*9
   if(draw)stack('pony'+phase,a.x,a.y,z+lift,1.28,a.d,.62*rear+.025*sin(clock*5),bag.coat?-10-bag.coat:0,1,true)
   z+=22+lift+bob
   if(a.walking&&!a.act)p=arms[selected].id+'idle'
   roll+=.25*rear
   d+=.035*sin(clock*trot)
  }
 }else if(a.r==='lord'){
  sz=1.47+region*.017
  name='hero'
  hue=zones[region].hue
 }else{sz=a.elite?1.36:1.04;hue=({mauler:2.6,runner:-1.6,assassin:.88,shield:1.84,repeater:-2.2})[a.kind]??(a.elite?-.72:0)}
 if(a.fall!==undefined){roll=-a.fall*4;z+=sin(a.fall/.54*PI)*20-12*a.fall}
 if(!a.act&&!a.walking)z+=.46+.45*sin(now*3+a.bias)
 return {p,d,roll,z,sz,name,hue,light:a.flash>0?2.4:1}
}
function actor(a){
 let q=project(a.x,a.y,a.z+26)
 if(q.depth<16||q.depth>1060||q.x< -q.k*92||q.x>1632+q.k*92)return
 const b=bodyFrame(a,true)
 assemble(a,b)
 if(a.fall===undefined)wakeTrail(a)
}
function groundPath(points,c,width=0){
 let xy=[]
 for(let p of points){let q=project(...p);if(q.depth<12)return;xy.push([q.x,q.y])}
 path(xy,c,width)
}
function ring3(x,y,r,c,width=0,start=0,end=T){
 let pts=[]
 if(end-start<T-.05)pts.push([x,y,1])
 for(let j=0;j<=42;j++){let a=lerp(start,end,j/42);pts.push([x+r*cos(a),y+r*sin(a),1])}
 if(end-start<T-.05)pts.push([x,y,1])
 groundPath(pts,c,width)
}
function line3(a,b,color,w){
 let q=project(...a),p=project(...b)
 if(q.depth>18&&p.depth>18)path([[q.x,q.y],[p.x,p.y]],color,w)
}
function tell(a){
 let n=a.act,b=a.r==='lord',s=threats[n],u=a.t/moves[n][1]
 if(u>=1)return
 let rad=s?s.reach:a.elite?98:55
 let x=b?(s.shape==='target'?a.target.x:a.origin.x):a.x,y=b?(s.shape==='target'?a.target.y:a.origin.y):a.y
 let color=s?.breaks?'#da4aff55':'#fb230f4f',rim=s?.breaks?'#f2adff':'#ff9751'
 if(a.r==='bow'){
  line3([x,y,5],[x+222*u*cos(a.d),y+222*u*sin(a.d),5],'#ffb545bf',3)
 }else if(s?.shape==='lane'){
  let l=cos(a.d),r=sin(a.d)
  const p=(m,n)=>[x+l*m-r*n,y+r*m+l*n,2]
  groundPath([p(-4,-23),p(183,-23),p(183,23),p(-4,23)],color)
  groundPath([p(-4,-23),p(183*u,-23),p(183*u,23),p(-4,23)],rim,4)
 }else{
  let arc=s?.arc??(b?PI:.81)
  ring3(x,y,rad,color,0,a.d-arc,a.d+arc)
  if(b||a.elite)ring3(x,y,rad*u,rim,3,a.d-arc,a.d+arc)
 }
}
function drawScene(){
 g.setTransform(board.width/1632,0,0,board.height/918,0,0)
 beginStack();resetParts()
 if(game==='title'||game==='guide')return
 const select=game==='choose'
 let visible=props.filter(o=>{
  if(o.broken)return false
  if(select&&(o.n==='lamp'&&o.y>0||o.n.startsWith('vendor')))return false
  let p=project(o.x,o.y,34)
  if(lightMode&&(p.depth>680||(p.depth>360&&o.n==='rice')))return false
  if(p.depth<44||p.depth>1115||p.x< -p.k*112||p.x>1632+p.k*112)return false
  return p.depth>cam.dist-8||abs(p.x-816)>p.k*(o.n==='wall'||o.n==='gate'||o.n==='hall'||o.n==='hut'||o.n==='tent'||o.n==='skiff'?119:58)
 })
 let castList=select?[]:[hero,...mobs,...fallen]
 const portraits=select?[-1,1].map(side=>({x:side*42,y:0,z:0,r:'hero',bias:side,weapon:5,step:0})):[]
 shadowBatch([...visible,...castList,...portraits])
 for(let o of visible)stack(o.n,o.x,o.y,0,o.s,o.d,o.shiver>clock?.14*sin(clock*73):0,o.hue,1)
 if(select){
  for(let a of portraits){
   const side=a.bias
   assemble(a,{p:'idle',name:side<0?'hero':'lady',d:PI*(side<0?.46:.54)+.07*sin(now*1.34+side),z:.46+.45*sin(now*2.6+side),roll:.024*sin(now*2+side),sz:side<0?1.82:1.72,hue:0,light:1})
  }
 }else for(let a of castList)actor(a)
 if(!select){relicScene();drawMagic()}
 ambiance(select)
 flushParts();flushAuras()
 g.drawImage(surface,0,0,1632,918)
 if(select)return
 if(waypoint)ring3(waypoint.x,waypoint.y,12,yellow,3)
 if(moveGoal)ring3(moveGoal.x,moveGoal.y,12,yellow,3)
 for(let e of mobs)if(e.act)tell(e)
 for(let h of omens){
  let urgent=h.t<.58
  ring3(h.x,h.y,h.r,urgent?'#cf164a52':'#a7184a20');ring3(h.x,h.y,h.r,urgent?'#ff9750':'#ed7392',urgent?3:2)
  ring3(h.x,h.y,h.r*(1-h.t/h.life),'#ffde70',4)
 }
 for(let h of hazards){
  let t=clamp(1-h.t/1.32,0,1)
  ring3(h.x,h.y,43,'#e63b155e');ring3(h.x,h.y,t*43,'#ffd986',4)
 }
 for(let a of mobs){
  let q=project(a.x,a.y,a.z+(a.elite?52:43))
  if(a.entry||a.r==='lord'||a.hp>=a.maxHP||q.depth<60)continue
  rect(q.x-21,q.y,42,6,brown);rect(q.x-20,q.y+1,40*a.hp/a.maxHP,4,'#ef5036')
 }
 if(hero.flash>0){
  let r=g.createRadialGradient(816,459,212,816,459,916)
  r.addColorStop(0,'#b4141800');r.addColorStop(1,'#e92f2488');rect(0,0,1632,918,r)
 }
}
