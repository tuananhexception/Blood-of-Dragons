// History is sampled by the fixed combat clock. Each sliver shares the weapon's two
// world-space endpoints. Moving the camera or entering hit stop cannot displace the arc.
function traceMotion(a){
 const n=a.act,h=a.history
 while(h.length&&clock-h[0].time>.163)h.shift()
 if(!n||n==='dash'||n==='jump'||a.hurt>0||n==='shot'||a.r==='bow'||a.r==='hero'&&a.weapon===2)return
 const [dur,hit]=moves[n]
 let t=a.t,active=t>=hit*.56&&t<min(dur*.83,hit+.14)
 if(forms[n])active=forms[n].hits.some(([q])=>t>=q-.154&&t<=q+.11)
 if(['sweep','storm','fireSpin','wheel','counter','flurry','swing'].includes(n))active=t>.05&&t<dur*.84
 if(n==='sweep')active=t>.125&&t<1.58
 if(n==='storm')active=t>.12&&t<1.51
 if(n==='flip')active=t>.22&&t<.61
 if(!active)return
 h.push({time:clock,s:sockets(a,bodyFrame(a)).sweep})
}
function wakeTrail(a){
 const h=a.history
 if(!h?.length||h.length<2)return
 let muted=a.r==='foe',life=muted?.067:a.weapon===1?.157:.122
 for(let j=1;j<h.length;j++){
  let old=h[j-1],cur=h[j],age=(clock-cur.time)/life
  if(age>1||age<0||cur.time-old.time>dt*1.6)continue
  for(let i=0;i<cur.s.length;i++){
   let x=old.s[i],y=cur.s[i]
   if(!x)continue
   let drift=plus3(y.tip,x.tip,-1),speed=hypot(...drift)
   if(speed<.33||speed>48)continue
   let slices=clamp(ceil(speed/(lightMode?2.15:1.36)),1,lightMode?8:18)
   for(let k=1;k<=slices;k++){
    const t=k/slices,fade=clamp(1-age-(1-t)*dt/life,0,1),tip=mix3(x.tip,y.tip,t),grip=mix3(x.hand,y.hand,t)
    let start=mix3(tip,grip,(.32+.45*fade)*(muted?.62:1)),axis=plus3(tip,start,-1)
    let tangent=normal3(cross3(drift,axis))
    let basis=hypot(...tangent)<.5?along3(axis):[normal3(cross3(axis,tangent)),normal3(axis),tangent]
    let width=(muted?.89:1.56)*(lightMode?1.3:1)
    part(y.hot?'flare':'wake',mix3(start,tip,.5),basis,width,3.5,a.r==='lord'?-.6:a.weapon===3?-.91:0,1.12,
     (muted?.052:.115)*fade**1.5*min(1,speed/2.8),hypot(...axis)/(20*width),2)
   }
  }
 }
}
function lightRay(at,v,size,len,hue,alpha){
 part('spark',at,along3(v),size,4,hue,1.14,alpha*.155,len/(size*20),1)
}
function blaze(x,y,s,t,z=0){
 part('blaze'+floor((t*13)%6),[x,y,z],handle(t*.87,0),s,0,0,1.22)
 for(let j=0;j<4;j++){
  let u=(t*.81+j*.274)%1
  lightRay([x+s*(cos(j*9+t)*6+u*8),y+s*sin(j*9)*4,z+s*(7+27*u)],[.24,0,1],.6*s,3*s,0,1-u)
 }
}
function halo(center,r,ratio,hue,fade,vertical=0){
 const count=lightMode?18:32
 for(let j=0;j<count;j++){
  let q=j*T/count,s=sin(q),c=cos(q)
  let pos=plus3(center,[r*c,r*s*(1-vertical),vertical*r*s])
  lightRay(pos,[-s,c*(1-vertical),vertical*c],ratio,r*T/count*1.13,hue,fade)
 }
}
function volumeEffect(e){
 const {n,x,y,z,s}=e
 let t0=FX[n].act?.hits?.[0]?.t||0
 let v=clamp((e.t-(e.face!==undefined?t0:0))/max(.01,FX[n].frames/30-t0),0,1),a=1-v
 let q=project(x,y,z)
 if(q.depth<20||q.depth>890||q.x< -q.k*250||q.x>1632+q.k*250)return
 let dir=e.face??e.dir??0
 if(n==='heal'){
  for(let j=0;j<18;j++){
   let w=j*2.4+v*5,u=(j*.27+v)%1
   lightRay([x+cos(w)*17,y+sin(w)*17,z+u*51],[.1,0,1],1.24*s,11,1.78,a)
  }
  halo([x,y,2+v*37],s*22,1.17,1.95,a*.62);return
 }
 if(n==='thrust'){
  let d=[cos(dir),sin(dir),0],base=e.tip||[x,y,z+15],p=plus3(base,d,(e.tip?0:16)+s*(e.tip?78:143)*(1-a*a))
  if(e.volley)part('arrow',p,along3(d),1.17,4,.7,1.23)
  lightRay(plus3(p,d,-13),d,1.76,36,e.tip?2.91:0,a*.73)
  return
 }
 if(n==='ground-slam'||n==='heavy-landing'||n==='heavy-cleave'||n==='fire-ring'){
  let fire=n==='fire-ring'
  let size=(fire?69:n==='heavy-cleave'?43:82)*s
  let u=1-a**3,r=(.12+u*.88)*size
  let c=[x,y,1.6]
  if(n==='heavy-cleave')c=plus3(c,[cos(dir),sin(dir),0],44)
  halo(c,r,2.05,0,.62*a)
  let count=lightMode?12:21
  for(let j=0;j<count;j++){
   let theta=j*T/count+v*.21,scale=.68+.3*cos(j*4),pos=plus3(c,[cos(theta),sin(theta),0],r*(.77+.21*sin(2*j)))
   if(fire){
    if(j%2===0)part('blaze'+floor((v*17+j)%6),pos,handle(theta,.08),s*(.35+.59*scale)*a**.54,0,0,1.18)
   }else{
    let h=max(0,sin(v*PI))*s*26*scale
    if(j%2===0)part('shard',plus3(pos,[0,0,h]),handle(theta,v*6+j),s*scale*a*1.38,3)
    part('dust',pos,handle(theta*1.5,v*.5),s*(.71+u)*scale,1,0,.99,a*.071,1,1)
   }
   lightRay(plus3(pos,[0,0,4+v*17]),[cos(theta),sin(theta),.8],1.43*s,12*s,0,a*.77)
  }
  return
 }
 if(n==='hit-spark'||n==='parry'||n==='blunt-hit'||n==='uppercut'){
  let parry=n==='parry',r=(1-a*a)*34*s
  const c=[x,y,z+(n==='uppercut'?15+v*20:0)]
  if(parry)halo(c,r*1.5,1.95,2.7,a*.68,1)
  for(let j=0;j<(lightMode?8:15);j++){
   let w=j*2.4+dir,d=[cos(w),sin(w),sin(j*1.71)*1.4+.34]
   const p=plus3(c,d,r*(.77+.34*cos(7*j)))
   lightRay(p,d,(.87+1.56*a)*s,(3+18*a)*s,parry?2.71:j%3?0:.3,.91*a)
  }
 }
 // Directional sword, spear and spin moves are drawn from the actual sampled grip in wakeTrail.
}
function ambiance(select){
 for(let f of fires){
  let p=project(f.x,f.y,14)
  if(p.depth<33||p.depth>(lightMode?484:825)||p.x< -90||p.x>1722||p.depth<cam.dist*.64&&abs(p.x-816)<453)continue
  let t=now+abs(f.x)*.117
  if(f.n==='leaf-storm'){
   for(let j=0;j<18;j++){
    let a=t*1.45+j*2.4
    part('leaf',[f.x+cos(a)*23,f.y+sin(a)*23,1+(j*15+t*29)%93],handle(a,t+j,a),.74,4)
   }
  }else blaze(f.x,f.y,f.s*1.41,t)
 }
 // Repeating wind cells are anchored to the ground, including when turning in place.
 for(let i=0;i<(lightMode?43:109);i++){
  let t=now*(.62+i%8*.13)+i*3.75
  let x=cam.x+((i*241+now*(26+i%4*10)-cam.x)%702+702)%702-351
  let y=cam.y+((i*153.4+now*15-cam.y)%690+690)%690-345
  let z=38+27*sin(t)+30*cos(t*.5)
  let at=[x,y,z]
  if(z>1)part('leaf',at,handle(t,t*.61,3*t),.37+i%4*.082,4,region===6?2.9:0,1.15)
  if(i%7===0)lightRay(at,[1,.36,.12*cos(t)],.61,30,0,.138)
 }
 if(select)return
 for(let p of particles){
  let t=p.t/p.life,pos=[p.x,p.y,p.z]
  if(p.dust)part('dust',pos,handle(p.x*.133,t*.43),.42+t*.96,3,0,1,(1-t)*.072,1,1)
  else lightRay(pos,[p.dx,p.dy,p.dz],1.03,4+9*(1-t),0,.9*(1-t))
 }
 for(let p of arrows){
  let d=[cos(p.d),sin(p.d),0],a=[p.x,p.y,p.z??14]
  if(p.muzzle)a=mix3(p.muzzle,a,clamp(p.t/.095,0,1))
  part('arrow',a,along3(d),1,4,p.friendly?2.7:0,1.22)
  lightRay(plus3(a,d,-10),d,1.03,23,p.friendly?2.74:0,.68)
 }
 for(let h of hazards){
  let pos=[h.x,h.y,300*clamp(h.t/1.32,0,1)],d=[-.14,0,-1]
  part('arrow',pos,along3(d),2,4)
  lightRay(plus3(pos,d,-18),d,2.88,36,0,.93)
 }
 for(let p of loot)part('potion',[p.x,p.y,7+sin(now*4)*2],handle(now*1.6,0),1.39,4)
 for(let e of fx)volumeEffect(e)
 for(let m of mobs)if(m.burn>0)blaze(m.x,m.y,.76,clock+3,m.z+5)
 if(hero.guard){
  let normal=[cos(hero.d),sin(hero.d),0],side=[-normal[1],normal[0],0]
  let c=plus3([hero.x,hero.y,20+(riding?22:0)],normal,13)
  for(let j=0;j<32;j++){
   let t=j*T/32+now*.6
   let q=plus3(plus3(c,side,cos(t)*17),[0,0,sin(t)*19])
   lightRay(q,plus3(mult3(side,-sin(t)),[0,0,cos(t)]),1.45,5,2.82,.63)
  }
 }
}
