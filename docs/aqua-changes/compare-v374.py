from pathlib import Path
from PIL import Image,ImageDraw
import json,math,numpy as np
p=Path('proof')
p0,p1=[p/f'chromium-390-{a}-dry' for a in ('old','new')]
pre,post=[json.loads(f.with_suffix('.json').read_text()) for f in (p0,p1)]
assert pre==post,(pre,post)
i,j=[Image.open(f.with_suffix('.png')).convert('RGB') for f in (p0,p1)]
a,b=map(np.asarray,(i,j));assert a.shape==b.shape
(x0,y0),(x1,y1)=pre['area'];h,w=a.shape[:2]
mask=np.zeros((h,w),bool)
m=(max(0,math.floor(x0)-2),max(0,math.floor(y0)-2),min(w,math.ceil(x1)+2),min(h,math.ceil(y1)+2))
mask[m[1]:m[3],m[0]:m[2]]=True
diff=np.any(a!=b,axis=2);inside=int((diff&mask).sum());outside=int((diff&~mask).sum());assert inside>=780 and outside==0,(inside,outside)
ims=[i,j];c=Image.new('RGB',(w*2,h+21),'#173239');d=ImageDraw.Draw(c)
c.paste(i,(0,21));c.paste(j,(w,21));d.text((5,3),'v373 | idle',fill='white');d.text((w+5,3),'v374 | idle',fill='white');c.thumbnail((680,360));c.save('proof/chromium-390-city-dry-review.jpg',quality=85)
f=Image.new('RGB',(320,160))
for k,pic in enumerate(ims):f.paste(pic.crop(m).resize((160,160),Image.Resampling.LANCZOS),(160*k,0))
f.save('proof/chromium-390-wheel-detail.jpg',quality=87)
r=dict(insideWheel=inside,other=outside,sceneSize=[w,h],wheelRegistration=pre['area'],center=pre['center'])
Path('v374-visual.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps(r))
