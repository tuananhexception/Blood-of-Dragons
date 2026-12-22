from playwright.sync_api import sync_playwright
from pathlib import Path
def page(p):
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=b.new_page(viewport={'width':1632,'height':918})
 t.on('pageerror',lambda e:print('ERROR',e))
 t.evaluate('window.requestAnimationFrame=()=>1')
 t.set_content(Path('../index.html').read_text());t.wait_for_function('window.document.querySelector("b")===null',polling=50,timeout=30000)
 return t
