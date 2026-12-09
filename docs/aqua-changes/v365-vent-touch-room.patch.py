from pathlib import Path
from hashlib import sha256
import sys,json
src,dst=map(Path,sys.argv[1:3])
def unique(raw,a,b):
 assert raw.count(a)==1,a
 return raw.replace(a,b,1)
html=(src/'reservoir.html').read_text()
h=unique(html,'<circle cx="416" cy="105" r="54" class="largeTap" fill="transparent" pointer-events="all"/>','''<ellipse class="ventAimRim365" cx="426" cy="86" rx="39" ry="46" fill="none" pointer-events="none" aria-hidden="true"/>
 <circle id="ventHighHit365" cx="428" cy="84" r="67" class="largeTap ventHit365" fill="transparent" pointer-events="all" aria-hidden="true"/>''')
h=unique(h,'<circle cx="323" cy="292.3" r="54" class="largeTap" fill="transparent" pointer-events="all"/>','''<ellipse class="ventAimRim365" cx="327" cy="290" rx="34" ry="31" fill="none" pointer-events="none" aria-hidden="true"/>
 <circle id="ventLowHit365" cx="323" cy="292.3" r="67" class="largeTap ventHit365" fill="transparent" pointer-events="all" aria-hidden="true"/>''')
(dst/'reservoir.html').write_text(h)
css=(src/'reservoir.css').read_text()
extra="""
/* The painted ports stay still; these larger targets let a thumb find them.
   Keyboard focus marks the actual brass, not the invisible safety margin. */
#reservoir .ventAimRim365{opacity:0;stroke:#fff0bc;stroke-width:2.6;stroke-dasharray:4 3;pointer-events:none}
#reservoir [tabindex]:focus-visible .ventHit365{stroke:none}
#reservoir :is(#ventHigh5,#ventLow5)[tabindex="0"]:focus-visible .ventAimRim365{opacity:.95}
@media(hover:hover){#reservoir :is(#ventHigh5,#ventLow5)[tabindex="0"]:hover .ventAimRim365{opacity:.58}}
"""
(dst/'reservoir.css').write_text(css+extra)
get=lambda q:{str(f.relative_to(q)):sha256(f.read_bytes()).hexdigest() for f in q.rglob('*') if f.is_file()}
a,b=map(get,(src,dst))
assert len(a)==len(b)==599 and set(a)==set(b)
assert sorted(k for k in a if a[k]!=b[k])==['reservoir.css','reservoir.html']
print(json.dumps(dict(count=len(b),old={k:a[k] for k in a if a[k]!=b[k]},changed={k:b[k] for k in b if a[k]!=b[k]},higher_and_lower_67_svg_units=True,physics_exact=True,assets_exact=True,save_and_stage_four_exact=True),indent=2))
