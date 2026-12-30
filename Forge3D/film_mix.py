"""Run after film.py: score and mix Hồi trống thứ ba using the game's two tracks and recorded cues."""
import subprocess as sp, json, wave, math
from pathlib import Path
from functools import lru_cache
import numpy as np

R=48000
N=56*R
rng=np.random.default_rng(801)
bed=np.zeros((N,2));foley=np.zeros_like(bed)

def read_audio(file,channels=2):
 raw=sp.check_output(['ffmpeg','-v','error','-i',str(file),'-ar',str(R),'-ac',str(channels),'-f','f32le','-'])
 return np.frombuffer(raw,np.float32).reshape(-1,channels)

def music(name,at,offset,curve):
 song=read_audio('assets/'+name+'.mp3')
 vol=.125/np.sqrt(np.mean(song**2)+1e-10)
 first,last=round(at*R),round(curve[-1][0]*R)
 times=np.arange(first,last)/R
 source=(np.arange(last-first)+round(R*offset))%len(song)
 bed[first:last]+=song[source]*vol*np.interp(times,*zip(*curve))[:,None]

music('river',0,0,[(0,0),(.65,.78),(3.8,.7),(4,.53),(8,.62),(11,.78),(12,.28),(13.1,0)])
music('siege',12,0,[(12,0),(12.6,.55),(14.8,.85),(18,.9),(19,.62),(23,.73),(25,.61),(26,.25),(29,.4),(30,.93),(34,.67),(36,.8),(38.15,.75),(38.85,0)])
music('siege',44.5,12.3077,[(44.5,0),(45.6,.38),(46.75,.98),(47.6,.71),(48.57,.28),(48.76,0)])
music('river',50.22,54.25,[(50.22,0),(51.35,.68),(53,.88),(54.2,.84),(55.95,0)])

def put(at,y,level=1,pan=0,echo=0):
 j=round(at*R);n=min(len(y),N-j)
 if n<=0:return
 v=y[:n]*level
 foley[j:j+n,0]+=v*math.sqrt(1-pan);foley[j:j+n,1]+=v*math.sqrt(1+pan)
 if echo:
  for delay,g,side in [(.092,.23,.45),(.159,.18,-.55),(.23,.14,.6),(.35,.10,-.34),(.397,.085,.3),(.502,.07,-.43),(.68,.05,0)]:put(at+delay,y,level*echo*g,side)

def time(d):return np.arange(round(d*R))/R

def wind(d,band):
 t=time(d);x=np.linspace(0,d,round(d*band)+2)
 return np.interp(t,x,rng.normal(0,1,len(x)))

def surge(at,d,level,pan=0):
 t=time(d);env=np.sin(np.pi*t/d)**2
 signal=wind(d,275)*.46+wind(d,2200)*.134+wind(d,6800)*.035
 put(at,signal*env,level,pan,.36)

def boom(at,v,f=48,pan=0):
 t=time(1.87);p=np.pi*2*f*t+12*(1-np.exp(-36*t))
 y=(np.sin(p)+.55*np.sin(1.52*p)+.28*np.sin(2.18*p))*np.exp(-4.6*t)+wind(1.87,160)*.7*np.exp(-3.9*t)
 put(at,y*np.minimum(1,t*550),v,pan,.86)

# Signal drum: a short roll and an open strike, repeated at three turning points.
def signal(at,v):
 for off,f,level in [(-.68,109,.42),(-.44,102,.51),(-.34,113,.4),(-.22,108,.58),(0,79,1)]:
  t=time(1.8);p=2*np.pi*f*t+7*(1-np.exp(-43*t))
  ring=np.sin(p)+.55*np.sin(1.57*p)+.29*np.sin(2.03*p)+.25*np.sin(2.62*p)
  y=ring*np.exp(-t*(3.9 if not off else 11))+wind(1.8,3200)*np.exp(-t*39)*.49
  put(at+off,y*np.minimum(1,t*1100),v*level,rng.uniform(-.16,.16),1.05)
 boom(at,v*.72,51)

paths={}
for path in sorted(Path('sounds_1/master').glob('*.wav')):
 paths.setdefault(path.stem.rsplit('_',1)[0],[]).append(path)
