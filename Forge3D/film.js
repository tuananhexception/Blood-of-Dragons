// Hồi trống thứ ba — in-engine action short. Only affects the recording page.
(()=>{
let seed=431,shot=-1,boss,boats=[],eventTime=0,eyeZ=24,staged=[],sounds=[],flare=0,moon=0,wind=0
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
chooseGeneral(1);bag.owned.fill(1);bag.worn=[18,32,35,38];bag.mount=2;bag.coat=1;applyOutfit()
const eye0=updateEye,turn0=bossTurn,baseTick=tick,oldActor=actor,oldAura=ambiance
// Script travel and opponents; keep rig, spell simulation, impacts and motion trails live.
limit=()=>{};blocked=()=>false;blockBolt=()=>false;clearance=()=>150;cutBrush=()=>{};reward=()=>{}
control=()=>{};bossTurn=b=>{if(b.act)turn0(b)};relicScene=()=>{};gateLights=()=>{}
cue=(key,v=1,rate=1)=>sounds.push([eventTime,key,v,rate]);sfx=()=>{}
updateEye=()=>{eye0();cam.h=cam.dist*cam.st+eyeZ;cam.off=0;cam.f=843
 if(moon){activeSky=mix3(activeSky,[.28,.26,.46],moon);scene={...scene,tint:mix3(scene.tint,[.59,.68,1.04],moon)}}}
actor=a=>{if(a!==hero||hero.present)oldActor(a)}
ambiance=s=>{oldAura(s);for(const a of staged){if(a.flame)blaze(a.x,a.y,a.s,now+abs(a.x),2)}
 for(const o of boats){
  stack('skiff',o.x,o.y,0,1.1,0,0,0,1,true);for(let j=-1;j<=1;j++)stack('vendor'+(j+1),o.x+17*j,o.y,4+.6*sin(now*4+j),.75,.51,0,0,.92,true)
  for(let i=0;i<9;i++)for(const sign of [-1,1])lightRay([o.x-19-i*7,o.y+sign*(9+i*1.5+sin(i+now*5)),1],[1,.1*sign,0],1.7,9,2.2,.47)
 }
 if(wind)for(let i=0;i<110;i++){
  const q=(i*13.61+now*(.48+(i%11)*.045))%1,d=(i*7.89+now*.06)%1
  const x=cam.x+((i*73+now*28)%550)-275,y=cam.y+((i*37)%400)-205
  lightRay([x,y,124*q],[.41,.09,1],1.1+i%3*.32,3+5*d,.12,.8*(1-q))
 }}
board.width=1600;board.height=900;surface.width=1600;surface.height=900
const put=(n,x,y,s=1,d=PI/2,hue=0)=>{const o={n,x,y,s,d,hue};props.push(o);return o}
function stage(){
 props.length=0;fires.length=0;staged=[]
 put('gate',0,-206,1.87);put('hall',0,-359,2.16)
 for(let side of [-1,1]){
  for(let i=0;i<8;i++){put('wall',side*(116+67*i),-211,1.36);put('bamboo',side*(113+73*i),-266,1.53,i)}
  for(let i=0;i<5;i++){
   const x=side*(96+i*86);put('flag'+side,x,-167,1.43);put('torchpost',x,-139,1.15)
   staged.push({x,y:-132,s:.93,flame:true});put('tree0',x+26,-296,1.4,i)
   put('hall',x,-417,1.35);put('tree1',x,260,1.56,i);put('tent',x,201,1.6,-PI/2)
  }
  for(let i=0;i<4;i++)put('song',side*342,-120+85*i,1.6,side*PI/2)
 }
}
function soldier(x,y,hp=56,j=0){const a=man(x,y,'foe',hp,PI);a.kind=['runner','mauler','shield','assassin','pike'][j%5];a.elite=j%6===3;mobs.push(a);return a}
function lord(x,y=0,hp=560){boss=Object.assign(man(x,y,'lord',hp,PI),{phase:2,poise:100,stagger:0,artCD:99,index:0,wait:8});mobs.push(boss);return boss}
function setup(i){
 shot=i;init();practice=true;town=false;level=2;region=9;route=29;now=clock=3;hero.present=true;hero.d=0;hero.hp=hero.maxHP=999;hero.mountAt=-1
 riding=false;boss=null;particles=[];hazards=[];omens=[];levelTime=0;hoof=0;boats=[];moon=.67;wind=1;flare=0;delete bag.sockets[18];stage()
 const stand=(x,y=0,d=0)=>Object.assign(hero,{x,y,d});const fire=()=>bag.sockets[18]=0
 if(i===0||i===13){town=true;practice=false;region=0;staged=[];map();practice=true;moon=i===0?.52:0;wind=0;stand(0,0,-PI/2);if(i===13){stand(0,-96,PI/2);riding=true}}
 if(i===1||i===11){town=true;moon=i===1?.42:0;wind=0;props.length=fires.length=0;staged=[];hero.present=false;stand(-2300,0)
  for(let k=0;k<(i===11?1:3);k++)boats.push({x:0,y:-965-k%2*68})
  for(let k=-7;k<=7;k++){put('rice',k*67,-820,1.66);put('lotus',k*67,-867,1.15);put('tree0',k*86,-1260,1.5,k)}
 }
 if(i===2){stand(-26,-47,.69);moon=.49;put('envoy',34,-23,1.1,-2.72)}
 if(i===3){riding=true;hero.mountAt=3;stand(-208);moon=.42;fire()}
 if(i===4){stand(-790);hero.present=false;lord(115);for(let k=0;k<36;k++)soldier(142+38*floor(k/9),(k%9-4)*35,80,k)}
 if(i===5){riding=true;stand(-175);fire();for(let k=0;k<25;k++)soldier(-99+70*floor(k/5),42*(k%5-2)+rand(-7,7),k<10?43:65,k)}
 if(i===6){stand(-48);fire();for(let k=0;k<16;k++){let a=T*k/16,r=k%2?117:79;soldier(-40+r*cos(a),r*sin(a),k%2?60:29,k)}}
 if(i===7){stand(-136);lord(47);moon=.91;boss.d=PI}
 if(i===8){stand(-42);lord(37);fire();moon=.83}
 if(i===9){stand(-54);lord(78);moon=.93}
 if(i===10){stand(-56);hero.hurt=8;moon=.94;lord(128)}
 if(i===12){stand(-131);lord(119,0,124);moon=.76;for(let k=0;k<8;k++)soldier(54+k*18,(k%2?1:-1)*(26+k%3*3),92,k)}
}
const spans=[4,4,4,3,3,4,4,4,5,4,3,3,6,5]
const start=spans.map((_,i)=>spans.slice(0,i).reduce((a,b)=>a+b,0))
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
function lens(x,y,d,tilt,dist,h){camera.x=x;camera.y=y;yaw=d;pitch=tilt;boom=dist-(riding?36:0);eyeZ=h}
let lastT=-1
function direct(i,t,u,skip){
 const q=ease(u),at=s=>lastT<s&&t>=s
 const attack=(n,d=0)=>cast(hero,n,d)
 const walk=(a,x,y,d)=>{a.walking=true;a.x=x;a.y=y;a.d=d;a.step=t*10}
 if(i===0)lens(-46+63*q,-139+28*q,-.26+.32*q,.56-.39*q,442-227*q,32+4*q)
 if(i===1||i===11){boats.forEach((o,k)=>o.x=i===11?-60+76*ease(u):(-132+k*132+t*43));lens(i===11?2:43*t,-984,.27-.32*q,.48-.2*q,i===11?191-35*q:274-19*q,30)}
 if(i===2){hero.d=1.15+.37*ease((t-2.9)/1.04);lens(-14-q*15,-46,-.25-.28*q,.13,113-35*q,31+3*q)}
 if(i===3){if(t>.63)walk(hero,-208+(t-.63)*119,0,0);lens(hero.x+22,0,-.76+.92*q,.13+.044*q,165+31*q,35)}
 if(i===4){for(const a of mobs){a.walking=true;a.x-=skip*46;a.step=t*10+a.bias+4}lens(boss.x+42,0,-1.12+.92*q,.52-.39*q,324-126*q,32)}
 if(i===5){if(at(.24))attack('cavalry');if(t<2.55) lens(hero.x+47,0,.73-.74*q,.31-.08*q,234,36);else lens(hero.x+8,0,-.9+.41*q,.22,178+27*q,34)}
 if(i===6){
  if(at(.13))attack('rush');if(at(.94))attack('wheel');if(at(1.69))attack('school7')
  for(let a of mobs){if(!a.hurt||a.hurt<0){a.d=aim(a,hero);a.walking=true;a.step=t*12;if(distance(a,hero)>55)move(a,a.d,5400*skip)}}
  if(t<1.69)lens(hero.x,0,.32-1.47*q,.63,191,21);else lens(hero.x+min(101,51*(t-1.69)),0,1.15+.18*q,.3,197,31)
 }
 if(i===7){boss.d=PI;boss.walking=true;boss.step=t*6;boss.x=47-35*q;lens(boss.x-6,0,.71+.74*q,.09+.07*q,142-32*q,41)}
 if(i===8){
  if(at(.12)){windup(boss,'cleaver');boss.rate=.68;hero.guard=true;hero.parry=5}
  if(at(1.8)){hero.guard=false;hero.inv=0;attack('cross')}
  if(at(2.61)){boss.hurt=boss.stagger=0;windup(boss,'maul');boss.rate=.98;hero.inv=0;hero.guard=false}
  if(t<1.73)lens(-2,0,-.33+.6*ease(t/1.73),.2,138,30)
  else lens(-9,0,.72-.98*q,.28,167+32*q,25)
 }
 if(i===9){if(at(.13))summonArt(boss);if(at(.78))attack('dash',-PI/2+.9);if(at(1.36))attack('jump',.8);if(at(2.38))hero.inv=0;if(at(2.44)){windup(boss,'reverse');boss.rate=.84}
  lens(hero.x*.7,hero.y*.75,-.73+1.14*q,.81-.51*q,280-99*q,25)}
 if(i===10){if(at(.01)){effect('ground-slam',hero,1.1,0,2.7);burst(hero.x,hero.y,50,'impact')};hero.hurt=4;hero.d=.36;lens(hero.x+4,0,-.68-.39*q,.18,129-42*q,23)}
 if(i===12){
  if(at(.31))attack('school8');if(at(.65))windup(boss,'maul');if(boss.act)boss.rate=.36
  if(t<1.47)lens(hero.x+6,0,-.95+.84*ease(t/1.47),.17,111+44*q,29)
  else if(t<3.45)lens(-117+max(0,t-1.47)*82,0,-.22+.48*q,.26,205,35)
  else lens(91,0,.32-.52*ease((t-3.45)/2.55),.29,209+52*q,32)
  if(at(4.27)&&boss.hp>0)damageEnemy(boss,500,0,1100,true)
  if(!boss.hp&&!flare){flare=t;shake=7;effect('fire-ring',boss,1.76,0,2.1);effect('ground-slam',boss,1.57,0,2.4);burst(boss.x,boss.y,80,'impact');burstAt('burst',[boss.x,boss.y,29],253,1.15,.11,1,.16);cue('crush')}
 }
 if(i===13){walk(hero,0,-97+28*t,PI/2);lens(0,hero.y+9,.38-.33*q,.13+.24*q,154+216*q,38)}
 lastT=t
}
const lines=[
 ['ĐÔNG LOAN','Quân Triệu Vận đã tới cổng Bắc.'],
 ['SỨ QUAN','Vẫn còn ba thuyền dân chưa qua sông!'],
 ['NGỌC LAN','Thuyền cuối cập bến, hãy đánh hồi trống thứ ba.'],
 ['NGỌC LAN','Ta sẽ giữ cổng.'],null,null,null,
 ['TRIỆU VẬN','Một mình ngươi giữ nổi tòa thành này sao?'],null,null,
 ['NGỌC LAN','Còn một hồi trống nữa…'],['BẾN LAU','Thuyền cuối đã cập bến!'],['NGỌC LAN','Giờ thì đến lượt ta.'],['ĐÔNG LOAN','Sáng hôm ấy, không một con thuyền nào bị bỏ lại.']]
function grade(i,t,u){
 g.setTransform(board.width/1632,0,0,board.height/918,0,0)
 g.drawImage(surface,0,0,1632,918)
 const fill=c=>{g.fillStyle=c;g.fillRect(0,0,1632,918)}
 if(moon)fill('rgba(13,18,61,'+moon*.25+')');else fill('#ffb7410d')
 const v=g.createRadialGradient(816,421,235,816,421,959);v.addColorStop(0,'#03071700');v.addColorStop(1,'#030617a8');fill(v)
 const sh=g.createLinearGradient(0,612,0,852);sh.addColorStop(0,'#09071800');sh.addColorStop(1,'#080718cb');fill(sh)
 if(wind)for(let j=0;j<46;j++){
   let x=(j*427+now*(31+j%7*13))%1660,y=902-((j*113+now*(32+j%9*10))%900)
   g.fillStyle=j%3?'#ffad54b3':'#ffde8c9c';g.fillRect(x+15*cos(now+j),y,j%4+1,1+j%5)
 }
 if(i===12&&flare){g.globalAlpha=.9*(1-ease((t-flare)/.43));fill('#fff6ce');g.globalAlpha=1}
 if(i===9||i===10||i===4){g.globalAlpha=.18*Math.pow(max(0,cos(t*6.57)),25);fill('#afc5ff');g.globalAlpha=1}
 g.fillStyle='#06060b';g.fillRect(0,0,1632,81);g.fillRect(0,837,1632,81)
 const center=(s,y,size,c,edge=0)=>txt(s,816,y,size,c,'center',700,true,edge)
 if(lines[i]&&!(i===12&&t>2.03)){
  g.globalAlpha=ease(t/.25)*ease((spans[i]-t)/.34)*(i===12?ease((2-t)/.45):1)
  g.shadowColor='#080512';g.shadowBlur=8;g.letterSpacing='5px';center(lines[i][0],762,25,'#ffd68a',3);g.letterSpacing='0px'
  center(lines[i][1],812,39,'#fff4de',4);g.shadowBlur=0;g.globalAlpha=1
 }
 if(i===0||i===13){
  g.globalAlpha=i===0?ease(t/.75)*ease((3.7-t)/.62):ease((t-1.5)/1.2)
  if(i===13)fill('#08071280');g.shadowColor='#160405';g.shadowBlur=12
  g.letterSpacing='7px';center('BLOOD OF DRAGONS',i===0?174:324,25,'#f6c46f',3);g.letterSpacing='2px'
  center('Hồi trống thứ ba',i===0?242:414,i===0?72:94,'#ffedc0',5);g.letterSpacing='0px';g.shadowBlur=0;g.globalAlpha=1
 }
 let fade=i===0?1-ease(t/.76):i===13?ease((t-4.04)/.96):0
 if(fade){g.globalAlpha=fade;fill('#04030a');g.globalAlpha=1}
}
window.film={sounds,spans,start,frame(i,k,draw=true){
 const t=k/24,u=t/spans[i];eventTime=start[i]+t
 if(shot!==i){setup(i);lastT=-1}
 const speed=[1,1,1,.83,.85,.58,.61,.86,.89,.81,.61,1,.39,.82][i]
 const steps=round((k+1)*5*speed)-round(k*5*speed)
 direct(i,t,u,steps*dt)
 for(let j=0;j<steps;j++){
  timer=0;now+=dt;if(omens.length)updateDangers();baseTick();loot.length=0
 }
 if(draw){drawScene();grade(i,t,u);if(gl.getError())throw Error('WebGL shot '+i);return board.toDataURL('image/jpeg',.954).split(',')[1]}
}}
})()
