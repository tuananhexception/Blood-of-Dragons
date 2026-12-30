"""Run from the single HTML payload in an offline, touch-enabled page."""
from inspect_game import *
with sync_playwright() as p:
 b=launch(p)
 t=b.new_page(viewport={'width':816,'height':459},has_touch=True,is_mobile=True,offline=True)
 errors=[];external=[]
 t.on("pageerror",lambda e:errors.append(str(e)))
 t.on("request",lambda r:external.append(r.url[:90]) if r.url.startswith(('http:','https:')) else None)
 t.set_content(Path('../index.html').read_text(encoding='utf8'))
 def wait(cond):t.wait_for_function(cond,polling=50,timeout=20000)
 def tap(x,y,test):
  t.touchscreen.tap(x,y);wait(test);print('OK',test,flush=True)
 wait('!document.querySelector("b")')
 tap(199,251,"game==='choose'")
 tap(551,353,"town&&game==='go'&&gender===1&&clock>.035")
 tap(724,412,"game==='townMenu'")
 tap(546,349,"practice&&clock>.04")
 tap(73,125,"!!studio&&hero.history.length>=3")
 tap(723,428,"studio.still")
 tap(388,425,"bag.curved===true && !studio.still")
 tap(191,425,"bag.curved===false")
 tap(270,425,"selected===2&&hero.act==='volley'")
 tap(81,36,"!studio&&practice&&mobs.length>0")
 tap(65,172,"!practice&&town")
 print(t.evaluate('[game,gender,selected,gl.getError(),savable]'))
 print('offline requests',external,'errors',errors)
 assert not errors and not external
