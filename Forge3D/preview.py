"""Rendered montage of in-engine actions. Prerequisites as in mobile_test plus FFmpeg and numpy."""
from inspect_game import *
import subprocess,base64,numpy as np,wave
fps=20
with sync_playwright() as p:
 t=page(p)
 js=t.evaluate
 js("""()=>{
 window.soundFrame=0;window.sounds=[];sfx=(...a)=>{if(soundFrame>=0)sounds.push([soundFrame/20,...a])}
 let n=42;Math.random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 }""")
 pipe=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),'-i','-','-vf','scale=1280:720:flags=lanczos','-c:v','libx264','-threads','3','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','/tmp/forgefilm.mp4'],stdin=subprocess.PIPE)
 i=-1
 def record(n,turn=0):
  global i
  for _ in range(n):
   i+=1
   data=js("""([frame,d])=>{soundFrame=frame;yaw+=d;step(1/20);paint();return board.toDataURL('image/jpeg',.93).split(',')[1]}""",[i,turn])
   pipe.stdin.write(base64.b64decode(data))
  print(i,flush=True)
 record(19)
 js("chooseGeneral(1);trainingToggle();demoToggle();yaw=-.92;boom=127")
 record(31,.029)
 js("studio.still=true")
 record(17,.069)
 js("studio.still=false")
 record(29,-.031)
 js("steer(0);demoLoop(1);yaw=-.44;boom=145")
 record(39,.017)
 js("gender=0;steer(1);demoLoop(2);yaw=-.57;pitch=.237;boom=158")
 record(38,.016)
 js("slow=false")
 record(30,.026)
 js("steer(3);demoLoop(2);yaw=.96;pitch=.34;boom=156")
 record(43,-.043)
 js("gender=1;steer(2);demoLoop(2);yaw=-.77;pitch=.218;boom=132")
 record(44,.03)
 js("steer(4);demoLoop(2);yaw=.89;pitch=.31;boom=146")
 record(48,-.038)
 js("demoToggle();yaw=.09;pitch=.24;boom=163;step(.2);press('KeyU')")
 record(36,.025)
 js("trainingToggle();chooseGeneral(0);openShop(1);buy(1);closeMenu();openShop(5);dress(1);closeMenu();openShop(3);buy(0);closeMenu();bag.clears.fill(1,0,21);travelTo(21);followGate();step(3);confirmMarch(0);step(3.4);riding=true;hero.d=-PI/2;pitch=.36;boom=195;press('KeyW')")
 record(19,.014)
 js("keys={};press('KeyU')")
 record(49,-.019)
 pipe.stdin.close();assert pipe.wait()==0
 rate=44100
 audio=np.zeros(int(rate*(i+1)/fps)+1)
 for start,a,b,*opt in t.evaluate('sounds'):
  d,v,shape=(opt+[.13,.065,'triangle'][len(opt):])
  j=int(start*rate);s=np.arange(min(int(rate*d),len(audio)-j))/rate
  phase=np.cumsum(2*np.pi*a*(b/a)**(s/d)/rate)
  y=np.sin(phase)
  if shape=='square':y=np.sign(y)*.55
  elif shape=='sawtooth':y=(phase/np.pi)%2-1
  elif shape=='triangle':y=np.arcsin(y)*.64
  audio[j:j+len(s)]+=y*v*np.exp(-6*s/d)
 with wave.open('/tmp/forgesound.wav','wb') as w:
  w.setparams((1,2,rate,0,'NONE','not compressed'));w.writeframes((np.tanh(audio*3)*30000).astype('<i2').tobytes())
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/forgefilm.mp4','-i','/tmp/forgesound.wav','-c:v','copy','-c:a','aac','-movflags','faststart','../DongLoan-3D.mp4'],check=True)
 print(i)
