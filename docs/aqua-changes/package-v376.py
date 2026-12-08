"""Split the original transparent sheet and register each existing SVG part."""
from PIL import Image
from pathlib import Path
from hashlib import file_digest
import sys,numpy as np
src,out=map(Path,sys.argv[1:]);im=Image.open(src).convert('RGBA');assert im.size==(1299,1211)
parts={'base':((0,25,1299,450),(410,220),(0,15,410,220)),
       'arm':((0,585,1299,775),(220,85),(5,10,216,76)),
       'knob':((0,875,1299,1160),(105,115),(5,5,101,111))}
source_sha=file_digest(src.open('rb'),'sha256').hexdigest();print(source_sha)
for name,(region,size,box) in parts.items():
 crop=im.crop(region);sel=crop.getchannel('A').point(lambda a:255 if a>45 else 0).getbbox()
 assert sel and sel[0]>60 and sel[2]<1239 and sel[1]>6 and sel[3]<crop.height-6
 cut=crop.crop(sel)
 x0,y0,x1,y1=box;part=cut.resize((x1-x0,y1-y0),Image.Resampling.LANCZOS)
 f=Image.new('RGBA',size);f.paste(part,(x0,y0))
 alpha=np.asarray(f.getchannel('A'));assert alpha.max()==255 and (alpha==0).sum()>size[0]*size[1]*.07
 path=out/f'canal-cliff-lever-{name}-original-v376.webp';f.save(path,'WEBP',quality=92,method=6,alpha_quality=100)
 assert Image.open(path).size==size
 print(name,path.stat().st_size,file_digest(path.open('rb'),'sha256').hexdigest())
