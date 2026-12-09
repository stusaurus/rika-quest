from pathlib import Path
import os,sys
p=Path(sys.argv[1])/'linked-vessels.html'
before=p.read_bytes();old=b'assets/linked-vessel-brass-float-painted-v1.webp';new=b'assets/linked-vessels-cedar-floats-original-v385.webp'
a=b'cy="313" r="4.2" fill="#fff6d5" stroke="#704835" stroke-width="1.4"'
b=b'cy="313" r="2.5" fill="#fff6d5" stroke="#704835" stroke-width=".8"'
assert before.count(old)==before.count(a)==2
after=before.replace(old,new).replace(a,b);assert after.replace(new,old).replace(b,a)==before
write=p.with_suffix('.v385-stage')
with write.open('xb') as f:f.write(after)
os.replace(write,p)
