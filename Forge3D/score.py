"""Two original looping stereo arrangements in D. Render with NumPy and ffmpeg."""
import numpy as np, subprocess
from pathlib import Path
rate=32000
rng=np.random.default_rng(108)
pi=np.pi
sin=np.sin
freq=lambda m:440*2**((m-69)/12)
def play(at,length,voice,note,level,pan=0):
 t=np.arange(round(length*beat*rate))/rate
 dur=length*beat
 noise=rng.normal(0,1,len(t));air=np.diff(noise,prepend=0)
 phase=2*pi*freq(note)*t
 env=np.minimum(1,t/.006)*np.minimum(1,(dur-t)/.024)
 if voice=='bamboo':
  # Tongue at attack, slide from below and slow the vibrato near the release.
  v=sin(t*32.5)*np.minimum(t*3,1)
  a=2*pi*freq(note)*np.cumsum(1-.043*np.exp(-t*39)+.0048*v)/rate
  snd=(sin(a)+.21*sin(2*a+.28)+.115*sin(3*a)+.036*sin(5*a)+.014*air+.046*noise*np.exp(-t*12))*(1+.071*v)
  env*=np.minimum(1,t/.047)*np.minimum(1,(dur-t)/.09)*np.exp(-t*.34)
 elif voice=='lute':
  snd=(sin(phase)+.43*sin(2.003*phase)+.23*sin(3.007*phase)+.15*noise*np.exp(-t*57))*np.exp(-5*t)
 elif voice=='reed':
  snd=(sin(phase+.23*sin(phase*2))+.42*sin(phase*1.003)+.18*sin(phase*2.005))*np.minimum(t*4,1)*np.minimum((dur-t)*4,1)
 elif voice=='drum':
  a=phase+13*(1-np.exp(-40*t));snd=(sin(a)+.44*sin(1.53*a))*np.exp(-8*t)+noise*.42*np.exp(-56*t)
 elif voice=='snare':snd=(noise*.52+sin(phase+sin(phase*2.33))*.34)*np.exp(-t*18)
 elif voice=='hat':snd=air*.33*np.exp(-t*27)
 elif voice=='electric':
  a=phase+.012*sin(phase*.5);snd=np.tanh(2.4*(sin(a)+.64*sin(1.5*a)+.45*sin(2.003*a)+.19*sin(3.01*a)))*np.exp(-t*1.8)
 elif voice=='lead':snd=np.tanh(1.36*(sin(phase+.96*sin(phase*2)*np.exp(-t*4))+.45*sin(phase*1.006)))*np.exp(-t*1.4)
 else:snd=sin(phase)+.33*sin(phase*2)
 samples=(snd*level*env)[:,None]*np.sqrt([1-pan,1+pan]);i=round(at*beat*rate)
 end=min(i+len(t),len(mix));mix[i:end]+=samples[:end-i]
 if end-i<len(t):mix[:len(t)-(end-i)]+=samples[end-i:]
# Flute and electric lead trade the same rising fourth, with an answer every four bars.
phrases=[[(0,69,.47),(.5,74,1.36),(2,76,.44),(2.5,79,.47),(3,81,1.3)],[(.5,79,.44),(1,76,.72),(1.75,74,.22),(2,71,1.66)],[(0,67,.4),(.5,69,.38),(1,71,.89),(2,74,.4),(2.5,76,.96),(3.5,74,.43)],[(0,69,2.56),(3,64,.36),(3.5,67,.44)],[(0,69,.88),(1,74,.72),(1.75,76,.21),(2,79,1.89)],[(0,81,.68),(.75,83,.2),(1,81,.45),(1.5,79,.42),(2,76,1.75)],[(0,74,.87),(1,71,.48),(1.5,69,.43),(2,67,.89),(3,69,.83)],[(0,74,2.7)]]
for boss in [False,True]:
 beat=60/(156 if boss else 96);bars=24
 mix=np.zeros((round(bars*4*rate*beat),2))
 for bar in range(bars):
  root=([38,34,36,33,38,41,36,33] if boss else [38,35,31,33,38,36,31,33])[bar%8];at=bar*4
  for k in [0,7,12]:play(at,4.15,'reed',root+k+12,.053 if boss else .074,(k-6)*.1)
  if not boss:
   for j,k in enumerate([0,7,12,19,12,7,14,7]):play(at+j*.5,1.28,'lute',root+k+12,.19 if j%2==0 else .117,-.47)
   for j in ([0,2.5] if bar<8 else [0,.75,1.5,2,2.5,3.5]):play(at+j,1,'drum',38 if j%2==0 else 45,.39 if j%2==0 else .19)
   if bar>=8:
    for j in (1,3):play(at+j,.5,'snare',54,.15,.19)
   play(at,3.7,'bass',root,.09)
  else:
   for j in range(16):
    if j%2==0 or j in (3,11,15):
     play(at+j*.25,.24 if j%4 else .39,'electric',root+(12 if j in (3,11) else 0),.225,-.4 if j%4 else .39)
    play(at+j*.25,.24,'hat',0,.078 if j%2 else .131,.33)
   for j in (0,.5,1.5,2,2.75,3.5,3.75):
    play(at+j,.78,'drum',33,.47);play(at+j,.32,'bass',root,.18)
   for j in ([1,3] if bar%4!=3 else [1,2.5,3,3.25,3.5,3.75]):play(at+j,.65,'snare',55,.35,-.15)
  if 8<=bar<16:
   for j,k in enumerate([0,7,12,14,19,14,12,7]):play(at+j*.5,.48,'lead' if boss else 'lute',root+k+24,.179,.46)
  for pos,n,d in phrases[bar%8]:
   if boss:n+=-2 if n in (71,83) else -1 if n in (76,64) else 0
   play(at+pos,d,'lead' if boss else 'bamboo',n-(12 if 8<=bar<16 else 0),.29 if boss else .26,.17)
   if bar>=16:play(at+pos,d,'electric' if boss else 'reed',n-12,.096,-.3)
  if bar%4==3:
   for j in range(4):play(at+3+j*.25,.6,'drum',50-j*3,.16+j*.046)
 for delay,gain in [(.375*beat,.134),(.75*beat,.081),(.047,.064),(.103,.06)]:mix+=gain*np.roll(mix[:,::-1],round(rate*delay),axis=0)
 mix=np.tanh(mix);mix*=.82/np.max(np.abs(mix))
 name='siege' if boss else 'river'
 print(name,len(mix)/rate,'seconds, RMS dB',20*np.log10(np.mean(mix**2)**.5))
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(rate),'-ac','2','-i','-','-b:a','128k','assets/'+name+'.mp3'],input=(mix*32767).astype('<i2').tobytes(),check=True)
