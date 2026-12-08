"""Apply Aqua Quest v358's isolated reflection layers to exact private v357 bytes.

This patch does not include or export any private art, game source or save data.
Pass the already-checked-out game's static root as the only argument.
"""
from pathlib import Path
from hashlib import sha256
import sys

root = Path(sys.argv[1]).resolve(strict=True)
st = {
    "wing.js": "5f79625f89627a16c420113bf753bcbff74846ff1fa5bf7fb113313d6e5948b3",
    "wing.css": "af690dfd2705b7c3af8c09602b550973399ae489082b034b8923b70be6591f2d",
    "assets/gh-common-water-reflection-painted-v1.webp": "56aa35687714bdccfdf67064f86e3503da348fc4ac9d7dd6aa8736f54e4e5290",
}
for name, digest in st.items():
    assert sha256((root / name).read_bytes()).hexdigest() == digest, name

p = root / "wing.js"
s = p.read_text()
slot = s.index("const art={")
s = s[:slot] + '''// Decoration maps the live reservoir's existing path; it never writes game state.
const workshopReflection = (path, id, plane, opacity) => `<clipPath id="${id}-clip"><path d="${path}"/></clipPath>
  <g id="${id}" aria-hidden="true" pointer-events="none" clip-path="url(#${id}-clip)">
   <image href="assets/gh-common-water-reflection-painted-v1.webp" x="${plane[0]}" y="${plane[1]}" width="${plane[2]}" height="${plane[3]}" preserveAspectRatio="xMidYMid slice" opacity="${opacity}"/>
  </g>`;
const workshopReservoir = n => {
 const y=248-16*n, lip=`M347 ${y}q43-7 88 0t84 0`, body=lip+'V260H347Z';
 return `<g id="workshop-reservoir-visible-water" data-supply="${n}" aria-hidden="true" pointer-events="none">
  <path id="workshop-reservoir-water-shape" d="${body}" fill="url(#water-g)"/>
  ${workshopReflection(body,'workshop-reservoir-reflected-light',[347,y-8,172,140],.56)}
  <path id="workshop-reservoir-meniscus" d="${lip}" stroke="#a7dfd7" stroke-opacity=".63" stroke-width="2.1" fill="none"/>
 </g>`;
};
const workshopCatch = n => {
 const y=335-Math.min(n,8)*.55, half=28+Math.min(n,8)*3.6;
 const pool=`M${690-half} ${y}q${half*.56} -5 ${half} -5t${half} 5Q${690+half*.45} 342 690 342t-${half} -${342-y}Z`;
 return `<g id="workshop-tray-visible-water" data-spill="${n}" aria-hidden="true" pointer-events="none">
   <path d="${pool}" fill="#416f73" opacity=".92"/>
   ${workshopReflection(pool,'workshop-tray-reflected-light',[627,320,126,24],.83)}
 </g>`;
};
''' + s[slot:]
old = '<path d="M347 ${248-16*s.supply}q43-7 88 0t84 0V260H347Z" fill="url(#water-g)"/>'
assert s.count(old) == 1
s = s.replace(old, "${workshopReservoir(s.supply)}")
old = '''${s.spill?'<ellipse cx="690" cy="335" rx="58" ry="6" fill="#78b6ab" opacity=".65"/>':''}'''
assert s.count(old) == 1
s = s.replace(old, "${s.spill?workshopCatch(s.spill):''}")
old = '<path d="M441 339v-30m-16 17h32" stroke="#ca9b66" stroke-width="4"/>'
assert s.count(old) == 1
s = s.replace(old, "")
tmp = p.with_suffix(".new")
tmp.write_text(s)
tmp.replace(p)

p = root / "wing.css"
tmp = p.with_suffix(".new")
tmp.write_text(p.read_text() + """
/* Keep the existing touch rectangles over the wheel/spout, but do not let
   their long text chips touch at 320px or cover the catcher and pump.
   The hit rectangles and keyboard action row are unchanged. */
@media (max-width:460px) {
 [data-wing-room="sluice"] .wing-hit[data-choice="outlet"] span { left:calc(50% - 13px); padding-inline:6px }
 [data-wing-room="sluice"] .wing-hit[data-choice="align"] span { left:calc(50% + 12px); top:0; padding-inline:6px }
 [data-wing-room="dock"] .wing-hit[data-choice="ferry-vent"] span { top:0 }
}
""")
tmp.replace(p)
