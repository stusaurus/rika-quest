"""Fit original art to exact existing SVG artwork boxes, not interaction geometry."""
from pathlib import Path
from PIL import Image,ImageFilter
import sys,os,json,hashlib
base,out=map(Path,sys.argv[1:])
h=out/'reservoir.html'; data=h.read_bytes(); results={}
for source,old,new in (
 ('neck','reservoir-intake-upper-casting-painted-v1.webp','reservoir-intake-upper-patinated-casting-original-v386.webp'),
 ('plug','reservoir-intake-upper-ring-plug-painted-v1.webp','reservoir-intake-upper-brass-cork-original-v386.webp')):
 a=Image.open(source+'.png').convert('RGBA')
 b=Image.open(base/'assets'/old).convert('RGBA')
 bounds=lambda i:i.getchannel('A').point(lambda v:255 if v>=8 else 0).getbbox()
 old_box=bounds(b); x,y,x1,y1=old_box
 out_im=Image.new('RGBA',b.size);out_im.paste(a.crop(bounds(a)).resize((x1-x,y1-y),Image.Resampling.LANCZOS),(x,y))
 path=out/'assets'/new
 out_im.save(path,'WEBP',quality=94,method=6,exact=True)
 assert data.count(old.encode())==1
 data=data.replace(old.encode(),new.encode(),1)
 results[new]={'old_alpha':old_box,'new_alpha':bounds(out_im),'canvas':list(b.size),'bytes':path.stat().st_size}
assert data!=h.read_bytes()
new=h.with_suffix('.tmp');new.write_bytes(data);os.replace(new,h)
print(json.dumps(results,indent=2))
