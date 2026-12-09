from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256,file_digest
import json
def sh(p):
 with p.open('rb') as f:return file_digest(f,'sha256').hexdigest()
a=Path('Aqua_Quest_v383_Verified_Exact_For_Delta.zip')
b=Path('Aqua_Quest_v384_Matched_Offline_QA.zip')
def make(name,root):
 files={str(x.relative_to(root)):sh(x) for x in root.rglob('*') if x.is_file()}
 with ZipFile(name,'x',ZIP_DEFLATED,compresslevel=6) as z:
  for item in sorted(files):z.write(root/item,item)
 with ZipFile(name) as z:
  assert z.testzip() is None and {n:sha256(z.read(n)).hexdigest() for n in z.namelist()}==files
 return files
aa=make(a,Path('old'));bb=make(b,Path('candidate'))
previous={'sha256':'f4a4d1b8b480ef6945ede39e8fbc342c1eeaac7b585e824cb72c03c48a19379c'}
assert sh(a)==previous['sha256'] and len(aa)==629 and len(bb)==630 and aa.keys()<=bb.keys()
assert {n for n in aa if aa[n]!=bb[n]}=={'index.html'} and bb.keys()-aa.keys()=={'assets/archive-bell-handwheel-bronze-original-v384.webp'}
record={'old':sh(a),'new':sh(b),'bytes':b.stat().st_size,'files':len(bb),'identical':len(aa)-1,'all_crc_checked':True}
Path('archive-proof.json').write_text(json.dumps(record,indent=2)+'\n');print(json.dumps(record))
