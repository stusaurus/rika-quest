from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile,ZIP_DEFLATED
from PIL import Image
import numpy as np,json,sys
before,after=map(Path,sys.argv[1:3])
sha=lambda p:sha256(p.read_bytes()).hexdigest()
hashes=lambda root:{p.relative_to(root).as_posix():sha(p) for p in root.rglob('*') if p.is_file()}
u,v=map(hashes,(before,after))
changed=sorted(k for k in u.keys()&v.keys() if u[k]!=v[k])
new=sorted(v.keys()-u.keys())
assert changed==['restore.css','restore.html']
assert new==['assets/city-intake-bore-original-v363.webp','assets/city-intake-hinged-lid-original-v363.webp'] and not u.keys()-v.keys()
assert len(u)==596 and len(v)==598
for k in ('restore-model.js','restore.js','linked-vessels-model.js','relay.js','relay.css','relay.html'):assert u[k]==v[k],k
archive=Path('Aqua_Quest_v363_Offline_QA.zip');dir=Path('offline-unpacked')
if not archive.exists():
 with ZipFile(archive,'x',ZIP_DEFLATED,compresslevel=7) as z:
  for p in sorted(v):z.write(after/p,p)
with ZipFile(archive) as z:
 assert z.testzip() is None and sorted(z.namelist())==sorted(v)
 assert all(sha256(z.read(p)).hexdigest()==v[p] for p in v)
 if not dir.exists():z.extractall(dir)
assert hashes(dir)==v
visual={}
for e in ('chromium','webkit'):
 for n in ('closed','open'):
  a,b=[Path('proof')/f'{e}-390-static-{k}-{n}.png' for k in ('before','after')]
  if not a.exists() or not b.exists():continue
  x,y=[np.array(Image.open(p).convert('RGB')) for p in (a,b)];assert x.shape==y.shape
  h,w=x.shape[:2]; local=np.any(x!=y,axis=2);outside=local.copy()
  outside[max(0,int(h*192/440)-3):min(h,int(h*299/440)+3),int(w*365/880)-3:int(w*465/880)+3]=False
  rgb_delta=np.max(np.abs(x.astype(np.int16)-y.astype(np.int16)),axis=2)
  max_out=int(np.max(rgb_delta[outside])) if outside.any() else 0
  exact_inside=int((local&~outside).sum())
  assert exact_inside>180 and (not outside.any() if e=='webkit' else max_out<=30),(e,n,exact_inside,int(outside.sum()),max_out)
  visual[e+'-'+n]=dict(intake_changed=exact_inside,outside_raw=int(outside.sum()),outside_max_rgb_delta=max_out,w=w,h=h)
r=dict(unchanged=len(u)-len(changed),new=new,changed=changed,files=len(v),archive_bytes=archive.stat().st_size,archive_sha256=sha(archive),hash={p:v[p] for p in changed+new},visual=visual)
Path('scope-proof.json').write_text(json.dumps(r,indent=2));print(json.dumps(r))
