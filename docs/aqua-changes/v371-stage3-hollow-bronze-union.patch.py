"""Swap artwork on the existing two separately animated Stage 3 layers."""
from pathlib import Path
import sys
out=Path(sys.argv[1])/'shaft.html'
s=out.read_text()
subs=(
 ('<circle cx="334" cy="379" r="57" class="shaftCoupleHit" fill="transparent" pointer-events="all"/>', '<rect x="251" y="292" width="132" height="132" rx="25" class="shaftCoupleHit" fill="transparent" pointer-events="all"/>'),
 ('shaft-joinery-sleeve-painted-v1.webp','shaft-slide-sleeve-worn-bronze-original-v371.webp'),
 ('shaft-joinery-socket-painted-v1.webp','shaft-open-socket-cast-bronze-original-v371.webp'),
)
for a,b in subs:
 assert s.count(a)==1 and s.count(b)==0
 s=s.replace(a,b,1)
# Atomic replacement avoids changing the protected source through a snapshot hard link.
tmp=out.with_name('.shaft-v371-staged.html')
tmp.write_text(s);tmp.replace(out)
