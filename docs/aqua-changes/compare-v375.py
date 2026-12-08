from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json
root=Path('proof')
out={}
for spec in ('chromium-390','webkit-834'):
 for state in ('resting','joined'):
  paths=[root/f'{spec}-{phase}-{state}' for phase in ('old','new')]
  a,b=[Image.open(x.with_suffix('.png')).convert('RGB') for x in paths]
  rulers=[json.loads(x.with_suffix('.json').read_text()) for x in paths]
  assert a.size==b.size and np.allclose(rulers[0]['poly'],rulers[1]['poly'],atol=.21),rulers
  corners=[tuple(q) for q in rulers[0]['poly']]
  m=Image.new('L',a.size);ImageDraw.Draw(m).polygon(corners,fill=255,outline=255,width=3)
  mask=np.asarray(m)>0; diff=np.any(np.asarray(a)!=np.asarray(b),axis=-1)
  inside=int((diff&mask).sum());outside=int((diff&~mask).sum())
  print(spec,state,a.size,inside,outside,flush=True)
  assert inside>65 and outside==0,(spec,state,inside,outside)
  xx,yy=np.array(corners).T
  l=max(0,int(xx.min())-7);t=max(0,int(yy.min())-7)
  r=min(a.width,int(xx.max())+8);d=min(a.height,int(yy.max())+8)
  sheet=Image.new('RGB',((r-l)*2,d-t))
  sheet.paste(a.crop((l,t,r,d)),(0,0));sheet.paste(b.crop((l,t,r,d)),(r-l,0))
  sheet.resize((min(620,sheet.width*3),min(260,sheet.height*3)),Image.Resampling.LANCZOS).save(root/f'{spec}-{state}-compare.jpg',quality=94)
  out[f'{spec}-{state}']=dict(screen=a.size,changedInside=inside,outside=outside,unchangedSVGPolygon=rulers[0]['poly'])
Path('v375-visual.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
