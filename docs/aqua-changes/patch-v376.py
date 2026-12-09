from pathlib import Path
import sys
root=Path(sys.argv[1]);p=root/'canal-instrument-art.js';s=p.read_bytes()
for name,count in (('base',1),('arm',2),('knob',2)):
 old=f'assets/canal-cliff-lever-{name}-painted-v1.webp'.encode()
 new=f'assets/canal-cliff-lever-{name}-original-v376.webp'.encode()
 assert s.count(old)==count and new not in s
 assert (root/new.decode()).is_file()
 s=s.replace(old,new)
t=p.with_suffix('.pending');t.write_bytes(s);t.replace(p)
