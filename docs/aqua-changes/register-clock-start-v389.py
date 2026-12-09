from pathlib import Path
from PIL import Image
from hashlib import sha256
import json,os,sys
previous=Path(sys.argv[1])/'candidate'
docs=Path('docs/aqua-changes'); candidate=Path('candidate')
parts=[('stand','canal-clock-lever-stand-painted-v1.webp','canal-clock-start-seated-casting-original-v389.webp',(350,840),(175.,170.)),('arm','canal-clock-lever-arm-painted-v1.webp','canal-clock-start-walnut-lever-original-v389.webp',(310,140),(50.06211,70.))]
assert (candidate/'canal.js').read_bytes()==(previous/'canal.js').read_bytes()
existing=(previous/'canal.js').read_bytes(); adjusted=existing; obs=[]
for kind,old,new,size,p in parts:
 frame=Image.open(kind+'.png').convert('RGBA'); assert frame.size==size
 assert frame.getpixel(tuple(map(round,p)))[3]==255
 box=frame.getchannel('A').getbbox(); assert box and all(a<b for a,b in zip(box[:2],box[2:]))
 out=docs/new; frame.save(out,format='WEBP',quality=91,method=6,exact=True)
 data=out.read_bytes(); (candidate/'assets'/new).write_bytes(data)
 assert Image.open(out).convert('RGBA').getchannel('A').getbbox()==box
 assert adjusted.count(old.encode())==1; adjusted=adjusted.replace(old.encode(),new.encode())
 obs.append(dict(part=kind,original=old,asset=new,dimension=size,alphaBounds=box,pivotPx=p,bytes=len(data),sha256=sha256(data).hexdigest()))
t=candidate/'canal.tmp'; t.write_bytes(adjusted); os.replace(t,candidate/'canal.js')
assert (previous/'canal.js').read_bytes()==existing
(docs/'v389-clock-registration.json').write_text(json.dumps(obs,indent=2)+'\n')
