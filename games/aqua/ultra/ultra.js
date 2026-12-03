(() => {
'use strict';
const M=window.AquaUltra,$=id=>document.getElementById(id),K='rika-quest.aqua.ultra1.v1',S='http://www.w3.org/2000/svg';
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),stage=document.querySelector('main');
const labels={cup:'コップ',plug:'せん',tape:'テープ',tube:'チューブ',handle:'取っ手'};
const observations={bell:'ガラスベルの上のせんを開けた。空気が泡になって出て、その分だけ水が入った。',tilt:'上の穴をふさいでいても、大きくかたむけると、コップの口から空気がにげた。',pocket:'コップをしずめても、空気がいる場所には水が入らなかった。',escape:'空気がにげた場所に、水が入ってきた。',delivery:'コップに空気を残したまま運ぶと、古文書を水の中でもぬらさずに届けられた。',pumped:'ポンプで空気を送ると、入っていた水がコップの口から押し出された。',repair:'穴をふさいで、古文書をぬらさずにしずめた記録がある。'};
let st=M.init(),r=M.fresh(),target=12,frame=0,callback=null,prev=0,drag=null,gateReadyAt=0,walkPace=45;
try{const q=JSON.parse(localStorage.getItem(K));if(M.safe(q))st=q;}catch{}
target=st.actor;
if(!st.turnComparison||!['plain','plug','tape'].includes(st.turnComparison.fit)||!Number.isFinite(st.turnComparison.angle)||Math.abs(st.turnComparison.angle)<55||Math.abs(st.turnComparison.angle)>84)delete st.turnComparison;
let turnBaseline=null,turnJustObserved=false,pairJustObserved=false,routeChoiceSeen=false,tide=null,tideFrame=0;
if(!Array.isArray(st.trials)){st.trials=[];st.seen=st.seen.filter(q=>q!=='repair');st.won=false;}
st.trials=st.trials.filter(t=>t&&['dry','wet'].includes(t.kind)&&Number.isFinite(t.depth)&&M.options.includes(t.fit)).slice(-32);
// Keep workshops available to older saves that already found a tool or observed water ingress.
const haveTools=()=>st.parts.some(k=>k!=='cup');
const canSearch=()=>st.searched===true||st.introWet===true||haveTools()||st.won;
// A real wet attempt is enough to investigate; no part needs fitting first.
const canObserveBell=()=>st.won||st.introWet===true;
st.introWet=st.introWet===true||st.seen.includes('escape')||st.trials.some(t=>t.kind==='wet');

const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch{}};
let fed=false;const effectiveFit=()=>fed?'feed':st.fit;
let poseTimer=0,wetReaction=false,dockEffect=null;
const cue=name=>window.AquaSound?.(name);
function actorState(s){
 clearTimeout(poseTimer);
 $('actor').dataset.state=s;
 if(['inspect','surprise','delight'].includes(s))poseTimer=setTimeout(()=>{if($('actor').dataset.state===s)$('actor').dataset.state='idle'},s==='delight'?1750:1450);
}
const say=s=>$('speech').textContent=s;
let lastReview=null,lastTurn=null;
function turnExitEvidence(show){
 const t=st.turnComparison,valid=M.validTurnMouth(t),specific=$('notebook').dataset.compare==='turnReview',visible=valid&&show;
 $('turnExitProbe').hidden=!(valid&&specific);
 $('turnExitProbe').setAttribute('aria-expanded',String(visible));
 $('turnExitProbe').textContent=visible?'しるしをかくす':'出口をたしかめる';
 $('turnMouthMark').toggleAttribute('hidden',!visible);
 $('turnExitCaption').hidden=!visible;
 if(visible)$('turnMouthMark').setAttribute('transform','translate('+t.mouth.join(' ')+')');
}
$('turnExitProbe').onclick=()=>turnExitEvidence($('turnExitProbe').getAttribute('aria-expanded')!=='true');
function paintEvidence(group,views){
 for(const [i,node] of [...group.querySelectorAll('svg')].entries()){
  for(const k of ['edge','inside','scroll','level'])
   node.querySelector('[data-trace='+k+']').setAttribute('points',views[i][k].map(p=>p.join(',')).join(' '));
 }
}
function display(){
 $('actor').style.setProperty('--at',st.actor+'%');
 for(const [id,key] of [['findCup','cup'],['findPlug','plug'],['findTube','tube']]){
  $(id).dataset.found=String(st.parts.includes(key));
  if(key!=='cup'){
   const undiscovered=canSearch()&&!st.parts.includes(key)&&!st.won;
   $(id).classList.toggle('searchSpot',undiscovered&&!haveTools());
   $(id).classList.toggle('optionalSpot',undiscovered&&haveTools());
  }
 }
 const carry=$('actorToolSatchel'),repair=st.parts.includes('plug')||st.parts.includes('tape'),tube=st.parts.includes('tube');
 carry.toggleAttribute('hidden',(!repair&&!tube)||st.won);
 $('carryToolsRepair').toggleAttribute('hidden',!repair);
 $('carryToolsTube').toggleAttribute('hidden',!tube);
 carry.dataset.kind=tube?'tube':repair?'repair':'empty';
 if(repair&&tube)carry.dataset.kind='all';
 $('actor').setAttribute('aria-label',st.won||(!repair&&!tube)?'ティラノン':repair&&tube?'修理セットとチューブを持つティラノン':tube?'チューブを持つティラノン':'修理セットを持つティラノン');
 const hasCup=st.parts.includes('cup');
 for(const id of ['findPlug','findTube'])$(id).hidden=!canSearch();
 $('scout').hidden=!hasCup||canSearch();
 $('launch').disabled=!hasCup;$('launch').classList.toggle('introNext',hasCup&&!canSearch());
 $('workshopDoor').hidden=!hasCup||!haveTools();
 $('world').dataset.workshopReady=String(hasCup&&haveTools());
 $('workshop').hidden=!haveTools();$('workshop').disabled=!hasCup||!haveTools();
 $('backWorkshop').hidden=!haveTools();
 $('world').dataset.firstTool=String(!st.parts.includes('cup'));
 $('world').dataset.cupOnPedestal=String(!canSearch());
 $('task').textContent=st.won?'水門が開いた！':!hasCup?'台の上のコップを調べよう。':
   !canSearch()?'古文書をぬらさず、向こう岸の台に運ぼう。':!haveTools()?'神殿の中で、光っている道具を調べよう。':'見つけた道具を、コップにどう使えるかな？';
 $('count').textContent=st.seen.length;
 $('tank').dataset.target=String(!st.won);
 $('dockRunes').toggleAttribute('hidden',!st.won);
 $('runeReward').hidden=!st.won;
 $('bellEntry').hidden=!canObserveBell();
 $('bellNext').hidden=!st.won;
 $('sceneWaterGate').hidden=!st.won;
 $('nextCistern').hidden=!st.won;$('worldWaterGate').hidden=!st.won;
 $('world').classList.toggle('restored',st.won);$('experiment').classList.toggle('restored',st.won);
 $('findings').replaceChildren(...(st.seen.length?st.seen.map(q=>observations[q]).filter(Boolean):['まだ発見はないよ。']).map(q=>{const n=document.createElement('li');n.textContent=q;return n}));
 const turn=st.turnComparison,turnPanel=$('turnReview');turnPanel.hidden=!turn;
 if(lastTurn!==turn){
  lastTurn=turn;
  if(turn){
   const name={plain:'穴のないコップ',plug:'せんをしたコップ',tape:'テープで穴をふさいだコップ'}[turn.fit];
   $('turnNote').textContent=name+'で、動かしたのは向きだけ。かたむけると、口から空気が出て、水が入った。';
   const verified=M.validTurnViews(turn.views);
   $('turnEvidence').hidden=!verified;
   $('turnEvidenceCaption').textContent=verified?'点線は水そうの水面。コップの中の明るい青は水。':'この記録には、コップの形や水の高さは残っていません。';
   if(verified)paintEvidence($('turnEvidence'),turn.views);
  }
  turnExitEvidence(!$('notebook').dataset.compare);
 }
 const compare=$('turnRead'),atGauge=r.x>=272&&r.x<=395&&Math.abs(r.a)<=4&&r.top>=M.TOP+9&&r.y<=320;
 const review=!st.won&&!drag&&!tide&&(turn&&turnJustObserved&&r.wet?'turnReview':pairJustObserved&&atGauge?'pairReview':'');
 compare.hidden=!review;
 if(review)compare.dataset.review=review;else delete compare.dataset.review;
 if(lastReview===st.trials)return;lastReview=st.trials;
 const pair=M.repairComparison(st.trials);
 $('pairReview').hidden=!pair;
 if(pair){
  const {dry,wet,evidence,delta,grip,angle}=pair;
  const sameGrip=dry.handle===true&&wet.handle===true;
  $('pairHeading').textContent=delta<=.5?'同じくらいの深さで比べた記録':'少しだけ深さがちがう二つの記録';
  $('pairSameGrip').hidden=!sameGrip;
  const limits=$('pairLimits');
  const changes=[];
  if(delta>.5)changes.push('深さ');
  if(grip==='changed')changes.push('取っ手');
  if(angle==='changed')changes.push('向き');
  const unknown=[];
  if(grip==='unknown')unknown.push('取っ手');
  if(angle==='unknown')unknown.push('向き');
  limits.hidden=!changes.length&&!unknown.length;
  const difference=changes.length===1&&changes[0]==='向き'?'コップの向きも少しちがうよ。':
   changes.length===1&&changes[0]==='取っ手'?'取っ手も変わっているね。':
   changes.length?changes.join('・')+'もちがうよ。':'';
  const missing=unknown.length?'この記録では、'+unknown.join('・')+'が同じか分からないよ。':'';
  limits.textContent=!limits.hidden?difference+missing+'そろえて、穴だけを変えてくらべられるかな？':'';


  const title={plain:'穴のないコップ',plug:'せんをつけたとき',tape:'テープをはったとき',open:'穴が開いているとき',tube:'管をつないだとき'};
  $('keptFit').textContent=title[dry.fit]+(!sameGrip&&dry.handle===true?'（取っ手つき）':'');
  $('wetFit').textContent=title[wet.fit]+(!sameGrip&&wet.handle===true?'（取っ手つき）':'');
  $('pairEvidence').dataset.evidence=String(evidence);
  if(evidence)paintEvidence($('pairEvidence'),[dry.view,wet.view]);
  $('pairEvidenceCaption').textContent=evidence?'点線は水そうの水面。コップの中の明るい青は水。':'この記録には、コップの中の水の位置は残っていません。';
 }
}
// Let the same vessel travel through the room instead of leaving a second
// copy on its plinth while Tyranon carries the parchment to the next station.
function paintTransit(journey=''){
 const held=!st.won&&st.parts.includes('cup')&&['search','water','workshop'].includes(journey);
 const vessel=$('actorCarryVessel'),stain=$('carryScrollStain'),world=$('world'),actor=$('actor');
 vessel.toggleAttribute('hidden',!held);
 if(!held){
  if(world.hasAttribute('data-vessel-transit')){
   delete world.dataset.vesselTransit;
   actor.removeAttribute('aria-description');
  }
  stain.setAttribute('hidden','');return;
 }
 world.dataset.vesselTransit=journey;
 const wet=r.wet&&paperStain;
 stain.toggleAttribute('hidden',!wet);
 if(wet)stain.setAttribute('points',wet.wet.map(([x,y])=>[31+x*.51,60+y*.625].map(n=>n.toFixed(2)).join(',')).join(' '));
 actor.setAttribute('aria-description',wet?'ぬれた古文書が入ったコップを運んでいる':'古文書が入ったコップを運んでいる');
}
function walk(to,after=null,journey=''){
 if(journey)stage.dataset.journey=journey;else delete stage.dataset.journey;
 paintTransit(journey);
 walkPace=journey?82:45;callback=after;target=Math.max(6,Math.min(79,to));
 if(Math.abs(target-st.actor)>.3)$('actor').style.setProperty('--face',target>st.actor?'1':'-1');
 if(!frame){prev=performance.now();frame=requestAnimationFrame(walking)}
}
function walking(t){
 const dx=target-st.actor,step=Math.min(.09,Math.max(.001,(t-prev)/1000))*walkPace;prev=t;
 if(Math.abs(dx)<=step+.03||reduced.matches){st.actor=target;frame=0;actorState('idle');const done=callback,arrival=stage.dataset.journey;callback=null;delete stage.dataset.journey;if(arrival)stage.dataset.arrival=arrival;paintTransit();display();save();done?.();return;}
 st.actor+=Math.sign(dx)*step;actorState('walk');$('actor').style.setProperty('--at',st.actor+'%');frame=requestAnimationFrame(walking);
}
function discover(at,parts,after=null){
 walk(at,()=>{
  const newParts=parts.filter(p=>!st.parts.includes(p)),firstTools=!haveTools()&&newParts.some(p=>p!=='cup');
  for(const p of parts)st=M.take(st,p);
  if(newParts.includes('cup'))st.fit='open';
  actorState(newParts.length?'delight':'inspect');if(newParts.length)cue('item');
  const studyingCup=!newParts.length&&parts.length===1&&parts[0]==='cup'&&st.fit==='open';
  $('findCup').querySelector('.cupInspectRim').toggleAttribute('hidden',!studyingCup);
  say(newParts.includes('cup')?'コップに古文書が入っている。水辺へ運んでみよう。':
    studyingCup?'よく見ると、コップの上に小さな穴がある。':
    newParts.length?newParts.map(p=>labels[p]).join('、')+'を見つけた！':'ここはもう調べたよ。');
  display();
  if(firstTools){
   $('actor').style.setProperty('--face','-1');
   if(!reduced.matches)$('workshopDoor').querySelector('.workshopLantern').animate([
    {transform:'rotate(0deg)'},{transform:'rotate(-12deg)',offset:.23},
    {transform:'rotate(7deg)',offset:.49},{transform:'rotate(-3deg)',offset:.73},{transform:'rotate(0deg)'}
   ],{duration:720,easing:'ease-out'});
  }
  save();after?.();
 });
}
function spot(id,n){
 const world=$('world').getBoundingClientRect(),p=$(id).getBoundingClientRect();
 return world.width&&p.width?(p.left+p.width/2-world.left)/world.width*100:n;
}
const shelfCup=$('findCup'),carryGhost=$('cupCarryGhost');
let carryGesture=null,carryClickAt=-Infinity;
const cupApproach=()=>spot('findCup',27)-(!canSearch()?8.5:0);
function clearCarry(){
 carryGesture=null;carryGhost.toggleAttribute('hidden',true);
 delete $('world').dataset.carrying;
}
const shelfOptionsActive=()=>!st.won&&$('experiment').hidden&&$('bench').hidden&&!stage.dataset.journey;
shelfCup.addEventListener('touchstart',e=>{if(shelfOptionsActive()&&e.touches.length===1&&e.cancelable)e.preventDefault();},{passive:false});
shelfCup.onpointerdown=e=>{
 if(!shelfOptionsActive()||carryGesture||!e.isPrimary||e.button!==0)return;
 carryGesture={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,over:false};
 shelfCup.setPointerCapture(e.pointerId);
};
function shelfCarryMotion(e){
 const g=carryGesture;if(g?.id!==e.pointerId)return;
 if(!g.moved&&Math.hypot(g.x-e.clientX,g.y-e.clientY)<14)return;
 g.moved=true;
 const b=$('launch').getBoundingClientRect(),a=$('world').getBoundingClientRect();
 g.over=e.clientX>=b.left-9&&e.clientX<=b.right+9&&e.clientY>=b.top-9&&e.clientY<=b.bottom+9;
 carryGhost.style.left=(e.clientX-a.left)+'px';carryGhost.style.top=(e.clientY-a.top)+'px';
 carryGhost.toggleAttribute('hidden',false);$('world').dataset.carrying=g.over?'land':'cup';
}
shelfCup.onpointermove=shelfCarryMotion;
shelfCup.onpointerup=e=>{
 const g=carryGesture;if(g?.id!==e.pointerId)return;
 shelfCarryMotion(e);clearCarry();carryClickAt=performance.now();
 if(!shelfOptionsActive())return;
 if(g.moved){
  if(g.over)discover(cupApproach(),['cup'],()=>goWater());
 }else{
  const b=shelfCup.getBoundingClientRect();
  if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)discover(cupApproach(),['cup']);
 }
};
function cancelCarry(e){if(e.pointerId===carryGesture?.id){clearCarry();carryClickAt=performance.now();}}
shelfCup.onpointercancel=shelfCup.onlostpointercapture=cancelCarry;
shelfCup.onclick=e=>{
 if((e.detail||e.pointerType||e.clientX||e.clientY)&&performance.now()-carryClickAt<650)return;
 discover(cupApproach(),['cup']);
};$('findPlug').onclick=()=>discover(spot('findPlug',28),['plug','tape']);$('findTube').onclick=()=>discover(spot('findTube',42),['tube']);
$('walkSurface').onclick=e=>{const box=$('world').getBoundingClientRect();walk((e.clientX-box.left)/box.width*100);say('')};
$('left').onclick=()=>walk(st.actor-12);$('right').onclick=()=>walk(st.actor+12);
document.addEventListener('keydown',e=>{
 if(e.target.closest('#cup,#feedPump,button,input')||!$('experiment').hidden||!$('bench').hidden)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();walk(st.actor+(e.key==='ArrowRight'?12:-12))}
});
function panel(n,show){
 $(n).hidden=!show;
 if(n==='experiment'&&!show){stopTide(true);closeBell(false);if($('notebook').dataset.compare){panel('notebook',false);notebookMode('');}}
 if(n==='bench'&&!show){clearBenchPuff();partDrag=null;hideCarry();clearSwap();delete $('bench').dataset.drag;delete $('bench').dataset.seat;}
 if(n==='experiment'||n==='bench'){
  const room=!$('experiment').hidden?'water':!$('bench').hidden?'workshop':'hall';
  stage.classList.toggle('closeup',room!=='hall');stage.dataset.room=room;
 }
 if(show){
  const scene=$(n).querySelector('.labScene,.benchScene');
  if(scene&&!reduced.matches)scene.animate([{opacity:.74},{opacity:1}],{duration:250,easing:'ease-out'});
  $(n).scrollIntoView({block:'nearest',behavior:'instant'});
 }
 if(n==='notebook')$('noteBtn').setAttribute('aria-expanded',String(show));
}
const compareQuestions={pairReview:'水が入っていないところは、左右でどうちがう？',turnReview:'かたむけたとき、空気はどこから出たと思う？'};
function notebookMode(key){
 const notebook=$('notebook'),prompt=$('comparePrompt');
 for(const id of ['pairReview','turnReview'])$(id).removeAttribute('aria-describedby');
 if(key){
  $(key).setAttribute('aria-describedby','comparePrompt');
  notebook.dataset.compare=key;prompt.textContent=compareQuestions[key];prompt.hidden=false;
 }else{
  delete notebook.dataset.compare;prompt.hidden=true;prompt.textContent='';
 }
 turnExitEvidence(!key);
 $('notebookTitle').textContent=key?'見てくらべる':'はっけんノート';
 $('closeNotebook').textContent=key?'実験にもどる':'閉じる';
}
function closeNotebook(returnToScene){
 const context=$('notebook').dataset.compare;
 panel('notebook',false);notebookMode('');
 if(context&&returnToScene&&!$('experiment').hidden){
  const next=$('turnRead').hidden?$('cup'):$('turnRead');
  next.focus({preventScroll:true});
  $('experiment').querySelector('.labScene').scrollIntoView({block:'nearest',behavior:'instant'});
 }else if(returnToScene)$('noteBtn').focus({preventScroll:true});
}
$('noteBtn').onclick=()=>{
 if(!$('notebook').hidden&&!$('notebook').dataset.compare){closeNotebook(false);return;}
 notebookMode('');panel('notebook',true);
};
$('turnRead').onclick=()=>{
 const key=$('turnRead').dataset.review,review=$(key);
 if(!review||review.hidden||!compareQuestions[key])return;
 notebookMode(key);panel('notebook',true);
 review.setAttribute('tabindex','-1');review.focus({preventScroll:true});
 $('notebook').scrollIntoView({block:'nearest',behavior:'instant'});
};
$('notebook').addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();closeNotebook(true);}
});
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>{
 const n=b.dataset.close;
 if(n==='experiment'){goWorkshop();return;}
 if(n==='notebook'){closeNotebook(true);return;}
 panel(n,false);
 if(n==='bench'&&wetReaction){wetReaction=false;actorState('surprise');say('古文書がぬれた。水はどこから入ったかな？');}
};
let chosen=null,partDrag=null;
const labSprite=$('labSprite'),benchSprite=document.querySelector('.benchAlly');
let benchPoseTimer=0,labPoseTimer=0,lastLabWet=false,lastLabWon=false,lastLabAngle=0;
function benchPose(pose){clearTimeout(benchPoseTimer);benchSprite.dataset.pose=pose;if(pose!=='idle')benchPoseTimer=setTimeout(()=>benchSprite.dataset.pose='idle',1000);}
function labPose(pose,hold=false){clearTimeout(labPoseTimer);labSprite.dataset.pose=pose;if(!hold&&pose!=='idle')labPoseTimer=setTimeout(()=>{labSprite.dataset.pose='idle';$('labSignal').setAttribute('opacity','0')},1400);}
function fitAlly(){const compact=matchMedia('(max-width:650px)').matches;$('tank').setAttribute('viewBox',compact?'0 -92 760 527':'-135 0 895 435');$('labAlly').setAttribute('transform',compact?'translate(20 43) scale(.82)':'translate(-116 209)');}
matchMedia('(max-width:650px)').addEventListener('change',fitAlly);fitAlly();
const partLabels={open:'穴をあける',plug:'せん',tape:'テープ',tube:'チューブ',handle:'取っ手'};
const benchHint=text=>$('benchHint').textContent=text;
const benchScene=$('benchVessel').closest('.benchScene'),carry=$('benchCarryProp');
let carryMotion=null;
function hideCarry(){
 carryMotion?.cancel();carryMotion=null;carry.setAttribute('hidden','');delete carry.dataset.part;
}
function placeCarry(g,x,y){
 const frame=benchScene.getBoundingClientRect();
 carry.querySelector('use').setAttribute('href','#prop-'+g.id);
 carry.dataset.part=g.id;
 carry.style.setProperty('--carry-x',x+g.grabX-frame.left-benchScene.clientLeft+'px');
 carry.style.setProperty('--carry-y',y+g.grabY-frame.top-benchScene.clientTop+'px');
 carry.style.setProperty('--carry-w',Math.max(44,g.width*1.19)+'px');
 carry.removeAttribute('hidden');
}
function returnCarry(g,x,y){
 if(reduced.matches){hideCarry();return;}
 placeCarry(g,x,y);
 const dx=g.x-x,dy=g.y-y;
 carryMotion=carry.animate(
  [{transform:'translate(-50%,-50%)',opacity:.95},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.82)',opacity:.05}],
  {duration:180,easing:'cubic-bezier(.2,.75,.35,1)'});
 carryMotion.onfinish=hideCarry;
}
function alignBenchSockets(){
 const svg=$('benchVessel'),ctm=svg.getScreenCTM(),frame=benchScene.getBoundingClientRect();
 if(!ctm||!frame.width||!frame.height)return;
 for(const [id,x,y] of [['socket-port',140,58],['socket-grip',191,56],['benchPuff',43,207]]){
  const a=svg.createSVGPoint();a.x=x;a.y=y;const p=a.matrixTransform(ctm),b=$(id);
  b.style.setProperty('--joint-x',p.x-frame.left-benchScene.clientLeft+'px');
  b.style.setProperty('--joint-y',p.y-frame.top-benchScene.clientTop+'px');
 }
}
new ResizeObserver(alignBenchSockets).observe(benchScene);
function clearBenchPuff(){
 const scene=$('bench');delete scene.dataset.puff;delete scene.dataset.puffFit;
}
$('benchPuff').onclick=()=>{
 const path=M.benchAir(st.fit);if(!path||partDrag||swapDrag)return;
 const scene=$('bench');clearBenchPuff();
 // Restart the finite pulse on repeat. No change to fit, evidence, or the save.
 void $('benchPuffArt').getBoundingClientRect();
 scene.dataset.puff=path;scene.dataset.puffFit=st.fit;
 if(path!=='stopped')window.AquaAirEscape?.();else cue('metal');
 benchPose('inspect');
 benchHint(({hole:'ふいごで送った空気が、上の穴から出た。',tube:'上の穴は見えない。でも、空気は管の先から出た。',stopped:'ふいごで空気を送った。上からは出てこない。'})[path]);
};
function benchDraw(){
 const elems=[['open',partLabels.open],...['plug','tape','tube'].filter(i=>st.parts.includes(i)).map(i=>[i,labels[i]])];
 $('parts').style.setProperty('--pieces',String(elems.length));
 $('parts').replaceChildren(...elems.map(([id,label])=>{
  const b=document.createElement('button'),icon=document.createElementNS(S,'svg'),use=document.createElementNS(S,'use'),caption=document.createElement('span');
  icon.setAttribute('viewBox','0 0 60 42');icon.setAttribute('aria-hidden','true');icon.classList.add('benchProp');use.setAttribute('href','#prop-'+id);icon.append(use);
  caption.textContent=id==='open'?'穴あけ':label;b.append(icon,caption);b.dataset.part=id;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(chosen===id));
  b.onclick=e=>{if(e.detail&&canceledPartButton===b){canceledPartButton=null;return;}chosen=id;benchPose('inspect');benchDraw();benchHint(id==='handle'?'コップの横で光ったところをタップ。':'コップの上で光ったところをタップ。');$('parts').querySelector('[data-part="'+chosen+'"]')?.focus();};
  function seatAt(e,gesture){
   const name=id==='handle'?'grip':'port',r=$('socket-'+name).getBoundingClientRect();
   const x=e.clientX+gesture.grabX,y=e.clientY+gesture.grabY;
   const valid=id==='open'||id==='handle'||st.fit!=='plain';
   return valid&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom?name:null;
  }
  b.onpointerdown=e=>{
   if(e.button!==0||partDrag||swapDrag)return;
   if(canceledPartButton===b)canceledPartButton=null;
   hideCarry();const r=icon.getBoundingClientRect();
   partDrag={id,width:r.width,eid:e.pointerId,x:e.clientX,y:e.clientY,grabX:r.x+r.width/2-e.clientX,grabY:r.y+r.height/2-e.clientY,drag:false};
   b.setPointerCapture(e.pointerId);
  };
  b.onpointermove=e=>{
   if(!partDrag||e.pointerId!==partDrag.eid)return;
   const dx=e.clientX-partDrag.x,dy=e.clientY-partDrag.y;
   partDrag.drag||=Math.hypot(dx,dy)>7;if(!partDrag.drag)return;
   const hit=seatAt(e,partDrag);
   $('bench').dataset.drag=id;b.dataset.carrySource='';placeCarry(partDrag,e.clientX,e.clientY);
   $('bench').dataset.seat=String(!!hit);
  };
  b.onpointerup=e=>{
   if(!partDrag||e.pointerId!==partDrag.eid)return;
   const held=partDrag,dragging=held.drag||Math.hypot(e.clientX-held.x,e.clientY-held.y)>7;
   const hit=dragging?seatAt(e,held):null;
   clearPartDrag();
   if(!dragging)return;
   chosen=id;if(hit)attach(hit);else{
    benchDraw();returnCarry(held,e.clientX,e.clientY);
    benchHint('道具をコップの金色の場所まで運ぼう。');
   }
  };
  function clearPartDrag(){
   partDrag=null;hideCarry();delete b.dataset.carrySource;delete $('bench').dataset.drag;delete $('bench').dataset.seat;
  }
  for(const ev of ['pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{if(e.pointerId===partDrag?.eid)clearPartDrag();});
  return b;
 }));
 const portName=({plain:'穴はない',open:'穴が開いた',plug:'せん付き',tape:'テープ付き',tube:'管がつながった'})[st.fit];
 $('socket-port').textContent=portName;
 const mountedPort=['plug','tape','tube'].includes(st.fit);
 $('socket-port').setAttribute('aria-label','コップの上：'+portName+(!chosen&&mountedPort?'。タップではずす':''));
 $('socket-port').title=!chosen&&mountedPort?'ついている部品をはずす':'';
 $('socket-port').dataset.fit=st.fit;
 $('socket-port').classList.toggle('suggestTarget',!!chosen&&chosen!=='handle');
 $('socket-grip').hidden=!st.handle;
 $('socket-grip').classList.toggle('suggestTarget',chosen==='handle');
 $('socket-grip').textContent=st.handle?'取っ手付き':'取っ手の場所';
 $('socket-grip').setAttribute('aria-label',$('socket-grip').textContent+(!chosen&&st.handle?'。タップではずす':''));
 $('socket-grip').title=!chosen&&st.handle?'取っ手をはずす':'';
 for(const [id,visible] of [['benchVent',st.fit==='open'],['benchPlug',st.fit==='plug'],['benchTape',st.fit==='tape'],['benchTube',st.fit==='tube'],['benchHandle',st.handle]])$(id).toggleAttribute('hidden',!visible);
}
function attach(place){
 if(!chosen){
  // A fitted piece is itself an interactive object. Removing one never
  // changes the other fitting or collects an experimental finding.
  if(place==='grip'&&st.handle){
   st.handle=false;benchHint('取っ手をはずした。コップの上は変えていないよ。');
  }else if(place==='port'&&['plug','tape','tube'].includes(st.fit)){
   st.fit='open';benchHint('部品をはずした。コップの穴が開いた。');
  }else {benchHint('台の上から部品を選んでみよう。');return;}
 }else if(place==='grip'&&chosen==='handle'){
  st.handle=!st.handle;benchHint(st.handle?'取っ手をつけた。':'取っ手をはずした。');
 }else if(place==='port'&&chosen!=='handle'){
  if(chosen==='open'){st.fit='open';benchHint('コップの上に穴が開いた。');}
  else if(st.fit==='plain'){benchHint('その部品をつける穴が、まだないよ。');return;}
  else{st.fit=st.fit===chosen?'open':chosen;benchHint(st.fit==='open'?'部品をはずした。':partLabels[chosen]+'をつけた。');}
 }else{benchHint('部品が合う場所をさがそう。');return;}
 chosen=null;clearBenchPuff();save();benchDraw();benchPose('delight');
 const target=$('socket-'+place);target.focus({preventScroll:true});cue('metal');
 if(!reduced.matches){
  target.animate([{boxShadow:'0 0 0 0 #ffe39ba8'},{boxShadow:'0 0 0 9px #ffe39b00'}],{duration:235,easing:'ease-out'});
  const mounted=place==='grip'?$('benchHandle'):$(({plug:'benchPlug',tape:'benchTape',tube:'benchTube',open:'benchVent'})[st.fit]);
  if(mounted&&!mounted.hasAttribute('hidden'))mounted.animate([
   {transform:'translateY(-3px) scale(1.06)'},{transform:'translateY(.8px) scale(.98)',offset:.64},{transform:'none'}
  ],{duration:150,easing:'ease-out'});
 }

}
$('socket-port').onclick=()=>attach('port');$('socket-grip').onclick=()=>attach('grip');
const spareVessel=$('benchRestore'),spareArt=spareVessel.querySelector('.spareGlass'),carriedGlass=$('spareCarryGlass');
let swapDrag=null,skipSpareClick=false;
let canceledPartButton=null;
function swapVessel(){
 st.fit='plain';st.handle=false;chosen=null;clearBenchPuff();save();benchDraw();benchPose('delight');cue('metal');
 benchHint('予備のコップを台に置いた。穴は見当たらない。');
 if(!reduced.matches)$('benchVessel').animate([{opacity:.64,transform:'translateY(-3px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'});
}
spareVessel.onclick=e=>{
 if(skipSpareClick&&e.detail!==0){skipSpareClick=false;return;}
 swapVessel();
};
function glassCenter(e,x){return [e.clientX+x.offX,e.clientY+x.offY];}
function onBenchGlass(x,y){
 const b=$('benchVessel').getBoundingClientRect(),u=(x-b.left)/b.width,v=(y-b.top)/b.height;
 return u>=.22&&u<=.80&&v>=.23&&v<=.88;
}
spareVessel.onpointerdown=e=>{
 if(e.button!==0||swapDrag||partDrag)return;
 const a=spareArt.getBoundingClientRect();
 skipSpareClick=false;
 swapDrag={id:e.pointerId,x:e.clientX,y:e.clientY,offX:a.x+a.width/2-e.clientX,offY:a.y+a.height/2-e.clientY,width:a.width,active:false};
 spareVessel.setPointerCapture(e.pointerId);
};
spareVessel.onpointermove=e=>{
 if(e.pointerId!==swapDrag?.id)return;
 const dx=e.clientX-swapDrag.x,dy=e.clientY-swapDrag.y;
 swapDrag.active||=Math.hypot(dx,dy)>10;
 if(!swapDrag.active)return;
 const [x,y]=glassCenter(e,swapDrag),b=benchScene.getBoundingClientRect();
 $('bench').classList.add('swapping');$('bench').dataset.spareFit=String(onBenchGlass(x,y));
 carriedGlass.style.setProperty('--carry-x',x-b.left-benchScene.clientLeft+'px');
 carriedGlass.style.setProperty('--carry-y',y-b.top-benchScene.clientTop+'px');
 carriedGlass.style.setProperty('--carry-w',swapDrag.width+'px');
 carriedGlass.removeAttribute('hidden');
};
function clearSwap(){
 swapDrag=null;carriedGlass.setAttribute('hidden','');$('bench').classList.remove('swapping');delete $('bench').dataset.spareFit;
}
spareVessel.onpointerup=e=>{
 if(e.pointerId!==swapDrag?.id)return;
 const active=swapDrag.active||Math.hypot(e.clientX-swapDrag.x,e.clientY-swapDrag.y)>10,[x,y]=glassCenter(e,swapDrag);
 clearSwap();if(!active)return;
 skipSpareClick=true;
 if(onBenchGlass(x,y))swapVessel();
 else benchHint('ガラスのコップを、作業台の真ん中に運んでみよう。');
};
for(const kind of ['pointercancel','lostpointercapture'])spareVessel.addEventListener(kind,e=>{
 if(e.pointerId===swapDrag?.id)clearSwap();
});
// The stain belongs to the parchment, not the vessel. Carry only the real
// contact polygon from the live attempt; no invented stain for older saves.
function showBenchStain(){
 const evidence=!st.won&&r.wet&&paperStain;
 $('benchPaperStain').toggleAttribute('hidden',!evidence);
 if(!evidence)return false;
 // Re-project the tank parchment into the closer workshop drawing.
 const at=points=>points.map(([x,y])=>[139+x*1.2,202+y*1.56+x*.033].map(n=>n.toFixed(2)).join(',')).join(' ');
 $('benchPaperSoak').setAttribute('points',at(evidence.wet));
 $('benchPaperTide').setAttribute('points',at(evidence.edge));
 return true;
}
function openBench(){
 if(!haveTools())return;
 panel('experiment',false);panel('bench',true);
 chosen=null;benchPose('idle');benchDraw();alignBenchSockets();
 const stain=showBenchStain();
 benchHint(stain?'水辺でぬれたしみが残っている。次は何を変えてみる？':'道具をコップまで運ぼう。タップでも使えるよ。');
}
function showLabHelp(show){
 const elt=$('labHelp');
 elt.hidden=!show;$('labHint').setAttribute('aria-expanded',String(show));
 if(!show){elt.textContent='';return;}
 const line=st.won?'運び方を変えて試したり、はっけんノートで見つけたことを読み返したりできるよ。':
  st.turnComparison?'向きと深さ。どちらを変えると、ぬらさず壁の向こうへ運べるかな？':
  st.matched?'コップを動かして、奥の印へ。石の壁の下も見てみよう。':
  r.wet&&st.fit==='open'?'ぬれる前、コップのどこから空気が出たかな？':
  st.seen.includes('pocket')&&st.seen.includes('escape')?'ぬれたときと、ぬれなかったときの深さをそろえて比べよう。':
  st.seen.includes('pocket')?'次は同じ深さで、水の入り方が変わるやり方を試そう。':
  'まず水にしずめて、コップの中に何が入るか見よう。';
 if(elt.textContent!==line)elt.textContent=line;
}
$('labHint').onclick=()=>showLabHelp($('labHelp').hidden);
function showAssist(show){
 $('labControls').hidden=!show;
 $('assistToggle').setAttribute('aria-expanded',String(show));
}
$('assistToggle').onclick=()=>showAssist($('labControls').hidden);
let movedCup=false,returningComparison=false;
function startTank(fromWorkshop=false){returningComparison=fromWorkshop&&M.workshopRecheck(st)!==null;routeChoiceSeen=false;if(!st.parts.includes('cup'))return;showLabHelp(false);showAssist(false);panel('bench',false);panel('experiment',true);r=M.fresh();movedCup=false;fed=false;clearHoseDrag();lastLabWet=false;lastLabWon=st.won;resetEscapeClue();labPose('idle');lab(false);}
$('returnTemple').onclick=()=>{panel('experiment',false);panel('bench',false);say('水路に光がもどった！');actorState('delight');$('worldWaterGate').focus({preventScroll:true})};
// A touch just after closing the lab can finish without a compatibility click.
// Commit a complete tap on this same visible arch; keyboard and mouse keep the link.
const hallArch=$('worldWaterGate');
let archTap=null,archTouchAt=-Infinity;
const archAvailable=()=>st.won&&!hallArch.hidden&&$('experiment').hidden&&$('bench').hidden;
hallArch.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.isPrimary&&archAvailable())archTap={id:e.pointerId,x:e.clientX,y:e.clientY};
});
hallArch.addEventListener('pointermove',e=>{
 if(archTap?.id===e.pointerId&&Math.hypot(e.clientX-archTap.x,e.clientY-archTap.y)>13)archTap=null;
});
for(const ev of ['pointercancel','lostpointercapture'])hallArch.addEventListener(ev,e=>{if(archTap?.id===e.pointerId)archTap=null;});
hallArch.addEventListener('pointerup',e=>{
 if(archTap?.id!==e.pointerId)return;
 const p=archTap;archTap=null;
 const t=hallArch.getBoundingClientRect(),x=e.clientX,y=e.clientY;
 if(!archAvailable()||Math.hypot(x-p.x,y-p.y)>13||x<t.left||x>t.right||y<t.top||y>t.bottom)return;
 archTouchAt=e.timeStamp;e.preventDefault();
 location.assign(hallArch.href);
});
hallArch.addEventListener('click',e=>{
 if(e.detail!==0&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)&&e.timeStamp-archTouchAt<650)e.preventDefault();
});

