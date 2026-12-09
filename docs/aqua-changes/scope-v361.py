from pathlib import Path
from hashlib import sha256
from PIL import Image
import numpy as np,sys,json,zipfile
def digest(p):return sha256(p.read_bytes()).hexdigest()
def inv(r):return {str(p.relative_to(r)):digest(p) for p in r.rglob('*') if p.is_file()}
before,live=map(Path,sys.argv[1:3]);p=Path('candidate')
b,l,a=map(inv,(before,live,p));adds={'assets/ice-lab-'+k+'-stone-original-v361.webp' for k in ('cold','warm')}
assert len(a)==595 and len(b)==len(l)==593 and set(b)==set(l) and set(a)-set(b)==adds
stages={'icewing.css','icewing.html','icewing.js'}
d={k for k in b if b[k]!=a[k]};d0={k for k in l if l[k]!=a[k]}
assert d==stages
assert d0==stages|{'basin.css','basin.html','basin.js','wing.js','wing.css','glasshouse.css','glasshouse.html','glasshouse.js','starlight.js'},d0
visual={}
for e in ('chromium','webkit'):
 for scene in ('water','frozen','open'):
  before,after=[np.asarray(Image.open('proof/'+e+'-390-'+ver+'-'+scene+'.png').convert('RGB')) for ver in ('before','after')]
  assert before.shape==after.shape,(e,scene,before.shape,after.shape)
  h,w=before.shape[:2];x=(w-2)/720;y=(h-2)/426
  diff=np.any(before!=after,axis=2);mask=np.zeros_like(diff)
  for d1,d2,d3,d4 in ((39,278,167,379),(354,278,482,379)):
   mask[max(0,int(d2*y)-2):int(d4*y)+4,max(0,int(d1*x)-2):int(d3*x)+4]=True
  outside=int((diff&~mask).sum());assert outside==0,(e,scene,outside,[z.tolist()[:5] for z in np.where(diff&~mask)])
  assert int(diff.sum())>=1450
  visual[e+'-'+scene]={'stone_pixels':int(diff.sum()),'outside_pixels':outside,'frame_xy':[w,h]}
zip=Path('Aqua_Quest_v361_Offline_QA.zip')
with zipfile.ZipFile(zip,'x',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for k in sorted(a):z.write(p/k,k)
with zipfile.ZipFile(zip) as z:
 assert z.testzip() is None and z.namelist()==sorted(a)
 assert all(sha256(z.read(k)).hexdigest()==v for k,v in a.items())
 z.extractall('offline-unpacked')
assert inv(Path('offline-unpacked'))==a
o=dict(files=len(a),v360_changed=sorted(stages),live_changed=sorted(d0),new=sorted(adds),visual=visual,zip_bytes=zip.stat().st_size,zip_sha256=digest(zip),art={k:{'sha256':a[k],'bytes':(p/k).stat().st_size} for k in sorted(adds)})
Path('scope-proof.json').write_text(json.dumps(o,indent=2)+'\n');print(json.dumps(o))
