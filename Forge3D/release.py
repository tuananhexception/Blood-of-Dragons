from zipfile import ZipFile,ZIP_DEFLATED
from pathlib import Path as P
files=[*P().glob('*.js'),*P().glob('*.json'),*[P(x) for x in 'README.md pixel-bake.mjs vfx_preview.py assets/aura.gz dragon.py dragon-review.png assets/dragon.png assets/river.mp3 assets/siege.mp3 score.py foley.py enchant_test.py sounds_1/audition.html LICENSE-pixelfx LICENSE-Lora.txt assets/Lora.ttf assets/dawn.png dawn.py armory.py armory_test.py crests.py armory-review.png assets/crests.png legends.py legends-review.png legend_test.py screen.html pack.py stackpack.py terrain.py sky.py village.py sculpt.py forge.py highlands.py frontier.py bake.py contact.py poses.png stack-review.png inspect_game.py live_test.py offline_test.py mobile_test.py motion_test.py rig_test.py rpg_test.py march_test.py weapons.py probe.py routes.py conquest.py preview.py release.py'.split()]]
files.extend(P('sounds_1/master').glob('*.wav'))
for p in P('assets').glob('*'):
 if p.suffix=='.json' and p.stem not in ('units','frontier','village','ground') or p.name in ('town.png','field.png','sky.png','stacks.gz'):files.append(p)
import json
for n in ('units','frontier','village','forge','highlands','legends','armory','dragon'):
 files.extend(P('strips')/(p+'.png') for p in json.load(open(n+'.json')))
with ZipFile('../DongLoan-3D-source.zip','w',ZIP_DEFLATED,compresslevel=6) as archive:
 for p in files:archive.write(p,'Forge3D/'+str(p))
