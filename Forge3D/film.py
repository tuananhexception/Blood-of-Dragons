"""Run from Forge3D with py -X utf8 film.py [proof]. Requires the game's Edge, FFmpeg and Python dependencies."""
from inspect_game import launch, sync_playwright, Path
import sys, base64, json, subprocess, io
from PIL import Image
proof='proof' in sys.argv
with sync_playwright() as p:
 b=launch(p);page=b.new_page(offline=True)
 page.on('pageerror',lambda e:print('error',e,flush=True))
 page.add_init_script('window.requestAnimationFrame=()=>1')
 page.goto(Path('../index.html').resolve().as_uri());page.wait_for_function('ready',polling=50,timeout=25000)
 js=page.evaluate;js(Path('film.js').read_text(encoding='utf8'))
 if proof:
  grid=Image.new('RGB',(4*360,14*203));js('board.width=800;board.height=450')
 else:
  pipe=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-threads','4','-pix_fmt','yuv420p','film-picture.mp4'],stdin=subprocess.PIPE)
 for i,d in enumerate(js('film.spans')):
  probes=[int(d*24*x) for x in (.1,.38,.63,.84)]
  for k in range(d*24):
   frame=js('([i,k,d])=>film.frame(i,k,d)',[i,k,not proof or k in probes])
   if frame:
    image=base64.b64decode(frame)
    if proof:grid.paste(Image.open(io.BytesIO(image)).resize((360,203)),(360*probes.index(k),203*i))
    else:pipe.stdin.write(image)
  print('Shot',i,js('[hero.x,hero.y,mobs.length,kills,hero.act,hero.hp]'),flush=True)
 if proof:grid.save('film-board.jpg',quality=91)
 else:
  pipe.stdin.close();assert pipe.wait()==0
  Path('film-cues.json').write_text(json.dumps(js('film.sounds')))
 b.close()
