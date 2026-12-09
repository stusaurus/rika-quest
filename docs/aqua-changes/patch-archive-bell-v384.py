from pathlib import Path
import sys,os
p=Path(sys.argv[1])/'index.html'
a=p.read_bytes();old=b'assets/archive-bell-bronze-wheel-v342.webp';new=b'assets/archive-bell-handwheel-bronze-original-v384.webp'
assert a.count(old)==1 and b'id="archiveBellWheelPaint342"' in a and b'id="bellSpokes"' in a
b=a.replace(old,new);assert b.replace(new,old)==a
q=p.with_suffix('.staged')
with q.open('xb') as f:f.write(b)
os.replace(q,p)
