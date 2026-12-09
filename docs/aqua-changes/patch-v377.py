from pathlib import Path
import sys
root=Path(sys.argv[1]);p=root/'canal.js';s=p.read_text()
a='<image id="nursery-painted-${name}" href="assets/canal-nursery-${name}-painted-v1.webp"'
b='<image id="nursery-painted-${name}" href="${name===\'pitcher\'?\'assets/canal-nursery-pitcher-dusk-original-v377.webp\':`assets/canal-nursery-${name}-painted-v1.webp`}"'
c='<path d="M360 288Q371 285 389 286L392 289Q385 292 370 291Z" fill="url(#canal-water)" stroke="#c5e7d5" stroke-width=".9"/>'
d='<g id="nursery-pitcher-meniscus"><path d="M355.5 288.2C363.9 286.8 368.2 288.1 375.8 287.9C380.9 287.4 391.3 287.8 391.8 289.1C391.6 290.8 384.7 292 377.7 291.9C367.8 291.8 362.6 288.4 355.5 288.2Z" fill="url(#canal-water)" opacity=".91"/><path d="M361.6 288.3Q373.5 289.6 387.8 288.4" fill="none" stroke="#c8e6ed" stroke-width=".67" opacity=".92"/></g>'
assert s.count(a)==s.count(c)==1 and b not in s and d not in s
assert (root/'assets/canal-nursery-pitcher-dusk-original-v377.webp').is_file()
a2="actor.style.setProperty('--player-x',(M.rooms.includes(k)?20:Math.max(12,Math.min(86,x)))+'%');act(...control(k));"
b2="const actorX=k==='nursery-fill'?55:(M.rooms.includes(k)?20:Math.max(12,Math.min(86,x)));actor.style.setProperty('--player-x',actorX+'%');act(...control(k));"
assert s.count(a2)==1 and b2 not in s
p.write_text(s.replace(a,b).replace(c,d).replace(a2,b2))
