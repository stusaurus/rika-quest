"""Register generated alpha artwork in the pre-existing animated SVG slot."""
from pathlib import Path
from PIL import Image
from hashlib import file_digest
import sys
src,out=map(Path,sys.argv[1:3]); im=Image.open(src).convert('RGBA')
a=im.getchannel('A'); x0,y0,x1,y1=a.point(lambda x:255 if x>45 else 0).getbbox()
assert 6<(x1-x0)/(y1-y0)<12 and a.getextrema()==(0,255)
cut=im.crop((x0-2,y0-2,x1+2,y1+2)).resize((454,65),Image.Resampling.LANCZOS)
canvas=Image.new('RGBA',(477,93));canvas.paste(cut,(6,14))
assert canvas.getchannel('A').point(lambda x:255 if x>45 else 0).getbbox()==(6,14,460,79)
canvas.save(out,'WEBP',quality=92,method=6,alpha_quality=100)
check=Image.open(out);assert check.mode=='RGBA' and check.size==(477,93)
print(file_digest(src.open('rb'),'sha256').hexdigest(),out.stat().st_size,file_digest(out.open('rb'),'sha256').hexdigest())
