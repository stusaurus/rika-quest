"""Convert registered original layers and install the one lift-yard markup block."""
from pathlib import Path
from PIL import Image
import hashlib,json
a=Path('docs/aqua-changes')
proof={}
for mode,wh,pivot in [('bracket',(138,128),(69,64)),('pawl',(174,79),(40,40))]:
 p=a/f'canal-lift-{mode}-forged-original-v391.webp'
 im=Image.open(mode+'.png'); al=im.getchannel('A'); bbox=al.getbbox()
 assert im.size==wh and al.getpixel(pivot)>245
 assert 0<bbox[0]<bbox[2]<im.width and 0<bbox[1]<bbox[3]<im.height,(mode,bbox,wh)
 im.save(p,'WEBP',quality=91,alpha_quality=100,method=6)
 q=Image.open(p);q.load();assert q.getchannel('A').tobytes()==al.tobytes()
 proof[mode]={'pixels':wh,'pivot_px':pivot,'opaque_bounds':bbox,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
 dst=Path('candidate/assets')/p.name
 assert not dst.exists() or dst.read_bytes()==p.read_bytes()
 if not dst.exists(): dst.write_bytes(p.read_bytes())
(a/'v391-lift-registration.json').write_text(json.dumps(proof,indent=2)+'\n')
p=Path('candidate/canal.js'); t=p.read_text()
before='  <path d="M548 121h88" stroke="#edbf70" stroke-width="4" stroke-dasharray="11 7"/>\n'
patch='''  <g id="canal-lift-latch-paint391" data-latch-position="${q.latched?'caught':L.ready(q)?'ready':'waiting'}" aria-hidden="true" pointer-events="none">
   <image href="assets/canal-lift-bracket-forged-original-v391.webp" x="490" y="86.521739" width="42" height="38.956522" preserveAspectRatio="none" data-lift-latch-part="bracket"/>
   <g transform="rotate(${q.latched?47:L.ready(q)?0:-28} 511 106)" data-lift-latch-part="pawl-motion">
    <image href="assets/canal-lift-pawl-forged-original-v391.webp" x="498.356322" y="93.356322" width="55" height="24.971264" preserveAspectRatio="none" data-lift-latch-part="pawl"/>
   </g>
  </g>
'''
assert t.count(before)==1 and 'latch-paint391' not in t
n=p.with_suffix('.candidate.js');n.write_text(t.replace(before,before+patch));n.replace(p)
