from inspect_game import *
with sync_playwright() as p:
 t=page(p)
 t.evaluate(Path('tactics.js').read_text()+';window.play=playField;void 0')
 result=t.evaluate("""()=>{
 let result=[],n=5142
 Math.random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 chooseGeneral(1)
 function shopAt(id,i){openShop(id);buy(i);closeMenu()}
 shopAt(1,3);shopAt(1,1);shopAt(1,2);shopAt(2,0)
 for(let i=0;i<10;i++){
 home()
 if(bag.gold>710&&bag.coat!==3)shopAt(2,2)
 for(let id of [3,1,2])if(bag.gold>=180&&bag.gear[id]<3){
 steer(id);shopAt(1,id)
 }
 if(bag.bag<=6)shopAt(0,2)
 travelTo(i)
 let retries=0
 for(let k=0;k<18000;k++){
 play();step(1/30)
 if(game==='win')break
 if(game==='loss'){
 if(++retries>5)break
 deploy()
 }
 }
 result.push([region,wave,game,kills,hero.hp,retries,bag.gold,bag.bag])
 }
 return result
}""")
 print(result)
 assert len(result)==10 and all(row[2]=="win" for row in result)
