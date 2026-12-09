from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import file_digest,sha256
import json,sys
H=lambda p:file_digest(p.open('rb'),'sha256').hexdigest()
old=Path(sys.argv[1]);src=Path('candidate')
assert H(old)=='2a02cdc8d0fb69ca745f8351a7d3be2f9229c6fc8ac05cf044acbdfd623f2ffe'
now={p.relative_to(src).as_posix():H(p) for p in src.rglob('*') if p.is_file()}
assets=['canal-clock-start-seated-casting-original-v389.webp','canal-clock-start-walnut-lever-original-v389.webp']
with ZipFile(old) as z:
 assert z.testzip() is None
 before={n:sha256(z.read(n)).hexdigest() for n in z.namelist()}
 assert len(before)==638 and len(now)==640
 assert now.keys()-before.keys()=={'assets/'+a for a in assets} and before.keys()<=now.keys()
 assert {n for n in before if before[n]!=now[n]}=={'canal.js'}
 n=(src/'canal.js').read_bytes()
 for new,oldname in zip(assets,['canal-clock-lever-stand-painted-v1.webp','canal-clock-lever-arm-painted-v1.webp']):
  assert n.count(new.encode())==1
  n=n.replace(new.encode(),oldname.encode())
 assert n==z.read('canal.js')
name=Path('Aqua_Quest_v389_Matched_Offline_QA.zip')
with ZipFile(name,'x',ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(now):z.write(src/p,p)
with ZipFile(name) as z:
 assert len(z.namelist())==640 and z.testzip() is None
 assert {n:sha256(z.read(n)).hexdigest() for n in z.namelist()}==now
q={'baselineSha':H(old),'candidateSha':H(name),'bytes':name.stat().st_size,'files':640,'byteIdentical':637,'changed':{'canal.js':now['canal.js']},'added':{'assets/'+a:now['assets/'+a] for a in assets},'allZipIntegrityChecked':True,'stateAndNavigationUnchanged':True}
Path('archive-proof.json').write_text(json.dumps(q,indent=2)+'\n');print(json.dumps(q))
