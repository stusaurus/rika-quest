(() => {
'use strict';
const M=window.AquaCistern,$=x=>document.getElementById(x),NS='http://www.w3.org/2000/svg',KEY='rika-quest.aqua.ultra2.v1';
const stage=$('stageScene'),nozzle=$('hoseTip'),piston=$('pumpHandle');
const pumpPad=$('pumpTouch2'),hosePad=$('hoseTouch2'),frame=stage.parentElement,view=stage.viewBox.baseVal;
const n=(e,k)=>Number(e.getAttribute(k)),ph=piston.querySelector('.pumpHit'),hr=n(nozzle.querySelector('.hoseHit'),'r');
const pb={x:n(ph,'x'),y:n(ph,'y'),w:n(ph,'width'),h:n(ph,'height')};
let projection=null;
function placeTouch(e,x,y,w,h){
 const p=projection,style=e.style;
 style.left=p.x+(x-view.x)*p.k+'px';style.top=p.y+(y-view.y)*p.k+'px';style.width=w*p.k+'px';style.height=h*p.k+'px';
}
function paintTouch(){
 const show=!!projection&&!state.won;
 pumpPad.hidden=hosePad.hidden=!show;
 if(!show)return;
 placeTouch(pumpPad,pb.x,177-handle.travel*96+pb.y,pb.w,pb.h);
 placeTouch(hosePad,tip.x-hr,tip.y-hr,hr*2,hr*2);
}
function resizeTouch(){
 const a=stage.getBoundingClientRect(),b=frame.getBoundingClientRect();
 const k=Math.min(a.width/view.width,a.height/view.height);
 projection=k>0?{k,x:a.left-b.left-frame.clientLeft+(a.width-view.width*k)/2,y:a.top-b.top-frame.clientTop+(a.height-view.height*k)/2}:null;
 paintTouch();
}
const BELL_KEY=KEY+'.bell1',bellRoom=$('bellAlcove2'),bellEntry=$('bellEntry2');
let bell=M.bellInitial(),bellRAF=0,bellLast=0,sawMiss=false,bellEarned=false,bellRoutes=0,floatDrag=null;
try{
 const saved=JSON.parse(localStorage.getItem(BELL_KEY));
 sawMiss=saved?.miss===true;bell=M.bellInitial(saved?.dock);
 bellEarned=saved?.earned===true||saved?.rung===true;
 bellRoutes=bellEarned&&Number.isInteger(saved?.routes)&&saved.routes>=0&&saved.routes<=3?saved.routes:0;
 if(saved?.rung===true){
  bell=M.bellTilt(bell,bell.dock);
  while(bell.bubbles.length)bell=M.bellTick(bell,.12);
 }
}catch{}
function bellSave(){try{localStorage.setItem(BELL_KEY,JSON.stringify({rung:bell.caught===M.BELL_AIR,earned:bellEarned,routes:bellRoutes,miss:sawMiss,dock:bell.dock}));}catch{}}
function paintBell(){
 const rung=bell.caught===M.BELL_AIR;
 bellRoom.dataset.rung=String(rung);
 bellEntry.dataset.rung=String(bellEarned);
 const proof=$('bellProof2');
 proof.hidden=!bellEarned;
 proof.dataset.routes=String(bellRoutes);
 for(const [id,flag] of [['bellSeenLeft2',1],['bellSeenRight2',2]]){
  const row=$(id),seen=!!(bellRoutes&flag);
  row.dataset.seen=String(seen);row.lastElementChild.textContent=seen?'浮きに入った':'観察の記録なし';
 }
 bellEntry.setAttribute('aria-label',bellEarned?'鳴らした古い鐘をもう一度見る':'水門の脇の古い鐘を調べる');
 bellRoom.dataset.caught=String(bell.caught);
 bellRoom.dataset.lost=String(bell.lost);
 $('bellLight2').toggleAttribute('hidden',!rung);
 $('bellSource2').setAttribute('transform',`rotate(${bell.side*-24} 170 219)`);
 $('bellSourceAir2').toggleAttribute('hidden',!bell.air);
 const raise=bell.caught===M.BELL_AIR?22:0,water=149+bell.caught/M.BELL_AIR*63;
 const x=bell.dock===-1?-188:0;
 bellRoom.dataset.dock=bell.dock===-1?'left':'right';
 for(const [id,side] of [['bellDockLeft2',-1],['bellDockRight2',1]]){
  const g=$(id);g.setAttribute('aria-pressed',String(bell.dock===side));
  g.setAttribute('aria-disabled',String(!bell.air));g.setAttribute('tabindex',bell.air?'0':'-1');
 }
 const floatX=floatDrag?.offset??x;
 $('bellFloatGrip2').dataset.disabled=String(!bell.air);
 $('bellFloatGrip2').setAttribute('transform',`translate(${floatX} 0)`);
 $('bellFloat2').setAttribute('transform',`translate(${floatX} ${-32-raise})`);
 $('bellAir2').setAttribute('d',`M231 149H323V${water}H231Z`);
 $('bellAirLine2').setAttribute('d',`M232 ${water}h90`);
 $('bellAirLine2').setAttribute('opacity',bell.caught>0?'1':'0');
 $('bellLink2').setAttribute('d',`M277 88H${277+floatX}V${110-raise}`);
 $('bellBubbles2').replaceChildren(...bell.bubbles.map((b,i)=>{
  const c=document.createElementNS(NS,'circle');
  for(const [k,v] of Object.entries({cx:b.x,cy:b.y,r:3+i*.65,fill:'#dffff02b',stroke:'#c5fff1','stroke-width':'1.7'}))c.setAttribute(k,v);
  return c;
 }));
 for(const id of ['bellTapLeft2','bellTapRight2']){
  $(id).setAttribute('aria-hidden',String(!bell.air));$(id).setAttribute('tabindex',bell.air?'0':'-1');
 }
 $('bellLeft2').disabled=$('bellRight2').disabled=!bell.air;
 $('bellRetry2').hidden=!!bell.air||!!bell.bubbles.length;
}
function noteBell(t){$('bellMessage2').textContent=t;}
function frameBell(time){
 const before=bell;
 bell=M.bellTick(bell,Math.max(0,(time-bellLast)/1000));bellLast=time;
 if(bell.caught===M.BELL_AIR&&before.caught!==bell.caught){
  bellEarned=true;bellRoutes|=bell.dock===-1?1:2;
  window.AquaSound?.('bell');
  noteBell(bellRoutes===3?'左右どちらでも鐘が鳴った。浮きのある側にあわを送ればいいんだ。':sawMiss?'今度のあわは浮きに入った。浮きが持ち上がって、鐘が鳴った！':'あわが浮きに入った。浮きが持ち上がって、鐘が鳴った！');
 }
 paintBell();
 if(bell.bubbles.length)bellRAF=requestAnimationFrame(frameBell);
 else{
  bellRAF=0;
  if(bell.lost){sawMiss=true;window.AquaSound?.('drop');noteBell('あわは水面に出た。浮きの中の水は、まだそのままだ。');}
  bellSave();
 }
}
function showBellRoom(){
 if(!state.won)return;
 bellRoom.open=true;
 bellEntry.setAttribute('aria-expanded','true');
 $('bellAlcoveTitle2').focus({preventScroll:true});
 bellRoom.scrollIntoView({block:'start',behavior:'instant'});
}
bellRoom.addEventListener('toggle',()=>{
 bellEntry.setAttribute('aria-expanded',String(bellRoom.open));
 if(!bellRoom.open)discardBellGestures();
});
bellEntry.onclick=showBellRoom;
bellEntry.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showBellRoom();}};
$('bellReturn2').onclick=()=>{
 bellRoom.open=false;
 bellEntry.setAttribute('aria-expanded','false');
 bellEntry.focus({preventScroll:true});
 stage.scrollIntoView({block:'start',behavior:'instant'});
};
function chooseBell(direction){
 if(!state.won||floatDrag)return;
 const tilted=M.bellTilt(bell,direction);
 if(tilted===bell)return;
 bell=tilted;
 window.AquaSound?.('drop');noteBell('ガラスから出たあわを追ってみよう。');
 paintBell();bellLast=performance.now();bellRAF=requestAnimationFrame(frameBell);
}
// Lift the rim with a finger, rather than pressing an abstract direction.
const bellGlass=$('bellSource2'),bellAirFill=$('bellSourceAir2');
let rimDrag=null,lastRimPointer=-Infinity;
function trackRim(q,event){
 const dx=event.clientX-q.x,dy=q.y-event.clientY;
 if(!q.moved&&Math.hypot(dx,dy)<6)return;
 q.moved=true;
 q.progress=dy>0&&Math.abs(dx)<dy*1.45?M.clamp(dy/(45*q.k),0,1):0;
 bellGlass.dataset.preview='true';
 // Preview stops before an edge clears the air-water boundary. The
 // glass rotates around its pin but the trapped air's lower surface stays level.
 const angle=q.direction*-12*q.progress;
 bellGlass.setAttribute('transform',`rotate(${angle} 170 219)`);
 bellAirFill.setAttribute('transform',`rotate(${-angle} 170 219)`);
}
for(const [id,direction] of [['bellTapLeft2',-1],['bellTapRight2',1]]){
 const rim=$(id);
 rim.addEventListener('pointerdown',event=>{
  if(rimDrag||floatDrag||!state.won||!bellRoom.open||!bell.air||!event.isPrimary||(event.pointerType==='mouse'&&event.button!==0))return;
  const k=Math.abs($('bellTank2').getScreenCTM()?.d)||1;
  rimDrag={id:event.pointerId,y:event.clientY,x:event.clientX,k,direction,progress:0,moved:false};
  try{rim.setPointerCapture(event.pointerId)}catch{}
 });
 rim.addEventListener('pointermove',event=>{if(rimDrag?.id===event.pointerId)trackRim(rimDrag,event)});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])rim.addEventListener(type,event=>{
  const q=rimDrag;if(q?.id!==event.pointerId)return;
  if(type==='pointerup')trackRim(q,event);
  rimDrag=null;delete bellGlass.dataset.preview;bellAirFill.removeAttribute('transform');
  if(type==='pointerup'){
   lastRimPointer=performance.now();
   if(!q.moved||q.progress>=.62)chooseBell(direction);
  }
  paintBell();
 });
 rim.onclick=event=>{
  if(performance.now()-lastRimPointer<600&&(event.detail||event.pointerType||event.clientX||event.clientY))return;
  chooseBell(direction);
 };
 rim.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();chooseBell(direction);}};
}
$('bellLeft2').onclick=()=>chooseBell(-1);
$('bellRight2').onclick=()=>chooseBell(1);
function shiftFloat(side){
 if(!state.won||!bellRoom.open||floatDrag)return;
 const q=M.bellDock(bell,side);if(q===bell)return;
 bell=q;bellSave();paintBell();window.AquaSound?.('metal');
 noteBell((side===-1?'左':'右')+'の金具へ浮きを移した。どっちのふちを上げる？');
}
const grip=$('bellFloatGrip2'),floatGlass=$('bellFloat2');
grip.addEventListener('pointerdown',e=>{
 if(floatDrag||rimDrag||!state.won||!bellRoom.open||!bell.air||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
 const k=Math.abs($('bellTank2').getScreenCTM()?.a)||1;
 const start=bell.dock===-1?-188:0;
 floatDrag={id:e.pointerId,x:e.clientX,start,k,offset:start};
 floatGlass.dataset.drag='true';
 try{grip.setPointerCapture(e.pointerId)}catch{}
});
function discardBellGestures(){
 if(!floatDrag&&!rimDrag)return;
 floatDrag=null;rimDrag=null;
 delete floatGlass.dataset.drag;delete bellGlass.dataset.preview;
 bellAirFill.removeAttribute('transform');paintBell();
}
function trackFloat(q,e){
 q.offset=M.clamp(q.start+(e.clientX-q.x)/q.k,-188,0);
 paintBell();
}
grip.addEventListener('pointermove',e=>{if(floatDrag?.id===e.pointerId)trackFloat(floatDrag,e)});
for(const t of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(t,e=>{
 const q=floatDrag;if(q?.id!==e.pointerId)return;
 if(t==='pointerup')trackFloat(q,e);
 floatDrag=null;delete floatGlass.dataset.drag;
 if(t==='pointerup')shiftFloat(q.offset<=-94?-1:1);
 paintBell();
});
for(const [id,side] of [['bellDockLeft2',-1],['bellDockRight2',1]]){
 const e=$(id);e.onclick=()=>shiftFloat(side);
 e.onkeydown=k=>{if(['Enter',' '].includes(k.key)){k.preventDefault();shiftFloat(side);}};
}
$('bellRetry2').onclick=()=>{
 if(bell.air||bell.bubbles.length||bellRAF)return;
 bell=M.bellInitial(bell.dock);noteBell(bellEarned?'鐘を鳴らした記録はそのまま。浮きを反対側に移しても鳴るかな？':'空気が入ったガラスに戻した。次はどっちからあわが出るかな？');paintBell();bellSave();
 $('bellLeft2').focus();
};
if(bell.caught===M.BELL_AIR)noteBell('浮きに集まった空気で、鐘が鳴った。');
paintBell();
let state=M.initial(), handle={...M.HANDLE}, tip={x:433,y:285,linked:false},raf=0,last=0,drag=null,trial=null,observed=[],wakeTimer=0,bleedAt=0;
try{
 const v=JSON.parse(localStorage.getItem(KEY));
 if(v?.t&&Number.isFinite(v.t.x+v.t.y)&&typeof v.t.linked==='boolean'&&M.validLedger(v.s)) {
  tip=v.t;
  if(Array.isArray(v.observed))observed=v.observed.filter(o=>o&&Number.isFinite(o.y)&&typeof o.caught==='boolean').slice(-8);
  state={...v.s,bubbles:[],vented:v.s.vented+v.s.bubbles.reduce((n,p)=>n+p.units,0)};
 }
}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({s:state,t:tip,observed}));}catch{}};
const msg=t=>$('clue').textContent=t;
function recordTrial(){
 if(!trial)return;
 observed=[...observed,{caught:state.air>trial.air,x:trial.x,y:trial.y,before:trial.air,after:state.air,escaped:state.vented-trial.vented}].slice(-8);
 trial=null;showComparison();
 if(M.splitAtRim(observed.at(-1)))msg('入ったあわと、水面に出たあわがあった。深さはそのままで、ホースを少し横にずらしたらどうなる？');
}
function paintDepth(){
 const g=$('hoseDepthWitness2'),prior=observed.at(-1);
 const show=!!prior&&tip.linked&&!state.won&&$('hoseComparison').dataset.kind!=='matched';
 g.toggleAttribute('hidden',!show);
 if(show){
  g.setAttribute('transform',`translate(0 ${prior.y-9})`);
  g.dataset.matched=String(Math.abs(tip.y-prior.y)<=9);
 }
}
function showComparison(){
 const {kind,pair}=M.compareTrials(observed),summary=$('hoseComparison');
 summary.hidden=kind==='none';summary.dataset.kind=kind;
 summary.textContent=kind==='matched'
  ?'同じ水面から、ほぼ同じ深さでホースの場所だけを変えた。あわが入ったときだけ、コップの中の水面が下がった。'
  :'あわが入ったときと入らなかったときがある。同じ水面から、同じ深さで、ホースの場所だけを変えてみよう。';
 paintDepth();
 paintRimWitness();
 const cards=$('hoseCards2');cards.hidden=$('hoseLineLegend2').hidden=!pair;
 if(!pair)return;
 cards.querySelectorAll('figure').forEach((f,i)=>{
  const o=pair[i],x=o.x+13,y=o.y-9,surface=224+113*o.after/M.CAP;
  f.dataset.x=String(x);f.dataset.y=String(y);f.dataset.after=String(o.after);
  f.querySelector('.hoseSketchTip2').setAttribute('transform',`translate(${x} ${y})`);
  f.querySelector('.hoseSketchFill2').setAttribute('d',`M544 ${surface}H655V337H544Z`);
  const start=224+113*o.before/M.CAP;
  f.querySelector('.hoseSketchStart2').setAttribute('d',`M544 ${start}H655`);
  f.querySelector('.hoseSketchCurrent2').setAttribute('d',`M544 ${surface}H655`);
 });
}
function paintRimWitness(){
 const panel=$('rimWitness2');
 const split=observed.map(M.splitAtRim).filter(Boolean).at(-1);
 panel.hidden=!split;
 if(!split){$('rimIn2').replaceChildren();$('rimOut2').replaceChildren();$('rimOutcome2').textContent='';return;}
 const circles=(count,x,y)=>Array.from({length:count},(_,i)=>{
  const dot=document.createElementNS(NS,'circle');
  dot.setAttribute('cx',String(x+(i%2)*10));dot.setAttribute('cy',String(y+Math.floor(i/2)*9));dot.setAttribute('r','3.6');
  return dot;
 });
 $('rimIn2').replaceChildren(...circles(split.inside,79,48));
 $('rimOut2').replaceChildren(...circles(split.outside,split.side<0?29:128,20));
 $('rimNozzle2').setAttribute('transform',`translate(${split.side<0?60:113} 0)`);
 $('rimOutcome2').textContent=`コップに入った：${split.inside}つ　水面に出た：${split.outside}つ`;
}
const airTrail=$('airTrail2'),airPath=$('airTrailPath2'),airEscape=$('airEscape2');
let airTraceTimer=0,airFX=null;
const stillAir=matchMedia('(prefers-reduced-motion: reduce)');
function clearAirTrace(){
 clearTimeout(airTraceTimer);airTraceTimer=0;airFX?.cancel();airFX=null;
 airTrail.toggleAttribute('hidden',true);airTrail.dataset.outlet='none';
}
function showAirTrace(){
 clearAirTrace();
 const wet=state.bubbles.length>0&&(tip.y-9)>M.TOP+4;
 const connected=tip.linked;
 const x=connected?tip.x+13:322,y=connected?tip.y-9:310;
 const path=`M250 318h47l10-8h15${connected?` C392 335 ${tip.x-54} ${tip.y+54} ${tip.x} ${tip.y}q4-11 13-9`:''}`;
 airPath.setAttribute('d',path);
 airEscape.setAttribute('transform',`translate(${x} ${y})`);
 airEscape.toggleAttribute('hidden',connected&&wet);
 airTrail.dataset.outlet=connected?(wet?'water':'air'):'pump';
 airTrail.toggleAttribute('hidden',false);
 if(!stillAir.matches)airFX=airTrail.animate([{opacity:.7},{opacity:1,offset:.16},{opacity:.92,offset:.65},{opacity:.26}],{duration:620,easing:'ease-out'});
 airTraceTimer=setTimeout(clearAirTrace,640);
}
const surface=$('surfaceWake2');
function clearSurface(){
 if(wakeTimer)clearTimeout(wakeTimer);
 wakeTimer=0;surface.toggleAttribute('hidden',true);
}
function surfaceHit(x){
 if(!wakeTimer)window.AquaSound?.('drop');
 else clearTimeout(wakeTimer);
 surface.setAttribute('transform',`translate(${M.clamp(x,350,802)} ${M.TOP})`);
 surface.toggleAttribute('hidden',false);
 wakeTimer=setTimeout(clearSurface,440);
}
let pumpAirTimer=0;
function showPumpAir(mode){
 if(pumpAirTimer)clearTimeout(pumpAirTimer);
 const body=$('brassPump2');body.dataset.stroke=mode;
 pumpAirTimer=mode==='rest'?0:setTimeout(()=>{pumpAirTimer=0;body.dataset.stroke='rest'},720);
}
function film(){
 $('piston').setAttribute('transform',`translate(0 ${177-handle.travel*96})`);
 const rod=`M209 ${181-handle.travel*96} V202`;
 for(const id of ['shaft','shaftShadow2'])$(id).setAttribute('d',rod);
 const disk=Number((310-handle.travel*67).toFixed(2));
 $('pistonRodInside2').setAttribute('d',`M209 230V${disk}`);
 $('pistonDisk2').setAttribute('transform',`translate(0 ${disk})`);
 $('pumpAirVolume2').setAttribute('y',String(disk+7));
 $('pumpAirVolume2').setAttribute('height',String(327-disk));
 $('pumpPress').textContent=handle.primed?'ポンプを押す':'ポンプをひく';
 const canVent=!state.won&&state.air>0&&!raf&&!drag;
 $('cupVent2').setAttribute('aria-disabled',String(!canVent));
 $('cupVent2').setAttribute('tabindex',canVent?'0':'-1');
 $('cupVent2').setAttribute('transform',`translate(0 ${-M.rise(state.air)})`);
 $('cupVentHandle2').setAttribute('transform',bleedAt?'rotate(28 630 219)':'');
 $('cupVentFallback2').hidden=!canVent;
 const cue=state.won?'浮いたコップが縄を引いた。右の水門から昇降機へ。鐘の寄り道もできるよ。':
  canVent?'コップの上の金具で、空気をぬいて同じ水面から試せる。':'ホースの金具はタップ。ホースの先とポンプの取っ手はドラッグ。';
 for(const el of [piston,nozzle,$('hoseCoupler')]){
  if(el.getAttribute('aria-disabled')!==String(state.won))el.setAttribute('aria-disabled',String(state.won));
  if(el.getAttribute('tabindex')!==(state.won?'-1':'0'))el.setAttribute('tabindex',state.won?'-1':'0');
 }
 for(const el of [$('hoseConnect'),$('pumpPress'),...document.querySelectorAll('.cisternFallback [data-move]')]){
  if(el.disabled!==state.won)el.disabled=state.won;
 }
 const active=document.activeElement;
 const focusExit=state.won&&(active===piston||active===nozzle||active===$('hoseCoupler')||$('cisternAssist').contains(active));
 $('cisternAssist').hidden=state.won;
 if($('cisternTouchCue').textContent!==cue)$('cisternTouchCue').textContent=cue;
 nozzle.setAttribute('transform',`translate(${tip.x} ${tip.y})`);
 paintTouch();
 paintDepth();
 const a=tip.linked?322:354,s=`M${a},310 C${a+70},335 ${tip.x-54},${tip.y+54} ${tip.x},${tip.y}`;
 for(const nm of ['hoseBack','hosePath'])$(nm).setAttribute('d',s);
 $('hoseCoupler').setAttribute('transform',`translate(${a} 310)`);
 $('hoseCoupler').setAttribute('aria-pressed',String(tip.linked));
 $('hoseCoupler').setAttribute('aria-label',tip.linked?'ポンプからホースをはずす':'ポンプにホースをつなぐ');
 $('hoseConnect').setAttribute('aria-pressed',String(tip.linked));$('hoseConnect').textContent=tip.linked?'ホースをはずす':'ホースをつなぐ';
 const waterY=224+113*state.air/M.CAP;
 $('cupWater2').setAttribute('y',waterY);$('cupWater2').setAttribute('height',Math.max(0,337-waterY));
 $('cupLevel2').setAttribute('d',`M542 ${waterY}h114`);
 $('airMeter').style.width=100*state.air/M.CAP+'%';
 $('vesselState').dataset.air=String(state.air);$('vesselState').textContent=state.air===0?'水でいっぱい':state.water===0?'空気でいっぱい':'上に空気、下に水';
 $('effects2').replaceChildren(...state.bubbles.map((p,i)=>{const n=document.createElementNS(NS,'circle');n.setAttribute('cx',p.x);n.setAttribute('cy',p.y);n.setAttribute('r',String(5.1+i%4*.8));n.setAttribute('fill','#d5fff02b');n.setAttribute('stroke','#d9fcf7');n.setAttribute('stroke-width','2.1');return n;}));
 document.documentElement.dataset.open=String(state.won);
 $('gateExit').setAttribute('tabindex',state.won?'0':'-1');
 $('gateExit').setAttribute('aria-hidden',String(!state.won));
 bellEntry.setAttribute('tabindex',state.won?'0':'-1');
 bellEntry.setAttribute('aria-hidden',String(!state.won));
 $('gateLeaf').style.transform=state.won?'translateY(-195px)':'';
 const lift=M.rise(state.air), tipRoof=220-lift;
 const rope=`M599 ${tipRoof} L610 187 H790 Q807 187 807 203 V${231+26*lift/M.MAX_RISE}`;
 for(const a of ['gateRope','gateRopeShadow'])$(a).setAttribute('d',rope);
 $('floatPulley').setAttribute('transform',`rotate(${lift*4.1} 610 198)`);
 $('gatePulley2').setAttribute('transform',`rotate(${lift*4.1} 796 198)`);
 $('liftCup').setAttribute('transform',`translate(0 ${-lift})`);
 $('liftCup').dataset.lift=String(lift);
 $('gateCounter').setAttribute('transform',`translate(0 ${26*lift/M.MAX_RISE})`);
 $('stageSeal').setAttribute('aria-label',state.won?'水門は開いています':'水門は閉まっています');$('passed').hidden=bellRoom.hidden=!state.won;
 if(focusExit)$('gateExit').focus({preventScroll:true});
}
const exchange=$('cupExchange2');
let exchangeTimer=0;
function clearExchange(){
 clearTimeout(exchangeTimer);exchangeTimer=0;
 exchange.toggleAttribute('hidden',true);
 delete exchange.dataset.flow;
}
function showExchange(previous,next){
 if(previous.water===next.water)return;
 exchange.dataset.flow=next.water<previous.water?'out':'in';
 exchange.setAttribute('transform',`translate(0 ${M.MOUTH_Y-M.rise(next.air)})`);
 exchange.toggleAttribute('hidden',false);
 clearTimeout(exchangeTimer);
 exchangeTimer=setTimeout(clearExchange,720);
}
function advance(time){
 const old=state,step=Math.max(0,Math.min(.12,(time-last)/1000));
 if(bleedAt&&time>=bleedAt&&state.air){
  state=M.bleed(state);bleedAt=time+110;
 }
 state=M.tick(state,step);last=time;
 // The gate is already usable even if later bubbles are still in motion.
 if(!old.won&&state.won)save();
 showExchange(old,state);
 // Reuse the same surface threshold and velocity as the model, in screen space.
 // A successful catch is never treated as a bubble surfacing.
 if(state.vented>old.vented){
  const popped=old.bubbles.find(p=>p.y>=M.TOP&&p.y-M.BUBBLE_SPEED*step<=M.TOP);
  if(popped)surfaceHit(popped.x+popped.dx*(popped.y-M.TOP)/M.BUBBLE_SPEED);
 }
 if(state.air>old.air){window.AquaSound?.(state.won?'win':'water');msg(state.won?'コップが浮いて、つないだ縄が水門を引いた！':'空気がコップに入ると、中の水面が下がった。');}
 else if(!bleedAt&&old.bubbles.length&&!state.bubbles.length&&state.air===0)msg('あわは水面まで上がった。コップの中はどうかな？');
 if(state.bubbles.length||(bleedAt&&state.air)){
  raf=requestAnimationFrame(advance);film();
 }else{
  raf=0;
  if(bleedAt){bleedAt=0;msg('空気が出た分だけ水が入り、最初と同じ水面に戻った。');}
  film();recordTrial();save();
 }
}
function pump(v,end){
 if(state.won||bleedAt)return;
 const from=handle.travel,a=M.handle(handle,v,end);handle=a.state;
 if(!state.won){
  if(a.discharge)showPumpAir('discharge');
  else if(handle.travel>from+.003)showPumpAir('intake');
  else if(handle.travel<from-.003)showPumpAir('rest');
 }
 if(a.discharge&&!state.won){
  clearSurface();
  window.AquaSound?.('pump');
  state=M.pump(state,{...tip,x:tip.x+13,y:tip.y-9});
  showAirTrace();
  if(!tip.linked)msg('空気はポンプの口から出た。ホースはつながっているかな？');
  else if(!state.bubbles.length)msg('ホースの先から空気が出た。でも、水そうにあわは見えない。');
  else{
   msg('あわがどこへ行くか見てみよう。');
   if(!raf){
    if(state.air<=M.RISE_START)trial={air:state.air,vented:state.vented,x:tip.x,y:tip.y};
    last=performance.now();raf=requestAnimationFrame(advance);
   }else trial=null; // overlapping strokes are not a controlled comparison
  }
  save();
 }
 film();
}
function move(x,y){if(state.won)return;if(airTraceTimer)clearAirTrace();tip={...tip,x:M.clamp(x,349,808),y:M.clamp(y,160,374)};film();}
function point(e){const p=stage.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(stage.getScreenCTM().inverse());}
for(const [el,isPump] of [[piston,true],[nozzle,false],[pumpPad,true],[hosePad,false]]){
 el.onpointerdown=e=>{if(state.won||drag||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();const p=point(e);
  drag={id:e.pointerId,x:p.x,y:p.y,tip,handle};el.setPointerCapture(e.pointerId);};
 el.onpointermove=e=>{if(e.pointerId!==drag?.id)return;const p=point(e);
  if(isPump)pump(drag.handle.travel+(drag.y-p.y)/96,false);
  else move(drag.tip.x+p.x-drag.x,drag.tip.y+p.y-drag.y);};
 for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,e=>{
  if(e.pointerId!==drag?.id)return;const a=drag;drag=null;
  if(state.won)return;
  if(name==='pointercancel'){tip=a.tip;handle=a.handle;film();}
  else if(name==='pointerup'){if(isPump)pump(handle.travel,true);save();}
 });
}
function toggleHose(){if(state.won)return;if(airTraceTimer)clearAirTrace();tip={...tip,linked:!tip.linked};msg(tip.linked?'ホースをつないだ。':'ホースをはずした。');film();save();}
function ventCup(){
 if(raf||drag||state.won||!state.air)return;
 if(document.activeElement===$('cupVent2')||document.activeElement===$('cupVentFallback2'))piston.focus({preventScroll:true});
 clearSurface();
 bleedAt=performance.now();last=bleedAt;
 window.AquaSound?.('drop');msg('上の空気抜きからあわが出る。コップの中の水面を見よう。');
 raf=requestAnimationFrame(advance);film();
}
$('cupVentFallback2').onclick=$('cupVent2').onclick=ventCup;
$('cupVent2').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ventCup();}};
$('hoseConnect').onclick=toggleHose;
$('hoseCoupler').onclick=toggleHose;
$('hoseCoupler').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleHose()}};
$('pumpPress').onclick=()=>pump(handle.primed?0:1,true);
piston.onkeydown=e=>{if(['ArrowUp','ArrowDown','Enter',' '].includes(e.key)){e.preventDefault();pump(e.key==='ArrowUp'?1:e.key==='ArrowDown'?0:handle.primed?0:1,true);}};
const arrows={left:[-17,0],right:[17,0],up:[0,-17],down:[0,17]};
function step(n){if(state.won)return;const a=arrows[n];if(a){move(tip.x+a[0],tip.y+a[1]);save();}}
nozzle.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();step(e.key.slice(5).toLowerCase());}};
for(const b of document.querySelectorAll('[data-move]'))b.onclick=()=>step(b.dataset.move);
window.AquaReplay.bind($('stageReset'),()=>{if(raf)cancelAnimationFrame(raf);
 clearSurface();clearAirTrace();clearExchange();showPumpAir('rest');raf=0;bleedAt=0;trial=null;observed=[];showComparison();
 discardBellGestures();if(bellRAF)cancelAnimationFrame(bellRAF);bellRAF=0;bell=M.bellInitial();sawMiss=false;bellEarned=false;bellRoutes=0;bellRoom.open=false;
 noteBell('ポンプを使わずに、ガラスにたまった空気で鐘を鳴らせるかな？');
 paintBell();bellSave();state=M.initial();handle={...M.HANDLE};tip={x:433,y:285,linked:false};msg('ポンプとホースを調べよう。');film();save();});
if(state.won)msg('コップが浮いて、つないだ縄が水門を引いた！');
film();showComparison();resizeTouch();
if(window.ResizeObserver)new ResizeObserver(resizeTouch).observe(stage);
else window.addEventListener('resize',resizeTouch);
})();
