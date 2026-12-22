from inspect_game import *
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=b.new_page(viewport={'width':845,'height':390},is_mobile=True,has_touch=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.route('https://dongloan.test/**',lambda r:r.fulfill(path='../index.html',content_type='text/html'))
 t.goto('https://dongloan.test/');t.wait_for_function('!document.querySelector("b")',polling=100)
 t.touchscreen.tap(307,309)
 t.wait_for_function('game==="go"&&clock>.18',polling=100)
 t.touchscreen.tap(697,148)
 t.wait_for_function('practice&&clock>.15',polling=100)
 t.touchscreen.tap(732,307)
 t.wait_for_function('hero.act||combo>0',polling=50)
 t.keyboard.press('Escape');t.wait_for_function('game==="pause"')
 t.keyboard.press('Tab');t.wait_for_function('game==="atlas"&&!practice')
 t.keyboard.press('Enter');t.wait_for_function('game==="go"&&!town&&clock>.2')
 t.screenshot(path='/tmp/live.png')
 assert not errors,errors
 print(t.evaluate('[game,hero.hp,clock,mobs.length,gl.getError()]'))
