from pathlib import Path
from hashlib import sha256
import sys,json
old,new=map(Path,sys.argv[1:3]); asset=Path(sys.argv[3]); name='cistern-air-bleed-cast-brass-thumb-tap-original-v368.webp'
def alter(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
def use(p,s):
 t=p.with_name(p.name+'.v368-tmp');t.write_bytes(s if isinstance(s,bytes) else s.encode());t.replace(p)
s=(old/'cistern.html').read_text()
s=alter(s,'aria-label="コップの空気抜き。押すと空気が抜ける"','aria-label="コップの真鍮の空気抜き。押すと空気が抜ける"')
s=alter(s,'href="assets/cistern-cup-vent-handle-painted-v1.webp" x="611" y="207" width="39" height="29" preserveAspectRatio="none"',f'href="assets/{name}" x="603" y="203" width="54" height="32" preserveAspectRatio="xMidYMid meet"')
s=alter(s,'<rect class="cupVentHit2" x="575" y="148" width="125" height="116" rx="44" fill="transparent"/>','<rect class="cupVentHit2" x="570" y="159" width="120" height="120" rx="40" fill="transparent"/>')
use(new/'cistern.html',s)
s=(old/'cistern.css').read_text()
s=alter(s,'#cupVent2[aria-disabled=false] .cupVentHit2{pointer-events:all;cursor:pointer}','#cupVent2[aria-disabled=false] .cupVentHit2{pointer-events:all;cursor:pointer;touch-action:manipulation}')
use(new/'cistern.css',s)
s=(old/'cistern.js').read_text()
s=alter(s," const k=Math.min(a.width/view.width,a.height/view.height);\n projection=k>0?", """ const k=Math.min(a.width/view.width,a.height/view.height);
 // Keep the actual tap over the cast thumb tap; it follows the same rising cup.
 // Resize only the invisible target, never the physical apparatus or vent model.
 if(k>0){
  const hit=$('cupVent2').querySelector('.cupVentHit2'),side=Math.max(120,47/k);
  hit.setAttribute('x',630-side/2);hit.setAttribute('y',219-side/2);
  hit.setAttribute('width',side);hit.setAttribute('height',side);
 }
 projection=k>0?""")
use(new/'cistern.js',s)
use(new/'assets'/name,asset.read_bytes())
fingerprints=lambda p:{f.relative_to(p).as_posix():sha256(f.read_bytes()).hexdigest() for f in p.rglob('*') if f.is_file()}
a,b=map(fingerprints,(old,new))
delta={'cistern.html','cistern.css','cistern.js'};addition={'assets/'+name}
assert len(a)==601 and len(b)==602 and not set(a)-set(b) and set(b)-set(a)==addition and {k for k in a if a[k]!=b[k]}==delta
assert all(a[k]==b[k] for k in ['cistern-model.js','relay.html','relay.css','relay.js','relay-model.js','ultra.js'])
print(json.dumps(dict(existing_exact=598,old_files=601,new_files=602,changes={k:b[k] for k in sorted(delta|addition)},stage4_and_science_model_byte_identical=True),indent=2))
