(() => {
'use strict';
const M=window.AquaUltra,$=id=>document.getElementById(id),K='rika-quest.aqua.ultra1.v1',S='http://www.w3.org/2000/svg';
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const labels={cup:'コップ',plug:'せん',tape:'テープ',tube:'チューブ',handle:'取っ手'};
const observations={pocket:'コップをしずめても、空気がいる場所には水が入らなかった。',escape:'空気がにげた場所に、水が入ってきた。',repair:'同じ深さでくらべた。穴が開いていると水が入り、空気のにげ道をふさぐと古文書はぬれなかった。'};
let st=M.init(),r=M.fresh(),target=12,frame=0,callback=null,prev=0,drag=null,gateReadyAt=0;
try{const q=JSON.parse(localStorage.getItem(K));if(M.safe(q))st=q;}catch{}
target=st.actor;
if(!st.trials){st.trials=[];st.seen=st.seen.filter(q=>q!=='repair');st.won=false;}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch{}};
let poseTimer=0,wetReaction=false,ac=null,audio=false;
try{audio=localStorage.getItem(K+'.audio')==='on'}catch{}
function showSound(){
 $('sound').textContent=audio?'音：入':'音：切';$('sound').setAttribute('aria-pressed',String(audio));
 const label=audio?'効果音を消す':'効果音をつける';$('sound').setAttribute('aria-label',label);$('sound').title=label;
}
function enableAudio(){
 if(!audio)return;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!ac&&Audio)ac=new Audio();if(ac?.state==='suspended')ac.resume().catch(()=>{});}catch{}
}
function cue(name){
 if(!audio||ac?.state!=='running')return;
 const sequence={item:[659,784],win:[392,523.25,659.25,783.99,1046.50]}[name];if(!sequence)return;
 try{
  sequence.forEach((hz,i)=>{const t=ac.currentTime+i*(name==='win'?.11:.055),o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=hz;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(name==='win'?.047:.032,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.23);
   o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.24);});
 }catch{}
}
$('sound').onclick=()=>{audio=!audio;try{localStorage.setItem(K+'.audio',audio?'on':'off')}catch{}showSound();if(audio){enableAudio();setTimeout(()=>cue('item'),100);}};
document.addEventListener('pointerdown',enableAudio,{passive:true});document.addEventListener('keydown',enableAudio);
showSound();
function actorState(s){
 clearTimeout(poseTimer);
 $('actor').dataset.state=s;
 if(['inspect','surprise','delight'].includes(s))poseTimer=setTimeout(()=>{if($('actor').dataset.state===s)$('actor').dataset.state='idle'},s==='delight'?1750:1450);
}
const say=s=>$('speech').textContent=s;
function display(){
 $('actor').style.setProperty('--at',st.actor+'%');
 for(const [id,key] of [['findCup','cup'],['findPlug','plug'],['findTube','tube']]){
  $(id).dataset.found=String(st.parts.includes(key));
 }
 $('launch').disabled=!st.parts.includes('cup');$('workshop').disabled=!st.parts.includes('cup');
 $('world').dataset.firstTool=String(!st.parts.includes('cup'));
 $('task').textContent=st.won?'古文書を守れた！':st.parts.includes('cup')?'工房と水そうを行き来して、古文書を守ろう。':'光っている「コップ」を調べよう。';
 $('count').textContent=st.seen.length;
 $('runeReward').hidden=!st.won;
 $('nextCistern').hidden=!st.won;
 $('world').classList.toggle('restored',st.won);$('experiment').classList.toggle('restored',st.won);
 $('findings').replaceChildren(...(st.seen.length?st.seen.map(q=>observations[q]).filter(Boolean):['まだ発見はないよ。']).map(q=>{const n=document.createElement('li');n.textContent=q;return n}));
}
function walk(to,after=null){
 callback=after;target=Math.max(6,Math.min(79,to));
 if(Math.abs(target-st.actor)>.3)$('actor').style.setProperty('--face',target>st.actor?'1':'-1');
 if(!frame){prev=performance.now();frame=requestAnimationFrame(walking)}
}
function walking(t){
 const dx=target-st.actor,step=Math.min(.09,Math.max(.001,(t-prev)/1000))*45;prev=t;
 if(Math.abs(dx)<=step+.03||reduced.matches){st.actor=target;frame=0;actorState('idle');const done=callback;callback=null;display();save();done?.();return;}
 st.actor+=Math.sign(dx)*step;actorState('walk');$('actor').style.setProperty('--at',st.actor+'%');frame=requestAnimationFrame(walking);
}
function discover(at,parts){
 walk(at,()=>{
  const newParts=parts.filter(p=>!st.parts.includes(p));
  for(const p of parts)st=M.take(st,p);
  actorState(newParts.length?'delight':'inspect');if(newParts.length)cue('item');
  say(newParts.length?newParts.map(p=>labels[p]).join('、')+'を見つけた！':'ここはもう調べたよ。');
  display();save();
 });
}
$('findCup').onclick=()=>discover(16,['cup']);$('findPlug').onclick=()=>discover(28,['plug','tape']);$('findTube').onclick=()=>discover(42,['tube','handle']);
$('walkSurface').onclick=e=>{const box=$('world').getBoundingClientRect();walk((e.clientX-box.left)/box.width*100);say('')};
$('left').onclick=()=>walk(st.actor-12);$('right').onclick=()=>walk(st.actor+12);
document.addEventListener('keydown',e=>{
 if(e.target.closest('#cup,button,input')||!$('experiment').hidden)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();walk(st.actor+(e.key==='ArrowRight'?12:-12))}
});
function panel(n,show){
 $(n).hidden=!show;
 if(n==='experiment'||n==='bench')document.querySelector('main').classList.toggle('closeup',!$('experiment').hidden||!$('bench').hidden);
 if(show)$(n).scrollIntoView({block:'nearest',behavior:'instant'});
 if(n==='notebook')$('noteBtn').setAttribute('aria-expanded',String(show));
}
$('noteBtn').onclick=()=>panel('notebook',$('notebook').hidden);
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>{
 const n=b.dataset.close;
 panel(n,false);if(n==='experiment')openBench();
 if(n==='bench'&&wetReaction){wetReaction=false;actorState('surprise');say('古文書がぬれた。水はどこから入ったかな？');}
};
let chosen=null,partDrag=null;
const partLabels={open:'穴をあける',plug:'せん',tape:'テープ',tube:'チューブ',handle:'取っ手'};
const benchHint=text=>$('benchHint').textContent=text;
function benchDraw(){
 const elems=[['open',partLabels.open],...['plug','tape','tube','handle'].filter(i=>st.parts.includes(i)).map(i=>[i,labels[i]])];
 $('parts').replaceChildren(...elems.map(([id,label])=>{
  const b=document.createElement('button'), icon=document.createElement('span');
  icon.className='partIcon';icon.setAttribute('aria-hidden','true');b.append(icon,label);b.dataset.part=id;b.setAttribute('aria-pressed',String(chosen===id));
  b.onclick=()=>{chosen=id;benchDraw();benchHint('金色の場所を選ぼう。');$('parts').querySelector('[data-part="'+chosen+'"]')?.focus();};
  b.onpointerdown=e=>{if(e.button!==0||partDrag)return;partDrag={id,eid:e.pointerId,x:e.clientX,y:e.clientY,drag:false};b.setPointerCapture(e.pointerId);};
  b.onpointermove=e=>{if(!partDrag||e.pointerId!==partDrag.eid)return;partDrag.drag ||=Math.hypot(e.clientX-partDrag.x,e.clientY-partDrag.y)>10;if(!partDrag.drag)return;$('bench').dataset.drag=id;b.style.transform='translate('+Math.min(80,Math.max(-80,e.clientX-partDrag.x))+'px, '+Math.min(100,Math.max(-100,e.clientY-partDrag.y))+'px)';};
  b.onpointerup=e=>{
   if(!partDrag||e.pointerId!==partDrag.eid)return;
   const dragging=partDrag.drag;partDrag=null;b.style.transform='';delete $('bench').dataset.drag;
   if(!dragging)return;
   const hit=['port','grip'].find(s=>{const r=$('socket-'+s).getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});
   chosen=id;if(hit)attach(hit);else{benchDraw();benchHint('コップの金色の場所まで運ぼう。');}
  };
  for(const ev of ['pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{if(e.pointerId===partDrag?.eid){partDrag=null;b.style.transform='';delete $('bench').dataset.drag;}});
  return b;
 }));
 $('socket-port').textContent=({plain:'穴はない',open:'穴が開いた',plug:'せん付き',tape:'テープ付き',tube:'管がつながった'})[st.fit];
 $('socket-port').dataset.fit=st.fit;
 $('socket-grip').textContent=st.handle?'取っ手付き':'取っ手の場所';
}
function attach(place){
 if(!chosen){benchHint('先に部品を選ぼう。');return;}
 if(place==='grip'&&chosen==='handle'){
  st.handle=!st.handle;benchHint(st.handle?'取っ手をつけた。':'取っ手をはずした。');
 }else if(place==='port'&&chosen!=='handle'){
  if(chosen==='open'){st.fit='open';benchHint('コップの上に穴が開いた。');}
  else if(st.fit==='plain'){benchHint('その部品をつける穴が、まだないよ。');return;}
  else{st.fit=st.fit===chosen?'open':chosen;benchHint(st.fit==='open'?'部品をはずした。':partLabels[chosen]+'をつけた。');}
 }else{benchHint('部品が合う場所をさがそう。');return;}
 chosen=null;save();benchDraw();$('socket-'+place).focus();
}
$('socket-port').onclick=()=>attach('port');$('socket-grip').onclick=()=>attach('grip');
$('benchRestore').onclick=()=>{st.fit='plain';st.handle=false;chosen=null;save();benchDraw();benchHint('コップを元に戻した。');};
function openBench(){
 panel('experiment',false);panel('bench',true);
 chosen=null;benchDraw();benchHint('部品を選ぶか、コップの金色の場所まで動かそう。');
}
function showLabHelp(show){
 const elt=$('labHelp');
 elt.hidden=!show;$('labHint').setAttribute('aria-expanded',String(show));
 if(!show){elt.textContent='';return;}
 const line=st.won?'はっけんノートで、見つけたことを読み返せるよ。':
  st.matched?'コップを動かして、奥の印へ。石の壁の下も見てみよう。':
  st.seen.includes('pocket')&&st.seen.includes('escape')?'ぬれたときと、ぬれなかったときの深さをそろえて比べよう。':
  st.seen.includes('pocket')?'次は同じ深さで、水の入り方が変わるやり方を試そう。':
  'まず水にしずめて、コップの中に何が入るか見よう。';
 if(elt.textContent!==line)elt.textContent=line;
}
$('labHint').onclick=()=>showLabHelp($('labHelp').hidden);
function startTank(){if(!st.parts.includes('cup'))return;showLabHelp(false);panel('bench',false);panel('experiment',true);r=M.fresh();lab(false);}
$('returnTemple').onclick=()=>{panel('experiment',false);panel('bench',false);say('水路に光がもどった！');actorState('delight');$('launch').focus()};
$('workshop').onclick=openBench;$('fromBench').onclick=startTank;$('launch').onclick=()=>walk(73,startTank);
$('hint').onclick=()=>say(!st.parts.length?'工房の印をタップしてみよう。':$('experiment').hidden?'見つけた部品は発明工房で使えるよ。':'コップをまっすぐ入れたときと、かたむけたときを見くらべよう。');
$('reset').onclick=()=>{if(!window.confirm('第1の神殿をやり直す？'))return;cancelAnimationFrame(frame);frame=0;callback=null;st=M.init();r=M.fresh();gateReadyAt=0;wetReaction=false;actorState('idle');say('');for(const i of ['notebook','experiment','bench'])panel(i,false);display();try{localStorage.removeItem(K)}catch{}};
const svg=$('tank'),cup=$('cup'),tilt=$('tiltWheel'),px=q=>{const a=svg.createSVGPoint();a.x=q.clientX;a.y=q.clientY;return a.matrixTransform(svg.getScreenCTM().inverse())};
function puff(){
 if(reduced.matches)return;
 const c=document.createElementNS(S,'circle');c.setAttribute('cx',r.exit[0]);c.setAttribute('cy',Math.max(M.TOP+6,r.exit[1]));c.setAttribute('r',3.6);c.setAttribute('fill','none');c.setAttribute('stroke','#e6fff4');$('bubbleFx').append(c);
 c.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-37px)',opacity:0}],{duration:720}).onfinish=()=>c.remove();
}
function lab(record=true,settle=false){
 const lost=r.lost||0;r=M.sim(r,st.fit);r.lost=Math.max(lost,r.lost);
 cup.setAttribute('transform',`translate(${r.x} ${r.y}) rotate(${r.a})`);
 const dialX=r.x>565?r.x-95:r.x+95;
 tilt.setAttribute('transform',`translate(${dialX} ${Math.max(60,r.y-28)})`);
 tilt.setAttribute('aria-valuenow',String(Math.round(r.a)));
 tilt.setAttribute('aria-valuetext',Math.abs(r.a)<4?'まっすぐ':Math.round(Math.abs(r.a))+'度、'+(r.a>0?'右':'左'));
 $('insideWater').setAttribute('points',r.wetPoly.map(a=>a.join(',')).join(' '));
 const ln=$('boundary');
 if(r.water>8&&r.intersections.length===2){ln.removeAttribute('hidden');for(const [i,[x,y]] of r.intersections.entries()){ln.setAttribute('x'+(i+1),x);ln.setAttribute('y'+(i+1),y)}}
 else ln.setAttribute('hidden','');
 $('paper').firstElementChild.setAttribute('fill',r.wet?'#6a9291':'#efd49d');
 $('plugVisual').toggleAttribute('hidden',!['plug','tape'].includes(st.fit));$('plugVisual').setAttribute('fill',st.fit==='tape'?'#dbb575':'#bb895b');
 $('tubeVisual').toggleAttribute('hidden',st.fit!=='tube');$('handleVisual').toggleAttribute('hidden',!st.handle);
 const shallow=r.edge>M.TOP+10;
 $('tank').dataset.wet=String(r.wet);
 if(record){
  if(r.wet)wetReaction=true;
  if(r.edge>M.TOP+2&&r.gas<M.full*.78&&r.water>M.full*.1)st=M.add(st,'escape');
  if(r.lost>M.full*.012&&r.exit[1]>M.TOP+2)puff();
  if(shallow&&r.water<M.full*.14&&!r.wet)st=M.add(st,'pocket');
  if(settle)st=M.trial(st,r);
  if(st.matched&&!st.won&&r.x>598&&r.y>255&&Math.abs(r.a)<15&&!r.wet&&st.seen.includes('pocket')&&st.seen.includes('escape')&&['plain','plug','tape'].includes(st.fit)){
   if(st.repair)st=M.add(st,'repair');
   st.won=true;wetReaction=false;cue('win');gateReadyAt=performance.now()+(reduced.matches?0:900);say('神殿に光がもどった！');
  }
  display();if(!$('labHelp').hidden)showLabHelp(true);save();
 }
 $('tank').dataset.matched=String(!!st.matched);
 $('dockLight').setAttribute('fill',st.won?'#e8f7b2':'#cfa95b');
 $('observation').textContent=st.won?'古文書はぬれていない。扉の印がひかった！':r.wet?'古文書がぬれた。何がコップの中に入った？':shallow?(st.matched?'同じ深さでくらべられた。奥の印を目指そう。':'コップの中の水面を見てみよう。'):'コップをつかんで水へ。';
}
function move(x,y,a=r.a){
 const q=M.traverse(r,{x:Math.max(80,Math.min(683,x)),y:Math.max(107,Math.min(333,y)),a},st.fit,st.won&&performance.now()>=gateReadyAt);
 r=q;lab(true,!drag);r.blocked=q.blocked;
 if(r.lost)r.lost=0;
 if(q.blocked&&!st.won)$('observation').textContent='石の壁に当たった。水の中に通り道があるよ。';
}
cup.onpointerdown=e=>{if(e.button!==0||drag)return;e.preventDefault();const p=px(e);drag={id:e.pointerId,dx:p.x-r.x,dy:p.y-r.y,start:r};cup.setPointerCapture(e.pointerId)};
cup.onpointermove=e=>{if(e.pointerId===drag?.id&&!drag.spin){const p=px(e);move(p.x-drag.dx,p.y-drag.dy)}};
tilt.onpointerdown=e=>{
 if(e.button!==0||drag)return;e.preventDefault();
 const p=px(e);drag={id:e.pointerId,spin:true,p,origin:{x:r.x,y:r.y},a:r.a,start:r};tilt.setPointerCapture(e.pointerId);
};
tilt.onpointermove=e=>{
 if(e.pointerId!==drag?.id||!drag.spin)return;const angle=M.tiltDelta(drag.p,drag.origin,px(e),drag.a);
 if(angle!==null)move(r.x,r.y,angle);
};
tilt.onkeydown=e=>{
 const n={ArrowLeft:r.a-10,ArrowRight:r.a+10,Home:0}[e.key];
 if(n!==undefined){e.preventDefault();move(r.x,r.y,Math.max(-84,Math.min(84,n)));}
};
for(const control of [cup,tilt])for(const name of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(name,e=>{if(e.pointerId===drag?.id){const a=drag;drag=null;if(name==='pointercancel'){r=a.start;lab(false)}else if(name==='pointerup'){const wasBlocked=r.blocked;lab(true,true);if(wasBlocked&&!st.won)$('observation').textContent='石の壁に当たった。水の中に通り道があるよ。';}}});
cup.onkeydown=e=>{const keys={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};if(keys[e.key]){e.preventDefault();const [x,y]=keys[e.key];move(r.x+x,r.y+y)}};
$('tiltL').onclick=()=>move(r.x,r.y,-72);$('tiltR').onclick=()=>move(r.x,r.y,72);$('upright').onclick=()=>move(r.x,r.y,0);
$('lift').onclick=()=>move(r.x,145,0);$('retry').onclick=()=>{r=M.fresh();lab(false)};
display();
})();
