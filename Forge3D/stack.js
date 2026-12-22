// Sparse sprite stacking. The texels of horizontal slices share one perspective depth buffer.
// No baked view angles. The same camera transform is used for touch, effects and minimap.
const surface=document.createElement('canvas')
surface.width=816;surface.height=459
const gl=surface.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
let lightMode=false
function switchQuality(){
 lightMode=!lightMode;surface.width=lightMode?576:816;surface.height=lightMode?324:459
 try{localStorage.setItem("DL.light",lightMode?"1":"0")}catch{}
}
let skyProgram,stackProgram,stackVAO
const shared=`
precision highp float;
uniform vec4 eye; // reference point, camera boom length and height
uniform vec4 basis; // yaw and pitch
uniform vec4 env; // height offset, focal length divided by viewport half-height, time, yaw
uniform vec3 haze;
uniform vec3 tint;
vec3 fog(vec3 rgb,float depth) {
 return mix(rgb,haze,smoothstep(380.,1230.,depth)*.97);
}`
function program(v,f,names){
 const p=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  let shader=gl.createShader(type)
  gl.shaderSource(shader,'#version 300 es\n'+shared+src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(p,shader)
 }
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 let o={p};for(let n of ('eye basis env haze tint '+names).split(' '))o[n]=gl.getUniformLocation(p,n)
 return o
}
async function loadStacks(){
 if(!gl)throw Error('Hãy mở trong Chrome hoặc Safari có WebGL 2')
 try{if(localStorage.getItem("DL.light")==="1")switchQuality()}catch{}
 if(!window.DecompressionStream)throw Error('Cần trình duyệt hỗ trợ giải nén gzip. Hãy cập nhật Chrome hoặc Safari.')
 // Bound temporary allocations on mobile instead of materializing one JS array per byte.
 const chunks=[]
 for(let j=0;j<streamData.length;j+=262144){
  let part=atob(streamData.slice(j,j+262144)),bytes=new Uint8Array(part.length)
  for(let i=0;i<part.length;i++)bytes[i]=part.charCodeAt(i)
  chunks.push(bytes)
 }
 let stream=new Blob(chunks).stream().pipeThrough(new DecompressionStream('gzip'))
 let array=await new Response(stream).arrayBuffer()
 stackVAO=gl.createVertexArray();gl.bindVertexArray(stackVAO)
 const v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW)
 for(let i=0;i<6;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,1,gl.UNSIGNED_BYTE,i>=3,0,i*(array.byteLength/6))
 }
 gl.bindVertexArray(null)
 setupJoints()
 stackProgram=program(`
 layout(location=0) in float px;layout(location=1) in float py;layout(location=2) in float pz;
 layout(location=3) in float cr;layout(location=4) in float cg;layout(location=5) in float cb;
 layout(location=6) in vec4 limbX;
 layout(location=7) in vec4 limbY;
 layout(location=8) in vec4 limbZ;
 layout(location=9) in vec4 material;
 uniform vec4 objectPos;
 uniform vec4 turn;
 uniform vec4 style; // sample width, character palette, lighting, origin z
 out vec4 ink;
 vec3 dye(vec3 rgb,float angle){
  vec3 k=vec3(.5773503);
  return rgb*cos(angle)+cross(k,rgb)*sin(angle)+k*dot(k,rgb)*(1.-cos(angle));
 }
 void main(){
  vec3 color=vec3(cr,cg,cb);vec3 q=vec3(px,py,pz)-vec3(128.,128.,0.);
  vec3 a;
  vec4 mat;
  if(style.w<0.){
   a=mat3(limbX.xyz,limbY.xyz,limbZ.xyz)*q+vec3(limbX.w,limbY.w,limbZ.w)-eye.xyw;
   mat=material;
  }else{
  q.z-=style.w;
  q.yz=mat2(turn.z,turn.w,-turn.w,turn.z)*q.yz;
  q.z+=style.w;
  q.xy=mat2(turn.x,turn.y,-turn.y,turn.x)*q.xy;
  a=objectPos.xyz+q*objectPos.w-eye.xyw;
  mat=vec4(style.xyz,1.);
  }
  if(a.z+eye.w<-.25){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;return;}
  float across=dot(a.xy,basis.xy);
  float ahead=eye.z+dot(a.xy,vec2(basis.y,-basis.x));
  float depth=ahead*basis.z-a.z*basis.w;
  float vertical=ahead*basis.w+a.z*basis.z;
  gl_Position=vec4(across*env.y*.5625,vertical*env.y+depth*env.x,depth*1.001-14.,depth);
  gl_PointSize=clamp(mat.x*env.y*229.5/max(depth,4.),1.,24.);
  vec3 col=mat.y==0.?color:max(vec3(.026),dye(color,mat.y));
  ink=vec4(fog(col*mat.z*mix(vec3(1.),tint,.18),depth),mat.w);
 }`,`
 in vec4 ink;
 out vec4 frag;
 void main(){frag=ink;}`,'objectPos turn style')
 skyProgram=program(`
 out vec2 ray;
 void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
  gl_Position=vec4(p,.999,1.);
  ray=vec2(p.x*1.77777778,p.y-env.x)/env.y;
 }`,`
 in vec2 ray;
 out vec4 frag;
 uniform sampler2D land,panorama,stone;
 uniform int city,biome;
 uniform float border;
 void main(){
  float slope=basis.w-ray.y*basis.z;
  float ahead=basis.z+ray.y*basis.w;
  float az=env.w+atan(ray.x,ahead);
  float depth=eye.w/max(slope,.00001);
  vec2 st=vec2(az/6.2831853+.5,clamp(.67+slope*.947,0.,.994));
  vec3 sky=texture(panorama,st).rgb;
  float sunD=length(vec2(sin(az-.39),slope+.19));
  sky+=vec3(.43,.37,.18)*(1.-smoothstep(0.,.28,sunD));
  if(sunD<.047)sky=vec3(1.,.985,.76);
  sky=mix(sky,haze,smoothstep(-.11,.058,slope));
  if(city==0){
   if(biome==8)sky*=vec3(.22,.24,.47);
   if(biome==6)sky=mix(sky,vec3(.79,.88,1.),.6);
   if(biome==7)sky*=vec3(1.,.64,.51);
  }
  if(slope<=0.||depth>1350.){frag=vec4(sky,1.);return;}
  vec2 w=eye.xy+basis.xy*(ray.x*depth)+vec2(basis.y,-basis.x)*(ahead*depth-eye.z);
  vec2 uv=w/vec2(1240.,1160.)+.5;
  vec3 soil=texture(land,uv).rgb*tint;
  vec3 color=soil;
  if(city==1){
   color=texture(stone,uv).rgb*vec3(1.31,1.26,1.21);
   if(abs(w.x)>286.&&abs(w.y)>200.)color=soil*vec3(.53,.96,.52);
  }else{
   float path=abs(w.x+sin(w.y*.008+float(biome))*58.);
   if(path<42.)color=soil*1.17;
   if(biome%3==1&&path>167.)color*=vec3(.74,1.25,.88);
   if(biome%3==2&&mod(abs(w.x)+abs(w.y),253.)<25.)color*=.84;
  }
  float rim=max(abs(w.x),abs(w.y));
  float bank=abs(w.x)+13.*sin(w.y*.021);
  bool wet=city==0&&(biome==0||biome==3)&&bank>147.&&bank<(biome==3?354.:290.);
  if(rim>border+25.||wet){
   float wave=sin(floor(w.y*.38)*9.+env.z*.97+sin(floor(w.x*.081)));
   color=mix(vec3(.11,.32,.39),vec3(.35,.62,.65),wave>.88?.66:.14);
  }
  if(city==0 && (biome==5||biome==8)&&abs(w.x)<161.){
   color=texture(stone,uv).rgb*tint;
   if(biome==8)color*=.71;
  }
  if(rim>border-2.&&rim<border+3.)color*=1.6;
  frag=vec4(fog(color,depth),1.);
 }`,'land panorama stone city border biome')
 gl.useProgram(skyProgram.p)
 for(let [i,name,sampler] of [[0,'field','land'],[1,'sky','panorama'],[2,'town','stone']]){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art[name])
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST)
  gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(skyProgram[sampler],i)
 }
}
let yaw=0,pitch=.30,boom=212,cam={},scene,activeSky
function updateEye(){
 let choose=game==='choose'
 let angle=choose?.085*sin(now*.55):yaw
 let tilt=choose?.139:pitch,dist=choose?159:boom+(riding?36:0)
 let h=choose?19:studio?27+hero.z*.76+(riding?17:0):22+hero.z*.52+(riding?15:0)
 let x=choose?0:camera.x+rand(-shake,shake)*.38,y=choose?0:camera.y+rand(-shake,shake)*.38
 cam={x,y,dist,angle,cs:cos(angle),sn:sin(angle),ct:cos(tilt),st:sin(tilt),a:dist*cos(tilt),h:dist*sin(tilt)+h,
  f:choose?942:798,off:choose?-.035:studio?-.065:-.134}
 scene=zones[town||practice?0:region]
 activeSky=town||practice?[.99,.79,.606]:scene.fog
}
function project(x,y,z=0){
 let c=cam,u=x-c.x,v=y-c.y,a=c.a+c.sn*u-c.cs*v,h=z-c.h
 let depth=a*c.ct-h*c.st,k=c.f/max(.01,depth)
 return {x:816+k*(c.cs*u+c.sn*v),y:459*(1-c.off)-k*(a*c.st+h*c.ct),k,depth}
}
function unproject(x,y){
 let c=cam,v=(459*(1-c.off)-y)/c.f,den=c.st-v*c.ct
 if(den<.035)return null
 let d=c.h/den,u=(x-816)/c.f*d,w=(c.ct+v*c.st)*d-c.a
 return {x:c.x+u*c.cs+w*c.sn,y:c.y+u*c.sn-w*c.cs}
}
function useProgram(p){
 gl.useProgram(p.p);let c=cam
 gl.uniform4f(p.eye,c.x,c.y,c.a,c.h)
 gl.uniform4f(p.basis,c.cs,c.sn,c.ct,c.st)
 gl.uniform4f(p.env,c.off,c.f/459,now,c.angle)
 gl.uniform3fv(p.haze,activeSky);gl.uniform3fv(p.tint,scene.tint)
}
function beginStack(){
 updateEye()
 gl.viewport(0,0,surface.width,surface.height);gl.clear(gl.DEPTH_BUFFER_BIT)
 gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null)
 useProgram(skyProgram)
 gl.uniform1i(skyProgram.city,+(town&&!practice));gl.uniform1i(skyProgram.biome,practice?2:region);gl.uniform1f(skyProgram.border,bounds())
 gl.drawArrays(gl.TRIANGLES,0,3)
 gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(stackVAO);useProgram(stackProgram)
}
function stack(n,x,y,z,scale=1,dir=PI/2,roll=0,hue=0,light=1,actor=false){
 let pos=project(x,y,z+20),d=pos.depth
 if(d<14||d>1170||pos.x< -pos.k*110*scale||pos.x>1632+pos.k*110*scale||pos.y< -pos.k*120*scale||pos.y>918+pos.k*140*scale)return
 let rows=stacks[n]
 if(!rows)throw Error('Missing stack '+n)
 let tier=actor?(d>530?2:d>305?1:0):(d>370?2:d>158?1:0)
 if(n.startsWith('tree')||n==='hall'||n==='hut')tier=max(1,tier)
 if(lightMode)tier=max(tier,actor?1:d>234?2:1)
 let [start,count,cell]=rows[min(tier,rows.length-1)],s=scale*rows[0][2]
 let p=stackProgram
 gl.uniform4f(p.objectPos,x,y,z,s)
 gl.uniform4f(p.turn,sin(dir),-cos(dir),cos(roll),sin(roll))
 gl.uniform4f(p.style,cell*scale*(surface.height/459)*(tier===0?1.52:1.64),hue,light,roll?18/rows[0][2]:0)
 gl.drawArrays(gl.POINTS,start,count)
}
let shadows
function shadowBatch(all){
 if(!shadows)shadows=program(`
 uniform vec4 blob;out vec2 local;
 void main(){
 local=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 vec2 p=blob.xy+local*blob.zw-eye.xy;
 float right=dot(p,basis.xy),along=eye.z+dot(p,vec2(basis.y,-basis.x));
 float depth=along*basis.z+eye.w*basis.w;
 gl_Position=vec4(right*env.y*.5625,(along*basis.w-eye.w*basis.z)*env.y+depth*env.x,depth-.01,depth);
 }`,`
 in vec2 local;
 out vec4 frag;
 void main(){float d=length(local);if(d>1.)discard;frag=vec4(.07,.025,.08,.49*(1.-smoothstep(.41,1.,d)));}`,'blob')
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 useProgram(shadows);gl.bindVertexArray(null)
 for(let o of all){
  if(lightMode&&!o.r)continue
  let w=o.r?(o.r==='lord'?28:o===hero&&riding?24:16):o.n.startsWith('tree')?47:o.n==='gate'||o.n==='hall'?75:27
  gl.uniform4f(shadows.blob,o.x+3,o.y+4,w,w*.77);gl.drawArrays(gl.TRIANGLES,0,3)
 }
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(stackVAO);useProgram(stackProgram)
}