function returnToTemple(message){
 panel('experiment',false);panel('bench',false);say(message);display();
}
function searchTemple(){
 if(!st.parts.includes('cup'))return;
 const comingFromWater=!$('experiment').hidden;
 st.searched=true;
 returnToTemple('光っている道具をタップして調べよう。');save();
 $('task').setAttribute('tabindex','-1');$('task').focus({preventScroll:true});
 // Step back into view of both finds. Stop beside them, not on either
 // object, so the player can interrupt the walk and choose what to inspect.
 if(comingFromWater&&!haveTools()){
  const lookout=Math.min(58,spot('findTube',42)+14);
  if(st.actor>lookout+2)walk(lookout,null,'search');
 }
}
// Chromium can suppress the compatibility click after lifting the cup and
// immediately tapping this plaque. A complete in-bounds touch still counts.
const searchPlaque=$('findTools');
let searchTouch=null,searchActivated=-Infinity;
searchPlaque.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.isPrimary&&!searchPlaque.hidden)searchTouch={id:e.pointerId,x:e.clientX,y:e.clientY};
});
searchPlaque.addEventListener('pointercancel',e=>{if(searchTouch?.id===e.pointerId)searchTouch=null;});
searchPlaque.addEventListener('pointerup',e=>{
 if(searchTouch?.id!==e.pointerId)return;
 const origin=searchTouch;searchTouch=null;
 const b=searchPlaque.getBoundingClientRect(),x=e.clientX,y=e.clientY;
 if(searchPlaque.hidden||Math.hypot(x-origin.x,y-origin.y)>13||x<b.left||x>b.right||y<b.top||y>b.bottom)return;
 e.preventDefault();searchActivated=performance.now();searchTemple();
});
searchPlaque.onclick=e=>{
 if(e.detail!==0&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)&&performance.now()-searchActivated<650)return;
 searchTemple();
};
$('scout').onclick=searchTemple;
$('leaveWater').onclick=()=>{returnToTemple('水辺で試すか、神殿を見回せるよ。');$('launch').focus({preventScroll:true});};
function travel(room,id,to,enter){
 if(stage.dataset.journey===room)return;
 panel('experiment',false);panel('bench',false);say('');
 $('findCup').querySelector('.cupInspectRim').setAttribute('hidden','');
 const destination=$(id);destination.focus({preventScroll:true});
 walk(spot(id,to),enter,room);
}
const goWorkshop=()=>{if(haveTools())travel('workshop','workshopDoor',16,openBench);};
const goWater=(fromWorkshop=false)=>{if(st.parts.includes('cup'))travel('water','launch',73,()=>startTank(fromWorkshop));};
$('workshopDoor').onclick=goWorkshop;$('workshop').onclick=goWorkshop;$('fromBench').onclick=()=>goWater(true);$('launch').onclick=()=>goWater();
$('hint').onclick=()=>say(!st.parts.length?'台の上のコップをタップしてみよう。':!canSearch()?'そのまま水辺で試しても、神殿のものを調べてもいいよ。':!haveTools()?'神殿の台や水辺のそばを見てみよう。':$('experiment').hidden?'見つけた部品は工房で使えるよ。':'コップをまっすぐ入れたときと、かたむけたときを見くらべよう。');
window.AquaReplay.bind($('reset'),()=>{cancelAnimationFrame(frame);frame=0;callback=null;drag=null;clearCarry();stopTide(false);clearHoseDrag();delete stage.dataset.journey;delete stage.dataset.arrival;st=M.init();r=M.fresh();paintTransit();returningComparison=false;$('findCup').querySelector('.cupInspectRim').setAttribute('hidden','');routeChoiceSeen=false;resetEscapeClue();gateReadyAt=0;wetReaction=false;actorState('idle');say('');for(const i of ['notebook','experiment','bench'])panel(i,false);notebookMode('');display();try{localStorage.removeItem(K)}catch{}});
const svg=$('tank'),cup=$('cup'),tilt=$('tiltWheel'),px=q=>{const a=svg.createSVGPoint();a.x=q.clientX;a.y=q.clientY;return a.matrixTransform(svg.getScreenCTM().inverse())};
let escapeTimer=0,lastPuff=-999,firstVent=null,paperStain=null;
function resetEscapeClue(){
 turnBaseline=null;turnJustObserved=false;pairJustObserved=false;
 firstVent=null;clearTimeout(escapeTimer);$('escapeFocus').setAttribute('hidden','');
 $('firstVentTrace').setAttribute('hidden','');
 clearSurfaceWave();delete svg.dataset.escapeMedium;$('bubbleFx').replaceChildren();lastPuff=-999;
}
function showEscape(mark){
 svg.dataset.escapeMedium=mark.medium;
 const guide=$('escapeFocus');
 if(mark.medium==='air'){
  guide.setAttribute('transform','translate('+mark.x+' '+mark.y+')');
  guide.removeAttribute('hidden');clearTimeout(escapeTimer);
  escapeTimer=setTimeout(()=>guide.setAttribute('hidden',''),700);
  return;
 }
 const now=performance.now();if(reduced.matches||now-lastPuff<110)return;lastPuff=now;
 const c=document.createElementNS(S,'circle');c.setAttribute('cx',mark.x);c.setAttribute('cy',mark.y);c.setAttribute('r',3.6);c.setAttribute('fill','none');c.setAttribute('stroke','#e6fff4');$('bubbleFx').append(c);
 c.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-37px)',opacity:0}],{duration:720}).onfinish=()=>c.remove();
}
const surface=$('cupSurfaceContact'),waterWaves=$('cupEntryWaves');
const fullShore='M-135 '+M.TOP+'H760';
let lastEntry=-Infinity,dripTimer=0,dripAnimation=null,rippleAnimation=null,lastDrip=-Infinity;
const dripGroup=$('cupDrips'),dripOrigin=$('cupDripOrigin'),dripLanding=$('cupDripLanding');
function clearLipDrip(reset=false){
 clearTimeout(dripTimer);dripTimer=0;
 dripAnimation?.cancel();rippleAnimation?.cancel();dripAnimation=rippleAnimation=null;
 dripGroup.toggleAttribute('hidden',true);delete dripGroup.dataset.witness;
 if(reset)lastDrip=-Infinity;
}
function reactToLift({x,y}){
 const now=performance.now();if(now-lastDrip<230)return;
 clearLipDrip();lastDrip=now;
 dripOrigin.setAttribute('transform',`translate(${x} ${y})`);
 dripLanding.setAttribute('transform',`translate(${x} ${M.TOP+1})`);
 dripGroup.dataset.witness='rim';dripGroup.toggleAttribute('hidden',false);
 cue('drop');
 if(!reduced.matches){
  const depth=M.TOP-y;
  dripAnimation=dripOrigin.animate([{transform:`translate(${x}px,${y}px)`,opacity:.98},
   {transform:`translate(${x}px,${y+Math.max(3,depth*.18)}px)`,opacity:.98,offset:.40},
   {transform:`translate(${x}px,${M.TOP}px)`,opacity:.15}],{duration:250,fill:'both'});
  rippleAnimation=dripLanding.animate([{opacity:0},{opacity:.78,offset:.46},{opacity:0}],{duration:250,delay:180,fill:'both'});
 }
 dripTimer=setTimeout(clearLipDrip,440);
}
function clearSurfaceWave(){
 waterWaves.replaceChildren();lastEntry=-Infinity;clearLipDrip(true);
}
function drawSurface(){
 const contact=M.surfaceContact(r),line=$('shoreWaterline'),y=M.TOP;
 surface.toggleAttribute('hidden',!contact);
 if(!contact){if(line.getAttribute('d')!==fullShore)line.setAttribute('d',fullShore);return;}
 const x1=Number(contact[0].toFixed(2)),x2=Number(contact[1].toFixed(2));
 const d='M-135 '+y+'H'+x1+'M'+x2+' '+y+'H760';
 if(line.getAttribute('d')===d)return;
 line.setAttribute('d',d);
 $('cupSurfaceShade').setAttribute('d',`M${x1-21} ${y+3}q14 0 21-1M${x2} ${y+2}q10 2 21 1`);
 $('cupSurfaceSilver').setAttribute('d',`M${x1-24} ${y}q20 1 24-3M${x2} ${y-3}q6 4 24 3`);
 $('cupSurfaceFoam').setAttribute('d',`M${x1-30} ${y+5}h7m5 0h8M${x2+10} ${y+5}h8m5 0h7`);
}
function reactToEntry(contact,strength){
 const now=performance.now();if(now-lastEntry<220)return;
 lastEntry=now;cue('water');
 if(reduced.matches)return;
 for(const [i,x] of contact.entries()){
  const dir=i?1:-1,g=document.createElementNS(S,'g'),y=M.TOP;
  const wave=document.createElementNS(S,'path');
  wave.setAttribute('d',`M${x+2*dir} ${y}q${11*dir} -3 ${26*dir} 0m${-18*dir} 4q${12*dir} 2 ${28*dir} 0`);
  wave.setAttribute('stroke','#d9fff2');wave.setAttribute('stroke-width',strength>5?'1.85':'1.35');
  wave.setAttribute('stroke-linecap','round');wave.setAttribute('fill','none');g.append(wave);
  waterWaves.append(g);
  const drift=dir*(16+Math.min(15,strength*1.6));
  const animation=g.animate([{transform:'translateX(0px)',opacity:.84},{transform:'translateX('+drift+'px)',opacity:0}],{duration:385,easing:'cubic-bezier(.20,.61,.39,1)'});
  animation.onfinish=()=>g.remove();
 }
}
let rockToneAt=-1000;
function drawRockContact(contact,impact=false){
 const n=$('stoneContact');
 if(!contact||st.won){n.toggleAttribute('hidden',true);delete n.dataset.face;return;}
 const {x,y,face}=contact;
 const angle={left:0,right:180,bottom:270,top:90}[face];
 const first=n.hasAttribute('hidden');
 n.setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`);
 n.dataset.face=face;n.toggleAttribute('hidden',false);
 if(first&&impact){
  const now=performance.now();
  if(now-rockToneAt>250){cue('contact');rockToneAt=now;}
  if(!reduced.matches)$('stoneContactFlash').animate([{opacity:1},{opacity:.37}],{duration:280});
 }
}
// Refer to the upper edge of water that was actually pictured on the
// earlier open-hole trial, never to an invented or outside waterline.
function priorWaterWitness(){
 if(st.won||drag||tide||fed||r.wet||r.water>=M.full*.14||!['plug','tape'].includes(st.fit))return null;
 if(M.gaugeDepth(r,r.y)===null||r.top<M.TOP+9)return null;
 const rows=st.trials.filter(t=>t.handle===st.handle&&(
  t.kind==='wet'&&t.fit==='open'||
  t.kind==='dry'&&t.fit===st.fit&&Math.abs(t.depth-r.y)<=.5&&Number.isFinite(t.angle)&&Math.abs(t.angle-r.a)<=.5
 ));
 const pair=M.repairComparison(rows);
 if(!pair?.controlled||!pair.wet.view.inside.length)return null;
 const height=M.TOP-34+Math.min(...pair.wet.view.inside.map(p=>p[1]));
 return height>=M.TOP&&height<=r.y+61?height:null;
}
// Preserve every input/physics sample. Only skip redundant status and
// accessibility writes (identical announcements need not be reinserted).
function setLabAttr(el,key,value){value=String(value);if(el.getAttribute(key)!==value)el.setAttribute(key,value);}
function setLabText(id,value){const el=$(id);if(el.textContent!==value)el.textContent=value;}
function lab(record=true,settle=false,observed=undefined){
 const lost=r.lost||0,blocked=r.blocked,contact=r.contact;
 r=M.sim(r,effectiveFit());r.blocked=blocked;r.contact=contact;r.lost=Math.max(lost,r.lost);
 drawRockContact(blocked?contact:null,record);
 cup.setAttribute('transform',`translate(${r.x} ${r.y}) rotate(${r.a})`);
 drawSurface();
 // Decorative crane follows the same cup coordinates and angle; no physics changes.
 const [[hookX,hookY]]=M.world(r.x,r.y,r.a,[[0,-77]]);
 const cable=`M${hookX} 36 V${hookY}`;
 $('craneCarriage').setAttribute('transform',`translate(${hookX} 0)`);
 $('craneCable').setAttribute('d',cable);$('craneCableShadow').setAttribute('d',cable);
 $('craneClamp').setAttribute('transform',`translate(${r.x} ${r.y}) rotate(${r.a}) translate(0 -61)`);
 setLabAttr($('crankMotion'),'opacity',drag?'1':'0');setLabAttr(svg,'data-operating',!!drag);
 const dialX=r.x>565?r.x-95:r.x+95;
 tilt.setAttribute('transform',`translate(${dialX} ${Math.max(60,r.y-28)})`);
 setLabAttr(tilt,'aria-valuenow',Math.round(r.a));
 setLabAttr(tilt,'aria-valuetext',Math.abs(r.a)<4?'まっすぐ':Math.round(Math.abs(r.a))+'度、'+(r.a>0?'右':'左'));
 // Sectional view: mask the exterior water only where the cup contains air.
 const section=M.world(r.x,r.y,r.a,[[-42,-56],[42,-56],[50,61],[-50,61]]);
 const airLine=r.wetPoly.length?Math.min(...r.wetPoly.map(p=>p[1])):Math.max(...section.map(p=>p[1]));
 const airBelow=M.clip(M.clip(section,airLine,true),M.TOP,false);
 $('insideAir').setAttribute('points',airBelow.map(p=>p.join(',')).join(' '));
 $('insideWater').setAttribute('points',r.wetPoly.map(a=>a.join(',')).join(' '));
 const ln=$('boundary');
 if(r.water>8&&r.intersections.length===2){ln.removeAttribute('hidden');for(const [i,[x,y]] of r.intersections.entries()){ln.setAttribute('x'+(i+1),x);ln.setAttribute('y'+(i+1),y)}}
 else ln.setAttribute('hidden','');
 setLabAttr($('paper'),'data-wet',r.wet);setLabAttr($('paper').firstElementChild,'fill',r.wet?'url(#scrollWet)':'url(#scrollDry)');
 const touch=M.paperContact(r);
 if(!r.wet)paperStain=null;
 else if(touch){
  const area=M.area(touch.wet);
  if(!paperStain||area>paperStain.area+.01)paperStain={...touch,area};
 }
 const stain=$('paperStain'),showStain=r.wet&&!touch&&!!paperStain;
 stain.toggleAttribute('hidden',!showStain);
 setLabAttr($('paper'),'data-previous-contact',showStain);
 if(showStain){
  const toPoints=p=>p.map(x=>x.map(n=>n.toFixed(2)).join(',')).join(' ');
  $('paperStainFill').setAttribute('points',toPoints(paperStain.wet));
  $('paperStainEdge').setAttribute('points',toPoints(paperStain.edge));
 }
 $('paperContact').toggleAttribute('hidden',!touch);
 if(touch){
  $('paperWaterTint').setAttribute('points',touch.wet.map(p=>p.map(x=>x.toFixed(2)).join(',')).join(' '));
  const edge=$('paperContactEdge');
  edge.toggleAttribute('hidden',touch.edge.length!==2);
  if(touch.edge.length===2){
   const [[ax,ay],[bx,by]]=touch.edge,length=Math.hypot(bx-ax,by-ay);
   if(length>0){
    // The visible band is 2 units thick, centered on the true waterline.
    const dx=(ay-by)/length,dy=(bx-ax)/length;
    const band=[[ax+dx,ay+dy],[bx+dx,by+dy],[bx-dx,by-dy],[ax-dx,ay-dy]];
    edge.setAttribute('points',band.map(p=>p.map(x=>x.toFixed(2)).join(',')).join(' '));
   }else edge.setAttribute('hidden','');
  }
 }

 $('ventVisual').toggleAttribute('hidden',st.fit!=='open');
 $('plugVisual').toggleAttribute('hidden',!['plug','tape'].includes(st.fit));setLabAttr($('plugVisual'),'fill',st.fit==='tape'?'#dbb575':'#bb895b');
 const useTube=st.fit==='tube',canFeed=useTube&&!fed&&M.canConnectFeed(r);
 $('tubeVisual').toggleAttribute('hidden',!useTube||fed);
 $('airFeed').hidden=!useTube;$('feedRead').hidden=!useTube;
 $('airHose').toggleAttribute('hidden',!useTube);
 $('hoseConnector').toggleAttribute('hidden',!useTube||fed);
 setLabAttr($('hoseConnector'),'aria-disabled',!canFeed);
 $('hoseGuide').toggleAttribute('hidden',!(canFeed&&hoseDrag));
 const [vx,vy]=r.vent;
 const tip=fed?[vx,vy]:hoseDrag?.at??[132,75];
 $('hoseConnector').setAttribute('transform','translate('+tip.join(' ')+')');
 $('hoseGuide').setAttribute('transform','translate('+vx+' '+vy+')');
 $('feedPump').toggleAttribute('hidden',!useTube);
 if(useTube){
  const [tx,ty]=tip,path=`M62 42 C84 17 ${Math.max(86,tx-88)} ${Math.min(66,ty-24)} ${tx} ${ty}`;
  for(const id of ['hoseRim','hoseGlass'])$(id).setAttribute('d',path);
 }
 $('pumpNeedle').setAttribute('transform',`rotate(${fed?Math.min(133,130*r.gas/M.full):0} 0 5)`);
 $('feedConnect').disabled=fed||!M.canConnectFeed(r);
 $('feedStroke').disabled=!fed||r.edge<=M.TOP+1||r.water<M.full*.018;
 setLabAttr($('feedPump'),'aria-disabled',$('feedStroke').disabled);
 setLabText('feedRead',fed?'空気を送ると、水の高さはどう変わる？':'コップの口だけ水につけて、空気の管をつなごう。');$('handleVisual').toggleAttribute('hidden',!st.handle);
 const shallow=r.edge>M.TOP+10;
 setLabAttr(svg,'data-wet',r.wet);
 if(record){
  const remember=k=>{if(drag)drag.seen.add(k);else st=M.add(st,k);};
  if(r.wet){if(drag)drag.wet=true;else{wetReaction=true;st.introWet=true;}}
  if(r.edge>M.TOP+2&&r.gas<M.full*.78&&r.water>M.full*.1)remember('escape');
  const clue=observed===undefined?M.escapeClue(r):observed;if(clue){
   showEscape(clue);
   const sameVent=!st.won&&!fed&&st.fit==='open'&&(clue.port==='top'||clue.port===undefined&&r.vent&&Math.hypot(r.vent[0]-clue.x,r.vent[1]-clue.y)<.1);
   if(sameVent){if(drag)drag.firstVent=clue;else firstVent=clue;}
  }
  if(shallow&&r.water<M.full*.14&&!r.wet)remember('pocket');
  if(settle&&!fed){
   if(r.blocked&&canTryTide())routeChoiceSeen=true;
   const earlier=st.trials;
   st=M.trial(st,r);
   if(st.trials!==earlier&&M.repairComparison(st.trials)?.evidence)pairJustObserved=true;
   if(st.repair)st=M.add(st,'repair');
   if(turnBaseline&&Math.hypot(r.x-turnBaseline.x,r.y-turnBaseline.y)>2)turnBaseline=null;
   if(turnBaseline&&!st.won){
    const trial=M.turnComparison(turnBaseline,r,st.fit);
    if(trial){st.turnComparison=trial;st=M.add(st,'tilt');turnJustObserved=true;turnBaseline=null;}
   }
   if(!r.wet&&!r.blocked&&Math.abs(r.a)<=4&&r.edge>M.TOP+12)turnBaseline=r;
  }
  if(settle&&!st.won&&M.canDeliver(r)){
   st=M.add(st,'delivery');
   st.won=true;wetReaction=false;cue('win');
   dockEffect?.cancel();
   $('paper').toggleAttribute('hidden',true);
   $('dockPaper').toggleAttribute('hidden',false);
   if(!reduced.matches)$('dockPaper').animate([{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'translateY(0)'}],{duration:245,easing:'ease-out'});
   if(!reduced.matches)dockEffect=$('dockHalo').animate([{opacity:1},{opacity:.56,offset:.4},{opacity:1}],{duration:190,easing:'ease-out'});
   gateReadyAt=performance.now()+(reduced.matches?0:900);say('神殿に光がもどった！');
  }
  if(!drag){display();if(!$('labHelp').hidden)showLabHelp(true);save();}
 }
 // Reaction effects follow observed events, not the selected solution.
 if(!lastLabWon&&st.won)labPose('delight');
 else if(!lastLabWet&&r.wet){
  labPose('surprise');cue('splash');
  if(!reduced.matches){
   $('paper').animate([{opacity:.65},{opacity:1}],{duration:340});
   svg.closest('.labScene').animate([{boxShadow:'inset 0 0 0 2px #c9f8ffc9'},{boxShadow:'inset 0 0 0 2px transparent'}],{duration:440});
  }
 }
 else if(drag&&labSprite.dataset.pose!=='surprise'&&labSprite.dataset.pose!=='delight')labPose('inspect',true);
 else if(!drag&&labSprite.dataset.pose==='inspect')labPose('inspect');
 lastLabWet=r.wet;lastLabWon=st.won;
 lastLabAngle=(r.x-80)*1.2+(r.y-107)*2.4+r.a;
 $('labWheel').setAttribute('transform',`rotate(${lastLabAngle})`);
 setLabAttr($('labSignal'),'opacity',labSprite.dataset.pose==='surprise'||labSprite.dataset.pose==='delight'?'1':'0');
 setLabAttr(svg,'data-matched',!!st.matched);
 const formerDepth=fed?null:M.comparisonDepth(st);
 const recheck=returningComparison&&!movedCup&&!drag&&formerDepth!==null&&!st.won;
 setLabAttr($('observation'),'data-recheck',recheck);
 const mark=$('depthMemory');
 mark.toggleAttribute('hidden',formerDepth===null);
 $('depthGuide').toggleAttribute('hidden',formerDepth!==null);
 if(formerDepth!==null){
  mark.setAttribute('transform',`translate(0 ${formerDepth})`);
  setLabAttr(mark,'data-aligned',M.gaugeDepth(r,formerDepth)!==null&&Math.abs(r.y-formerDepth)<=.5);
 }
 const oldWater=priorWaterWitness(),older=$('priorWaterWitness');
 older.toggleAttribute('hidden',oldWater===null);
 if(oldWater===null)older.removeAttribute('transform');
 else older.setAttribute('transform',`translate(${r.x} ${oldWater})`);
 $('firstDrag7').toggleAttribute('hidden',movedCup||st.won||!!drag);
 // A fresh scroll resets the experiment, not the discovery of the search route.
 const searchNow=!st.won&&st.introWet===true&&!haveTools();
 // Only mark a witnessed escape from the still-open top hole.
 const openWet=!st.won&&r.wet&&st.fit==='open';
 const leak=$('firstVentTrace');
 const parked=openWet&&r.exit===r.vent&&firstVent?.settled&&r.vent&&Math.hypot(firstVent.settled[0]-r.vent[0],firstVent.settled[1]-r.vent[1])<=1.25;
 const nearby=firstVent&&r.vent&&Math.hypot(firstVent.x-r.vent[0],firstVent.y-r.vent[1])<=16;
 const ventAround=openWet&&!drag&&!tide&&!fed&&st.fit==='open'&&(parked||nearby);
 leak.toggleAttribute('hidden',!ventAround);
 if(ventAround){
  // A static ring labels the same physical port after this completed drag.
  // The recorded medium remains that of the actual earlier escape.
  const [x,y]=parked?r.vent:[firstVent.x,firstVent.y];
  leak.setAttribute('transform','translate('+x+' '+y+')');
  leak.dataset.medium=firstVent.medium;
  leak.dataset.witness=parked?'settled-port':'escape-point';
 }else{delete leak.dataset.medium;delete leak.dataset.witness;}
 $('findTools').hidden=!searchNow||!!drag;

 $('leaveWater').hidden=st.won||haveTools()||(searchNow&&!drag);
 $('retry').hidden=st.won||!r.wet||!!drag||!!tide;
 const choices=$('failureChoices');
 choices.hidden=$('retry').hidden&&$('findTools').hidden;
 setLabAttr(choices,'data-single',$('retry').hidden||$('findTools').hidden);
 setLabText('failureChoiceTitle',$('retry').hidden?'神殿で道具をさがせるよ。':$('findTools').hidden?'古文書を新しくして、もう一度。':'入れ直して試す？ それとも、道具をさがす？');
 $('tideTrial').hidden=!routeChoiceSeen||!canTryTide()||!!drag;
 if(drag||tide)$('turnRead').hidden=true;
 else if(!record)display();
 const coach=st.won?'光った水門から、次の神殿へ。':r.wet?(haveTools()?'工房に戻るか、入れ直してもう一度。':'ぬれてしまった。神殿に使える道具はないかな？'):recheck?'前のしるしまで、同じ深さにしずめて見くらべよう。':!movedCup?'コップを指でつかんで、水まで動かそう。':shallow?'ぬらさず、右の台へ運ぼう。':'コップはつかんで動かせる。丸いつまみで回せるよ。';
 if($('labCoachText').textContent!==coach)$('labCoachText').textContent=coach;
 setLabAttr(svg,'data-dock-ready',!!drag&&!st.won&&M.canDeliver(r));
 setLabAttr(svg,'data-dock-seat',st.won&&M.canDeliver(r));
 // A dry delivery seats the visible scroll on the cradle, not in the cup.
 $('paper').toggleAttribute('hidden',st.won);
 $('dockPaper').toggleAttribute('hidden',!st.won);
 setLabAttr(svg,'data-scroll',st.won?'cradle':'cup');
 setLabAttr(cup,'aria-label',st.won?'古文書を届け終えた空のコップ':'古文書の入ったコップ');
 setLabAttr($('dockLight'),'fill',st.won?'#e8f7b2':'#cfa95b');
 setLabText('observation',st.won?'古文書が台に届いた。水門が開いた！':r.wet?(turnJustObserved?'同じコップなのに、向きだけで結果が変わった。気づいたことをノートに記録したよ。':showStain?'水から上げても、古文書にぬれたしみが残った。':ventAround?'古文書がぬれた。空気が出た場所はどこだった？':'古文書がぬれた。何がコップの中に入った？'):oldWater!==null?'前は金色の線の高さまで水が入っていた。今はどうかな？':shallow?'コップの中を見ながら、古文書をぬらさず奥の台へ。':recheck?'前のしるしまで、もう一度。結果は変わるかな？':'コップをつかんで水へ。');
}
function move(x,y,a=r.a,preview=false){
 if(tide&&!preview)return;
 const q=M.traverse(r,{x:Math.max(80,Math.min(683,x)),y:Math.max(107,Math.min(333,y)),a},effectiveFit(),st.won&&performance.now()>=gateReadyAt);
 if(Math.hypot(q.x-r.x,q.y-r.y)>1)movedCup=true;
 const contact=M.surfaceContact(q);
 if(contact&&!M.surfaceContact(r)&&r.top<M.TOP&&q.y>=r.y){
  reactToEntry(contact,Math.hypot(q.x-r.x,q.y-r.y));
 }
 const lift=!preview&&!st.won?M.lipExit(r,q):null;
 if(lift)reactToLift(lift);
 if(contact&&!M.surfaceContact(r)&&q.y>r.y)clearLipDrip();
 r=q;lab(!preview,!drag&&!preview,q.escapeSample);r.blocked=q.blocked;
 if(preview&&q.escapeSample)showEscape(q.escapeSample);
 if(r.lost)r.lost=0;
 if(q.blocked&&!st.won)showWallChoice();
}
function canTryTide(){
 return !tide&&!st.won&&!fed&&!r.wet&&['plain','plug','tape'].includes(st.fit)&&
   r.x>=265&&r.x<=420&&r.y>=252&&r.y<=314&&Math.abs(r.a)<=4;
}
function showWallChoice(){
 $('observation').textContent=routeChoiceSeen&&canTryTide()?
  '石の壁に当たった。向きか深さ、どちらを変えて試す？':
  '石の壁に当たった。光った場所を見て、コップの動かし方を考えよう。';
}
function stopTide(restore){
 if(!tide)return;
 const old=tide;tide=null;cancelAnimationFrame(tideFrame);tideFrame=0;
 delete svg.dataset.trialMotion;svg.removeAttribute('aria-busy');
 if(restore){r=old.initial;turnBaseline=old.baseline;movedCup=old.moved;paperStain=old.paperStain;}
}
function tryTide(kind,focusAfter=true){
 if(!routeChoiceSeen||!canTryTide()||drag||hoseDrag)return;
 if(reduced.matches){
  if(kind==='turn'){move(343,r.y,0);move(r.x,r.y,72);}
  else move(r.x,328,r.a);
  if(focusAfter)cup.focus({preventScroll:true});
  return;
 }
 const initial=r,active={initial,baseline:turnBaseline,moved:movedCup,paperStain};tide=active;
 svg.dataset.trialMotion=kind;svg.setAttribute('aria-busy','true');
 if(focusAfter)cup.focus({preventScroll:true});
 const start=performance.now(),slope=t=>t*t*(3-2*t);
 let aligned=false;
 function step(now){
  if(tide!==active)return;
  if($('experiment').hidden){stopTide(true);return;}
  const elapsed=Math.max(0,now-start);
  const direction=kind==='turn';
  const travel=direction?150:310,sweep=direction?375:0;
  if(elapsed>=travel+sweep){
   if(direction&&!aligned){move(343,initial.y,0,true);turnBaseline=r;}
   stopTide(false);move(direction?343:initial.x,direction?initial.y:328,direction?72:initial.a);
   return;
  }
  if(!direction){
   move(initial.x,initial.y+(328-initial.y)*slope(elapsed/travel),initial.a,true);
  }else if(elapsed<travel){
   move(initial.x+(343-initial.x)*slope(elapsed/travel),initial.y,initial.a*(1-slope(elapsed/travel)),true);
  }else{
   if(!aligned){move(343,initial.y,0,true);turnBaseline=r;aligned=true;}
   move(343,initial.y,72*slope((elapsed-travel)/sweep),true);
  }
  tideFrame=requestAnimationFrame(step);
 }
 tideFrame=requestAnimationFrame(step);
}
// Treat the brass levers like the other direct manipulations: commit a
// completed touch, not a synthetic click a browser may suppress after a drag.
let completedTideTouch=null;
$('tideTrial').closest('.labScene').addEventListener('click',e=>{
 const c=completedTideTouch;
 if(!c||performance.now()-c.time>550||e.detail===0)return;
 if(!(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)||Math.hypot(e.clientX-c.x,e.clientY-c.y)>14)return;
 completedTideTouch=null;e.preventDefault();e.stopImmediatePropagation();
},true);
for(const [id,kind] of [['trialTurn','turn'],['trialDepth','depth']]){
 const lever=$(id);let touch=null,committedAt=-Infinity;
 lever.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||touch||!canTryTide())return;
  touch={id:e.pointerId,x:e.clientX,y:e.clientY};
  lever.setPointerCapture(e.pointerId);
 });
 lever.addEventListener('pointerup',e=>{
  if(touch?.id!==e.pointerId)return;
  const a=touch;touch=null;
  const bounds=lever.getBoundingClientRect();
  if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>14||e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)return;
  committedAt=performance.now();
  completedTideTouch={time:committedAt,x:e.clientX,y:e.clientY};
  e.preventDefault();
  const origin=r;
  // Let the release and its compatibility click finish on the same laid
  // out control. Touch does not move focus to an unrelated hit target.
  requestAnimationFrame(()=>{
   if(r===origin&&!$('experiment').hidden)tryTide(kind,false);
  });
 });
 for(const event of ['pointercancel','lostpointercapture'])lever.addEventListener(event,e=>{if(touch?.id===e.pointerId)touch=null;});
 lever.addEventListener('click',e=>{
  if(e.detail!==0&&performance.now()-committedAt<550)return;
  tryTide(kind); // preserve keyboard, screen reader, click and mouse.
 });
}
const currentGesture=()=>({start:r,priorMove:movedCup,seen:new Set(),wet:false,clue:svg.dataset.escapeMedium,turnBaseline,turnJustObserved,pairJustObserved,previousVent:firstVent,priorStain:paperStain,firstVent:null});
cup.onpointerdown=e=>{if(e.button!==0||drag||hoseDrag||tide)return;e.preventDefault();const p=px(e);drag={id:e.pointerId,dx:p.x-r.x,dy:p.y-r.y,last:p,sampleTime:e.timeStamp,lean:0,...currentGesture()};cup.setPointerCapture(e.pointerId);lab(false)};
function sampleCup(e,release=false){
 const p=px(e);
 if(release&&Math.hypot(p.x-drag.last.x,p.y-drag.last.y)<.4)return;
 const dx=p.x-drag.last.x,dy=p.y-drag.last.y;
 drag.lean=M.dragLean(dx,dy,e.timeStamp-drag.sampleTime,drag.lean);
 drag.last=p;drag.sampleTime=e.timeStamp;
 move(p.x-drag.dx,p.y-drag.dy,Math.max(-84,Math.min(84,drag.start.a+drag.lean)));
}
cup.onpointermove=e=>{if(e.pointerId===drag?.id&&!drag.spin)sampleCup(e);};
tilt.onpointerdown=e=>{
 if(e.button!==0||drag||hoseDrag||tide)return;e.preventDefault();
 const p=px(e);drag={id:e.pointerId,spin:true,p,origin:{x:r.x,y:r.y},a:r.a,...currentGesture()};tilt.setPointerCapture(e.pointerId);lab(false);
};
tilt.onpointermove=e=>{
 if(e.pointerId!==drag?.id||!drag.spin)return;const angle=M.tiltDelta(drag.p,drag.origin,px(e),drag.a);
 if(angle!==null)move(r.x,r.y,angle);
};
tilt.onkeydown=e=>{
 const n={ArrowLeft:r.a-10,ArrowRight:r.a+10,Home:0}[e.key];
 if(n!==undefined){e.preventDefault();move(r.x,r.y,Math.max(-84,Math.min(84,n)));}
};
for(const control of [cup,tilt])for(const name of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(name,e=>{
 if(e.pointerId!==drag?.id)return;
 const a=drag;
 if(name==='pointerup'&&!a.spin){
  sampleCup(e,true);
  if(Math.abs(a.lean)>.01&&!st.won)move(r.x,r.y,a.start.a);
  if(Math.hypot(r.x-a.start.x,r.y-a.start.y)>.45&&!fed&&!st.won){
   const seat=M.gaugeDepth(r,M.comparisonDepth(st));
   if(seat!==null&&Math.abs(seat-r.y)>.03){move(r.x,seat);cue('contact');}
  }
 }
 drag=null;
 if(name!=='pointerup'){
  r=a.start;movedCup=a.priorMove;resetEscapeClue();
  turnBaseline=a.turnBaseline;turnJustObserved=a.turnJustObserved;pairJustObserved=a.pairJustObserved;firstVent=a.previousVent;
  if(a.clue)svg.dataset.escapeMedium=a.clue;
  paperStain=a.priorStain;lastLabWet=r.wet;labPose('idle');lab(false);return;
 }
 // Only a completed drag can add experiments to a student's notebook.
 for(const k of a.seen)st=M.add(st,k);
 if(a.wet){wetReaction=true;st.introWet=true;}
 if(a.firstVent&&r.wet)firstVent=st.fit==='open'&&r.exit===r.vent?{...a.firstVent,settled:r.vent}:a.firstVent;
 const wasBlocked=r.blocked;lab(true,true);
 if(wasBlocked&&!st.won)showWallChoice();
});
cup.onkeydown=e=>{const keys={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};if(keys[e.key]){e.preventDefault();const [x,y]=keys[e.key];move(r.x+x,r.y+y)}};
$('tiltL').onclick=()=>move(r.x,r.y,-72);$('tiltR').onclick=()=>move(r.x,r.y,72);$('upright').onclick=()=>move(r.x,r.y,0);
$('lift').onclick=()=>move(r.x,145,0);
function newParchment(){
 stopTide(false);
 const focusCup=document.activeElement===$('retry');
 r=M.fresh();movedCup=false;fed=false;clearHoseDrag();lastLabWet=false;resetEscapeClue();labPose('idle');lab(false);
 if(focusCup)cup.focus({preventScroll:true});
}
$('retry').onclick=newParchment;$('restartAssist').onclick=newParchment;
const hoseConnector=$('hoseConnector');
let hoseDrag=null;
function clearHoseDrag(){hoseDrag=null;}
function connectFeed(){
 if(st.fit!=='tube'||fed||!M.canConnectFeed(r))return false;
 fed=true;clearHoseDrag();lab(false);cue('item');return true;
}
$('feedConnect').onclick=connectFeed;
hoseConnector.onpointerdown=e=>{
 if(e.button!==0||drag||hoseDrag||tide||!M.canConnectFeed(r)||fed)return;
 e.preventDefault();hoseDrag={id:e.pointerId,at:[132,75]};hoseConnector.setPointerCapture(e.pointerId);lab(false);
};
hoseConnector.onpointermove=e=>{
 if(e.pointerId!==hoseDrag?.id)return;
 const p=px(e);hoseDrag.at=[Math.max(55,Math.min(690,p.x)),Math.max(25,Math.min(390,p.y))];lab(false);
};
hoseConnector.onpointerup=e=>{
 if(e.pointerId!==hoseDrag?.id)return;
 const p=px(e),[x,y]=r.vent;clearHoseDrag();
 if(Math.hypot(p.x-x,p.y-y)<=33&&connectFeed())return;
 lab(false);
};
for(const type of ['pointercancel','lostpointercapture'])hoseConnector.addEventListener(type,e=>{
 if(e.pointerId===hoseDrag?.id){clearHoseDrag();lab(false);}
});
// Turning the screen changes SVG and bench coordinates. Roll back only
// the unfinished pointer gesture; saved observations and tool choices stay.
const orientation=matchMedia('(orientation: portrait)');
function abandonPointer(target,id){
 if(!target||!Number.isInteger(id))return;
 target.dispatchEvent(new PointerEvent('pointercancel',{pointerId:id,bubbles:false}));
 try{if(target.hasPointerCapture(id))target.releasePointerCapture(id);}catch{}
}
orientation.addEventListener('change',()=>{
 if(drag)abandonPointer(drag.spin?tilt:cup,drag.id);
 if(hoseDrag)abandonPointer(hoseConnector,hoseDrag.id);
 if(partDrag){
  const source=$('parts').querySelector('[data-part="'+partDrag.id+'"]');
  const id=partDrag.eid;canceledPartButton=source;abandonPointer(source,id);
 }
 if(swapDrag){skipSpareClick=true;abandonPointer(spareVessel,swapDrag.id);}
});
hoseConnector.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(connectFeed())$('feedPump').focus({preventScroll:true});}};
function stroke(){
 if($('feedStroke').disabled)return;
 if(!reduced.matches&&$('pumpHandle').animate){
  for(const a of $('pumpHandle').getAnimations())a.cancel();
  $('pumpHandle').animate([{transform:'translateY(0)'},{transform:'translateY(12px)',offset:.44},{transform:'translateY(0)'}],{duration:245});
 }
 const before=r.water;r=M.pump(r);
 if(before-r.water>M.full*.03){st=M.add(st,'pumped');cue('item');}
 lab(true,true);
}
$('feedStroke').onclick=stroke;
$('feedPump').onclick=stroke;
$('feedPump').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stroke()}};
let bellOpened=false,bellPrediction=null,bellSequence=0,bellLift=false,bellFrame=0,bellOpening=false;
const bellButtons=[...document.querySelectorAll('[data-bell-predict]')];
const bellLevel=open=>Math.max(68,Math.min(183,65+M.bellTrial(open).waterline));
function bellWaterline(y){
 $('bellWater').style.setProperty('y',y+'px');
 $('bellLine').style.transform='translateY('+y+'px)';
 $('bellTrial').dataset.waterline=String(y);
}
function poseBell(lift=0,level=bellLevel(bellOpened),drain=false){
 $('bellCamera').setAttribute('transform','translate(0 '+(lift*.83).toFixed(2)+')');
 $('bellCarriage').setAttribute('transform','translate(0 '+(-lift).toFixed(2)+')');
 $('bellHoist').setAttribute('d',`M248 -140V${152-lift}m64 ${lift-292}V${152-lift}`);
 $('bellDrain').setAttribute('visibility',drain?'visible':'hidden');
 $('bellTrial').dataset.rim=String(183-lift);
 bellWaterline(level);
}
function drawBell(){
 if(!bellLift&&!bellOpening)bellWaterline(bellLevel(bellOpened));
 const scene=$('bellTrial');
 scene.dataset.open=String(bellOpened);
 $('bellValve').disabled=bellOpened||bellLift;
 $('bellRestart').disabled=bellLift||bellOpening;
 $('bellRestart').hidden=!bellOpened&&!bellLift;
 $('bellOutcome').hidden=!bellOpened&&!bellLift;
 $('bellPredict').hidden=bellOpened||bellLift;
 const showEarlier=bellOpened&&!bellLift&&!bellOpening;
 $('bellFormerLevel').toggleAttribute('hidden',!showEarlier);
 $('bellRiseWitness').toggleAttribute('hidden',!showEarlier);
 $('bellFormerCaption').hidden=!showEarlier;
 for(const b of bellButtons)b.setAttribute('aria-pressed',String(bellPrediction===b.dataset.bellPredict));
}
function resetBell(){
 cancelAnimationFrame(bellFrame);++bellSequence;bellLift=false;bellOpening=false;
 bellOpened=false;bellPrediction=null;$('bellBubbles').setAttribute('hidden','');$('bellVentRipples').setAttribute('opacity','0');
 $('bellTrial').dataset.phase='reset';poseBell();
 $('bellTrial').dataset.phase='ready';$('bellOutcome').textContent='';drawBell();
}
function runBellLift(){
 if(!bellOpened||bellLift||bellOpening||$('bellTrial').hidden)return;
 $('bellBubbles').setAttribute('hidden','');$('bellVentRipples').setAttribute('opacity','0');
 bellLift=true;
 const seq=++bellSequence,scene=$('bellTrial');
 scene.dataset.phase='rising';drawBell();
 $('bellOutcome').textContent='ベルを水から引き上げる。';
 const noSweep=reduced.matches, asc=noSweep?0:520, rest=noSweep?570:580, desc=noSweep?0:530;
 const start=performance.now(), top=154;
 let surfaced=false, lowering=false;
 const smooth=t=>t*t*(3-2*t);
 function tick(now){
  if(seq!==bellSequence)return;
  const elapsed=Math.max(0,now-start);
  if(elapsed<asc){
   const lift=top*smooth(elapsed/asc);
   poseBell(lift,Math.max(bellLevel(true),Math.min(183,49+lift)),lift>135);
  }else if(elapsed<asc+rest||!surfaced){
   if(!surfaced){
    // Reset gas contact only after the open rim clears the external surface (y=49).
    surfaced=true;scene.dataset.phase='air';poseBell(top,183,!noSweep);
    bellOpened=false;bellPrediction=null;drawBell();
    $('bellOutcome').textContent='口が水の外に出て、水がぬけた。中には空気が入る。';
   }else if(elapsed>asc+200)$('bellDrain').setAttribute('visibility','hidden');
  }else if(elapsed<asc+rest+desc){
   if(!lowering){lowering=true;scene.dataset.phase='lowering';$('bellOutcome').textContent='せんを閉じて、水にもどす。';}
   const lift=top*(1-smooth((elapsed-asc-rest)/desc));
   poseBell(lift,183-(183-bellLevel(false))*Math.pow(Math.max(0,1-lift/134),1.3));
  }else{
   resetBell();$('bellValve').focus({preventScroll:true});return;
  }
  bellFrame=requestAnimationFrame(tick);
 }
 bellFrame=requestAnimationFrame(tick);
}
function closeBell(focus=true){
 if($('bellTrial').hidden)return;
 $('bellTrial').hidden=true;$('experiment').classList.remove('bellOpen');$('bellEntry').setAttribute('aria-expanded','false');resetBell();
 if(focus)$('bellEntry').focus({preventScroll:true});
}
$('bellEntry').onclick=()=>{
 if(!canObserveBell()||$('experiment').hidden||drag||tide)return;
 if(!$('bellTrial').hidden){closeBell();return;}
 resetBell();$('bellTrial').hidden=false;$('experiment').classList.add('bellOpen');$('bellEntry').setAttribute('aria-expanded','true');
 $('bellTitle').setAttribute('tabindex','-1');$('bellTitle').focus({preventScroll:true});
 $('bellTrial').scrollIntoView({block:'nearest',behavior:'instant'});
};
$('bellClose').onclick=()=>closeBell();
for(const b of bellButtons)b.onclick=()=>{if(!bellOpened&&!bellLift){bellPrediction=b.dataset.bellPredict;drawBell();}};
$('bellValve').onclick=()=>{
 if(!canObserveBell()||bellOpened||bellLift||$('bellTrial').hidden)return;
 const scene=$('bellTrial'),water0=bellLevel(false),water1=bellLevel(true),seq=++bellSequence;
 $('bellFormerLevel').setAttribute('transform','translate(0 '+water0+')');
 // This witness is a rise indicator beside the bell, not a second water
 // surface. The inside is filled to its crown, below the outside surface.
 const arrow=`M344 ${water0}h13V${water1}m-6 7 6-7 6 7`;
 $('bellRiseArrow').setAttribute('d',arrow);$('bellRiseShadow').setAttribute('d',arrow);
 const note=bellPrediction?({'up':'予想：上がる。','same':'予想：そのまま。','down':'予想：下がる。'})[bellPrediction]+'　':'';
 const valveFocused=document.activeElement===$('bellValve');
 const bubbles=$('bellBubbles'),ring=$('bellVentRipples');
 const dots=[...bubbles.querySelectorAll('circle')];
 bellOpened=true;bellOpening=!reduced.matches;
 scene.dataset.phase=bellOpening?'venting':'vented';
 drawBell();
 const finish=()=>{
  if(seq!==bellSequence||scene.hidden)return;
  bellOpening=false;scene.dataset.phase='vented';drawBell();
  $('bellOutcome').textContent=note+'観察：上から空気の泡が出て、中の水が上がった。水はベルの上まで入った。';
  st=M.add(st,'bell');display();save();
  if(valveFocused&&(document.activeElement===$('bellValve')||!scene.contains(document.activeElement)))$('bellRestart').focus({preventScroll:true});
 };
 cue('water');
 if(!bellOpening){finish();return;}
 $('bellOutcome').textContent='せんが開いた。泡と、水の高さを見てみよう。';
 bubbles.removeAttribute('hidden');bellWaterline(water0);
 const start=performance.now();
 function tick(now){
  if(seq!==bellSequence||scene.hidden)return;
  const t=Math.max(0,Math.min(1,(now-start)/710));
  // Bubbles leave the actual upper opening. The rise uses the same closed
  // and open model endpoints; this interpolation is not a flow simulator.
  const u=Math.max(0,Math.min(1,(t-.12)/.79));
  bellWaterline(water0+(water1-water0)*u*u*(3-2*u));
  for(const [i,dot] of dots.entries()){
   const p=(t*1.67+i*.26)%1;
   dot.setAttribute('cy',(59-p*11).toFixed(2));
   dot.setAttribute('opacity',(Math.sin(p*Math.PI)*.92).toFixed(2));
  }
  const surf=Math.min(1,Math.max(0,(t-.36)/.58));
  ring.setAttribute('opacity',(Math.sin(surf*Math.PI)*.86).toFixed(2));
  $('bellVentRingA').setAttribute('rx',(5+surf*19).toFixed(1));
  $('bellVentRingB').setAttribute('rx',(8+surf*32).toFixed(1));
  if(t<1){bellFrame=requestAnimationFrame(tick);return;}
  bubbles.setAttribute('hidden','');ring.setAttribute('opacity','0');finish();
 }
 bellFrame=requestAnimationFrame(tick);
};
$('bellRestart').onclick=runBellLift;

display();
})();
