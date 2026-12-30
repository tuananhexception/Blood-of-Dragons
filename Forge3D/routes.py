from inspect_game import *
with sync_playwright() as p:
 t=page(p)
 failures=t.evaluate("""()=>{
 let bad=[]
 for(let mounted of [false,true])for(let a of [...dealers.slice(0,4),mentor])for(let b of [...dealers.slice(0,4),mentor]){
 home();riding=mounted
 goTo(a);step(5)
 if(shop!==a.id)bad.push('origin '+a.id)
 closeMenu()
 goTo(b);step(7)
 if(shop!==b.id)bad.push([a.id,b.id,hero.x,hero.y,waypoint])
 }
 return bad
 }""")
 assert not failures, failures
 print("All 50 merchant routes OK")
