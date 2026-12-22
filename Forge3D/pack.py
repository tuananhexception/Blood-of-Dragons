from pathlib import Path as P
import base64,json,shutil
def data(path):return 'data:image/'+path.suffix[1:]+';base64,'+base64.b64encode(path.read_bytes()).decode()
def read(name):return P(name).read_text()
art={n:data(P('assets/'+n+('.webp' if n=='units' else '.png'))) for n in ['town','field','sky']}
fx={}
for n in ['fire-ring','spin-slash','sword-slash','ground-slam','parry','hit-spark','heavy-cleave','thrust','uppercut','spear-sweep','campfire','brazier','heal','heavy-landing','blunt-hit','leaf-storm']:
 p=P('assets/'+n)
 fx[n]=json.load(open(p.with_suffix('.json')))
s=read('screen.html')+'<script>\n/*'+read('LICENSE-pixelfx')+'*/\nconst rigs='+read('rigs.json')+', images='+json.dumps(art)+',FX='+json.dumps(fx)+',stacks='+read('assets/stacks.json')+',streamData="'+base64.b64encode(P('assets/stacks.gz').read_bytes()).decode()+'";\n'
for name in ['battle','techniques','arsenal','duel','campaign','lands','stack','joints','embers','view','ui','studio','main']:s+=read(name+'.js')+'\n'
P('../index.html').write_text(s+'</script></body></html>')
