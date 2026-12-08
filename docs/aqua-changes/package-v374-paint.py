from PIL import Image,ImageEnhance
from pathlib import Path
import sys
src=Image.open(sys.argv[1]).convert('RGBA')
assert src.size==(1254,1254)
alpha=src.getchannel('A')
assert alpha.point(lambda x:255 if x>110 else 0).getbbox()==(14,9,1247,1243)
src.putalpha(alpha.point(lambda a:0 if a<11 else a))
# Keep the original square's centre and leave a subtle transparent anti-alias margin.
im=Image.new('RGBA',(1280,1280),(0,0,0,0));im.alpha_composite(src,(13,13));out=im.resize((384,384),Image.Resampling.LANCZOS)
assert out.getchannel('A').getextrema()==(0,255) and out.getpixel((192,192))[3]>=246
assert all(out.getpixel(p)[3]<=2 for p in [(0,0),(383,0),(0,383),(383,383)])
alpha=out.getchannel('A')
# Bake the exposure calibration into the asset to avoid making a separate
# browser compositor layer over the unchanged temple materials.
rgb=ImageEnhance.Brightness(ImageEnhance.Color(out.convert('RGB')).enhance(1.07)).enhance(1.19)
rgb.putalpha(alpha)
dst=Path(sys.argv[2])/'city-waterwheel-wet-oak-original-v374.webp'
tmp=dst.with_suffix('.stage');rgb.save(tmp,format='WEBP',quality=90,method=6);tmp.replace(dst)
