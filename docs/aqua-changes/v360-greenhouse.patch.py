from pathlib import Path
import sys
root=Path(sys.argv[1])
def patch(f,pairs,suffix=''):
 p=root/f;s=p.read_text()
 for a,b in pairs:
  assert s.count(a)==1,(f,a,s.count(a))
  s=s.replace(a,b)
 p.write_text(s+suffix)
patch('glasshouse.html',[
 ('role="img" aria-label="底が同じ水そうに入った二本のガラス管。金色の線は左が低く、右が高い。"','role="group" aria-label="底が同じ水そうに入った二本のガラス管。中央には給水ポンプがある。金色の線は左が低く、右が高い。"'),
 ('<g id="gh-painted-gauge-targets"', '''<g id="gh-pump" role="button" tabindex="0" aria-label="中央のポンプを押して底の水そうに水を入れる" aria-disabled="false" transform="translate(365 306)">
 <rect class="gh-pump-hit" x="-56" y="-82" width="132" height="133" rx="15" fill="transparent" pointer-events="all"/>
 <g aria-hidden="true" pointer-events="none">
  <ellipse cx="5" cy="35" rx="42" ry="7" fill="#122029" opacity=".62"/>
  <image href="assets/temple-handpump-body-painted-v1.webp" x="-35.2" y="-73" width="97.5" height="135" preserveAspectRatio="none"/>
  <g id="gh-pump-handle"><image href="assets/temple-handpump-grip-painted-v1.webp" x="-22" y="-66.75" width="55" height="52.5" preserveAspectRatio="none"/></g>
  <path d="M389 254v63" visibility="hidden"/>
 </g>
</g>
<g id="gh-painted-gauge-targets"'''.replace('  <path d="M389 254v63" visibility="hidden"/>\n',''))
])
patch('glasshouse.css',[],'''
/* The painted handle operates exactly the same fill action as the text button. */
#gh-pump{cursor:pointer;touch-action:manipulation;outline:none}
#gh-pump[aria-disabled="true"]{cursor:default}
#gh-pump:focus-visible .gh-pump-hit{stroke:#fff2bb;stroke-width:4}
#gh-pump[aria-disabled="true"] .gh-pump-hit{stroke:none}
#gh-pump-handle{transform:translateY(0)}
#gh-pump[data-pulse="true"] #gh-pump-handle{transform:translateY(9px)}
@media(prefers-reduced-motion:no-preference){
 #gh-pump-handle{transition:transform 125ms ease-out}
}
''')
patch('glasshouse.js',[
 ('let s=G.fresh(),timer=0,allowed=false;','let s=G.fresh(),timer=0,pumpTimer=0,allowed=false;'),
 (''' $('glass-fill').disabled=s.solved||s.filled;$('glass-swap').disabled=s.solved;$('glass-check').disabled=s.solved;''',''' const fillDisabled=s.solved||s.filled;
 $('glass-fill').disabled=fillDisabled;$('glass-swap').disabled=s.solved;$('glass-check').disabled=s.solved;
 $('gh-pump').setAttribute('aria-disabled',String(fillDisabled));$('gh-pump').tabIndex=fillDisabled?-1:0;'''),
 ('''for(const action of ['fill','swap','check','reset'])$('glass-'+action).onclick=()=>{
 const prev=s;s=G.move(s,action);if(prev!==s){save();paint();}''','''function activatePump(){
 const pump=$('gh-pump');clearTimeout(pumpTimer);pump.dataset.pulse='true';
 pumpTimer=setTimeout(()=>{pump.dataset.pulse='false';},330);
}
const pump=$('gh-pump');
pump.onclick=()=>$('glass-fill').click();
pump.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();$('glass-fill').click();}};
for(const action of ['fill','swap','check','reset'])$('glass-'+action).onclick=()=>{
 const prev=s;s=G.move(s,action);if(prev!==s){save();paint();}
 if(action==='fill'&&prev!==s)activatePump();
 if(action==='swap'||action==='reset'){clearTimeout(pumpTimer);pump.dataset.pulse='false';}'''),
 ('''save();paint();say(s.solved?'温室に花が咲いている。':G.settled(s)?'いまの管で水がどこまで上がったか見てみよう。':'最初は水そうが空っぽ。水を入れるとどうなる？');step();''','''save();paint();say(s.solved?'温室に花が咲いている。':G.settled(s)?'いまの管で水がどこまで上がったか見てみよう。':s.filled?'底の水そうから、二つの管に水が上がっている。':'中央のポンプで、まず底の水そうに水を入れよう。');step();''')
])
patch('starlight.js',[
 ('''let s=T.fresh(),timer=0,lastMove=null;''','''let s=T.fresh(),timer=0,flowTimer=0,lastMove=null;'''),
 ('''  $('star-flow-'+k).setAttribute('opacity',on?.82:0);
 });
 const d=lastMove&&!s.solved&&s.valves[lastMove.edge]?lastMove:null;
 const offset=d?.edge===1?525:235;
 $('star-direction').innerHTML=d?'<path class="star-cue" transform="translate('+offset+' 401) scale('+(d.to>d.from?1:-1)+' 1)" d="M-27 0h52m-10-8 11 8-11 8" fill="none" stroke="#e8fff0" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>':'';''',''' });
 paintCurrent();'''),
 ('''function next(){''','''function paintCurrent(){
 const d=lastMove&&!s.solved&&s.valves[lastMove.edge]?lastMove:null;
 const offset=d?.edge===1?525:235;
 edges.forEach((k,i)=>$('star-flow-'+k).setAttribute('opacity',d?.edge===i ? .82 : 0));
 $('star-direction').innerHTML=d?'<path class="star-cue" transform="translate('+offset+' 401) scale('+(d.to>d.from?1:-1)+' 1)" d="M-27 0h52m-10-8 11 8-11 8" fill="none" stroke="#e8fff0" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>':'';
}
function clearCurrent(){clearTimeout(flowTimer);lastMove=null;paintCurrent();}
function next(){'''),
 ('''  lastMove=n;s={...s,water:n.water,seen};save();paint();''','''  clearTimeout(flowTimer);lastMove=n;s={...s,water:n.water,seen};save();paint();
  flowTimer=setTimeout(clearCurrent,330);'''),
 ('''valves[i]=!valves[i];lastMove=null;s=''','''valves[i]=!valves[i];clearCurrent();s='''),
 ('''clearTimeout(timer);lastMove=null;s=T.fresh()''','''clearTimeout(timer);clearCurrent();s=T.fresh()'''),
 ('''save();paint();say(s.solved?'屋上には、星明かりがともっている。':'二つの弁は閉じている。片方だけと、両方を開けたときでは何が違うかな？');next();''','''save();paint();say(s.solved?'屋上には、星明かりがともっている。':T.aligned(s)?'三つの水面が同じ高さにそろった。':s.valves.some(Boolean)?'弁が開いている。つながった水盤の水面を見よう。':'二つの弁は閉じている。片方だけと、両方を開けたときでは何が違うかな？');next();''')
])
