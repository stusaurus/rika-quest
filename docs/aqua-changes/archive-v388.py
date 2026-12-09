from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import file_digest,sha256
import json,sys
H=lambda p:file_digest(p.open('rb'),'sha256').hexdigest()
old=Path(sys.argv[1]);src=Path('candidate')
assert H(old)=='b5506d77d63858b3055e0ee9e01b5b788223b6cf262bdff732e1512694bdb562'
now={p.relative_to(src).as_posix():H(p) for p in src.rglob('*') if p.is_file()}
assets=['shaft-stone-bound-basalt-original-v388.webp','shaft-basket-woven-willow-original-v388.webp','shaft-ballast-three-chipped-stones-original-v388.webp']
with ZipFile(old) as z:
 assert z.testzip() is None
 before={n:sha256(z.read(n)).hexdigest() for n in z.namelist()}
 assert len(before)==635 and len(now)==638
 assert now.keys()-before.keys()=={'assets/'+a for a in assets} and before.keys()<=now.keys()
 assert {n for n in before if before[n]!=now[n]}=={'shaft.html'}
 n=(src/'shaft.html').read_bytes()
 for new,oldname in zip(assets,['shaft-stone-cargo-painted-v1.webp','shaft-wicker-cargo-painted-v1.webp','shaft-ballast-pebbles-painted-v1.webp']):
  assert n.count(new.encode())==(2 if 'pebbles' in oldname else 1)
  n=n.replace(new.encode(),oldname.encode())
 assert n==z.read('shaft.html')
name=Path('Aqua_Quest_v388_Matched_Offline_QA.zip')
with ZipFile(name,'x',ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(now):z.write(src/p,p)
with ZipFile(name) as z:
 assert len(z.namelist())==638 and z.testzip() is None
 assert {n:sha256(z.read(n)).hexdigest() for n in z.namelist()}==now
q={'baselineSha':H(old),'candidateSha':H(name),'bytes':name.stat().st_size,'files':638,'byteIdentical':634,'changed':{'shaft.html':now['shaft.html']},'added':{'assets/'+a:now['assets/'+a] for a in assets},'allZipIntegrityChecked':True,'stateAndNavigationUnchanged':True}
Path('archive-proof.json').write_text(json.dumps(q,indent=2)+'\n');print(json.dumps(q))
