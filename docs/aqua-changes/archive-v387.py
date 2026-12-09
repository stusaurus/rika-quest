from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import file_digest,sha256
import json,sys
H=lambda p:file_digest(p.open('rb'),'sha256').hexdigest()
old=Path(sys.argv[1]);src=Path('candidate')
assert H(old)=='e648482f1076c8a5a1275ea02eb73ed70b0069d76d9da506825e5b22d1236593'
now={p.relative_to(src).as_posix():H(p) for p in src.rglob('*') if p.is_file()}
assets=['mirror-tower-bolted-casting-original-v387.webp','mirror-tower-cast-bronze-wheel-original-v387.webp']
with ZipFile(old) as z:
 assert z.testzip() is None
 before={n:sha256(z.read(n)).hexdigest() for n in z.namelist()}
 assert len(before)==633 and len(now)==635
 assert now.keys()-before.keys()=={'assets/'+a for a in assets} and before.keys()<=now.keys()
 assert {n for n in before if before[n]!=now[n]}=={'basin.html'}
 n=(src/'basin.html').read_bytes()
 for new,oldname in zip(assets,['mirror-tower-fixed-chest-painted-v1.webp','mirror-tower-handwheel-painted-v1.webp']):
  assert n.count(new.encode())==1
  n=n.replace(new.encode(),oldname.encode())
 assert n==z.read('basin.html')
name=Path('Aqua_Quest_v387_Matched_Offline_QA.zip')
with ZipFile(name,'x',ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(now):z.write(src/p,p)
with ZipFile(name) as z:
 assert len(z.namelist())==635 and z.testzip() is None
 assert {n:sha256(z.read(n)).hexdigest() for n in z.namelist()}==now
q={'baselineSha':H(old),'candidateSha':H(name),'bytes':name.stat().st_size,'files':635,'byteIdentical':632,'changed':{'basin.html':now['basin.html']},'added':{'assets/'+a:now['assets/'+a] for a in assets},'allZipIntegrityChecked':True,'stateAndNavigationUnchanged':True}
Path('archive-proof.json').write_text(json.dumps(q,indent=2)+'\n');print(json.dumps(q))
