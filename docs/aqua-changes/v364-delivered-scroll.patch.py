from pathlib import Path
from PIL import Image
from hashlib import sha256
import sys,json,io,re
ROOT=Path(sys.argv[1]);base=Path(sys.argv[2]);original=Path(sys.argv[3])
target=ROOT/'assets/temple-delivered-parchment-scroll-v364.webp'
if original.suffix=='.webp':
 assert sha256(original.read_bytes()).hexdigest()=='79fda9ad5b7e2ed77289cdb8ed585699e4870b46d22e239e740c1802ff1d1a36'
 target.write_bytes(original.read_bytes());bb=None
else:
 a=Image.open(original).convert('RGBA')
 mask=a.getchannel('A').point(lambda x:255 if x>=5 else 0)
 bb=mask.getbbox(); im=a.crop(bb)
 assert 3.5 < im.width/im.height < 4.2
 im.thumbnail((340,128),Image.Resampling.LANCZOS)
 im.save(target,'WEBP',quality=88,method=6)
text=(base/'index.html').read_text()
m=re.search(r'<g id="dockPaper" hidden>\n(.*?)\n </g>',text,re.S); assert m and 'fill="url(#deliveredIvory)"' in m[1]
origshadow=m[1].splitlines()[0]
art=r'''  <image id="dockScrollPaint364" href="assets/temple-delivered-parchment-scroll-v364.webp" x="640" y="330.5" width="50" height="17.1" preserveAspectRatio="xMidYMid meet" aria-hidden="true" pointer-events="none"/>
  <path id="deliveredRiverSeal364" d="M659.9 339q.7-.75 1.45 0t1.45 0q.65-.75 1.3 0m-4.1 1.25q.7-.75 1.45 0t1.45 0" stroke="#efb67c" opacity=".77" stroke-width=".53" stroke-linecap="round" fill="none" pointer-events="none" aria-hidden="true"/>'''
new='<g id="dockPaper" hidden>\n'+origshadow+'\n'+art+'\n </g>'
index=text[:m.start()]+new+text[m.end():]
assert index.replace(new,m[0],1)==text
(ROOT/'index.html').write_text(index)
F=lambda p:{str(f.relative_to(p)):sha256(f.read_bytes()).hexdigest() for f in p.rglob('*') if f.is_file()}
old,new=F(base),F(ROOT)
assert len(old)==598 and len(new)==599
assert {k for k in old if old[k]!=new.get(k)}=={'index.html'} and set(new)-set(old)=={'assets/temple-delivered-parchment-scroll-v364.webp'}
print(json.dumps(dict(count=len(new),changed={k:new[k] for k in new if old.get(k)!=new[k]},before={k:old[k] for k in old if old[k]!=new.get(k)},supplied_art_sha=sha256(original.read_bytes()).hexdigest(),alpha_box=bb,render_codec='WebP alpha'),indent=2))
