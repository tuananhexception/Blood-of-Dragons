// A signed clearance field shared by movement, AI, the ground shader and the map.
// Positive = playable. Values are sampled at texel centres every eight world units.
let fieldPlan,terrainTexture
const gridPitch=8
function buildCorridors(){
 const {span,roads}=fieldPlan
 const half=ceil(span/gridPitch)+1,n=2*half+1
 const margin=new Float32Array(n*n).fill(-255),pixels=new Uint8Array(n*n*2)
 for(let {points,width} of roads){
  for(let k=1;k<points.length;k++){
   const a=points[k-1],b=points[k],dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy
   const range=width+315
   const lo=x=>max(-half,floor((x-range)/gridPitch)),hi=x=>min(half,ceil((x+range)/gridPitch))
   for(let y=lo(min(a.y,b.y));y<=hi(max(a.y,b.y));y++){
    for(let x=lo(min(a.x,b.x));x<=hi(max(a.x,b.x));x++){
     const u=x*gridPitch-a.x,v=y*gridPitch-a.y,t=clamp((u*dx+v*dy)/len2,0,1)
     const d=Math.sqrt((u-dx*t)**2+(v-dy*t)**2),i=(y+half)*n+x+half
     const radius=width+max(0,1-min(t,1-t)*Math.sqrt(len2)/174)*48
     margin[i]=max(margin[i],radius-d)
     pixels[2*i+1]=max(pixels[2*i+1],round(255*max(0,1-d/(width*.58))))
    }
   }
  }
 }
 for(let i=0;i<margin.length;i++){
  let x=(i%n-half)*gridPitch,y=(floor(i/n)-half)*gridPitch
  margin[i]+=9*sin(x*.019+route)*cos(y*.022)+4*sin(y*.039-x*.027)
  pixels[2*i]=clamp(round(128+margin[i]/2),0,255)
 }
 Object.assign(fieldPlan,{n,half,margin})
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,terrainTexture)
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,n,n,0,gl.RG,gl.UNSIGNED_BYTE,pixels)
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)
}
function clearance(x,y){
 if(town||practice)return Infinity
 const {n,half,margin}=fieldPlan
 let u=x/gridPitch+half,v=y/gridPitch+half,a=floor(u),b=floor(v),i=a+b*n
 if(a<0||b<0||a>=n-1||b>=n-1)return -255
 return lerp(lerp(margin[i],margin[i+1],u-a),lerp(margin[i+n],margin[i+n+1],u-a),v-b)
}
function bankLimit(a,r){
 if(town||practice)return
 for(let i=0;i<3;i++){
  let {x,y}=a,m=clearance(x,y)
  if(m>=r)return
  let dx=clearance(x+4,y)-clearance(x-4,y),dy=clearance(x,y+4)-clearance(x,y-4)
  let k=(r-m+.25)/max(.01,hypot(dx,dy))
  a.x+=dx*k;a.y+=dy*k
 }
}
// Repeatable decoration along both banks; reserve every junction and gate approach.
function dressField(put,fire,rnd){
 const profiles=[
  ['reed','rice','tree0','bush','skiff','lotus','mangrove'],
  ['bamboo','bamboo','bush','tree0','bamboo','fir','spire'],
  ['rock2','wreck','pillar','torchpost','spire','spire','rock1'],
  ['reed','mangrove','lotus','bush','lotus','skiff','mangrove'],
  ['tree1','bush','tree1','lamp','tree1','spire','fir'],
  ['cactus','pillar','rock1','wreck','mesa','mesa','pillar'],
  ['firSnow','rock1','firSnow','torchpost','alp','alp','firSnow'],
  ['wreck','tent','spikes','song','hut','tent','spire'],
  ['fir','torchpost','pillar','tree0','spire','spire','hall'],
  ['wall','song','lamp','pillar','hall','hut','gate']
 ][region]
 const used=new Set(),wet=region===0||region===3
 for(let {points,width} of fieldPlan.roads){
  for(let k=1;k<points.length;k++){
   const a=points[k-1],b=points[k],len=distance(a,b),d=aim(a,b)
   for(let side of [-1,1])for(let t=40+rnd()*50;t<len;t+=70+rnd()*55){
    for(let layer=0;layer<3;layer++){
     const off=side*(width+[-42,62,215][layer]+rnd()*41)
     let x=a.x+t*cos(d)-off*sin(d),y=a.y+t*sin(d)+off*cos(d)
     const edge=clearance(x,y),key=round(x/85)+128*round(y/85)
     if(used.has(key)||edge>64||fieldPlan.exits.some(q=>distance(q,{x,y})<212))continue
     if(layer&&edge>-34||!layer&&edge<12)continue
     let name=profiles[(layer?4:0)+floor(rnd()*(layer?3:4))]
     const building=['hut','hall','gate','tent','wall','spikes'].includes(name)
     if(building&&edge>-57)continue
     used.add(key)
     let size=.83+rnd()*.46+(layer===2&&!wet?.93:0)
     put(name,x,y,size,building?d-side*PI/2:rnd()*T,region===8?.94:0)
     if(name==='torchpost'||name==='tent'||region===7&&name==='wreck')fire(x+19,y+12,region===7?1.4:.63,'campfire')
     if(layer===0&&rnd()<.28&&region!==6)put(wet?'reed':'bush',x+12,y+9,.67)
    }
   }
  }
 }
}
