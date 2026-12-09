from pathlib import Path
from hashlib import sha256
import sys,json
old,new=map(Path,sys.argv[1:3]);asset=Path(sys.argv[3]);name='alchemy-pipette-moulded-rubber-bulb-original-v370.webp'
def edit(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
def use(p,s):
 t=p.with_name(p.name+'.v370-tmp');t.write_bytes(s if isinstance(s,bytes) else s.encode());t.replace(p)
s=(old/'mix.html').read_text()
s=edit(s,'href="assets/alchemy-pipette-bulb-painted-v1.webp" x="-44" y="-172" width="88" height="71"',f'href="assets/{name}" x="-44" y="-174" width="88" height="71"')
s=edit(s,'M-11-104c0-5-5-8-11-13-13-9-19-16-17-26 2-13 17-23 36-23 17 0 36 7 39 21 3 12-7 22-21 31-5 4-6 7-5 10Z','M-14-105v-4q0-5-13-13c-13-8-17-17-15-27 3-13 18-23 42-23s39 10 42 23c2 11-3 20-16 28q-12 7-12 12v4Z')
s=edit(s,'id="bulbHit6" cy="-117" r="54"','id="bulbHit6" cy="-124" r="56"')
use(new/'mix.html',s)
s=(old/'mix.js').read_text()
s=edit(s,"  touchBulb.style.left=t.x+(at.x-bulbPad.r-box.x)*t.k+'px';","  touchBulb.style.left=t.x+(at.x-box.x)*t.k-Math.max(46,2*bulbPad.r*t.k)/2+'px';")
s=edit(s,'  touchBulb.style.width=touchBulb.style.height=2*bulbPad.r*k+"px";','  touchBulb.style.width=Math.max(46,2*bulbPad.r*k)+"px";\n  touchBulb.style.height=2*bulbPad.r*k+"px";')
use(new/'mix.js',s)
use(new/'assets'/name,asset.read_bytes())
h=lambda p:{f.relative_to(p).as_posix():sha256(f.read_bytes()).hexdigest() for f in p.rglob('*') if f.is_file()}
a,b=map(h,(old,new));delta={'mix.html','mix.js'};addition={'assets/'+name}
assert len(a)==603 and len(b)==604 and not set(a)-set(b) and set(b)-set(a)==addition and {k for k in a if a[k]!=b[k]}==delta
assert all(a[k]==b[k] for k in ['mix-model.js','mix.css','relay.html','relay.css','relay.js','relay-model.js','ultra.js'])
print(json.dumps(dict(existing_exact=601,old_files=len(a),new_files=len(b),changes={k:b[k] for k in sorted(delta|addition)},stage4_mixture_model_save_format_identical=True),indent=2))
