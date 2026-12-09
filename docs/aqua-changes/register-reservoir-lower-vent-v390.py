from pathlib import Path
from PIL import Image
from hashlib import sha256
import os,sys,json
previous=Path(sys.argv[1])/'candidate'
parts=[
 ('collar','reservoir-intake-lower-collar-painted-v1.webp','reservoir-lower-vent-recess-and-bolts-original-v390.webp',(165,144),(81,72)),
 ('plug','reservoir-intake-lower-slot-plug-painted-v1.webp','reservoir-lower-vent-slotted-stopper-original-v390.webp',(117,96),(57,45))
]
dst=Path('candidate');docs=Path('docs/aqua-changes')
initial=(previous/'reservoir.html').read_bytes();changed=(dst/'reservoir.html').read_bytes();assert initial==changed
seen=[]
for kind,old,new,w,pivot in parts:
 frame=Image.open(kind+'.png').convert('RGBA');assert frame.size==w and frame.getpixel(pivot)[3]==255
 box=frame.getchannel('A').getbbox();assert box and box[0]>0 and box[1]>0 and box[2]<w[0] and box[3]<w[1],box
 target=docs/new;frame.save(target,'WEBP',quality=94,method=6,exact=True);actual=target.read_bytes()
 assert Image.open(target).convert('RGBA').getchannel('A').getbbox()==box
 (dst/'assets'/new).write_bytes(actual);assert changed.count(old.encode())==1;changed=changed.replace(old.encode(),new.encode())
 seen.append(dict(part=kind,old=old,new=new,canvas=w,pivot=pivot,alpha=box,bytes=len(actual),sha256=sha256(actual).hexdigest()))
t=dst/'reservoir-candidate.tmp';t.write_bytes(changed);os.replace(t,dst/'reservoir.html')
assert (previous/'reservoir.html').read_bytes()==initial
(docs/'v390-registration.json').write_text(json.dumps(seen,indent=2)+'\n')
