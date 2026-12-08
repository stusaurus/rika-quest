from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,json,sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'proof'); results={}
for run in ('chromium-390','webkit-834'):
 for state in ('closed-high','closed-low','garden-restored'):
  pp=[root/f'{run}-{v}-{state}' for v in ('old','new')]
  a,b=[Image.open(x.with_suffix('.png')).convert('RGB') for x in pp]
  coords=[json.loads(x.with_suffix('.json').read_text()) for x in pp]
  assert a.size==b.size and np.allclose(*coords,atol=.28),(run,state,a.size,b.size)
  m=Image.new('L',a.size);draw=ImageDraw.Draw(m)
  for part in coords[0]:draw.polygon([tuple(q) for q in part],fill=255,outline=255,width=3)
  mask=np.asarray(m.filter(ImageFilter.MaxFilter(5)))>0;diff=np.any(np.asarray(a)!=np.asarray(b),axis=2)
  inside=int((diff&mask).sum());outside=int((diff&~mask).sum())
  print(run,state,a.size,inside,outside,flush=True); assert inside>=90 and outside==0,(run,state,inside,outside)
  xx,yy=np.asarray(coords[0]).reshape(-1,2).T;l=max(0,int(xx.min())-8);t=max(0,int(yy.min())-8);r=min(a.width,int(xx.max())+9);d=min(a.height,int(yy.max())+9)
  sheet=Image.new('RGB',((r-l)*2,d-t));sheet.paste(a.crop((l,t,r,d)),(0,0));sheet.paste(b.crop((l,t,r,d)),(r-l,0))
  sheet.resize((min(620,sheet.width*4),min(280,sheet.height*4)),Image.Resampling.LANCZOS).save(root/f'{run}-{state}-compare.jpg',quality=93)
  results[f'{run}-{state}']=dict(screen=a.size,insideLever=inside,outside=outside,oldVsNewPartPolygonSame=True,rasterGuardPx=2)
Path('v376-visual.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
