from pathlib import Path
from PIL import Image,ImageChops,ImageDraw
import sys,json
p=Path(sys.argv[1]);proof=[]
for eng in ('chromium','webkit'):
 def im(t):return Image.open(p/f'{eng}-{t}.png').convert('RGB')
 checks=[]
 for state in ('closed','open'):
  a,b=im('old-'+state),im('new-'+state);assert a.size==b.size,(eng,state,a.size,b.size)
  w,h=a.size;d=ImageChops.difference(a,b);box=d.getbbox()
  expect=tuple(round(v) for v in (w*285/880,h*251/450,w*389/880,h*325/450))
  assert box and expect[0]<=box[0]<=box[2]<=expect[2] and expect[1]<=box[1]<=box[3]<=expect[3],(eng,state,box,expect)
  n=sum(any(x) for x in d.get_flattened_data());assert n>=125
  checks.append(dict(state=state,size=a.size,changedPixels=n,box=box,noOutsideChanges=True))
 rows=['old-closed','new-closed','old-open','new-open','new-spill','new-clear']
 panel=max(im(n).height for n in rows)+18; w=max(im(n).width for n in rows)
 canv=Image.new('RGB',(w*2+4,panel*3),'#213841');draw=ImageDraw.Draw(canv)
 for i,tag in enumerate(rows):
  x=i%2*(w+4);y=i//2*panel
  draw.text((x+4,y+3),tag.upper(),fill='white');canv.paste(im(tag),(x,y+17))
 canv.save(p/f'{eng}-v390-reservoir-review.jpg',quality=94,optimize=True)
 proof.append(dict(engine=eng,compared=checks,views='390 real viewport, matched old/new open and closed'))
(p/'v390-visual-proof.json').write_text(json.dumps(proof,indent=2)+'\n')
print(json.dumps(proof))
