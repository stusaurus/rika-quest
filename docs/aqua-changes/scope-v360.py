from pathlib import Path
from hashlib import sha256
from PIL import Image
import numpy as np,sys,json,zipfile
p=Path(sys.argv[1]);q=Path(sys.argv[2]);i=Path('candidate')
def digest(f):return sha256(f.read_bytes()).hexdigest()
def scan(root):return {str(f.relative_to(root)):digest(f) for f in root.rglob('*') if f.is_file()}
prior,live,now=map(scan,(p,q,i))
assert len(prior)==len(live)==len(now)==593 and prior.keys()==live.keys()==now.keys()
diff={k for k in now if now[k]!=prior[k]};since={k for k in now if now[k]!=live[k]}
assert diff=={'glasshouse.html','glasshouse.js','glasshouse.css','starlight.js'}
assert since==diff|{'wing.js','wing.css','basin.js','basin.html','basin.css'},since
report={}
for engine in ('chromium','webkit'):
 for scene in ('left-open-idle','gh-dry','gh-wrong','gh-solved'):
  x,y=(np.asarray(Image.open('proof/'+engine+'-390-'+k+'-'+scene+'.png').convert('RGB')) for k in ('before','after'))
  assert x.shape==y.shape
  d=np.any(x!=y,axis=2);h,w=d.shape;ys,xs=np.where(d)
  assert len(xs)>20,(engine,scene)
  allow=np.zeros_like(d)
  if scene.startswith('gh'):
   zones=[(324,230,433,374)]
   sy=(h-2)/420
  else:
   zones=[(167,320,303,370),(198,388,268,412)]
   sy=(h-2)/450
  sx=(w-2)/760
  for a,b,c,f in zones:allow[max(0,int(b*sy)-2):int(f*sy)+4,max(0,int(a*sx)-2):int(c*sx)+4]=True
  outside=int((d&~allow).sum())
  assert outside==0,(engine,scene,outside,(xs.min(),ys.min(),xs.max(),ys.max()))
  report[engine+'-'+scene]={'changed_px':len(xs),'outside_px':outside,'frame_xy':[w,h]}
z=Path('Aqua_Quest_v360_Offline_QA.zip')
with zipfile.ZipFile(z,'x',zipfile.ZIP_DEFLATED,compresslevel=6) as f:
 for k in sorted(now):f.write(i/k,k)
with zipfile.ZipFile(z) as f:
 assert f.testzip() is None and f.namelist()==sorted(now)
 assert all(sha256(f.read(k)).hexdigest()==v for k,v in now.items())
 f.extractall('offline-unpacked')
assert scan(Path('offline-unpacked'))==now
d=dict(files=len(now),only_from_v359=sorted(diff),only_from_live_v357=sorted(since),visual=report,archive_bytes=z.stat().st_size,archive_sha256=digest(z))
Path('scope-proof.json').write_text(json.dumps(d,indent=2)+'\n');print(json.dumps(d))
