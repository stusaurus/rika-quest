from pathlib import Path
from PIL import Image, ImageFilter
import os,sys,json
base,out=map(Path,sys.argv[1:])
p=out/'basin.html'; html=p.read_bytes(); records={}
for kind,old,new in [
 ('housing','mirror-tower-fixed-chest-painted-v1.webp','mirror-tower-bolted-casting-original-v387.webp'),
 ('wheel','mirror-tower-handwheel-painted-v1.webp','mirror-tower-cast-bronze-wheel-original-v387.webp')]:
 source=Image.open(kind+'.png').convert('RGBA'); oldim=Image.open(base/'assets'/old).convert('RGBA')
 bbox=lambda i:i.getchannel('A').point(lambda v:255 if v>=8 else 0).getbbox()
 a=source.crop(bbox(source))
 if kind=='wheel':
  assert oldim.size==(234,234);dim=188
  layer=Image.new('RGBA',oldim.size);a=a.resize((dim,dim),Image.Resampling.LANCZOS);layer.paste(a,(23,23))
 else:
  assert oldim.size==(270,198); x,y,x1,y1=bbox(oldim)
  # Match the stationary contact area, invert neither shadow nor axis.
  layer=Image.new('RGBA',oldim.size);a=a.resize((x1-x-9,y1-y-13),Image.Resampling.LANCZOS);layer.paste(a,(x+4,y+5))
  shadow=Image.new('RGBA',oldim.size,(8,18,22,0));mask=Image.new('L',oldim.size)
  mask.paste(a.getchannel('A'),(x+7,y+13));shadow.putalpha(mask.filter(ImageFilter.GaussianBlur(5)).point(lambda q:int(q*.51)))
  layer=Image.alpha_composite(shadow,layer)
 f=out/'assets'/new
 layer.save(f,'WEBP',quality=94,method=6,exact=True)
 assert html.count(old.encode())==1
 html=html.replace(old.encode(),new.encode())
 records[new]={'canvas':oldim.size,'old_bounds':bbox(oldim),'new_bounds':bbox(layer),'bytes':f.stat().st_size}
tmp=p.with_suffix('.tmp');tmp.write_bytes(html);os.replace(tmp,p)
print(json.dumps(records,indent=2))
