from pathlib import Path as P
import base64,json,shutil
def data(path):return 'data:image/'+path.suffix[1:]+';base64,'+base64.b64encode(path.read_bytes()).decode()
def read(name):return P(name).read_text(encoding="utf8")
art={n:data(P('assets/'+n+('.webp' if n=='units' else '.png'))) for n in ['town','field','sky','dawn','crests','dragon']}
fx={}
for n in ['fire-ring','spin-slash','sword-slash','ground-slam','parry','hit-spark','heavy-cleave','thrust','uppercut','spear-sweep','campfire','brazier','heal','heavy-landing','blunt-hit','leaf-storm']:
 p=P('assets/'+n)
 fx[n]=json.load(open(p.with_suffix('.json')))
font=base64.b64encode(P('assets/Lora.ttf').read_bytes()).decode()
s=read('screen.html').replace('LORA_DATA',font)+'<!--'+read('LICENSE-Lora.txt')+'-->'+'<script>\n/*'+read('LICENSE-pixelfx')+'*/\nconst rigs='+read('rigs.json')+', images='+json.dumps(art)+',FX='+json.dumps(fx)+',stacks='+read('assets/stacks.json')+',streamData="'+base64.b64encode(P('assets/stacks.gz').read_bytes()).decode()+'";\n'
s+='const auraAtlas='+read('assets/aura.json')+',auraData="'+base64.b64encode(P('assets/aura.gz').read_bytes()).decode()+'";\n'
sounds={}
for p in sorted(P('sounds_1/master').glob('*.wav')):
 sounds.setdefault(p.stem.rsplit('_',1)[0],[]).append(base64.b64encode(p.read_bytes()).decode())
assert len(sounds)==12
for n in ('river','siege'):sounds[n]=[base64.b64encode(P('assets/'+n+'.mp3').read_bytes()).decode()]
s+='const audioBank='+json.dumps(sounds)+';\n'
for name in ['battle','audio','techniques','arsenal','styles','duel','campaign','routes','corridors','lands','world','stack','aura','joints','embers','view','ui','inventory','school','march','strategy','studio','legends','enchant','journey','palace','main']:s+=read(name+'.js')+'\n'
P('../index.html').write_text(s+'</script></body></html>',encoding='utf8')
