"""Install only the registered original art layers and move the label clear of the artwork."""
from PIL import Image
from pathlib import Path
from hashlib import sha256
import json
a=Path('docs/aqua-changes');proof={}
for mode in ('socket','live','memory'):
 p=a/f'canal-sky-mosaic-{mode}-original-v392.webp'
 im=Image.open(mode+'.png');alpha=im.getchannel('A')
 assert im.size==(296,124)
 bounds=alpha.getbbox(); assert bounds[0]>0 and bounds[1]>0 and bounds[2]<296 and bounds[3]<124,bounds
 assert alpha.getpixel((148,62))>240
 im.save(p,'WEBP',quality=91,alpha_quality=100,method=6)
 q=Image.open(p);q.load();assert q.getchannel('A').tobytes()==alpha.tobytes()
 target=Path('candidate/assets')/p.name;assert not target.exists()
 target.write_bytes(p.read_bytes())
 proof[mode]={'image_size':im.size,'pivot_px':[148,62],'opaque_bounds':bounds,'bytes':p.stat().st_size,'sha256':sha256(p.read_bytes()).hexdigest()}
(a/'v392-sky-mosaic-registration.json').write_text(json.dumps(proof,indent=2)+'\n')
def apply(name,old,new):
 f=Path('candidate')/name; t=f.read_text()
 assert t.count(old)==1
 out=f.with_suffix('.next');out.write_text(t.replace(old,new));out.replace(f)
old='''<g id="sky-mosaic-medallion" transform="translate(432 369)" data-memory="${skyMemory?'previous':'live'}" pointer-events="none"><image href="assets/canal-skywalk-mosaic-inlaid-painted-v1.webp" x="-65" y="-27" width="130" height="54" opacity=".64" pointer-events="none"/><image href="assets/canal-skywalk-mosaic-lit-painted-v1.webp" x="-65" y="-27" width="130" height="54" opacity="${skyMemory?1:.38}" pointer-events="none"/></g>'''
new='''<g id="sky-mosaic-medallion" transform="translate(432 369)" data-memory="${skyMemory?'previous':'live'}" pointer-events="none">
      <image href="assets/canal-sky-mosaic-socket-original-v392.webp" x="-74" y="-31" width="148" height="62" pointer-events="none" data-sky-inlay-part="socket"/>
      <image href="assets/canal-sky-mosaic-${skyMemory?'memory':'live'}-original-v392.webp" x="-74" y="-31" width="148" height="62" pointer-events="none" data-sky-inlay-part="map"/>
    </g>'''
apply('canal.js',old,new)
apply('canal.css','[data-canal-room="skywalk"] .canal-hit[data-canal-action="sky-compare"] span{top:53%;',
      '[data-canal-room="skywalk"] .canal-hit[data-canal-action="sky-compare"] span{top:60%;left:calc(50% + clamp(59px,16vw,128px));transform:translate(-50%,-50%);pointer-events:auto;')
apply('canal.js',"const actorX=k==='nursery-fill'?55:","const actorX=k==='sky-compare'?35:k==='nursery-fill'?55:")
apply('canal.js',"'sky-compare':'モザイク'","'sky-compare':'見比べる'")
