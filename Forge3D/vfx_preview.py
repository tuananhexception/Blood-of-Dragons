"""Record a slow motion showcase using the packed game, its font and score."""
import base64,subprocess
from inspect_game import launch,sync_playwright,Path
with sync_playwright() as p:
 b=launch(p)
 t=b.new_page(viewport={'width':1024,'height':576},offline=True)
 t.add_init_script('window.requestAnimationFrame=()=>1')
 t.goto(Path('../index.html').resolve().as_uri());t.wait_for_function('ready',polling=50,timeout=15000)
 js=t.evaluate
 js('chooseGeneral(1);bag.owned.fill(1);bag.worn=[18,32,35,38];applyOutfit();trainingToggle();board.width=1280;board.height=720')
 cmd=['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-',
      '-i','assets/river.mp3','-i','sounds_1/master/dragon_01.wav','-i','sounds_1/master/gale_01.wav','-i','sounds_1/master/hit_01.wav',
      '-filter_complex','[1:a]volume=0.53[m];[2:a]adelay=1080:all=1[d];[3:a]adelay=5080:all=1[g];[4:a]adelay=6160:all=1[h];[m][d][g][h]amix=inputs=4:normalize=0,afade=t=out:st=6.6:d=0.9[a]',
      '-map','0:v','-map','[a]','-t','7.5','-c:a','aac','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','../Phep-thuat.mp4']
 with subprocess.Popen(cmd,stdin=subprocess.PIPE) as video:
  for skill,count in [(8,96),(7,84)]:
   js("""i=>{trainingLine();mobs=[];technique=i;hero.x=i===8?-145:-79;hero.d=0;bag.sockets[18]=i===8?1:0;
    if(i===7)mobs=[man(hero.x+181,hero.y,'foe',500,PI)]
    cast(hero,'school'+i,0)}""" ,skill)
   for i in range(count):
    buf=js("""i=>{
     step(1/48);const d=technique===8
     const dist=Math.max(0,i/48-.54)*(d?264:289)
     camera.x=hero.x+(d?Math.max(8,dist-49):dist*.51);camera.y=hero.y
     yaw=d?.31-.003*i:1.43-.005*i;pitch=d?.32:.29;boom=d?198:228
     drawScene();txt(school[technique].name,816,91,48,ivory,'center',900,true,7);filigree(816,143,138)
     return board.toDataURL('image/jpeg',.96).split(',')[1]
    }""",i)
    video.stdin.write(base64.b64decode(buf))
  video.stdin.close()
  assert video.wait()==0
 b.close()
