from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile,ZIP_DEFLATED
from PIL import Image
import numpy as np,json,sys
before,after=map(Path,sys.argv[1:3])
summ=lambda root:{p.relative_to(root).as_posix():sha256(p.read_bytes()).hexdigest() for p in root.rglob('*') if p.is_file()}
u,v=map(summ,(before,after));changed=sorted(k for k in u.keys()&v.keys() if u[k]!=v[k]);new=sorted(v.keys()-u.keys())
assert changed==['linked-vessels.css','linked-vessels.html','linked-vessels.js']
assert new==['assets/linked-vessels-reserve-pitcher-original-v362.webp'] and not u.keys()-v.keys()
assert len(u)==595 and len(v)==596
for k in ('linked-vessels-model.js','canal-route-model.js','icewing-model.js','relay.js','relay.css','relay.html'):
 assert u[k]==v[k],k
archive=Path('Aqua_Quest_v362_Offline_QA.zip');dir=Path('offline-unpacked')
if not archive.exists():
 with ZipFile(archive,'x',ZIP_DEFLATED,compresslevel=7) as z:
  for p in sorted(v):z.write(after/p,p)
with ZipFile(archive) as z:
 assert z.testzip() is None and sorted(z.namelist())==sorted(v) and all(sha256(z.read(p)).hexdigest()==v[p] for p in v)
 if not dir.exists():z.extractall(dir)
assert summ(dir)==v
for e in ('chromium','webkit'):
 a=Path('proof')/f'{e}-390-before-fresh.png';b=Path('proof')/f'{e}-390-after-fresh.png'
 if not a.exists() or not b.exists():continue
 x,y=[np.array(Image.open(p).convert('RGB')) for p in (a,b)];assert x.shape==y.shape
 h,w=x.shape[:2]; diff=np.any(x!=y,axis=2);outside=diff.copy()
 outside[max(0,int(h*87/426)-4):min(h,int(h*185/426)+4),:int(w*96/720)+4]=False
 assert diff.sum()>300 and outside.sum()==0,(e,int(diff.sum()),int(outside.sum()),(h,w))
 (Path('proof')/f'{e}-fresh-pixel-scope.json').write_text(json.dumps(dict(after_changes=int(diff.sum()),outside_art=int(outside.sum()),w=w,h=h)))
r={'unchanged':len(u)-len(changed),'new':new,'changed':changed,'files':len(v),'archive_bytes':archive.stat().st_size,'archive_sha256':sha256(archive.read_bytes()).hexdigest(),'hash':{p:v[p] for p in changed+new}}
Path('scope-proof.json').write_text(json.dumps(r,indent=2));print(json.dumps(r))
