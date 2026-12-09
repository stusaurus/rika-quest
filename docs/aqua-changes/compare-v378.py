from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json,math
out={}
for e in ('chromium','webkit'):
 for w in [320,390,834]:
  k=f'{e}-{w}';out[k]={}
  for status in ('rest','pressed'):
   base=[Path('proof')/f'{k}-{mode}-{status}' for mode in ('old','new')]
   frames=[Image.open(str(p)+'.png').convert('RGB') for p in base];a,b=map(np.asarray,frames)
   ro,rn=[json.loads(p.with_suffix('.json').read_text()) for p in base]
   assert a.shape==b.shape and np.allclose(ro,rn,atol=.2),(k,status,a.shape,b.shape,ro,rn)
   x,y,width,height=ro;L,T=max(0,math.floor(x)-2),max(0,math.floor(y)-2);R,B=math.ceil(x+width)+2,math.ceil(y+height)+2
   mask=np.zeros(a.shape[:2],bool);mask[T:B,L:R]=True
   d=np.any(a!=b,axis=2);edge=np.ones_like(d);edge[4:-4,4:-4]=False
   inside=int((d&mask).sum());outside=int((d&~mask&~edge).sum());border=int((d&~mask&edge).sum())
   assert inside>50 and outside==0 and border<=50,(k,status,inside,outside,border)
   out[k][status]={'gripPixels':inside,'nonBorderOutside':outside,'borderAntialias':border,'box':ro}
   if w==390 and status=='pressed':
    W,H=frames[0].size; im=Image.new('RGB',(W*2,H+22),'#231f20');dr=ImageDraw.Draw(im)
    for ii,s in enumerate(frames):
     im.paste(s,(ii*W,22));dr.text((ii*W+9,5),('v377','v378')[ii],fill='white')
    im.save(f'{e}-390-grip-pair.jpg',quality=92)
    box=(max(0,L-34),max(0,T-20),min(W,R+34),min(H,B+44))
    crops=[q.crop(box) for q in frames];nw,nh=crops[0].size
    canvas=Image.new('RGB',(nw*2,nh));canvas.paste(crops[0],(0,0));canvas.paste(crops[1],(nw,0));canvas.resize((nw*4,nh*2),Image.Resampling.NEAREST).save(f'{e}-390-grip-crop.jpg',quality=93)
Path('v378-visual.json').write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out))
