from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import file_digest,sha256
import json,sys
H=lambda p:file_digest(p.open('rb'),'sha256').hexdigest()
old=Path(sys.argv[1]);src=Path('candidate')
assert H(old)=='d746d1c94413e3a7bfca32f96c630f6e0c0ef9fb5e6a8690f44e1caba6088f06'
now={p.relative_to(src).as_posix():H(p) for p in src.rglob('*') if p.is_file()}
assets=['reservoir-intake-upper-patinated-casting-original-v386.webp','reservoir-intake-upper-brass-cork-original-v386.webp']
with ZipFile(old) as z:
 assert z.testzip() is None
 before={n:sha256(z.read(n)).hexdigest() for n in z.namelist()}
 assert len(before)==631 and len(now)==633
 assert now.keys()-before.keys()=={'assets/'+a for a in assets} and before.keys()<=now.keys()
 assert {n for n in before if before[n]!=now[n]}=={'reservoir.html'}
 n=(src/'reservoir.html').read_bytes()
 for new,oldname in zip(assets,['reservoir-intake-upper-casting-painted-v1.webp','reservoir-intake-upper-ring-plug-painted-v1.webp']):
  assert n.count(new.encode())==1
  n=n.replace(new.encode(),oldname.encode())
 assert n==z.read('reservoir.html')
name=Path('Aqua_Quest_v386_Matched_Offline_QA.zip')
with ZipFile(name,'x',ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(now):z.write(src/p,p)
with ZipFile(name) as z:
 assert len(z.namelist())==633 and z.testzip() is None
 assert {n:sha256(z.read(n)).hexdigest() for n in z.namelist()}==now
q={'baselineSha':H(old),'candidateSha':H(name),'bytes':name.stat().st_size,'files':633,'byteIdentical':630,'changed':{'reservoir.html':now['reservoir.html']},'added':{'assets/'+a:now['assets/'+a] for a in assets},'allZipIntegrityChecked':True,'stateAndNavigationUnchanged':True}
Path('archive-proof.json').write_text(json.dumps(q,indent=2)+'\n');print(json.dumps(q))
