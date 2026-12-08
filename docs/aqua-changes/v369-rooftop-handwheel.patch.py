from pathlib import Path
from hashlib import sha256
import sys,json
old,new=map(Path,sys.argv[1:3]);asset=Path(sys.argv[3]);name='rooftop-cast-bronze-handwheel-original-v369.webp'
def alter(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
def use(p,s):
 t=p.with_name(p.name+'.v369-tmp');t.write_bytes(s if isinstance(s,bytes) else s.encode());t.replace(p)
s=(old/'starlight.html').read_text()
for side,x,y in [('left',199,330),('right',489,330)]:
 artx={'left':206,'right':496}[side]
 s=alter(s,f'href="assets/rooftop-{side}-wheel-painted-v1.webp" x="{artx}" y="336" width="58" height="58" preserveAspectRatio="none"',f'href="assets/{name}" x="{x}" y="{y}" width="72" height="72" preserveAspectRatio="xMidYMid meet"')
 hitx=175 if side=='left' else 464
 s=alter(s,f'<rect x="{hitx}" y="301" width="121" height="121" rx="16" fill="transparent" pointer-events="all"/>',f'<rect class="star-wheel-hit" x="{x-25}" y="304" width="122" height="122" rx="18" fill="transparent" pointer-events="all"/>')
use(new/'starlight.html',s)
s=(old/'starlight.css').read_text()
s=alter(s,'#star-wheel-left:focus-visible rect,#star-wheel-right:focus-visible rect{stroke:#fff3b8;stroke-width:4;outline:0}',
'''#star-wheel-left:focus-visible .star-wheel-hit,#star-wheel-right:focus-visible .star-wheel-hit{stroke:#fff3b8;stroke-width:4;outline:0}
#star-wheel-left[aria-disabled=true],#star-wheel-right[aria-disabled=true]{cursor:default}
#star-wheel-left[aria-disabled=true] .star-wheel-hit,#star-wheel-right[aria-disabled=true] .star-wheel-hit{pointer-events:none}
#star-metal-left,#star-metal-right{transform-box:view-box;transition:transform .16s ease-out}
#star-metal-left{transform-origin:235px 365px}#star-metal-right{transform-origin:525px 365px}
@media(prefers-reduced-motion:reduce){#star-metal-left,#star-metal-right{transition:none}}''')
use(new/'starlight.css',s)
s=(old/'starlight.js').read_text()
s=alter(s,"const names=['左','中央','右'],edges=['left','right'],vname=['左','右'];",
"""const names=['左','中央','右'],edges=['left','right'],vname=['左','右'];
// Keep the invisible hit targets on the same axis as the metal wheels.
const wheelsScene=$('star-scene');
function sizeWheelHits(){
 const k=wheelsScene.getScreenCTM()?.a;
 if(!k||k<0)return;
 const n=Math.max(122,48/k);
 edges.forEach((key,i)=>{
  const hit=$('star-wheel-'+key).querySelector('.star-wheel-hit');
  hit.setAttribute('x',(i===0?235:525)-n/2);hit.setAttribute('y',365-n/2);
  hit.setAttribute('width',n);hit.setAttribute('height',n);
 });
}
sizeWheelHits();
if(window.ResizeObserver)new ResizeObserver(sizeWheelHits).observe(wheelsScene);
else window.addEventListener('resize',sizeWheelHits);""")
s=alter(s,"  $('star-metal-'+k).setAttribute('transform','rotate('+(on?34:0)+' '+(i===0?235:525)+' 365)');","  const metal=$('star-metal-'+k),angle=on?34:0;\n  metal.setAttribute('transform','rotate('+angle+' '+(i===0?235:525)+' 365)');\n  // Explicit CSS transform is interpolated across Chromium and WebKit. The\n  // attribute retains a native-priority fallback without depending on that interpolation.\n  metal.style.transform='rotate('+angle+'deg)';")
use(new/'starlight.js',s)
use(new/'assets'/name,asset.read_bytes())
fingerprints=lambda p:{f.relative_to(p).as_posix():sha256(f.read_bytes()).hexdigest() for f in p.rglob('*') if f.is_file()}
a,b=map(fingerprints,(old,new));delta={'starlight.html','starlight.css','starlight.js'};addition={'assets/'+name}
assert len(a)==602 and len(b)==603 and not set(a)-set(b) and set(b)-set(a)==addition and {k for k in a if a[k]!=b[k]}==delta
assert all(a[k]==b[k] for k in ['starlight-model.js','glasshouse.html','basin.js','relay.html','relay.css','relay.js','relay-model.js','ultra.js'])
print(json.dumps(dict(existing_exact=599,old_files=len(a),new_files=len(b),changes={k:b[k] for k in sorted(delta|addition)},stage4_and_science_model_byte_identical=True),indent=2))
