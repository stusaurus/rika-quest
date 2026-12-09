from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json
from hashlib import sha256
folder=Path('coherent-proof')
proof={}
for engine in ('chromium','webkit'):
 proof[engine]={}
 out=Image.new('RGB',(744,3*215),'#241e27');labels=ImageDraw.Draw(out)
 for i,scene in enumerate(('stone','empty','loaded')):
  f,g=[folder/f'{engine}-{mark}-{scene}.png' for mark in ('old','new')]
  a,b=[Image.open(n).convert('RGB') for n in (f,g)]
  u,v=[np.asarray(n,dtype=int) for n in (a,b)];d=np.any(u!=v,axis=2);mask=np.zeros(d.shape,bool)
  rs=[json.loads(n.with_suffix('.json').read_text()) for n in (f,g)]
  assert all(np.max(abs(np.array(rr)-np.array(rs[0])))<=1 for rr in rs)
  for boxes in rs:
   for x,y,w,h in boxes:mask[max(0,int(y)-3):int(y+h)+4,max(0,int(x)-3):int(x+w)+4]=True
  outside=int((d&~mask).sum())
  assert outside==0 and int(d.sum())>=460,(engine,scene,outside,int(d.sum()))
  proof[engine][scene]={'changedTargetPixels':int(d.sum()),'outsidePixels':outside,'before':sha256(f.read_bytes()).hexdigest(),'after':sha256(g.read_bytes()).hexdigest()}
  y=i*215;labels.text((7,y+3),f'v387  {scene}',fill='white');labels.text((379,y+3),f'v388  {scene}',fill='white')
  out.paste(a.resize((372,193)),(0,y+21));out.paste(b.resize((372,193)),(372,y+21))
 out.save(folder/f'{engine}-390-cargo-visual-proof.jpg',quality=92,optimize=True)
Path('docs/aqua-changes/v388-shaft-cargo-visual-proof.json').write_text(json.dumps(proof,indent=2)+'\n')
print(json.dumps(proof))
