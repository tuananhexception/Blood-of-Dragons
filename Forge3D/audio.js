// Decode once, after a gesture. Repeated hits use different takes and share a limiter.
let master,scoreBus,scoreName='',scoreSource,lastMix=''
const samples={},lastTake={},lastCue={}
function wake(){
 if(!window.AudioContext)return
 if(!audio&&!muted){
  audio=new AudioContext()
  master=audio.createGain();scoreBus=audio.createGain()
  const limiter=audio.createDynamicsCompressor();limiter.threshold.value=-9;limiter.ratio.value=8
  master.connect(limiter).connect(audio.destination)
  for(const [key,files] of Object.entries(audioBank)){
   const bank=samples[key]=[]
   for(const file of files){
    const raw=atob(file),bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    audio.decodeAudioData(bytes.buffer).then(buffer=>bank.push(buffer)).catch(e=>console.warn(key,e))
   }
  }
 }
 if(!audio)return
 if(!muted&&audio.state!=='running')audio.resume()
 updateMusic()
}
function updateMusic(){
 if(!audio)return
 const at=audio.currentTime,quiet=muted||document.hidden,mode=quiet?'silent':game==='pause'?'low':'play'
 if(lastMix!==mode){
  master.gain.setTargetAtTime(quiet?0:.8,at,.012)
  scoreBus.gain.setTargetAtTime(mode==='low'?.26:1,at,.12);lastMix=mode
 }
 const key=mobs?.some(e=>e.r==='lord'&&e.hp>0)?'siege':'river'
 if(quiet||key===scoreName||!samples[key].length)return
 if(scoreSource){
  const {src,gain}=scoreSource
  gain.gain.setTargetAtTime(0,at,.16);src.stop(at+1)
 }else scoreBus.connect(master)
 const src=audio.createBufferSource(),gain=audio.createGain()
 src.buffer=samples[key][0];src.loop=true;src.connect(gain).connect(scoreBus)
 gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(key==='river'?.235:.218,at+.53)
 src.start();scoreName=key;scoreSource={src,gain}
}
document.addEventListener('visibilitychange',updateMusic)
function cue(key,level=1,rate=1){
 const list=samples[key]
 if(muted||!list?.length||audio.currentTime-lastCue[key]<.037)return
 lastCue[key]=audio.currentTime
 const i=lastTake[key]=((lastTake[key]??-1)+1+floor(Math.random()*(list.length-1)))%list.length
 const src=audio.createBufferSource(),gain=audio.createGain()
 src.buffer=list[i];src.playbackRate.value=rate;gain.gain.value=level
 src.connect(gain).connect(master);src.start()
}
function swish(a,n){
 if(a.weapon===2||n==='jump'||n==='dash'||forms[n]?.school)return
 const thrust=['jab','jab2','pike','chase'].includes(n)||cuts[n]?.fx==='thrust'
 const weight=a.weapon===1||['heavy','dive'].includes(n)||cuts[n]?.fx==='heavy-cleave'
 cue(weight?'swing':thrust?'pierce':'slash',a.weapon===5?.42:1,a.weapon===4?1.19:1)
}
function footfall(){
 if(clock<hoof)return
 if(riding&&(hero.walking||hero.act==='dash'||hero.act==='cavalry')){
  const beat=hero.hoofBeat=(hero.hoofBeat??-1)+1
  hoof=clock+[.095,.09,.259][beat%3];cue('hoof',beat%3===0?1:.78,beat%3===2?.91:1.06)
 }else if(!riding&&hero.walking){hoof=clock+.155;cue('stride')}
}
