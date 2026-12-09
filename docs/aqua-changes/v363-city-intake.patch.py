from hashlib import sha256
from pathlib import Path
import shutil,sys
dst=Path(sys.argv[1]) if len(sys.argv)>1 else Path('candidate')
a=Path(__file__).resolve().parent/'v363-assets'
invariants={'restore.html': 'cd49fd3608ba216bdcf657f4fadf1bb7c10e7013eb4f034e9589f1eb8ce0ce1f', 'restore.css': '3e4ccd96d4689f00032ed30b78b84999b77f4407ea154309b0ab646dcb3bb706', 'restore.js': '575ba21285250f636ab4c90e7a1783456be9ac1d6440377bf7f93680bc547021', 'restore-model.js': 'bac95d18f11f0c067162bfc6bb95bdaf01228641a35856c525d2bfc3ac1176eb'}
for f,h in invariants.items():assert sha256((dst/f).read_bytes()).hexdigest()==h,f
for name,h in {'city-intake-bore-original-v363.webp': '3f97e4a2e9e54fac174381870c9e52ad12fb9036d2a769c8b35b229967a32214', 'city-intake-hinged-lid-original-v363.webp': '5c3f9f54607a687d0a4a7edc6314c7c0985ba7b7f4b0b483f3809e7088cbb1d0'}.items():
 f=a/name; assert sha256(f.read_bytes()).hexdigest()==h,name
 p=dst/'assets'/name
 if p.exists():assert p.read_bytes()==f.read_bytes(),name
 else:shutil.copyfile(f,p)
def once(s,old,new):
 assert s.count(old)==1,old
 return s.replace(old,new)
p=dst/'restore.html';s=p.read_text()
s=once(s,'<image id="ventCollarPaint7" href="assets/city-cistern-vent-painted.webp" x="383" y="250" width="50" height="39"', '<image id="ventCollarPaint7" href="assets/city-intake-bore-original-v363.webp" x="375" y="251" width="60" height="39"')
s=once(s,'<ellipse id="intakeOpening7" cx="408" cy="261" rx="16" ry="4.5" fill="#122534" stroke="#8fb0a5" stroke-width="1.05" hidden/>','<path id="intakeOpening7" d="M390 258q11-6 25-2" fill="none" stroke="#d6f3d2" stroke-opacity=".50" stroke-width="1.35" stroke-linecap="round" hidden/>')
s=once(s,'<g id="shutter7"><image id="shutterPaint7" href="assets/city-cistern-cap-painted.webp" x="382" y="246" width="51" height="23"','<g id="shutter7"><image id="shutterPaint7" href="assets/city-intake-hinged-lid-original-v363.webp" x="375" y="245" width="60" height="25"')
s=once(s,'<circle cx="432" cy="258.5" r="3.5" fill="#796049" stroke="#d0ab76" stroke-width="1.25"/>','' )
s=once(s,'<path id="breath7" d="M407 234v24m-6-7 6 7 6-7" fill="none" stroke="#def4e4" stroke-width="3.5" hidden/>','''<g id="breath7" hidden fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path class="cityBreathRibbon7" d="M384 210q13 3 18 15t4 20" stroke="#b5e8d1" stroke-width="2.4"/>
   <path class="cityBreathRibbon7" d="M402 207q8 4 10 14t-4 27" stroke="#e3f9e0" stroke-width="2.0"/>
   <path class="cityBreathRibbon7" d="M418 215q-5 4-4 12t-6 20" stroke="#8bc8b6" stroke-width="1.6"/>
  </g>''')
s=once(s,'<rect class="cityTap" x="354" y="190" width="112" height="110" rx="11"','<rect id="cityVentTouch7" class="cityTap" x="315" y="155" width="141" height="142" rx="11"')
q=p.with_suffix('.writing');q.write_text(s);q.replace(p)
p=dst/'restore.css';s=p.read_text()+'''
/* Stage 7: real right-hand hinge and an intake current only when water is moving. */
#shutter7{transition:transform .22s cubic-bezier(.22,.75,.33,1)}
.cityBreathRibbon7{stroke-dasharray:5 8;animation:cityAirIntoTank7 .63s linear infinite}
.cityBreathRibbon7:nth-child(2){animation-delay:-.22s}
.cityBreathRibbon7:nth-child(3){animation-delay:-.41s}
@keyframes cityAirIntoTank7{to{stroke-dashoffset:-13}}
@media(prefers-reduced-motion:reduce){#shutter7{transition:none}.cityBreathRibbon7{animation:none}}
'''
q=p.with_suffix('.writing');q.write_text(s);q.replace(p)
