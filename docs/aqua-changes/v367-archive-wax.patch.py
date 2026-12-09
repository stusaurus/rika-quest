from pathlib import Path
from hashlib import sha256
import sys,json
src,dst=map(Path,sys.argv[1:3])
asset=Path(sys.argv[3]); name='archive-wax-vent-ferrule-original-v367.webp'
def replace(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b,1)
def put(p,s):
 tmp=p.with_name(p.name+'.v367-tmp');tmp.write_bytes(s if isinstance(s,bytes) else s.encode());tmp.replace(p)
h=(src/'index.html').read_text()
h=replace(h,'<circle id="al-hole" cx="288" cy="121" r="6" fill="#0e2526" stroke="#ead09a" stroke-width="2" visibility="hidden"/>',f'''<image id="al-wax-vent-art-367" href="assets/{name}" x="255" y="103" width="66" height="36" preserveAspectRatio="xMidYMid meet" pointer-events="none" aria-hidden="true"/>
  <ellipse id="al-hole" cx="288" cy="121" rx="8.5" ry="5.1" fill="#101f20" stroke="#f2c688" stroke-width="1.9" pointer-events="none" visibility="hidden"/>''')
h=replace(h,'コップの上に小さな穴をあける','コップの上の、ろうの栓に小さな穴をあける')
put(dst/'index.html',h)
css=(src/'vent-latch-entry.css').read_text()
css=replace(css,'#al-pierce{left:37.9%;top:30.25%}', '''#al-pierce{left:37.894737%;top:30.25%}
#al-pierce::after{opacity:0}#al-pierce:focus-visible::after,#al-pierce:hover::after{opacity:.72}
#al-wax-vent-art-367{opacity:.92}
.archiveLatch[data-wax-ready="true"] #al-wax-vent-art-367{opacity:1;filter:drop-shadow(0 0 3px #efbd6d6b)}
.archiveLatch[data-wax-open="true"] #al-wax-vent-art-367{opacity:1}
@media (hover:none){#al-pierce:not(:focus-visible):hover::after{opacity:0}}''')
put(dst/'vent-latch-entry.css',css)
js=(src/'vent-latch-entry.js').read_text()
js=replace(js,"   el('hole').setAttribute('visibility',s.fit==='open'?'visible':'hidden');", """   panel.dataset.waxReady=String(!s.latched&&!busy&&s.attempted&&s.fit==='plain');
   panel.dataset.waxOpen=String(s.fit==='open');
   el('hole').setAttribute('visibility',s.fit==='open'?'visible':'hidden');""")
js=replace(js,'水を送っても浮きが目印に届かない。コップの上を調べてみよう。','水を送っても浮きが目印に届かない。コップの上に、ろうでふさがれた口がある。')
put(dst/'vent-latch-entry.js',js)
put(dst/'assets'/name,asset.read_bytes())
fingerprints=lambda q:{str(f.relative_to(q)):sha256(f.read_bytes()).hexdigest() for f in q.rglob('*') if f.is_file()}
a,b=map(fingerprints,(src,dst))
edit={'index.html','vent-latch-entry.css','vent-latch-entry.js'};add={'assets/'+name}
assert len(a)==600 and len(b)==601 and set(a)-set(b)==set() and set(b)-set(a)==add and {k for k,v in a.items() if b[k]!=v}==edit
for fn in ('vent-latch-model.js','vent-latch-save.js','quest-model.js','ultra.js','relay.html','relay.js','relay.css','relay-model.js'):
 assert a[fn]==b[fn]
print(json.dumps(dict(old_files=len(a),current_files=len(b),existing_exact=len(a)-len(edit),changes={k:b[k] for k in sorted(edit|add)},science_models_save_stage4_exact=True),indent=2))
