from PIL import Image
from pathlib import Path
import sys
i=Image.open(sys.argv[1]).convert('RGBA')
assert i.size==(1837,856)
assert i.getchannel('A').getextrema()==(0,255)
p=Path(sys.argv[2]);p.mkdir(parents=True,exist_ok=True)
data={
 'rail':((5,21,1829,132),(864,62)),
 'left-guide':((429,119,496,844),(52,394)),
 'right-guide':((1346,119,1412,844),(52,394)),
 'seat':((495,770,1347,837),(336,52)),
}
for k,(b,size) in data.items():
 c=i.crop(b).resize(size,Image.Resampling.LANCZOS)
 assert c.getchannel('A').getextrema()==(0,255)
 c.save(p/f'archive-bell-gantry-{k}-original-v373.webp',quality=88,method=6)
