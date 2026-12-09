from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import file_digest,sha256
import json,sys,subprocess
H=lambda p:file_digest(p.open('rb'),'sha256').hexdigest()
old=Path(sys.argv[1]);src=Path('candidate')
assert H(old)=='19eeb8bee7470b94079e4343590a2122c9ef7459ed76aa400e821099b3003c1b'
now={p.relative_to(src).as_posix():H(p) for p in src.rglob('*') if p.is_file()}
assets=[f'assets/canal-sky-mosaic-{kind}-original-v392.webp' for kind in ('socket','live','memory')]
with ZipFile(old) as z:
 assert z.testzip() is None
 before={n:sha256(z.read(n)).hexdigest() for n in z.namelist()}
 assert len(before)==644 and len(now)==647
 assert now.keys()-before.keys()==set(assets) and before.keys()<=now.keys()
 assert {n for n in before if before[n]!=now[n]}=={'canal.js','canal.css'}
 for ext in ('js','css'):
  f=f'canal.{ext}'
  reverse=subprocess.run(['patch','--batch','--reverse','--silent','--output','-',
      str(src/f),f'docs/aqua-changes/v392-canal-{ext}-sky-mosaic.patch'],capture_output=True,check=True)
  assert reverse.stdout==z.read(f)
name=Path('Aqua_Quest_v392_Matched_Offline_QA.zip')
with ZipFile(name,'x',ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(now):z.write(src/p,p)
with ZipFile(name) as z:
 assert len(z.namelist())==647 and z.testzip() is None
 assert {n:sha256(z.read(n)).hexdigest() for n in z.namelist()}==now
q={'baselineSha':H(old),'candidateSha':H(name),'bytes':name.stat().st_size,'files':647,'byteIdentical':642,
  'changed':{f:now[f] for f in ('canal.js','canal.css')},'added':{a:now[a] for a in assets},'allZipIntegrityChecked':True}
Path('docs/aqua-changes/v392-archive-proof.json').write_text(json.dumps(q,indent=2)+'\n');print(json.dumps(q))
