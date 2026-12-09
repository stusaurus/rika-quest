"""Verify matched screenshots change only the existing moving-asset neighborhood."""
from PIL import Image
from pathlib import Path
from math import floor,ceil
import numpy as np,sys,json
d=Path(sys.argv[1]); rows={}
for engine in ('chromium','webkit'):
 pieces=[];rows[engine]={}
 for state in ('closed','open'):
  p=d/(engine+'-old-'+state);q=d/(engine+'-new-'+state)
  old=Image.open(p.with_suffix('.png')).convert('RGB');new=Image.open(q.with_suffix('.png')).convert('RGB')
  assert old.size==new.size
  bounds=json.loads(p.with_suffix('.json').read_text());assert bounds==json.loads(q.with_suffix('.json').read_text())
  (a,b),(c,e)=bounds;rect=(max(0,floor(a)-3),max(0,floor(b)-3),min(old.width,ceil(c)+3),min(old.height,ceil(e)+3))
  z=np.any(np.asarray(old)!=np.asarray(new),axis=2); x,y,w,h=rect
  all_=int(z.sum());in_=int(z[y:h,x:w].sum()); assert in_>80 and all_==in_,(engine,state,all_,in_)
  rows[engine][state]={'differentPixels':in_,'outside':all_-in_,'sameViewport':True,'size':old.size,'rect':rect}
  roi=(max(0,x-18),max(0,y-5),min(w+18,old.width),min(h+14,old.height))
  pieces.extend([a.crop(roi).resize((166,182),Image.Resampling.LANCZOS) for a in (old,new)])
 montage=Image.new('RGB',(332,364))
 for n,im in enumerate(pieces):montage.paste(im,((n%2)*166,(n//2)*182))
 montage.save(d/(engine+'-390-wheel-before-after.jpg'),quality=91,optimize=True)
(d/'visual-proof.json').write_text(json.dumps(rows,indent=2)+'\n');print(rows)
