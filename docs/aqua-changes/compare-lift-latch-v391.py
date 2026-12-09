from PIL import Image,ImageChops
from pathlib import Path
import json
checks=[]
for engine in ['chromium','webkit']:
 rows=[]
 for state in ['waiting','ready','caught']:
  old,new=(Image.open(Path('proof')/f'{engine}-{v}-{state}-art.png').convert('RGB') for v in ['old','new'])
  assert old.size==new.size==(370,181)
  diff=ImageChops.difference(old,new);bbox=diff.getbbox()
  pixels=[(i%old.width,i//old.width,max(c)) for i,c in enumerate(diff.get_flattened_data()) if any(c)]
  inside=[(x,y) for x,y,v in pixels if 208<=x<=241 and 33<=y<=65]
  outside=[v for x,y,v in pixels if not (208<=x<=241 and 33<=y<=65)]
  assert len(inside)>150 and max(outside,default=0)<=6,(engine,state,bbox,len(outside))
  rows.append(dict(state=state,size=old.size,box=bbox,targetChangedPixels=len(inside),
      nonTargetChangedPixels=len(outside),nonTargetMax8BitDifference=max(outside,default=0)))
 checks.append(dict(engine=engine,views='390 px actual browser screenshots; overlays and mascot hidden for pixel comparison only',compared=rows))
Path('docs/aqua-changes/v391-visual-proof.json').write_text(json.dumps(checks,indent=2)+'\n')