@lru_cache(None)
def get(file):
 with wave.open(str(file),'rb') as w:
  if w.getsampwidth()==2:
   rate=w.getframerate();src=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,w.getnchannels()).mean(1)/32768
  else:src=read_audio(file,1).ravel();rate=R
 return src/max(.01,np.max(abs(src))),rate

def fx(at,key,level=.35,pitch=1,pan=0,echo=.45):
 path=rng.choice(paths[key]);data,rate=get(path)
 samples=np.interp(np.arange(0,len(data),rate*pitch/R),np.arange(len(data)),data)
 put(at,samples,level,pan,echo)

cues=json.loads(Path('film-cues.json').read_text())
for at,key,vol,rate in cues:
 if key=='hoof' and at>51 and vol<1:continue
 if key=='crush' and at>48 and vol<1:vol*=.41
 amp={'hoof':.25 if at<50 else .15,'slash':.38,'dragon':.7,'charm':.28,'hit':.53,'gale':.54,'crush':.56}.get(key,.39)
 pan=.26*np.sin(at*4) if key!='dragon' else -.14
 fx(at,key,amp*vol,rate*(.88 if key=='hoof' and at>51 else 1),pan,.9 if key in ['gale','dragon','crush'] else .3)
# The river, cavalry, marching ranks and the lightning duel.
for at in (4.03,42.01):
 for j in range(6):surge(at+.45*j,1.14,.048,-.48+j*.18)
for at in (1.22,14.96,44.45):signal(at,.32 if at<30 else .43)
fx(7.78,'gale',.16,.7,-.52);fx(10.89,'block',.25,.82);surge(11.39,.76,.14)
boom(12.04,.23,68);fx(12.16,'swing',.38,.59,-.28)
for j in range(7):
 for k in range(7):fx(15.13+.4*j+rng.uniform(0,.09),'stride',.108,rng.uniform(.64,1.1),rng.uniform(-.76,.76))
 if j%2==0:boom(15.17+.4*j,.122,64)
surge(17.54,.66,.19);boom(18.19,.25);boom(19.08,.28);boom(21.74,.34)
fx(23.89,'charm',.26,.84);surge(24.05,1.05,.17);boom(24.78,.23,72);fx(25.11,'hit',.37,.69,.43)
boom(26,.3,41);fx(26.15,'dragon',.21,.53,.36);fx(28.67,'pierce',.24,.63,-.34)
fx(30.32,'swing',.41,.74,.5);fx(31.12,'block',.59,1,-.22,1.05);boom(31.16,.31,83)
fx(31.97,'block',.35,.9,.27);surge(32.81,1,.23);fx(33.51,'swing',.38,.69,.42)
boom(33.98,.52,52);fx(33.98,'crush',.55,.79,-.26);fx(35.14,'charm',.37,.63)
for j in range(12):
 at=36.02+.146*j
 boom(at,.142+.023*(j%3),55+j*2,.42*math.sin(j*1.59))
 fx(at,'pierce',.22,.61+j*.037,.55*math.cos(j*1.59))
fx(37.82,'swing',.42,.84,.52);fx(38.15,'crush',.46,.66,-.3);boom(38.17,.39);boom(39,.39,43)
for at in (39.87,40.8,41.77):
 boom(at,.131,58);boom(at+.19,.067,66)
fx(42.12,'charm',.18,.7);surge(45,1.85,.19);fx(45.53,'charm',.46,.61,-.2);boom(46.75,.33,68)
fx(47.19,'gale',.34,.58,.37);surge(47.35,1.51,.23,.41);boom(48.58,.57,44,.26)
fx(48.59,'dragon',.42,.58,.31,1.3);fx(48.63,'block',.29,.49);fx(50.68,'charm',.26,.8)
fx(52.94,'charm',.22,.93)
# Tame overlaps at the dragon impact, leave headroom for AAC.
track=.91*np.tanh(1.49*(foley+bed))
track[-R:]*=np.linspace(1,0,R)[:,None]
print('Stereo RMS',np.sqrt((track**2).mean(axis=0)),'peak',np.max(np.abs(track)),'cues',len(cues))
sp.run(['ffmpeg','-hide_banner','-v','error','-y','-i','film-picture.mp4','-f','f32le','-ar',str(R),'-ac','2','-i','pipe:0','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','224k','-movflags','+faststart','-metadata','title=Hồi trống thứ ba | Blood of Dragons','../Hoi-trong-thu-ba.mp4'],input=track.astype('<f4').tobytes(),check=True)
