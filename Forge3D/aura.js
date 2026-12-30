// Camera-facing pixelfx sprites share the stacks' depth buffer. A single batch
// mixes the opaque pixel art and additive light before the HUD is drawn.
let auraProgram,auraVAO,auraBuffer
const auraQueue=[],auraVertices=new Float32Array(96*6*7)
async function loadAuras(){
 const pixels=await unpackStream(auraData)
 const {w,h}=auraAtlas
 if(pixels.byteLength!==w*h*4)throw Error('Dữ liệu hiệu ứng lỗi')
 auraProgram=program(
  `layout(location=0) in vec3 pos;
  layout(location=1) in vec4 style;
  out vec4 uv;
  void main(){
   uv=style;
   gl_Position=vec4((pos.x/816.-1.)*pos.z,(1.-pos.y/459.)*pos.z,pos.z*1.001-14.,pos.z);
  }`,
  `uniform highp sampler2D sheet;
  in vec4 uv;
  out vec4 frag;
  void main(){
   vec4 src=texture(sheet,uv.xy);
   vec3 k=vec3(.57735027);
   float c=cos(uv.w);
   vec3 rgb=src.rgb*c+cross(k,src.rgb)*sin(uv.w)+k*dot(k,src.rgb)*(1.-c);
   frag=vec4(max(vec3(0.),rgb),src.a)*uv.z;
  }`,'sheet')
 gl.useProgram(auraProgram.p);gl.uniform1i(auraProgram.sheet,4)
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixels))
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST)
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
 gl.activeTexture(gl.TEXTURE3)
 auraVAO=gl.createVertexArray();gl.bindVertexArray(auraVAO)
 auraBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,auraBuffer)
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0)
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12)
 gl.bindVertexArray(null)
}
function aura(name,at,phase,width,alpha=1,hue=0,angle=0,stretch=1,behind=0){
 if(width<1||alpha<.015||auraQueue.length>=(lightMode?48:96))return
 const q=project(...at),r=q.k*width
 if(q.depth<20||q.depth>1050||q.x< -r||q.x>1632+r||q.y< -r||q.y>918+2*r)return
 const clip=auraAtlas.clips[name],rect=clip.rects[floor((phase%1)*clip.rects.length)]
 // Place a corona behind the whole model without shifting its screen centre.
 q.depth+=behind
 if(rect.length)auraQueue.push({q,rect,scale:r/clip.w,alpha,hue,angle,stretch})
}
function flushAuras(){
 if(!auraQueue.length)return
 auraQueue.sort((a,b)=>b.q.depth-a.q.depth)
 let n=0
 const v=auraVertices
 for(const {q,rect,scale,alpha,hue,angle,stretch} of auraQueue){
  const [x,y,w,h,dx,dy]=rect,c=cos(angle)*scale,s=sin(angle)*scale
  for(const i of [0,1,2,2,1,3]){
   const u=i&1?w:0,t=i&2?h:0,a=dx+u,b=(dy+t)*stretch
   v[n++]=q.x+a*c-b*s;v[n++]=q.y+a*s+b*c;v[n++]=q.depth
   v[n++]=(x+u)/auraAtlas.w;v[n++]=(y+t)/auraAtlas.h;v[n++]=alpha;v[n++]=hue
  }
 }
 gl.useProgram(auraProgram.p);gl.bindVertexArray(auraVAO);gl.bindBuffer(gl.ARRAY_BUFFER,auraBuffer)
 gl.bufferData(gl.ARRAY_BUFFER,v.subarray(0,n),gl.STREAM_DRAW)
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 gl.drawArrays(gl.TRIANGLES,0,n/7)
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(stackVAO)
}

// Hue offsets from the amber palette, in the same order as school.js.
const spellTint=[.14,1.54,-.78,2.64,-1.65,-.38,2.25,-.91,1.97,1.72]
const auraBursts=[]
function burstAt(name,at,width,life,hue=0,alpha=1,start=0){
 if(auraBursts.length>=24)auraBursts.shift()
 auraBursts.push({name,at,width,life,hue,alpha,start,born:clock})
}
function impactAura(p,target){
 const at=[target.x,target.y,target===p?p.z:target.z+22],big=p.kind===7||p.kind===8
 if(p.kind===4)burstAt('zap',at,85,.37,-.38,1,.07)
 else if(big)burstAt('burst',at,153,.65,spellTint[p.kind],.87,.15)
 burstAt('stars',at,big?104:63,big?.56:.4,big?0:spellTint[p.kind],.94,.04)
}
function castAuras(){
 const n=hero.act
 if(forms[n]?.school&&hero.t<moves[n][1]){
  const u=hero.t/moves[n][1],i=Number(n.slice(6)),large=i===7||i===8
  const hand=sockets(hero,bodyFrame(hero)).hold[0].hand
  aura('charge',hand,u*.86,(large?90:58)*(.46+.54*u),min(1,u*5),spellTint[i])
  if(large)aura('seal',[hero.x,hero.y,hero.z+1],u*.38,96+24*u,min(1,4*u),i===7?0:1.97,0,clamp(cam.st/.3,.68,1.65))
 }
 for(const b of auraBursts){
  const u=(clock-b.born)/b.life
  if(u>=0&&u<1)aura(b.name,b.at,lerp(b.start,.999,u),b.width,b.alpha*min(1,(1-u)*5),b.hue)
 }
}
// Directional tails track the projection of the flight path, including camera yaw.
function boltTrail(at,p,size,hue){
 const a=project(...at),b=project(...plus3(at,p.dir,-28))
 const dx=a.x-b.x,dy=a.y-b.y,ratio=min(1,hypot(dx,dy)/(28*a.k))
 aura('bolt',at,p.t*1.48,size*(.39+.61*ratio),.83,hue,atan2(dy,dx),1.4-.4*ratio)
}
