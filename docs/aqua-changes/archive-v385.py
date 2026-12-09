from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import file_digest,sha256
import json,sys
H=lambda p:file_digest(p.open('rb'),'sha256').hexdigest()
old=Path(sys.argv[1])
assert H(old)=='878252b517a772cee14fdf2768eeaab51e47da9b970a44c5cfab4d4e33fe75a4'
src=Path('candidate')
now={p.relative_to(src).as_posix():H(p) for p in src.rglob('*') if p.is_file()}
with ZipFile(old) as z:
 assert z.testzip() is None
 before={name:sha256(z.read(name)).hexdigest() for name in z.namelist()}
 assert len(before)==630 and len(now)==631 and before.keys()<=now.keys()
 asset='assets/linked-vessels-cedar-floats-original-v385.webp'
 assert now.keys()-before.keys()=={asset} and {n for n in before if before[n]!=now[n]}=={'linked-vessels.html'}
 o=z.read('linked-vessels.html');n=(src/'linked-vessels.html').read_bytes()
 a=b'cy="313" r="4.2" fill="#fff6d5" stroke="#704835" stroke-width="1.4"'
 b=b'cy="313" r="2.5" fill="#fff6d5" stroke="#704835" stroke-width=".8"'
 assert o.count(b'assets/linked-vessel-brass-float-painted-v1.webp')==n.count(asset.encode())==o.count(a)==n.count(b)==2
 assert n.replace(asset.encode(),b'assets/linked-vessel-brass-float-painted-v1.webp').replace(b,a)==o
name=Path('Aqua_Quest_v385_Matched_Offline_QA.zip')
with ZipFile(name,'x',ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(now):z.write(src/p,p)
with ZipFile(name) as z:assert len(z.namelist())==631 and z.testzip() is None and {n:sha256(z.read(n)).hexdigest() for n in z.namelist()}==now
q={'baselineSha':H(old),'candidateSha':H(name),'bytes':name.stat().st_size,'files':631,'byteIdentical':629,'changed':{'linked-vessels.html':now['linked-vessels.html']},'added':{asset:now[asset]},'allZipIntegrityChecked':True,'stateAndNavigationUnchanged':True}
Path('archive-proof.json').write_text(json.dumps(q,indent=2)+'\n');print(json.dumps(q))
