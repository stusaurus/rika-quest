from pathlib import Path
from hashlib import sha256
import sys

root=Path(sys.argv[1])
asset_dir=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).resolve().parent/'v361-assets'
for p in ('cold','warm'):
 name='ice-lab-'+p+'-stone-original-v361.webp'
 source=asset_dir/name
 data=source.read_bytes()
 assert sha256(data).hexdigest()=={'cold':'0f9f6f087f57149ef1faf80c0a1cbb66b60991d3540d50d21dd2952c3eed4e4b','warm':'c26a95eda4ba5367e890e202a1679596cacdab6ea6dc601224c4456a16a89d50'}[p],name
 dest=root/'assets'/name;assert not dest.exists(),dest
 dest.write_bytes(data)
def patch(f, pairs, suffix=''):
 p=root/f;s=p.read_text()
 for a,b in pairs:
  assert s.count(a)==1,(f,a,s.count(a))
  s=s.replace(a,b)
 p.write_text(s+suffix)

patch('icewing.html',[
 ('<g id="ice-glass-vessel">', '''<g id="ice-lab-stones" aria-hidden="true" pointer-events="none">
 <g id="ice-cold-stone-art">
  <ellipse cx="103" cy="342" rx="62" ry="9" fill="#08151f" opacity=".58"/>
  <image id="ir-cold-stone-img" href="assets/ice-lab-cold-stone-original-v361.webp" x="39" y="278" width="128" height="66" preserveAspectRatio="xMidYMax meet"/>
 </g>
 <g id="ice-warm-stone-art">
  <ellipse cx="418" cy="342" rx="62" ry="9" fill="#0a1119" opacity=".58"/>
  <image id="ir-warm-stone-img" href="assets/ice-lab-warm-stone-original-v361.webp" x="354" y="278" width="128" height="66" preserveAspectRatio="xMidYMax meet"/>
 </g>
 <g text-anchor="middle" font-size="23" font-weight="700" paint-order="stroke" stroke="#122634" stroke-width="5" stroke-linejoin="round">
  <text x="103" y="373" fill="#d5faff">ひんやり石</text><text x="418" y="373" fill="#ffe3b6">ぬくもり石</text>
 </g>
</g>
<g id="ice-glass-vessel">'''),
 ('<div class="ice-scene-hits" aria-label="図の中で触れる場所">','''<div class="ice-scene-hits" aria-label="図の中で触れる場所">
 <button type="button" class="ice-hit ice-stone-hit" data-ice-action="freeze" aria-label="ひんやり石を押して器の水を冷やす" hidden></button>
 <button type="button" class="ice-hit ice-stone-hit" data-ice-action="melt" aria-label="ぬくもり石を押して器の氷をとかす" hidden></button>''')
])
patch('icewing.css',[],'''
/* Two painted thermal stones are the scene controls, not icons over the vessel. */
.ice-scene-hits .ice-stone-hit{width:max(44px,17.78%);height:max(44px,15.5%);border-radius:.8rem;cursor:pointer}
.ice-stone-hit[data-ice-action=freeze]{--x:14.31%;--y:73.47%}
.ice-stone-hit[data-ice-action=melt]{--x:58.06%;--y:73.47%}
.ice-stone-hit:disabled{cursor:default}
.ice-stone-hit:focus-visible{outline:2px solid #ffe2ac;outline-offset:2px}
#ice-lab-stones image{transform:translateY(0)}
#ice-lab-stones[data-last-stone=freeze] #ir-cold-stone-img,#ice-lab-stones[data-last-stone=melt] #ir-warm-stone-img{transform:translateY(3px)}
@media(prefers-reduced-motion:no-preference){#ice-lab-stones image{transition:transform 100ms ease-out}}
''')
patch('icewing.js',[
 ('railTimer=0,weirFrame=0;','railTimer=0,weirFrame=0,stoneTimer=0;'),
 ("if(action==='thaw-cold'||action==='thaw-warm')hit.setAttribute", """if(action==='freeze')hit.disabled=frozen;
  if(action==='melt')hit.disabled=!frozen;
  if(action==='thaw-cold'||action==='thaw-warm')hit.setAttribute"""),
 ("if(k==='reset'||old.room!==s.room){clearTimeout(railTimer);$('fall-actor').classList.remove('walking');}", """if(k==='reset'||old.room!==s.room){clearTimeout(railTimer);$('fall-actor').classList.remove('walking');clearTimeout(stoneTimer);delete $('ice-lab-stones').dataset.lastStone;}
 if((k==='freeze'||k==='melt')&&old.phase!==s.phase){
  clearTimeout(stoneTimer);$('ice-lab-stones').dataset.lastStone=k;
  stoneTimer=setTimeout(()=>{delete $('ice-lab-stones').dataset.lastStone;},300);
 }"""),
 ("'同じ器に入った水または氷の高さを比べる部屋'", "'ひんやり石とぬくもり石で、同じ器の水と氷の高さを比べる部屋'"),
 ("'同じ器の水を冷やしたり、あたためたりできる。器に付いた高さのしるしが頼りだ。'", "'ひんやり石とぬくもり石がある。同じ器のまま、冷やしたときと温めたときの高さを見比べよう。'")
])
