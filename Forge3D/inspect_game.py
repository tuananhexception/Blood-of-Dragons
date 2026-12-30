from playwright.sync_api import sync_playwright
from pathlib import Path
def launch(p):
 import os
 edge=Path('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')
 browser=os.getenv('CHROMIUM') or (str(edge) if edge.exists() else '/usr/bin/chromium')
 return p.chromium.launch(executable_path=browser,args=['--enable-unsafe-swiftshader'])
def page(p):
 b=launch(p)
 t=b.new_page(viewport={'width':1632,'height':918})
 t.on('pageerror',lambda e:print('ERROR',e))
 t.evaluate('window.requestAnimationFrame=()=>1')
 t.set_content(Path('../index.html').read_text(encoding='utf8'));t.wait_for_function('window.document.querySelector("b")===null',polling=50,timeout=30000)
 return t
