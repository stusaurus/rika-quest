"""Replace only the already rotating main waterwheel's artwork."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'restore.html';s=p.read_text()
a='<image id="wheelPaint7" href="assets/city-wheel-painted.webp" x="647" y="287" width="112" height="112"/>'
b='<image id="wheelPaint7" href="assets/city-waterwheel-wet-oak-original-v374.webp" x="647" y="287" width="112" height="112" aria-hidden="true" pointer-events="none"/>'
assert s.count(a)==1 and b not in s
t=p.with_suffix('.v374tmp');t.write_text(s.replace(a,b));t.replace(p)
