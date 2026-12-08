"""Change only the visual readout in the existing v358 Water Mirror tower."""
from pathlib import Path
from hashlib import sha256
import sys

root = Path(sys.argv[1]).resolve(strict=True)
needs = {
    "basin.html": "706555d391dcd53654690d46a3375b01929dbc4089ddf78520ec620d98fbf119",
    "basin.css": "470b4fc9b8af3a0b6771122ef186ca82b30a1ef97cd09ffeeb167190215372ec",
    "basin.js": "27321d1a2e2410628c4e35a1e9ae7b1a4097cd3bd929ae0c8f3d6886ebb20e5b",
    "assets/rooftop-water-refraction-original-v1.webp": "b9ea9835b505c0dca5a0284b6aab882d5a396bc3a077ceb3c7d99cb561e1c324",
}
for name, digest in needs.items():
    assert sha256((root / name).read_bytes()).hexdigest() == digest, name


def change(name, replacements, extra=""):
    file = root / name
    contents = file.read_text()
    for before, after in replacements:
        assert contents.count(before) == 1, (name, before[:60])
        contents = contents.replace(before, after)
    t = file.with_suffix(".new")
    t.write_text(contents + extra)
    t.replace(file)


change("basin.html", [
    (' <radialGradient id="bnGlow">', ''' <linearGradient id="bnReflectedGlass" x2="0" y2="1"><stop stop-color="#c8f2dc" stop-opacity=".71"/><stop offset=".55" stop-color="#66a4a8" stop-opacity=".39"/><stop offset="1" stop-color="#235263" stop-opacity="0"/></linearGradient>
 <g id="bnReflectedArch">
  <path d="M22 57V28a27 22 0 1 1 54 0v29Z" fill="url(#bnReflectedGlass)" opacity=".71"/>
  <path d="M14 58V28a35 27 0 0 1 70 0v30M49 44V10m-27 27h55" fill="none" stroke="#d6e3b9" stroke-width="2.2" opacity=".64"/>
  <path d="M26 12q23-12 47 0M22 47h15m23-7h16" fill="none" stroke="#f4dfa0" stroke-width="1.1" opacity=".49"/>
 </g>
 <radialGradient id="bnGlow">'''),
    ('<path id="flow" d="M270 345v22h248v-79" fill="none" stroke="#91e4de" stroke-width="4" opacity="0"/>', '''<path id="flow" d="M270 345v22h248v-79" fill="none" stroke="#b4f0db" stroke-width="3.7" stroke-linecap="round" opacity="0" pointer-events="none" aria-hidden="true"/>'''),
    ('<image href="assets/mirror-tower-glass-low-painted-v1.webp"', '''<g id="bnPaintedReflections" aria-hidden="true" pointer-events="none">
 <g clip-path="url(#bnWetL)"><g id="bnReflectLeft" class="bn-reflect" transform="translate(130 238)">
  <image href="assets/rooftop-water-refraction-original-v1.webp" x="0" y="0" width="146" height="94" preserveAspectRatio="xMidYMid slice" opacity=".7"/>
  <use href="#bnReflectedArch" x="24" y="4"/>
 </g></g>
 <g clip-path="url(#bnWetR)"><g id="bnReflectRight" class="bn-reflect" transform="translate(514 182)">
  <image href="assets/rooftop-water-refraction-original-v1.webp" x="0" y="0" width="146" height="94" preserveAspectRatio="xMidYMid slice" opacity=".7"/>
  <use href="#bnReflectedArch" x="24" y="4"/>
 </g></g>
</g>
<image href="assets/mirror-tower-glass-low-painted-v1.webp"'''),
])

change("basin.css", [], """
/* The water current follows the difference between surface heights, not the quantities. */
.bn-reflect{opacity:.75}
html[data-basin-solved="true"] .bn-reflect{opacity:.97}
html[data-basin-current="left"] #flow,html[data-basin-current="right"] #flow{stroke-dasharray:7 7}
@media(prefers-reduced-motion:no-preference){
 .bn-reflect{transition:opacity .22s ease}
 html[data-basin-current="left"] #flow{animation:bn-toward-left .62s linear infinite}
 html[data-basin-current="right"] #flow{animation:bn-toward-right .62s linear infinite}
}
@keyframes bn-toward-left{to{stroke-dashoffset:28}}
@keyframes bn-toward-right{to{stroke-dashoffset:-28}}
""")

change("basin.js", [
    ("  $('level'+key).setAttribute('d','M'+x+' '+y+'h146');", """  $('level'+key).setAttribute('d','M'+x+' '+y+'h146');
  $('bnReflect'+key).setAttribute('transform','translate('+x+' '+y+')');"""),
    (" $('flow').setAttribute('opacity',s.valve?(same?.35:.9):0);", """ const direction=s.valve&&!same?(h.left<h.right?'left':'right'):'still';
 $('flow').setAttribute('opacity',direction==='still'?0:.86);
 document.documentElement.dataset.basinCurrent=direction;"""),
])
