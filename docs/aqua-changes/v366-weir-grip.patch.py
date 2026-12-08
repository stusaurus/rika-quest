from pathlib import Path
from hashlib import sha256
import sys,json,tempfile
src,dst=map(Path,sys.argv[1:3])
asset=Path(sys.argv[3]); name='ice-weir-bronze-pull-handle-original-v366.webp'
def replace(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b,1)
def put(p,s):
 t=p.with_name(p.name+'.v366-tmp');t.write_bytes(s if isinstance(s,bytes) else s.encode());t.replace(p)
h=(src/'icewing.html').read_text()
h=replace(h,'<path id="weir-flow" pathLength="100"',f'''<g id="weir-bronze-mount-v366" aria-hidden="true" pointer-events="none">
 <image id="weir-grip-art-v366" href="assets/{name}" x="251" y="224" width="108" height="32" preserveAspectRatio="xMidYMid meet" pointer-events="none"/>
</g>
<path id="weir-flow" pathLength="100"''')
h=replace(h,'aria-label="水そうの取っ手。左右にドラッグ、または矢印キー。タップで水平に戻す"><span aria-hidden="true">↔</span></button>','aria-label="水そうの真鍮の取っ手。左右にドラッグ、または矢印キー。タップで水平に戻す"></button>')
put(dst/'icewing.html',h)
css=(src/'icewing.css').read_text()
css=replace(css,'left:42.36%;top:61.75%;transform:translate(-50%,-50%);height:46px;width:46px;min-width:46px;min-height:46px;','left:var(--grip-x,42.36%);top:var(--grip-y,56.34%);transform:translate(-50%,-50%);height:max(46px,10.5%);width:max(46px,17.5%);min-width:46px;min-height:46px;')
css=replace(css,'#weir-grip span{display:block;width:44px;height:31px;background:url("assets/ice-weir-cast-grip-painted-v1.webp") center / contain no-repeat;font-size:0;pointer-events:none}\n','')
put(dst/'icewing.css',css)
js=(src/'icewing.js').read_text()
js=replace(js," $('weir-painted-glass-rim')?.setAttribute('transform',`rotate(${a.degree} 305 206)`);",""" const rimPose=`rotate(${a.degree} 305 206)`;
 $('weir-painted-glass-rim')?.setAttribute('transform',rimPose);
 $('weir-bronze-mount-v366').setAttribute('transform',rimPose);
 // Artwork is attached to the glass, not drawn into a floating UI button.
 // Follow the actual plane from the top to the bottom edge. The DOM target
 // stays at least 46px and retains pointer capture, including as the glass tilts.
 const q=a.poly,m=.5*(82/96),n=.5-m;
 const px=n*(q[0][0]+q[1][0])+m*(q[2][0]+q[3][0]);
 const py=n*(q[0][1]+q[1][1])+m*(q[2][1]+q[3][1]);
 const hit=$('weir-grip');
 if(!hit.hidden){
  hit.style.setProperty('--grip-x',`${100*px/720}%`);
  hit.style.setProperty('--grip-y',`${100*py/426}%`);
 }""")
put(dst/'icewing.js',js)
put(dst/'assets'/name,asset.read_bytes())
fingerprints=lambda q:{str(f.relative_to(q)):sha256(f.read_bytes()).hexdigest() for f in q.rglob('*') if f.is_file()}
a,b=map(fingerprints,(src,dst))
edit={'icewing.css','icewing.html','icewing.js'};add={'assets/'+name}
assert len(a)==599 and len(b)==600 and set(a)-set(b)==set() and set(b)-set(a)==add and {k for k,v in a.items() if b[k]!=v}==edit
for fn in ('icewing-model.js','iceweir-model.js','relay.html','relay.js','relay.css','relay-model.js'):
 assert a[fn]==b[fn]
print(json.dumps(dict(old_files=len(a),current_files=len(b),existing_exact=len(a)-len(edit),changes={k:b[k] for k in sorted(edit|add)},model_and_stage_four_exact=True,gesture_and_save_handlers_unchanged=True),indent=2))
