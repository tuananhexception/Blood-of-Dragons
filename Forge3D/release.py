from zipfile import ZipFile,ZIP_DEFLATED
from pathlib import Path as P
files=[*P().glob('*.js'),*P().glob('*.json'),*[P(x) for x in 'README.md LICENSE-pixelfx screen.html pack.py stackpack.py terrain.py sky.py village.py sculpt.py forge.py frontier.py bake.py contact.py poses.png stack-review.png inspect_game.py live_test.py offline_test.py mobile_test.py motion_test.py rig_test.py weapons.py probe.py routes.py conquest.py preview.py release.py'.split()]]
for p in P('assets').glob('*'):
 if p.suffix=='.json' and p.stem not in ('units','frontier','village','ground') or p.name in ('town.png','field.png','sky.png','stacks.gz'):files.append(p)
import json
for n in ('units','frontier','village','forge'):
 files.extend(P('strips')/(p+'.png') for p in json.load(open(n+'.json')))
with ZipFile('../DongLoan-3D-source.zip','w',ZIP_DEFLATED,compresslevel=6) as archive:
 for p in files:archive.write(p,'Forge3D/'+str(p))
