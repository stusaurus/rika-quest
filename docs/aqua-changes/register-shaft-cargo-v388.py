from pathlib import Path
from PIL import Image
import json,sys,numpy as np
from hashlib import sha256
prior=Path(sys.argv[1]);candidate=Path('candidate');docs=Path('docs/aqua-changes')
roles=[
 ('stone','shaft-stone-cargo-painted-v1','shaft-stone-bound-basalt-original-v388',(268,188),(24,24,253,185)),
 ('basket','shaft-wicker-cargo-painted-v1','shaft-basket-woven-willow-original-v388',(268,196),(26,7,239,177)),
 ('pebbles','shaft-ballast-pebbles-painted-v1','shaft-ballast-three-chipped-stones-original-v388',(172,104),(10,19,157,93)),
]
before=(prior/'shaft.html').read_bytes();current=before;proof={};L=Image.Resampling.LANCZOS
for mode,old,new,size,bbox in roles:
 p=prior/f'assets/{old}.webp'; ref=Image.open(p).convert('RGBA');assert ref.size==size and ref.getchannel('A').getbbox()==bbox
 im=Image.open(f'{mode}.png').convert('RGBA')
 alpha=im.getchannel('A')
 a=alpha.point(lambda n:0 if n<12 else n);im.putalpha(a)
 im=im.crop(a.getbbox()).resize((bbox[2]-bbox[0],bbox[3]-bbox[1]),L)
 canvas=Image.new('RGBA',size);canvas.paste(im,bbox[:2])
 rgba=np.asarray(canvas).copy();rgba[rgba[:,:,3]==0]=0
 canvas=Image.fromarray(rgba)
 output=docs/(new+'.webp');canvas.save(output,format='WEBP',method=6,quality=91,alpha_quality=100)
 r=Image.open(output).convert('RGBA');assert r.size==size and abs(sum(1 for f in r.getchannel('A').getdata() if f>100) - sum(1 for f in ref.getchannel('A').getdata() if f>100))<size[0]*size[1]*.22
 (candidate/'assets'/output.name).write_bytes(output.read_bytes())
 a,b=[f'assets/{v}.webp'.encode() for v in (old,new)]
 assert current.count(a)==(2 if mode=='pebbles' else 1)
 current=current.replace(a,b)
 proof[mode]={'originalApproxRegistration':[list(size),list(bbox)],'newAlphaBounds':list(r.getchannel('A').getbbox()),'sha256':sha256(output.read_bytes()).hexdigest(),'bytes':output.stat().st_size,'asset':output.name}
t=candidate/'shaft.html';tmp=t.with_suffix('.fresh');tmp.write_bytes(current);tmp.replace(t)
assert (prior/'shaft.html').read_bytes()==before and t.read_bytes()==current
(docs/'v388-shaft-cargo-registration.json').write_text(json.dumps(proof,indent=2)+'\n')
