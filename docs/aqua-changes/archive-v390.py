from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import file_digest,sha256
import json,sys
H=lambda p:file_digest(p.open('rb'),'sha256').hexdigest()
old=Path(sys.argv[1]);src=Path('candidate')
assert H(old)=='883e39dff82274fbebc21ca2d4c95011ba2fd1a5c2ad26de286c1178995f8b1d'
now={p.relative_to(src).as_posix():H(p) for p in src.rglob('*') if p.is_file()}
assets=['reservoir-lower-vent-recess-and-bolts-original-v390.webp', 'reservoir-lower-vent-slotted-stopper-original-v390.webp']
with ZipFile(old) as z:
 assert z.testzip() is None
 before={n:sha256(z.read(n)).hexdigest() for n in z.namelist()}
 assert len(before)==640 and len(now)==642
 assert now.keys()-before.keys()=={'assets/'+a for a in assets} and before.keys()<=now.keys()
 assert {n for n in before if before[n]!=now[n]}=={'reservoir.html'}
 n=(src/'reservoir.html').read_bytes()
 for new,oldname in zip(assets,['reservoir-intake-lower-collar-painted-v1.webp', 'reservoir-intake-lower-slot-plug-painted-v1.webp']):
  assert n.count(new.encode())==1
  n=n.replace(new.encode(),oldname.encode())
 assert n==z.read('reservoir.html')
name=Path('Aqua_Quest_v390_Matched_Offline_QA.zip')
with ZipFile(name,'x',ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(now):z.write(src/p,p)
with ZipFile(name) as z:
 assert len(z.namelist())==642 and z.testzip() is None
 assert {n:sha256(z.read(n)).hexdigest() for n in z.namelist()}==now
q={'baselineSha':H(old),'candidateSha':H(name),'bytes':name.stat().st_size,'files':642,'byteIdentical':639,'changed':{'reservoir.html':now['reservoir.html']},'added':{'assets/'+a:now['assets/'+a] for a in assets},'allZipIntegrityChecked':True,'stateAndNavigationUnchanged':True}
Path('archive-proof.json').write_text(json.dumps(q,indent=2)+'\n');print(json.dumps(q))
