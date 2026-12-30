// Build from the pixelfx checkout alongside Forge3D. No Node dependency at runtime.
import {loadEffect,renderFrames} from '../pixelfx/tools/lib/fxlib.mjs'
import {writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'

const gold=['#311135','#782047','#c43f2a','#ec7214','#ffb41b','#ffda59','#fff4ac','#ffffff']
const clips={
 charge:['arcane/spell-charge',20,[59,58],gold],
 seal:['arcane/rune-circle',12,null,gold],
 sun:['holy/sunburst',15,null,gold],
 grace:['holy/blessing',14,null,gold],
 shield:['holy/divine-shield',15,[44,46],gold],
 burst:['arcane/mana-burst',15,[104,96],gold],
 stars:['pickups/collect-burst',20,[56,64],gold],
 bolt:['fire/fireball',20],
 snow:['ice/snowflake-burst',12,[70,58]],
 zap:['lightning/zap-hit',24],
 flame:['fire/spirit-flame',16,null,['#290426',...gold]],
 pearl:['arcane/arcane-orb',20,[68,52],gold]
}
const tiles=[],atlas={w:2048,h:0,clips:{}}
for(const [name,[id,fps,pivot,palette]] of Object.entries(clips)){
 const fx=await loadEffect(id)
 const {w,h,frames}=renderFrames(fx,{fps,actor:false,bg:'none',options:palette?{palette}:{}})
 const [ox,oy]=pivot||fx.meta.origin,rects=[]
 atlas.clips[name]={w,rects}
 for(const {raw,light} of frames){
  // Keep premultiplied ink and additive light in one texel, even at zero alpha.
  const rgba=Buffer.alloc(w*h*4)
  let l=w,r=0,t=h,b=0
  for(let i=0;i<raw.length;i++){
   if(!raw[i]&&!light[i])continue
   const a=raw[i]>>>24
   for(let c=0;c<3;c++){
    const src=(raw[i]>>>(c*8))&255,glow=(light[i]>>>(c*8))&255
    rgba[4*i+c]=Math.min(255,Math.round(src*a/255)+4*Math.round(glow/4))
   }
   rgba[4*i+3]=a
   if(!rgba.readUInt32LE(i*4))continue
   const x=i%w,y=Math.floor(i/w)
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
  }
  const rect=[];rects.push(rect)
  if(l<=r)tiles.push({rect,rgba,w,l,t,ox,oy,width:r-l+1,height:b-t+1})
 }
}
// Height sorted shelves, no padding needed with nearest sampling and no mipmaps.
let x=0,y=0
for(const tile of tiles.sort((a,b)=>b.height-a.height)){
 const {rect,l,t,ox,oy,width,height}=tile
 if(x+width>atlas.w){x=0;y=atlas.h}
 rect.push(x,y,width,height,l-ox,t-oy)
 x+=width;atlas.h=Math.max(atlas.h,y+height)
}
const output=Buffer.alloc(4*atlas.w*atlas.h)
for(const {rect:[x,y,width,height],rgba,w,l,t} of tiles){
 for(let j=0;j<height;j++){
  const start=4*((j+t)*w+l)
  rgba.copy(output,4*((j+y)*atlas.w+x),start,start+width*4)
 }
}
const packed=gzipSync(output,{level:9})
writeFileSync('assets/aura.gz',packed)
writeFileSync('assets/aura.json',JSON.stringify(atlas))
console.log(tiles.length,'frames',atlas.w,atlas.h,packed.length,'bytes')
