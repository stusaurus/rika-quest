"""Apply to the exact extracted v378 offline ZIP after placing the new WebP under assets."""
import sys
from pathlib import Path
d=Path(sys.argv[1]);j=d/'canal.js';c=d/'canal.css'
old=r'${sprite(\'return-crank\',355,264,134,61,\'id="gallery-return-paint" pointer-events="none"\')}'
old=old.replace("\\'","'")
new='''<image id="gallery-return-paint" href="assets/canal-gallery-return-crank-forged-original-v379.webp" x="355" y="264" width="134" height="61" preserveAspectRatio="none" pointer-events="none"/>'''
hook='[data-canal-room="gallery"] .canal-hit:disabled{visibility:hidden;pointer-events:none}'
add='[data-canal-room="gallery"] .canal-hit[data-canal-action="gallery-return"]{width:15.65%}'
x=j.read_text();y=c.read_text()
asset=d/'assets/canal-gallery-return-crank-forged-original-v379.webp';assert asset.is_file()
assert x.count(old)==1 and y.count(hook)==1 and add not in y
j.write_text(x.replace(old,new))
c.write_text(y.replace(hook,hook+'\n'+add))
