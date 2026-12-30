const weaponLengths={claymore:46,waraxe:35,halberd:56,katana:37,naginata:57,sai:26,jian:43,saber:41,mace:42,twinblade:29,lance:44,pike:21}
// Local tangent, grip axis, spine. One transform per draw instance, including non-uniform limb length.
const unitAxes=[[1,0,0],[0,1,0],[0,0,1]]
const plus3=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]]
const mult3=(a,k)=>[k*a[0],k*a[1],k*a[2]]
const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)]
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const normal3=a=>mult3(a,1/max(.0001,hypot(...a)))
const local3=(m,v)=>plus3(plus3(mult3(m[0],v[0]),m[1],v[1]),m[2],v[2])
function handle(yaw,e,twist=0){
 let x=[cos(yaw),-sin(yaw),0],y=[sin(yaw)*cos(e),cos(yaw)*cos(e),sin(e)],z=cross3(x,y)
 return [plus3(mult3(x,cos(twist)),z,sin(twist)),y,plus3(mult3(z,cos(twist)),x,-sin(twist))]
}
function along3(v){
 let y=normal3(v),x=normal3(cross3(y,abs(y[2])<.98?unitAxes[2]:unitAxes[1]))
 return [x,y,cross3(x,y)]
}
let jointBuffer,groups=[new Map(),new Map(),new Map()]
function setupJoints(){
 jointBuffer=gl.createBuffer()
 gl.bindVertexArray(stackVAO);gl.bindBuffer(gl.ARRAY_BUFFER,jointBuffer)
 gl.bufferData(gl.ARRAY_BUFFER,64,gl.DYNAMIC_DRAW)
 for(let i=0;i<4;i++){
  gl.enableVertexAttribArray(6+i);gl.vertexAttribPointer(6+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(6+i,1)
 }
 gl.bindVertexArray(null)
}
function resetParts(){auraQueue.length=0;for(let g of groups)for(let b of g.values())b.len=0}
function part(n,pos,m=unitAxes,size=1,pivot=4,hue=0,light=1,alpha=1,stretch=1,pass=0){
 const q=project(...pos)
 if(q.depth<8||q.depth>1060||q.x< -q.k*74||q.x>1632+q.k*74||q.y< -q.k*80||q.y>918+q.k*74||alpha<.008)return
 const tier=pass===2?0:q.depth>470?2:lightMode||q.depth>259?1:0
 const [start,count,cell]=stacks[n][tier],bins=groups[pass]
 let b=bins.get(start)
 if(!b){b={data:new Float32Array(16*16),len:0,count,start,hair:/^(lan|son)_/.test(n)};bins.set(start,b)}
 let k=b.len
 if(k+16>b.data.length){let bigger=new Float32Array(b.data.length*2);bigger.set(b.data);b.data=bigger}
 const r=size*stacks[n][0][2],buf=b.data
 for(let j=0;j<3;j++){
  let a=r*(j===1?stretch:1),v=m[j]
  buf[k++]=v[0]*a;buf[k++]=v[1]*a;buf[k++]=v[2]*a;buf[k++]=pos[j]-m[2][j]*pivot*size
 }
 buf[k++]=cell*size*max(1,min(stretch,1.42))*(surface.height/459)*(tier?1.77:1.56)
 buf[k++]=hue;buf[k++]=light;buf[k++]=alpha;b.len=k
}
function flushParts(){
 gl.bindBuffer(gl.ARRAY_BUFFER,jointBuffer)
 gl.uniform4f(stackProgram.style,1,0,1,-1)
 for(let i=0;i<3;i++){
  if(i){gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,i===2?gl.ONE:gl.ONE_MINUS_SRC_ALPHA)}
  for(let b of groups[i].values()){
   if(!b.len)continue
   gl.bufferData(gl.ARRAY_BUFFER,b.data.subarray(0,b.len),gl.STREAM_DRAW)
   if(b.hair)gl.uniform1f(stackProgram.hairFlow,1)
   gl.drawArraysInstanced(gl.POINTS,b.start,b.count,b.len/16)
   if(b.hair)gl.uniform1f(stackProgram.hairFlow,0)
  }
 }
 gl.depthMask(true);gl.disable(gl.BLEND)
}
// Keys use seconds, not render frames. The wrist can pass a body pose before the feet move.
const wristKeys={
 pursuit:[[0,'coil'],[.205,'skim'],[.298,'whip'],[.34,'twist'],[.38,'hit'],[.414,'lock'],[.49,'end'],[.6,'drag'],[.82,'skim'],[.96,'whip'],[1.041,'pierce'],[1.22,'pierce'],[1.4,'drag'],[1.64,'idle']],
 quake:[[0,'load'],[.18,'maul0'],[.27,'swing'],[.32,'fall'],[.35,'strike'],[.38,'crash'],[.58,'crash'],[.72,'haul'],[.77,'heave'],[.84,'toss'],[1.09,'fly'],[1.27,'fly'],[1.38,'swing'],[1.46,'fall'],[1.52,'crash'],[1.72,'crash'],[1.93,'haul'],[2.06,'axeidle']],
 storm:[[0,'dualwind'],[.17,'dualcut'],[.34,'dualwind'],[.56,'dualcut'],[.74,'dualwind'],[.93,'dualraise'],[1.1,'dualtuck'],[1.25,'dualraise'],[1.38,'dualhit'],[1.44,'dualslam'],[1.71,'duallow'],[1.85,'dualidle']],
 cavalry:[[0,'wind'],[.36,'raise'],[.46,'slam'],[.55,'cut'],[.68,'hit'],[.78,'end'],[.93,'cut'],[1.04,'cut'],[1.19,'end'],[1.42,'raise'],[1.56,'slam'],[1.73,'slam'],[1.92,'idle']]
}
function bimanual(a,b,id,r){
 const n=a.act,t=a.t
 if(!n||a.hurt>0||a.fall!==undefined||a.guard||n==='dash'||n==='jump')return null
 const [dur,hit]=moves[n],u=t/hit
 let k=cutPoses[n]||wristKeys[n]||forms[n]?.poses
 if(!k){
  if(n==='cut'||n==='cross'||n==='slice'||n==='back'||n==='rush'||n==='cleaver'||n==='reverse'){
   const rev=n==='cross'||n==='back'||n==='reverse'
   k=[[0,rev?'end':'wind'],[hit*.54,rev?'end':'cut'],[hit*.81,rev?'lock':'twist'],[hit,'hit'],[hit*1.16,rev?'twist':'lock'],[hit+(dur-hit)*.35,rev?'cut':'end'],[dur*.79,rev?'cut':'end'],[dur,'idle']]
  }else if(['hew','chop','quakeAxe','heavy','dive','maul','eclipse'].includes(n)){
   k=[[0,'idle'],[hit*.34,'draw'],[hit*.54,'draw'],[hit*.72,'swing'],[hit*.86,'unfold'],[hit*.94,'strike'],[hit,'cleave'],[hit+(dur-hit)*.43,'cleave'],[dur*.87,'drag'],[dur,'idle']]
   if(id===1)k=[[0,'axeidle'],[hit*.28,'load'],[hit*.52,'maul0'],[hit*.72,'maul2'],[hit*.9,'maul4'],[hit,'crash'],[hit+(dur-hit)*.42,'crash'],[dur*.87,'haul'],[dur,'axeidle']]
  }else if(n==='wheel'||n==='counter'||n==='flurry'||n==='fireSpin'||n==='swing'){
   k=[[0,'wind'],[.06,'cut'],[dur*.34,'cut'],[dur*.59,'whip'],[dur*.86,'cut'],[dur,'idle']]
  }else if(n==='flip')k=[[0,'draw'],[.1,'tuck'],[.35,'tuck'],[.44,'unfold'],[.523,'cleave'],[.7,'drag'],[dur,'idle']]
  else if(n==='chase'||n==='piercer')k=[[0,'wind'],[hit*.72,'skim'],[hit,'pierce'],[hit+(dur-hit)*.4,'pierce'],[dur,'idle']]
  else if(attackPoses[n]){
   let [w,x,y,z,v]=attackPoses[n]
   k=[[0,w],[hit*.65,x],[hit*.92,y],[hit,n==='lift'?'toss':y],[hit+(dur-hit)*.41,z],[dur*.84,v],[dur,'idle']]
  }
 }
 if(!k)return null
 let j=0
 while(j<k.length-2&&t>k[j+1][0])j++
 let [s,l]=k[j],[end,h]=k[j+1],v=clamp((t-s)/(end-s),0,1)
 function sample(p){
  let variant=cuts[n]?p:variations[id]?.[p]||(['idle','low','hurt','guard'].includes(p)?arms[id].id+p:p)
  return rigs['hero_'+variant]||rigs['hero_'+p]||r
 }
 const from=sample(l),to=sample(h)
 // Preserve angular momentum through a strike. Ease only when reaching the final guard.
 let f=j===k.length-2?v*v*(3-2*v):v
 return {turn:lerp(from.turn,to.turn,f),tilt:lerp(from.tilt,to.tilt,f),hands:r.hands.map(([q],i)=>[q,mix3(from.hands[i][1],to.hands[i][1],f)])}
}
function sockets(a,b){
 let {name,p,d,sz,z,roll}=b
 const grunt=a.r==='foe'||a.r==='bow',boss=a.r==='lord'
 const id=boss?zones[region].weapon:a===hero?(a.act?a.weapon??selected:selected):a.weapon??0
 let r=rigs[name+'_'+p]
 if(!r)throw Error('Missing joint '+name+'_'+p)
 let w=(!grunt&&bimanual(a,b,id,r))||r
 const body=handle(PI/2-d,roll)
 const at=v=>plus3([a.x,a.y,z+18*sz],local3(body,[v[0],v[1],v[2]-18]),sz)

 let weapons=grunt?[a.r==='bow'?(a.kind==='repeater'?'crossbow':'longbow'):a.kind==='mauler'?'mace':a.kind==='runner'||a.kind==='assassin'?'twinblade':'pike']:[[boss||(a.act?a.curved:bag.curved)?'saber':'jian'],['mace'],['crossbow','crossbow'],['lance'],['twinblade','twinblade'],[]][id]
 const model=!boss&&!grunt&&game!=='choose'?(a.displayItem??equipped())?.model:null
 if(model)weapons=id===4?[model,model]:[model]
 if(a.act==='school8')weapons=[]
 const longGrip=model==='claymore'||model==='katana'
 const paired=!grunt&&a.act!=='school8'&&(id===3||id===1||longGrip||id===0&&['heavy','dive'].includes(a.act))
 const handGap=sz*(id===3?10:id===1?7:longGrip?6:4.55)
 let hold=[],sweep=[]
 for(let i=0;i<2;i++){
  let [sh,h]=w.hands[i],wp=weapons[i],az=w.turn,el=w.tilt,twist=.19
  h=h.slice()
  if(!a.act&&a.walking){
   let swing=sin(a.step*PI/2)*(i?1:-1)
   h[1]+=swing*2;el+=swing*.093
  }
  if(grunt){
   if(a.act){
    let u=clamp((a.t/moves[a.act][1]-.6)*2.5,0,1)
    az=lerp(-.9,0,u);el=lerp(.63,0,u);h[1]+=u*4
   }
   if(a.r==='bow'){az=0;el=0}
  }else if(id===2){
   if(p==='plant'&&i===0)wp=null
   az=(i?1:-1)*abs(az);el*=.15
   if(['sight','recoil'].includes(p)){az*=.24;el=p==='recoil'?.32:0}
   if(!a.act){h[0]=i?9:-9;h[1]=8}
  }else if(id===4){
   const back=a.act==='back',phase=a.act?a.t:0
   if(i){az=-az;el=.29-el*.54;twist=-.44}
   if(['slice','back','flurry','storm','fireSpin'].includes(a.act)){
    // A trailing arm sweeps back, then catches up on the opposite diagonal.
    let v=clamp((phase/moves[a.act][1]-.43)*.9,0,1)
    if(a.act==='slice'||back){
     const lead=i===+back
     az=(i?1:-1)*(lead?lerp(2.47,-1.32,v):lerp(.84,2.64,v))
     el=lead?lerp(.69,-.22,v):.28
     h=[(i?1:-1)*(lead?11-8*v:12),lead?3+13*v:5-10*v,lead?21-v*11:15]
    }else{
     let q=phase*13+i*PI
     h=[i?12:-12,4+5*sin(q),15+6*cos(q)]
     az=(i?1:-1)*(1.54-.38*sin(q));el=.53*cos(q)
     if(a.act==='storm'&&phase>1.23){
      let u=clamp((phase-1.23)/.21,0,1)
      az=(i?1:-1)*(.22+.66*(1-u));el=lerp(1.84,-.26,u);h=[i?7:-7,7+u*9,25-15*u]
     }
    }
    twist+=sin(phase*15)*.68
   }
  }else if(id===3){
   if(!a.act||a.guard){h=[-4.8,10,21];az=-1.22;el=.48}
   if(!i&&a.act==='sweep'&&a.t<1.42){twist+=a.t*8;az=-1.43+.24*cos(a.t*12);el=.1+.45*sin(11*a.t)}
  }else if(id===1&&!a.act){
   h=[-3,10,21];az=-.84;el=.88
  }else if(id===0){
   twist=a.act?.24+.8*cos(az):.29
   if(!a.act&&!a.guard){let breath=.045*sin(now*3+a.bias)
    az=longGrip?-.48:-.64;el=(longGrip?.89:.39)+breath
    h=longGrip?[-2.4,11,21]:i?[10,3,15]:[-9,8,16]}
   if(a.act==='wheel'||a.act==='counter'){az=-1.39;el=.15+.21*sin(a.t*15)}
  }
  if(!grunt&&id===5){
   let sign=i?1:-1, hit=moves[a.act]?.[1]||1
   let lead=a.act==='hook'?1:0,raise=0,thrust=0
   if(a.act==='fists'){
    let points=[.19,.39,.62,.94]
    hit=points.reduce((v,t)=>abs(t-a.t)<abs(v-a.t)?t:v)
    lead=hit===.39?1:0
   }
   if(a.act&&!['jump','dash'].includes(a.act)){
    let k=(a.t-hit)/(a.t<hit?.094:.16)
    thrust=max(0,1-k*k)
    if(a.act==='crusher'||hit===.94)raise=thrust*6
   }
   let reach=i===lead||a.act==='palm'||hit===.94?thrust:0
   h=[sign*(6-reach*3),sh[1]+6+reach*10,sh[2]+(a.guard?4:0)-2*reach+raise]
   if(!a.act&&!a.guard){h=[sign*10.4,sh[1]+2.5+sign*4.4*sin((a.step||0)*PI/2),sh[2]-10]}
   az=sign*.24;el=a.guard?.94:.3
  }
  if(!grunt&&id===1&&el>1.31)h[0]-=5*clamp((el-1.31)*3,0,1)
  if(game==='choose'){
   const t=now*2.4+a.bias,sign=i?1:-1
   h=[sign*(10.5+.53*cos(t)),3+sin(t*.66),14+sin(t)*.77]
   if(i===+(name==='lady'))h=[sign*(8.1+.36*cos(t)),6.9,17.8+.66*sin(t)]
  }
  if(cuts[a.act]&&id===1){
   const sign=a.act==='axeRise'?-1:1
   az+=sign*1.32*sin(PI*(a.t/moves[a.act][1]-1))
  }
  if(cuts[a.act]&&id===4){
   const lead=a.act==='saiRight'?1:a.act==='saiBarrage'?a.fired%2:0
   const pulse=cuts[a.act].times.reduce((v,t)=>max(v,1-abs(t-a.t)/.091),0)
   const f=i===lead||a.act==='saiLock'?pulse:0
   h=[(i?1:-1)*(9-4*f),6+13*f,17+3*f];az*=1-f
  }
  if(a.act==='school7'&&!i||a.act==='school8'){
   const reach=clamp(1-abs(a.t-.54)/.22,0,1)
   h=mix3(h,[i?4:-3,19,i?20:24],reach)
  }
  let basis=handle(az,el,twist).map(v=>local3(body,v))
  let hand=at(h)
  let shoulder=at(sh)
  if(paired&&i===1){
   basis=hold[0].basis
   hand=plus3(hold[0].hand,basis[1],-handGap)
  }else if(!grunt){
   // Project a single grip onto both arms' reach limits. Translate the whole shaft,
   // so a short reach never pulls one hand off the handle or separates the trail.
   const anchors=[shoulder]
   if(paired)anchors.push(plus3(at(w.hands[1][0]),basis[1],handGap))
   for(let pass=0;pass<(paired?3:1);pass++)for(const anchor of anchors){
    let span=plus3(hand,anchor,-1),length=hypot(...span)
    if(length>15.8*sz)hand=plus3(anchor,span,15.8*sz/length)
   }
  }
  hold.push({sh:shoulder,hand,basis,wp})
  if(wp&&!['longbow','crossbow'].includes(wp)){
   const len=weaponLengths[wp]
   for(let sign of wp==='lance'?[1,-1]:[1]){
    let tip=plus3(hand,basis[1],len*sz*sign)
    if(['twinblade','saber','katana','naginata'].includes(wp))tip=plus3(tip,basis[2],3.6*sz)
    sweep.push({hand,tip,hot:boss||id===4||id===1||grunt})
   }
  }
 }
 return {body,hold,sweep,grunt,at,r}
}
function assemble(a,b){
 const {name,p,d,z,sz,roll,hue,light}=b
 stack(name+'_'+p,a.x,a.y,z,sz,d,roll,hue,light,true)
 let {body,hold,grunt,at,r}=sockets(a,b)
 let lord=a.r==='lord'
 const wornTier=slot=>game==='choose'?0:lord?3*(1+region%3):a.displaySet??gearKey(slot)
 if(r.head){
  const preview=game==='choose',t=now+(name==='lady'?1.37:0)
  const relaxed=!a.act&&!a.walking&&!a.guard,blink=game!=='shop'&&t%3.7<.126
  const highlighted=preview&&pointer.y>158&&pointer.y<830&&pointer.x>138&&pointer.x<1494&&(pointer.x>816)===(name==='lady')
  const mood=a.hurt>0||a.fall!==undefined?'pain':a.act&&a.act!=='jump'?'fight':blink?'blink':relaxed&&(preview?highlighted||sin(t*1.2)>-.3:levelTime>0)?'smile':'calm'
  const turnHead=relaxed?(preview?.23:.135)*sin(t*1.62):0,nod=relaxed?(preview?.075:.047)*cos(t*2.4):.036
  const neck=handle(turnHead,nod).map(v=>local3(body,v))
  if(lord)part('demon'+region,at(r.head),neck,sz,8,0,light*1.14)
  else part((name==='lady'?'lan_':'son_')+mood,at(r.head),neck,sz,19,hue,light)
  if(!lord&&wornTier(1))part('crown'+wornTier(1),at(r.head),neck,sz,8,hue,light)
  if(wornTier(2))part('chest'+wornTier(2),at(r.body),body,sz,10,hue,light)
  if(wornTier(3)){
   part('skirt'+wornTier(3),at([0,0,r.hip]),body,sz,8,hue,light)
   for(let [k,f] of r.legs){
    let v=plus3(at(f),at(k),-1)
    part('shin'+wornTier(3),at(mix3(k,f,.48)),along3(v),sz,5,hue,light,1,max(.55,hypot(...v)/(9*sz)))
   }
  }
 }
 if(a.fall===undefined&&(lord||a===hero&&forms[a.act]&&!forms[a.act].school))weaponGlow(a,hold,sz,lord)
 if(a.r==='hero'&&!a.displayItem&&game!=='choose'&&a.fall===undefined&&activeCharm())enchantWeapon(hold,sz,activeCharm())
 if(a.frost>clock)for(let j=0;j<4;j++)part('crystal',at([9*cos(j*1.57),9*sin(j*1.57),5]),handle(j,0),.48,10,0,1.3)
 const sleeve=grunt?'soldierSleeve':name==='lady'?'jadeSleeve':lord?'lordSleeve':'sleeve'
 for(let [i,{sh,hand,basis,wp}] of hold.entries()){
  let sign=i?1:-1
  // Solve the elbow in the shoulder/wrist plane, bending outwards and slightly back.
  let along=normal3(plus3(hand,sh,-1)),pole=local3(body,[sign*.9,-.91,-1])
  let normal=normal3(cross3(along,cross3(pole,along)))
  let reach=hypot(...plus3(hand,sh,-1))/sz
  let elbow=plus3(mix3(sh,hand,.48),normal,sz*Math.sqrt(max(.4,49-reach*reach*.25)))
  const segment=(n,from,to)=>{
   let dist=plus3(to,from,-1)
   part(n,mix3(from,to,.5),along3(dist),sz,4,hue,light,1,hypot(...dist)/(8*sz))
  }
  segment(sleeve,sh,elbow);segment(grunt?'cuff':wornTier(2)?'guard'+wornTier(2):'wrist',elbow,hand)
  part('fist',hand,basis,sz,4,0,light)
  if(grunt&&a.kind==='shield'&&i===1)part('shield',plus3(hand,body[1],3),body,sz,12,hue,light)
  if(grunt&&a.kind==='assassin'&&i===1)part('twinblade',hand,basis,sz,12,hue,light)
  if(wp)part(lord?'relic'+region:wp,hand,basis,sz*(game==='choose'?.88:1),12,hue,light*(1.03+.07*abs(basis[0][0]*cam.cs+basis[0][1]*cam.sn)))
 }
}
// Each bow has its own release socket, also in the inverted one-hand stance.
function muzzles(a){
 let b=bodyFrame(a)
 return sockets(a,b).hold.filter(k=>k.wp==='crossbow'||k.wp==='longbow').map(k=>
  plus3(k.hand,local3(k.basis,k.wp==='crossbow'?[0,14,2]:[0,10,0]),b.sz))
}
