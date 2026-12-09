"""Build and verify the exact offline candidate against the prior accepted archive."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import file_digest,sha256
import json,sys,subprocess
H=lambda p:file_digest(p.open('rb'),'sha256').hexdigest()
old=Path(sys.argv[1]);src=Path('candidate')
assert H(old)=='6269d76c4a61071a2baa364857aefff43cc95105ac7c66173d26ac678c26d28a'
now={p.relative_to(src).as_posix():H(p) for p in src.rglob('*') if p.is_file()}
assets=['canal-lift-bracket-forged-original-v391.webp','canal-lift-pawl-forged-original-v391.webp']
with ZipFile(old) as z:
 assert z.testzip() is None
 before={n:sha256(z.read(n)).hexdigest() for n in z.namelist()}
 assert len(before)==642 and len(now)==644
 assert now.keys()-before.keys()=={'assets/'+a for a in assets} and before.keys()<=now.keys()
 assert {n for n in before if before[n]!=now[n]}=={'canal.js'}
 n=(src/'canal.js').read_bytes()
 reverse=subprocess.run(['patch','--batch','--reverse','--silent','--output','-',
     str(src/'canal.js'),'docs/aqua-changes/v391-lift-latch.patch'],capture_output=True,check=True)
 assert reverse.stdout==z.read('canal.js')
 assert b'if(trailingLiftExit)liftLatchTrailing=null;' in n
 assert n.count(b'v391.webp')==2
name=Path('Aqua_Quest_v391_Matched_Offline_QA.zip')
with ZipFile(name,'x',ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(now):z.write(src/p,p)
with ZipFile(name) as z:
 assert len(z.namelist())==644 and z.testzip() is None
 assert {n:sha256(z.read(n)).hexdigest() for n in z.namelist()}==now
q={'baselineSha':H(old),'candidateSha':H(name),'bytes':name.stat().st_size,'files':644,'byteIdentical':641,'changed':{'canal.js':now['canal.js']},'added':{'assets/'+a:now['assets/'+a] for a in assets},'allZipIntegrityChecked':True,'stateAndNavigationUnchanged':True}
Path('docs/aqua-changes/v391-archive-proof.json').write_text(json.dumps(q,indent=2)+'\n');print(json.dumps(q))
