"""Render all twelve player models with the game's own depth and palette shaders."""
from inspect_game import *
import base64
with sync_playwright() as p:
 t=page(p)
 uri=t.evaluate("""()=>{
  chooseGeneral(0)
  board.width=1800;board.height=2454
  surface.width=1632;surface.height=918;g.imageSmoothingEnabled=false
  rect(0,0,1800,2454,'#110f18')
  txt('ĐÔNG LOAN',900,57,54,ivory,'center',900,true)
  txt('B I N H   K H Í',900,112,23,yellow)
  filigree(475,59,158);filigree(1325,59,158)
  for(const [i,[n,label,size,shift,angle,roll,az]] of [
    ['jian','Thanh Kiếm',2.89,18,.221,.28,1.67],
    ['saber','Thanh Đao',2.86,17,.185,-.34,1.48],
    ['mace','Thiết Chùy',2.24,15,.156,-.34,1.74],
    ['lance','Thiết Thương',1.84,0,.21,.47,1.42],
    ['crossbow','Song Nỗ',2.32,4,.18,1.07,1.96],
    ['twinblade','Song Đao',2.38,11,.125,.2,1.36],
    ['claymore','Đại kiếm',2.66,17,.21,.2,1.54],
    ['katana','Katana',3.08,14,.17,-.23,1.5],
    ['waraxe','Rìu chiến',2.41,11,.12,.29,1.57],
    ['naginata','Naginata',1.83,13,.18,-.23,1.44],
    ['halberd','Kích dài',1.79,12,.21,.22,1.57],
    ['sai','Song Sai',2.68,10,.125,.2,1.36]
   ].entries()){
   beginStack();resetParts()
   cam={x:0,y:0,angle:0,cs:1,sn:0,ct:1,st:0,a:176,h:150,f:798,off:0}
   useProgram(stackProgram)
   gl.clearColor(.116,.109,.16,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   const show=(x,z,r,yaw)=>{
    let axis=handle(yaw,angle,r)
    part(n,plus3([x,0,150+z],axis[1],-shift*size),axis,size,12,0,1.02)
   }
   if(n==='crossbow'){show(-35,2,roll,az);show(34,-1,roll-.21,az+.23)}
   else if(n==='twinblade'||n==='sai'){show(-14,10,roll,az);show(12,-9,-roll,az+.39)}
   else show(0,0,roll,az)
   flushParts()
   let x=55+854*(i%2),y=160+378*floor(i/2)
   g.drawImage(surface,402,313,828,292,x,y,828,292)
   rect(x,y+290,828,62,'#231e27')
   rect(x+12,y+290,804,2,'#7b5a39')
   diamond(x+35,y+321,9,brass);diamond(x+793,y+321,9,brass)
   txt(label,x+414,y+322,31,ivory,'center',800,true)
  }
  return board.toDataURL('image/png').split(',')[1]
 }""")
 Path('../DongLoan-3D-binh-khi.png').write_bytes(base64.b64decode(uri))
