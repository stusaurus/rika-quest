from PIL import Image,ImageDraw
from pathlib import Path
import math,json,numpy as np
r={}
for eng,w in [('chromium',390),('webkit',834)]:
 rows={}
 for state in ('dry','filled','bloomed'):
  files=[Path('proof-final')/f'{eng}-{w}-{kind}-{state}.png' for kind in ('old','new')]
  if not all(f.exists() for f in files):continue
  ims=[Image.open(f).convert('RGB') for f in files];a,b=map(np.asarray,ims)
  meta0,meta1=[json.loads(f.with_suffix('.json').read_text()) for f in files]
  ro,rn=meta0['pitcher'],meta1['pitcher']
  assert np.allclose(ro,rn,atol=.26) and a.shape==b.shape
  def mask(reg,pad):
   x,y,ww,hh=reg;u=np.zeros(a.shape[:2],dtype=bool)
   u[max(0,math.floor(y)-pad):math.ceil(y+hh)+pad,max(0,math.floor(x)-pad):math.ceil(x+ww)+pad]=1
   return u
  allowed=mask(ro,2);actors=mask(meta0['actor'],7)|mask(meta1['actor'],7)
  d=np.any(a!=b,axis=2);edge=np.ones_like(d);edge[5:-5,5:-5]=0
  inside=int((d&allowed).sum());on_actor=int((d&~allowed&actors).sum())
  outside=int((d&~allowed&~actors&~edge).sum());edge_changes=int((d&~allowed&~actors&edge).sum())
  assert inside>(150 if w==390 else 550) and outside==0 and edge_changes<=40,(eng,w,state,inside,outside,edge_changes)
  if state=='filled':
   assert on_actor>0 and meta0['actor'][0]<ro[0]+ro[2] and meta0['actor'][0]+meta0['actor'][2]>ro[0] and meta1['actor'][0]>ro[0]+ro[2]+2
  rows[state]={'pitcher_pixels':inside,'actor_and_shadow_pixels':on_actor,'outside_subjects_excluding_frame':outside,'border_antialias_pixels':edge_changes,'pitcher_box':ro}
  if state=='filled':
   W,H=ims[0].size;m=Image.new('RGB',(max(240,W)*2,H+26),'#16232c');dr=ImageDraw.Draw(m)
   for i,im in enumerate(ims):
    m.paste(im,(i*max(240,W),26));dr.text((i*max(240,W)+8,7),['v376','v377'][i],fill='white')
   m.thumbnail((1180,600));m.save(f'{eng}-{w}-nursery-compare.jpg',quality=92)
 if len(rows)==3:r[eng]=rows
print(json.dumps(r,indent=2))
if len(r)==2:Path('v377-visual.json').write_text(json.dumps(r,indent=2)+'\n')
