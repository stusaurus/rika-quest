from PIL import Image,ImageChops
from pathlib import Path
import json
rows=[]
for e in ('chromium','webkit'):
 states=[]
 for st in ('live','previous'):
  a,b=(Image.open(Path('proof')/f'{e}-{v}-{st}-art.png').convert('RGB') for v in ('old','new'))
  assert a.size==b.size==(370,181)
  d=ImageChops.difference(a,b)
  pix=[(i%a.width,i//a.width,max(p)) for i,p in enumerate(d.get_flattened_data()) if any(p)]
  assert len(pix)>700
  outside=[p for x,y,p in pix if not (149<=x<=222 and 142<=y<=177)]
  assert len(outside)==0,(e,st,len(outside),max(outside,default=0),d.getbbox())
  states.append(dict(state=st,changed=len(pix),outside=len(outside),bounds=d.getbbox()))
 rows.append(dict(engine=e,source='Actual browser pixels at 390 CSS px. Matching fixed scene crop, app labels/mascot hidden for isolated art proof.',states=states))
Path('docs/aqua-changes/v392-sky-mosaic-visual-proof.json').write_text(json.dumps(rows,indent=2)+'\n')
