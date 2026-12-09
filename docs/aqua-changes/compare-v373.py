from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json,math
out={}
for eng in ('chromium','webkit'):
 for state in ('sealed','vented'):
  p0,p1=[Path(f'proof/{eng}-390-{x}-{state}') for x in ('old','new')]
  geom=json.loads(p0.with_suffix('.json').read_text())
  geom1=json.loads(p1.with_suffix('.json').read_text())
  for group in ('rail','left','right','seat'):assert geom[group]==geom1[group],(geom,geom1)
  im0,im1=[Image.open(p.with_suffix('.png')).convert('RGB') for p in (p0,p1)]
  a,b=map(np.asarray,(im0,im1));assert a.shape==b.shape
  h,w=a.shape[:2];mask=np.zeros((h,w),bool)
  for k in ('rail','left','right','seat'):
   (x0,y0),(x1,y1)=geom[k]
   z=4
   mask[max(0,math.floor(y0)-z):min(h,math.ceil(y1)+z),max(0,math.floor(x0)-z):min(w,math.ceil(x1)+z)]=True
  diff=np.any(a!=b,axis=2);inside=int((diff&mask).sum());outside=int((diff&~mask).sum())
  out[f'{eng}-390-{state}']=dict(insideFrame=inside,other=outside,sceneSize=[w,h])
  print(eng,state,inside,outside,flush=True)
  assert inside>=650 and outside==0
  f=Image.new('RGB',(w*2,h+18),'#162527');f.paste(im0,(0,18));f.paste(im1,(w,18))
  d=ImageDraw.Draw(f);d.text((6,2),'v372  /  before',fill='white');d.text((w+6,2),'v373  /  after',fill='white')
  f.thumbnail((700,420));f.save(f'proof/{eng}-{state}-review.jpg',quality=87)
Path('v373-visual.json').write_text(json.dumps(out,indent=2)+'\n')
