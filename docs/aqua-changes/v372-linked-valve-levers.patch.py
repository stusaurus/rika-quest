"""Apply reviewed linked-valve artwork to v371; preserve the water model."""
from pathlib import Path
import sys
root=Path(sys.argv[1])
def update(file,changes):
 p=root/file;s=p.read_text()
 for a,b,n in changes:
  assert s.count(a)==n and s.count(b)==0
  s=s.replace(a,b,n)
 tmp=p.with_name('.'+file+'.v372-stage');tmp.write_text(s);tmp.replace(p)
update('linked-vessels.css',(
 ('/* Recessed bronze casting and a separate handwheel on the same two 44px controls. */','/* Cast plate stays fixed; an independent lever turns about the original hit plane. */',1),
 ('.lv-painted-valve::before,.lv-painted-valve::after{','.lv-painted-valve::before,.lv-valve-crossbar{',1),
 ('linked-bronze-valve-casting-painted-v1.webp','linked-valve-damp-bronze-housing-original-v372.webp',1),
 ('.lv-painted-valve::after{background-image:url("assets/linked-bronze-valve-grip-painted-v1.webp");transition:', '.lv-valve-crossbar{background-image:url("assets/linked-valve-bronze-crossbar-original-v372.webp");transform-origin:50% 50%;transform:rotate(-90deg);filter:brightness(1.30) saturate(1.10);transition:',1),
 ('.lv-painted-valve[aria-pressed=true]::after{transform:rotate(62deg)}','.lv-painted-valve[aria-pressed=true]>.lv-valve-crossbar{transform:rotate(-28deg)}',1),
 ('(prefers-reduced-motion:reduce){.lv-painted-valve::after{','(prefers-reduced-motion:reduce){.lv-valve-crossbar{',1),
))
update('linked-vessels.html',(
 ('<span class="lv-valve-live-mark" aria-hidden="true"></span>','<span class="lv-valve-crossbar" aria-hidden="true"></span><span class="lv-valve-live-mark" aria-hidden="true"></span>',2),
))
