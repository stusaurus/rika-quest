from pathlib import Path
from hashlib import sha256
import shutil,sys
r=Path(sys.argv[1]) if len(sys.argv)>1 else Path("candidate")
assert r.is_dir()
prior={'linked-vessels.html': '76a7af3f9fa9571a5c0c6d77d7870c62d83167d4a26d5ad80116fff08ef7d3b2', 'linked-vessels.js': '5717b804dd74ea71f0045560dbae85af58119c9c9b54fb06eaf546d82f430af1', 'linked-vessels.css': 'a9e35a5c3b91ed0aba2a426ab18b0d15e9797ecbcf5f9a4da7cf530c0bf4157e', 'linked-vessels-model.js': 'dc23f4b41104498ab2d9592965db3e5115ffb7995bf74db1f809d46eaacd47fc'}
for f,witness in prior.items():assert sha256((r/f).read_bytes()).hexdigest()==witness,f
asset_name='linked-vessels-reserve-pitcher-original-v362.webp'
asset=Path(__file__).resolve().parent/'v362-assets'/asset_name
assert sha256(asset.read_bytes()).hexdigest()=='4468a69e67e9bea36d92c7a023a5f3b7325f53d2c6c3410774961415755adde4'
if (r/'assets'/asset_name).exists():assert sha256((r/'assets'/asset_name).read_bytes()).hexdigest()==sha256(asset.read_bytes()).hexdigest()
else:shutil.copyfile(asset,r/'assets'/asset_name)
def rep(text,old,new):
 assert text.count(old)==1,old
 return text.replace(old,new)
p=r/'linked-vessels.html';s=p.read_text()
s=rep(s,'<g id="lv-narrow-float">','''<g id="lv-reserve-art" aria-hidden="true" pointer-events="none">
<image id="lv-painted-reserve" href="assets/linked-vessels-reserve-pitcher-original-v362.webp" x="9" y="89" width="83" height="93" preserveAspectRatio="none"/>
<path id="lv-reserve-empty" d="M34.8 98.5C41 94.8 61.9 93.4 75.4 95.1Q80 95.7 76.7 98.4C67.7 102.3 52 103.3 40.7 101.9Q35 101.1 34.8 98.5Z" fill="#142e2b"/>
<path id="lv-reserve-surface" d="M40 98.5Q48 95.9 57.2 97.1M63.3 98.2l4.5-.7" fill="none" stroke="#b7f4da" stroke-width="1.8" stroke-linecap="round"/>
</g>
<g id="lv-reserve-pour" aria-hidden="true" pointer-events="none" fill="none" stroke-linecap="round">
<path id="lv-reserve-stream-shadow" d="" stroke="#32616a" stroke-width="4.3"/>
<path id="lv-reserve-stream-core" d="" stroke="#a6e4c9" stroke-width="2.5" stroke-dasharray="6 2"/>
<ellipse id="lv-reserve-splash" cx="123" cy="164" rx="9" ry="2.5" stroke="#c5f6d6" stroke-width="1.4"/>
</g>
<g id="lv-narrow-float">''')
s=rep(s,'<div class="lv-targets" aria-label="絵の中の管">','<div class="lv-targets" aria-label="絵の中の弁と水差し"><button id="lv-reserve-hit" class="lv-hit lv-reserve-hit" type="button" aria-label="水差しから元の水槽に予備の水を足す"></button>')
# Atomic replacement keeps the exact v361 hard-linked source intact.
q=p.with_suffix('.temp');q.write_text(s);q.replace(p)
p=r/'linked-vessels.js';s=p.read_text()
s=rep(s,'let s=L.read(localStorage);','''let s=L.read(localStorage),pourTimer;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function stopPour(){
 clearTimeout(pourTimer);
 delete document.documentElement.dataset.lvPour;
}
function showPour(h){
 stopPour();
 if(reduced.matches)return;
 const y=Math.max(165,313-h);
 const d='M91 96 C101 100 104 129 116 143 Q123 151 123 165 V'+y.toFixed(2);
 for(const id of ['lv-reserve-stream-core','lv-reserve-stream-shadow'])$(id).setAttribute('d',d);
 $('lv-reserve-splash').setAttribute('cy',y.toFixed(2));
 document.documentElement.dataset.lvPour='true';
 pourTimer=setTimeout(stopPour,590);
}''')
s=rep(s," $('lv-refill').disabled=s.refilled;",""" $('lv-refill').disabled=s.refilled;
 const jug=$('lv-reserve-hit');
 jug.disabled=s.refilled;
 jug.setAttribute('aria-label',s.refilled?'予備の水を入れ終えた水差し':'水差しから元の水槽に予備の水を足す');""")
s=rep(s," s=next;",''' const refillFromArt=k==='refill'&&document.activeElement===$('lv-reserve-hit');
 if(k==='reset')stopPour();
 s=next;''')
s=rep(s,' const result=render();',''' const result=render();
 if(k==='refill'){
  showPour(result.source);
  if(refillFromArt)$(result.open?'lv-passage-hit':s.pipe==='none'?'lv-narrow-hit':'lv-reset').focus({preventScroll:true});
 }''')
s=rep(s,"for(const k of ['narrow','wide'])$('lv-'+k+'-hit')","$('lv-reserve-hit').addEventListener('click',()=>apply('refill'));\nfor(const k of ['narrow','wide'])$('lv-'+k+'-hit')")
q=p.with_suffix('.temp');q.write_text(s);q.replace(p)
p=r/'linked-vessels.css';s=p.read_text()+'''
/* The physical spare-water jug and its absolute tap target are one affordance. */
.lv-hit.lv-reserve-hit{left:max(24px,7.1%);top:31.8%;width:13%;height:22%;min-width:44px;min-height:44px;border-radius:8px;background:transparent;border-color:transparent;box-shadow:none;opacity:1}
.lv-reserve-hit:focus-visible{outline:2px solid #f5db9a;outline-offset:1px}
#lv-painted-reserve{transition:filter .22s ease-out}
[data-lv-refilled="true"] #lv-painted-reserve{filter:saturate(.62) brightness(.78)}
#lv-reserve-surface{opacity:.87;transition:opacity .2s}
[data-lv-refilled="true"] #lv-reserve-surface{opacity:0}
#lv-reserve-empty{opacity:0}[data-lv-refilled="true"] #lv-reserve-empty{opacity:.93}
#lv-reserve-pour{visibility:hidden}
[data-lv-pour="true"] #lv-reserve-pour{visibility:visible;animation:lvPourVL .59s ease-in-out both}
[data-lv-pour="true"] #lv-reserve-stream-core{animation:lvPourStream .14s linear infinite}
@keyframes lvPourVL{0%,100%{opacity:0}26%,73%{opacity:.91}}
@keyframes lvPourStream{to{stroke-dashoffset:-8}}
@media(prefers-reduced-motion:reduce){#lv-reserve-pour{display:none}#lv-painted-reserve,#lv-reserve-surface{transition:none}}
'''
q=p.with_suffix('.temp');q.write_text(s);q.replace(p)
