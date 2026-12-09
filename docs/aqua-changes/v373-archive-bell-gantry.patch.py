"""Register original support assembly art at the existing archive bell anchors."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'index.html'
old='''    <path d="M69 38H491M177 38V216m206-178v178" fill="none" stroke="#211d18" stroke-width="10"/>
    <path d="M69 38H491M177 38V216m206-178v178" fill="none" stroke="url(#bellMetal)" stroke-width="5"/>
    <path d="M198 215h165l-10 14H208Z" fill="url(#bellMetal)" stroke="#3a3025" stroke-width="2"/>'''
base='assets/archive-bell-gantry-'
parts=(('left-guide',169,43,16,176),('right-guide',375,43,16,176),('seat',195,210,170,20),('rail',64,27,434,22))
new='\n'.join(f'    <image data-archive-gantry-v373="{k}" href="{base}{k}-original-v373.webp" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="none" aria-hidden="true" pointer-events="none"/>' for k,x,y,w,h in parts)
c=p.read_text();assert c.count(old)==1 and new not in c
assert c.index(old)<c.index('<path id="bellHoist"')
c=c.replace(old,new,1)
tmp=p.with_suffix('.v373-stage');tmp.write_text(c);tmp.replace(p)
