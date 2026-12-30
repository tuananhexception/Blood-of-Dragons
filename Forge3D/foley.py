"""Original foley; run with the sound-effects scripts directory as argument."""
import sys
sys.path.insert(0,sys.argv[1])
from sfxkit import *
sounds=[]
def cue(name,category,desc,layers,trim=0,variants=3):
 sounds.append(sound(name,category,desc,layers,trim_db=trim,variants=variants,vary={'pitch_cents':72,'time_pct':5,'cutoff_cents':125,'gain_db':.6}))
cue('slash','foley','Fast draw, thin singing edge',[whoosh(0,.208,410,3650,peak=.36),whoosh(.013,.19,140,776,-4,peak=.33),tone(.045,.18,[[0,1560],[.16,810]],gain=-28)],-3)
cue('swing','foley','Heavy head displacing air',[whoosh(0,.34,87,688,peak=.38),whoosh(.03,.23,341,1720,-9),thump(.092,168,62,.2,-15)],-2)
cue('pierce','foley','Forward lunge',[whoosh(0,.165,780,4910,peak=.45),whoosh(.012,.16,231,1103,-3)],-4)
cue('hit','impact','Iron on lamellar armour',[crack(0,-7),noise(0,.108,filt=bp(610),gain=-4),thump(.004,215,70,.16,-3),modal(.003,.28,913,69,gain=-13)],-2)
cue('crush','impact','Hammer into stone',[thump(.002,174,47,.36),rumble(0,624,.42,-2),crack(.003,-4,1450,.023),modal(.01,.32,294,32,gain=-7),noise(.055,.21,filt=bp(2100),gain=-14)])
cue('block','impact','Blade catch',[crack(0,-6),modal(.002,.49,1175,141,gain=-3),modal(.006,.25,415,43,gain=-6)],-4)
cue('bolt','foley','Crossbow latch and string',[crack(0,-9),modal(0,.13,705,26),tone(.008,.098,[[0,530],[.09,136]],'triangle',gain=-7),whoosh(.01,.2,480,2610,-4)],-3)
cue('hoof','foley','Hollow hoof, iron shoe then grit',[thump(0,176,72,.095,-3),modal(.001,.111,344,12,gain=-6),modal(.009,.09,826,16,gain=-13),noise(.003,.109,filt=bp(1530),gain=-10),crack(0,-13,1750)],-8,5)
cue('stride','foley','Leather boot scuff',[noise(0,.108,filt=bp(1150),gain=-4),rumble(.003,413,.099),thump(.003,126,61,.108,-7)],-13)
cue('gale','magic','Blade of wind passing by',[whoosh(0,.51,220,2480,peak=.32),tone(.017,.39,[[0,987],[.11,1318],[.38,440]],env=swell(.39,.29),gain=-21)],-5,2)
cue('charm','magic','D A E, a talisman binds',[modal(i*.062,.53,f,124,gain=-4-i*2) for i,f in enumerate([587,880,1318])],-4,2)
cue('dragon','magic','Rising roar, bronze bell and wind trail',[rumble(0,440,1.31,-3),whoosh(0,1.25,109,1740,-3,peak=.27),fm(.014,1.04,[[0,84],[.13,163],[.42,104],[1,53]],1.48,3.6,env=swell(1.04,.19),gain=-8,filt=lp(1720)),modal(.028,1.32,587,219,gain=-11),modal(.1,.91,880,180,gain=-16)],0,2)
save('foley.json','Đông Loan • Binh khí và linh thú',sounds,style={'space':{'size':.85,'decay':.32,'mix':.062},'tilt_db':-.6},level={'target_lufs':-19,'ceiling_dbtp':-2},notes='Outdoor fort. Short dry transients for rapid attacks and gallop, bronze over D pentatonic for rarer magic. Mono variants under stereo music.',flows=[{'name':'Charge','sounds':['hoof','hoof','hoof','swing','crush'],'gap':.04},{'name':'Sword','sounds':['slash','hit','pierce','block','dragon'],'gap':.03}])
