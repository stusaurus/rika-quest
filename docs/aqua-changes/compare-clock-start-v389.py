from pathlib import Path
from PIL import Image,ImageChops,ImageDraw
import json,sys
root=Path(sys.argv[1]); results=[]
for engine in ('chromium','webkit'):
 def img(t):return Image.open(root/f'{engine}-{t}.png').convert('RGB')
 a=img('old-waiting'); b=img('new-waiting'); c=img('new-running'); d=img('new-open')
 w,h=a.size
 assert a.size==b.size and c.width==d.width==w and max(abs(c.height-h),abs(d.height-h))<=1
 panelh=max(h,c.height,d.height)
 diff=ImageChops.difference(a,b)
 box=diff.getbbox()
 # Only the two registered artwork layers, in the right tool's 4% x-range.
 assert int(w*.61)<=box[0]<=box[2]<=int(w*.755)
 assert int(h*.30)<=box[1]<=box[3]<=int(h*.84)
 pixels=sum(any(p) for p in diff.get_flattened_data())
 assert pixels>=400
 out=Image.new('RGB',(w*2+4,panelh*2+36),'#1a2b34')
 label=ImageDraw.Draw(out)
 for i,(f,name) in enumerate(zip([a,b,c,d],['BEFORE / REST','AFTER / REST','AFTER / MEASURING','AFTER / GATE OPEN'])):
  x=i%2*(w+4);y=i//2*(panelh+18)
  label.text((x+4,y+2),name,fill='white');out.paste(f,(x,y+16))
 out.save(root/f'{engine}-v389-clock-review.jpg',quality=94,optimize=True)
 results.append(dict(engine=engine,vp=[w,h],changedArtworkOnly=True,changedPixels=pixels,box=box,
                     screenshot='clock rest / running / gate cleared at viewport 390'))
(root/'matched-visual.json').write_text(json.dumps(results,indent=2)+'\n')
print(json.dumps(results))
