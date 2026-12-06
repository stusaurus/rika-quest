(() => {
'use strict';
const M=window.AquaShaft,$=id=>document.getElementById(id),stage=$('shaft'),plunger=$('shaftPlunger'),pin=$('shaftPin'),K='rika-quest.aqua.ultra3.v1';
// Keep the scrollable art and the moving HTML drag plane separate. Cache layout,
 // then use only the input/model state to position the plane during dragging.
const touchGrip=$('shaftTouchGrip'),frame=stage.parentElement,box=stage.viewBox?.baseVal;
let projection=null;
function positionGrip(moved){
 touchGrip.hidden=!projection||s.won;
 if(!touchGrip.hidden){
  touchGrip.style.left=projection.x+221*projection.k+'px';
  touchGrip.style.top=projection.y+(178+moved)*projection.k+'px';
 }
}
function sizeGrip(){
 if(!box||!frame)return;
 const a=stage.getBoundingClientRect(),b=frame.getBoundingClientRect();
 const k=Math.min(a.width/box.width,a.height/box.height);
 projection=k>0?{k,x:a.left-b.left-frame.clientLeft+(a.width-box.width*k)/2,y:a.top-b.top-frame.clientTop+(a.height-box.height*k)/2}:null;
 if(projection){
  touchGrip.style.width=112*k+'px';touchGrip.style.height=114*k+'px';
 }
 positionGrip(s.locked&&s.linked?M.atForce(s.material,input).compressed:input*M.STROKE);
}
const clean=()=>({material:'air',locked:true,linked:true,notes:[],readings:[],cargo:'stone',cargoTrials:[],couplingTrials:[],won:false});
let s=clean(),input=0,drag=null,tubeDrag=null,cargoDrag=null,reboundFrame=0;
const cancelRebound=()=>{if(reboundFrame){window.cancelAnimationFrame(reboundFrame);reboundFrame=0;}};
try{const v=JSON.parse(localStorage.getItem(K));if(v&&['air','water'].includes(v.material)&&Array.isArray(v.readings)&&Array.isArray(v.notes))s={...v,cargo:!v.won&&v.cargo==='basket'?'basket':'stone',
 couplingTrials:M.couplingReadings(v.couplingTrials),
 cargoTrials:Array.isArray(v.cargoTrials)?v.cargoTrials.filter(q=>q&&['air','water'].includes(q.material)&&['stone','basket'].includes(q.cargo)&&Number.isFinite(q.stroke)&&q.stroke>=.5&&q.stroke<=1).slice(-12):[]};}catch{}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{}};
const add=key=>{if(!s.notes.includes(key))s.notes.push(key)};
const say=t=>$('observe').textContent=t;
const lines={air:'空気は、押すと体積が小さくなった。',water:'同じように力をかけても、水の体積はほとんど変わらない。',pair:'同じ力でくらべると、空気と水のちぢみ方はちがった。',relay:'ほとんどちぢまない水は、押した力をかごまで伝えた。'};
function render(){
 const run=M.drive(s.material,input*M.STROKE,s);
 const scale=run.out,light=s.cargo==='basket';
 // A load can reach and press the receiving plate without opening the
 // door. This demonstration is derived from the current throw, not saved.
 const landed=!drag&&!s.won&&run.gate,trialLoad=$('receivingTrialLoad3');
 const plate=s.won||landed&&!light?'weight':landed?'light':'rest';
 stage.dataset.plate=plate;
 trialLoad.toggleAttribute('hidden',!landed);
 if(landed)$('receivingTrialObject3').setAttribute('href',light?'#basketLoadArt3':'#stoneLoadArt3');
 stage.dataset.cargo=s.cargo;stage.dataset.medium=s.material;
 stage.dataset.receiving=s.won?'unloaded':run.gate?'bridged':'waiting';
 stage.dataset.lightLanding=String(!s.won&&light&&run.gate);
 if(!s.won)stage.classList.toggle('shaftUnloadPlay3',false);
 $('liftStone3').toggleAttribute('hidden',light||s.won||landed);$('unloadedStone3').toggleAttribute('hidden',!s.won);$('dockBasket3').toggleAttribute('hidden',light);
 $('liftBasket3').toggleAttribute('hidden',!light||landed);$('dockStone3').toggleAttribute('hidden',!light);
 if(cargoDrag?.moved&&cargoDrag.ready)$(light?'dockStone3':'dockBasket3').toggleAttribute('hidden',true);
 const swap=light?'石箱に戻す':'軽いかごに入れ替える';
 $('cargoSwap3').textContent=swap;$('cargoSwap3').disabled=s.won;
 $('cargoDock3').setAttribute('aria-label','荷台で'+swap);
 $('cargoDock3').setAttribute('aria-disabled',String(s.won));$('cargoDock3').setAttribute('tabindex',s.won?'-1':'0');
 const test=s.locked&&s.linked?M.atForce(s.material,input):null;
 const moved=test?test.compressed:input*M.STROKE;
 positionGrip(moved);
 plunger.setAttribute('transform',`translate(0 ${moved})`);plunger.setAttribute('aria-valuenow',String(Math.round(input*100)));
 const f=$('mediumFill');f.setAttribute('y',242+moved);f.setAttribute('height',Math.max(0,118-moved));f.setAttribute('fill',s.material==='water'?'url(#fluid3)':'transparent');
 const live=242+moved,space=118-moved;
 stage.dataset.loaded=String(test!==null&&input>0);
 // Fiducials are model-space positions. They are not a bubble count or speed-of-pressure animation.
 $('airSpacing').setAttribute('d',test&&s.material==='air'?[1,2,3,4].map(i=>{
  const y=live+space*i/5;return `M192 ${y}h13m11 0h25`;
 }).join(''):'');
 $('airSpacing').style.opacity=String(.34+input*.38);
 $('liveLevel').setAttribute('d',test||s.material==='water'?`M181 ${live+1}H257`:'');
 $('strokeSpan').setAttribute('d',test&&moved>3?`M296 242h5v${moved}h-5M270 ${live}h24`:'');
 const shift=Math.min(180,s.won?180:scale*180/M.LANDING);
 // The two sliding flags pin the deck's actual last height at one common
 // push setting, so resetting the plunger doesn't erase the comparison.
 const flags={};let lastStroke=null;
 if(!s.won&&!s.locked&&s.linked)for(let i=s.cargoTrials.length-1;i>=0;i--){
  const q=s.cargoTrials[i];
  if(q.material!==s.material)continue;
  lastStroke??=q.stroke;
  if(q.stroke===lastStroke&&!flags[q.cargo])flags[q.cargo]=q;
 }
 for(const cargo of ['stone','basket']){
  const flag=$(cargo+'Flag3');
  const prior=flags[cargo];
  const show=!!prior;
  flag.toggleAttribute('hidden',!show);
  if(show){
   const observed=M.drive(s.material,prior.stroke*M.STROKE,{cargo});
   flag.setAttribute('transform',`translate(0 ${375-Math.min(180,observed.out*180/M.LANDING)})`);
  }
 }
 $('shaftCage').setAttribute('transform',`translate(0 ${-shift})`);
 for(const id of ['shaftRam','shaftRamGlint'])$(id).setAttribute('y1',373-shift);
 const chain=s.linked?'M255 357H307Q335 357 335 382V413H471V374':'M255 357H302M335 365Q335 378 335 382V413H471V374';
 for(const i of ['circuit','circuitCore'])$(i).setAttribute('d',chain);
 $('circuitCore').setAttribute('stroke',s.material==='water'&&s.linked?'#568e95':'#ac8251');
 const forceTrace=$('shaftForceTrace');
 forceTrace.setAttribute('d',scale>0&&s.linked?chain:'');
 forceTrace.setAttribute('opacity',String(scale>0?Math.min(.86,.25+scale/90):0));
 pin.classList.toggle('off',!s.locked);pin.setAttribute('aria-pressed',String(s.locked));
 $('pin').textContent=s.locked?'止め金をはずす':'止め金をかける';$('pin').setAttribute('aria-pressed',String(s.locked));
 const sleeve=$('shaftCouplerSleeve');
 const end=s.linked?'joined':'apart';
 if(sleeve.dataset.position!==end)sleeve.dataset.position=end;
 if(!tubeDrag?.moved)sleeve.setAttribute('transform',s.linked?'translate(0 0)':'translate(-19 0)');
 $('shaftCoupler').setAttribute('aria-pressed',String(s.linked));$('shaftCoupler').setAttribute('aria-label',s.linked?'管をはずす':'管をつなぐ');
 $('couple').textContent=s.linked?'管をはずす':'管をつなぐ';$('couple').setAttribute('aria-pressed',String(s.linked));
 for(const i of ['air','water']){
  const selected=String(s.material===i),b=$(i==='air'?'chargeAir3':'chargeWater3');
  $(i).setAttribute('aria-pressed',selected);b.setAttribute('aria-pressed',selected);
  b.setAttribute('aria-disabled',String(s.won));b.setAttribute('tabindex',s.won?'-1':'0');
 }
 const compare=s.locked&&s.linked;
 $('forceTitle').textContent=compare?'かけた力':'押し棒を動かした量';
 plunger.setAttribute('aria-label',compare?'押し棒にかける力':'押し棒を動かす量');
 $('force').textContent=input===0?'まだ押していない':input<.45?(compare?'弱い':'少し'):input<.8?'中くらい':compare?'強い':'大きい';$('forceMeter').style.width=input*100+'%';
 const witness=compare?M.oppositeForce(s.readings,s.material):null;
 $('forceWitness').hidden=$('forceWitnessLabel').hidden=witness===null;
 if(witness!==null){
  const marker=$('forceWitness'),label=$('forceWitnessLabel');
  marker.style.left=(witness*100)+'%';
  marker.dataset.matched=String(Math.abs(input-witness)<.025);
  label.textContent=(s.material==='air'?'水':'空気')+'を押した力：'+Math.round(witness*100);
 }
 const pair=M.comparison(s.readings);
 const meter=$('liftCalibrator3'),pick=medium=>s.readings.slice().reverse().find(r=>r.medium===medium&&Number.isFinite(r.force)&&r.force>=.5);
 const a=pair?.air??pick('air'),w=pair?.water??pick('water');
 meter.dataset.calibration=pair?'coupled':a&&w?'different':a||w?'one':'empty';
 meter.setAttribute('aria-label',pair?'扉の横の目もり。空気と水にかけた力がそろい、金具がつながった。':'扉の横の目もり。空気と水にかけた力をそろえよう。');
 const range=q=>-Math.round(34*M.clamp(q.force,0,1)*10)/10;
 for(const [id,q] of [['airPressureFlag3',a],['waterPressureFlag3',w]]){
  const mark=$(id);mark.toggleAttribute('hidden',!q);
  if(q)mark.setAttribute('transform',`translate(0 ${range(q)})`);
 }
 for(const id of ['matchedBolt3','calibrationLink3'])$(id).toggleAttribute('hidden',!pair);
 if(pair)$('matchedBolt3').setAttribute('transform',`translate(0 ${range(pair.air)})`);

 $('sameForce').hidden=!pair;
 if(pair){
  $('sameDetent').textContent='力の目盛り '+Math.round(pair.force*100)+' でくらべた';
  for(const k of ['air','water']){
   const remaining=pair[k].remaining/M.STROKE;
   $(k+'Remaining').style.setProperty('--held',(100*remaining)+'%');
   $(k+'Remaining').dataset.ratio=String(remaining);
  }
 }
 const joinPair=M.couplingPair(s.couplingTrials,s.material,s.cargo);
 const joint=$('couplingCompare3'),railMark=$('couplingMark3');
 joint.hidden=!joinPair;
 railMark.toggleAttribute('hidden',!joinPair||s.locked||s.won);
 if(joinPair){
  $('couplingCondition3').textContent=(s.material==='air'?'空気':'水')+'・'+(light?'軽いかご':'石箱')+'・押し棒 '+Math.round(100*joinPair.stroke);
  for(const [key,result] of Object.entries({apart:joinPair.apart,joined:joinPair.joined})){
   const amt=Math.round(100*Math.min(1,result.out/M.LANDING));
   $(key+'CouplingBar3').style.width=amt+'%';
   $(key+'CouplingResult3').textContent=result.out<=0?'動かない':result.gate?'上に届く':'途中まで上がる';
  }
  $('couplingUp3').setAttribute('transform',`translate(0 ${375-Math.min(180,joinPair.joined.out*180/M.LANDING)})`);
 }
 const loadPair=M.cargoPair(s.cargoTrials);
 $('cargoCompare3').hidden=!loadPair;
 if(loadPair){
  $('cargoCompareLabel3').textContent=(loadPair.material==='air'?'空気':'水')+'・押し棒の目盛り '+Math.round(100*loadPair.stroke);
  for(const k of ['stone','basket']){
   $(k+'Height3').style.width=100*Math.min(1,loadPair[k].out/M.LANDING)+'%';
   $(k+'Height3').dataset.travel=String(loadPair[k].out);
   $(k+'Result3').textContent=loadPair[k].gate?'上に届く':'途中まで';
  }
 }
 $('readings').hidden=!s.notes.length;
 $('readings').replaceChildren(...s.notes.map(q=>{const l=document.createElement('li');l.textContent=lines[q];return l}));
 const cue=s.won?'石箱が受け台に着いた。ティラノンのいる扉に触れて次の神殿へ。':s.locked?'左上のびんで中身を選び、押し棒を下へ。管の金具は横に動かせる。':input<.005?'右の台からかごへ荷物を運べる。荷台をタップしても交換できるよ。':'押し棒を戻すと荷物を運べる。台をタップしても交換できるよ。';
 if($('shaftCue').textContent!==cue)$('shaftCue').textContent=cue;
 $('shaftPassed').hidden=!s.won;
 $('liftExit').setAttribute('aria-hidden',String(!s.won));
 $('liftExit').setAttribute('tabindex',s.won?'0':'-1');document.documentElement.dataset.shaftOpen=String(s.won);
 $('seal').setAttribute('aria-label',s.won?'上の階の扉が開きました':'上の階の扉は閉じています');
}
function sample(){
 if(input<.5||s.won)return;
 window.AquaSound?.('pressure');
 if(!s.locked){
  const trial={material:s.material,cargo:s.cargo,stroke:input,linked:s.linked};
  const match=t=>t.material===trial.material&&t.cargo===trial.cargo&&t.stroke===trial.stroke&&t.linked===trial.linked;
  s.couplingTrials=M.couplingReadings([...s.couplingTrials.filter(t=>!match(t)),trial]);
 }
 if(!s.linked){say(s.locked?'管がはずれている。止め金もかかったままだ。':'押し棒は動いた。でも、切れ目の先のかごは動かなかった。');save();return;}
 if(s.locked){
  const q=M.atForce(s.material,input);
  s.readings=[...s.readings.filter(v=>v.medium!==s.material||Math.abs(v.force-q.force)>.04),{medium:s.material,force:q.force}].slice(-12);
  add(s.material);
  if(M.paired(s.readings)){add('pair');say('同じ力でくらべられた。今度は止め金をはずしてみよう。');}
  else say('同じ強さで、もう一方も押してくらべよう。');
 }else{
  const q=M.drive(s.material,input*M.STROKE,s);
  const stroke=Math.round(input*20)/20;
  if(stroke>=.5&&Math.abs(input-stroke)<.0001)s.cargoTrials=[...s.cargoTrials.filter(t=>!(t.material===s.material&&t.cargo===s.cargo&&t.stroke===stroke)),{material:s.material,cargo:s.cargo,stroke}].slice(-12);
  if(s.cargo==='basket'){
   if(q.gate){window.AquaSound?.('metal');say('軽いかごは上に届いた！ でも、軽くて受け台のばねを押し切れない。');}
   else say(q.out>0?'軽いかごも、今の押し方では上まで届かない。':'かごが動かない。');
  }else if(q.gate&&M.paired(s.readings)){add('relay');s.won=true;stage.classList.toggle('shaftUnloadPlay3',true);window.AquaSound?.('win');say('石箱が上の受け台を押し下げて、奥の扉が開いた！');}
  else if(q.gate)say('石箱がばねを押し下げた。でも、扉のもう一つの金具がつながっていない。止め金をかけ、空気と水を同じ力で押そう。');
  else say(q.out>0?'かごは動いたけれど、上の階には届かない。':'かごが動かない。押し棒の中をよく見てみよう。');
 }
 save();
}
function act(v,ended){if(cargoDrag)return;cancelRebound();input=ended&&(s.linked||!s.locked)?M.detent(v):M.clamp(v,0,1);if(ended)sample();render();}
function swapCargo(){
 if(s.won||drag||tubeDrag||cargoDrag)return;
 cancelRebound();input=0;s.cargo=s.cargo==='stone'?'basket':'stone';
 window.AquaSound?.('contact');say(s.cargo==='basket'?'軽いかごに入れ替えた。高さのしるしを見ながら、石箱のときと同じだけ押してみよう。':'石箱に戻した。上の階まで届けよう。');
 save();render();
}
const dock=$('cargoDock3'),cargoTransfer=$('cargoTransfer3'),cargoInHand=$('cargoInHand3');
let lastCargoPointer=-Infinity;
dock.addEventListener('dragstart',e=>e.preventDefault());
dock.addEventListener('pointerdown',e=>{
 if(s.won||drag||tubeDrag||cargoDrag||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
 // Take ownership before WebKit starts a native drag and stops sending pointer updates.
 e.preventDefault();
 cargoDrag={id:e.pointerId,x:e.clientX,y:e.clientY,k:projection?.k||1,ready:input<.005,moved:false};
 try{dock.setPointerCapture(e.pointerId)}catch{}
});
function moveCargo(q,e){
 const dx=e.clientX-q.x,dy=e.clientY-q.y;
 if(!q.moved&&Math.hypot(dx,dy)<6)return;
 q.moved=true;if(!q.ready)return;
 const x=M.clamp(794+dx/q.k,435,820),y=M.clamp(348+dy/q.k,275,390);
 q.snap=x>=438&&x<=515&&Math.abs(y-347)<=42;
 dock.dataset.carrying='true';cargoTransfer.dataset.near=String(q.snap);
 cargoTransfer.toggleAttribute('hidden',false);
 cargoInHand.setAttribute('href',s.cargo==='basket'?'#stoneLoadArt3':'#basketLoadArt3');
 cargoInHand.setAttribute('transform',`translate(${x} ${y}) scale(1.24)`);
 $(s.cargo==='basket'?'dockStone3':'dockBasket3').toggleAttribute('hidden',true);
}
function discardCargo(){
 cargoDrag=null;delete dock.dataset.carrying;delete cargoTransfer.dataset.near;
 cargoTransfer.toggleAttribute('hidden',true);
}
dock.addEventListener('pointermove',e=>{if(cargoDrag?.id===e.pointerId)moveCargo(cargoDrag,e);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])dock.addEventListener(name,e=>{
 const q=cargoDrag;if(q?.id!==e.pointerId)return;
 if(name==='pointerup')moveCargo(q,e);
 discardCargo();lastCargoPointer=performance.now();
 if(name==='pointerup'&&(!q.moved||q.snap))swapCargo();else render();
});
$('cargoSwap3').onclick=swapCargo;
dock.onclick=e=>{
 if(performance.now()-lastCargoPointer<650&&(e.detail||e.clientX||e.clientY||e.pointerType==='touch'))return;
 swapCargo();
};
dock.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();swapCargo();}};
function medium(key){if(s.won||drag||cargoDrag)return;cancelRebound();s.material=key;input=0;say((key==='air'?'空気':'水')+'を入れた。');save();render();}
for(const k of ['air','water']){
 $(k).onclick=()=>medium(k);
 const b=$(k==='air'?'chargeAir3':'chargeWater3');
 let touch=null,last=-Infinity;
 b.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType==='touch')touch={id:e.pointerId,x:e.clientX,y:e.clientY};else if(e.isPrimary)last=-Infinity;});
 b.addEventListener('pointercancel',e=>{if(touch?.id===e.pointerId)touch=null});
 b.addEventListener('pointerup',e=>{
  if(touch?.id!==e.pointerId)return;
  const a=touch;touch=null;
  if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>12||!b.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
  last=performance.now();medium(k);
 });
 b.onclick=e=>{if(performance.now()-last<700&&(e.detail||e.pointerType==='touch'||e.clientX||e.clientY))return;medium(k);};
 b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();medium(k);}};
}
function latch(){if(s.won||cargoDrag)return;cancelRebound();s.locked=!s.locked;input=0;say(s.locked?'止め金でかごを固定した。':'止め金がはずれた。');save();render();}
// The SVG control must take exactly one tap following a captured grip gesture.
 // Some touch engines delay or suppress the compatibility click after rotation.
let pinTouch=null,lastPinTouch=-Infinity;
pin.addEventListener('pointerdown',e=>{
 if(e.isPrimary&&e.pointerType==='touch')pinTouch={id:e.pointerId,x:e.clientX,y:e.clientY};
 else if(e.isPrimary)lastPinTouch=-Infinity;
});
pin.addEventListener('pointercancel',e=>{if(pinTouch?.id===e.pointerId)pinTouch=null;});
pin.addEventListener('pointerup',e=>{
 if(pinTouch?.id!==e.pointerId)return;
 const a=pinTouch;pinTouch=null;
 if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>12)return;
 const t=document.elementFromPoint(e.clientX,e.clientY);
 if(!t||!pin.contains(t))return;
 lastPinTouch=performance.now();latch();
});
pin.onclick=e=>{
 if(performance.now()-lastPinTouch<700&&(e?.detail||e?.pointerType==='touch'||e?.clientX||e?.clientY))return;
 latch();
};
$('pin').onclick=latch;
pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();latch();}};
const tube=$('shaftCoupler'),sleeve=$('shaftCouplerSleeve');
function setTube(linked){
 if(s.won||drag||tubeDrag||cargoDrag||s.linked===linked)return;
 cancelRebound();s.linked=linked;input=0;
 window.AquaSound?.('metal');
 say(s.linked?'金具がはまり、管がつながった。':'金具を引いて管をはずした。');
 save();render();
}
function toggleTube(){setTube(!s.linked)}
let tubePointerAt=-Infinity;
tube.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||s.won||drag||tubeDrag||cargoDrag||(e.pointerType==='mouse'&&e.button!==0))return;
 tubeDrag={id:e.pointerId,x:e.clientX,y:e.clientY,k:projection?.k||1,linked:s.linked};
 try{tube.setPointerCapture(e.pointerId)}catch{}
});
function moveTube(q,e){
 const x=e.clientX-q.x,y=e.clientY-q.y;
 if(!q.moved&&Math.hypot(x,y)<6)return;
 q.moved=true;tube.dataset.sliding='true';
 q.horizontal=Math.abs(x)>=Math.abs(y)*1.3;
 q.position=M.clamp((q.linked?0:-19)+(q.horizontal?x/q.k:0),-19,0);
 sleeve.setAttribute('transform',`translate(${q.position} 0)`);
}
tube.addEventListener('pointermove',e=>{if(e.pointerId===tubeDrag?.id)moveTube(tubeDrag,e)});
for(const event of ['pointerup','pointercancel','lostpointercapture'])tube.addEventListener(event,e=>{
 const q=tubeDrag;if(e.pointerId!==q?.id)return;
 if(event==='pointerup')moveTube(q,e);
 tubeDrag=null;delete tube.dataset.sliding;
 if(event==='pointerup'){
  tubePointerAt=performance.now();
  if(!q.moved)toggleTube();
  else if(q.horizontal&&((q.linked&&q.position<=-14)||(!q.linked&&q.position>=-5)))setTube(!q.linked);
 }
 render();
});
$('couple').onclick=toggleTube;
tube.onclick=e=>{
 if(performance.now()-tubePointerAt<600&&(e.detail||e.pointerType||e.clientX||e.clientY))return;
 toggleTube();
};
tube.onkeydown=e=>{
 if(!['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 if(e.key.startsWith('Arrow'))setTube(e.key==='ArrowRight');
 else toggleTube();
};
$('press').onclick=()=>act(1,true);
function release(){
 if(cargoDrag)return;
 const spring=s.material==='air'&&s.locked&&s.linked&&input>.25&&!s.won;
 cancelRebound();
 if(!spring){act(0,false);return;}
 window.AquaSound?.('rebound');say('手をはなすと、ちぢんだ空気がもどった。');
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||!window.requestAnimationFrame){act(0,false);return;}
 const from=input;let first;
 const frame=t=>{
  first??=t;const f=Math.min(1,(t-first)/310);
  input=from*(1-f)**2.4;
  render();
  reboundFrame=f<1?window.requestAnimationFrame(frame):0;
 };
 reboundFrame=window.requestAnimationFrame(frame);
}
$('release').onclick=release;
function startGrip(e){
 if(s.won||drag||tubeDrag||cargoDrag||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
 const k=projection?.k||Math.abs(stage.getScreenCTM()?.d)||1;
 e.preventDefault();cancelRebound();drag={id:e.pointerId,y:e.clientY,v:input,k};
 try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}
}
plunger.addEventListener('pointerdown',startGrip);
touchGrip.addEventListener('pointerdown',startGrip);
document.addEventListener('pointermove',e=>{if(e.pointerId===drag?.id)act(drag.v+(e.clientY-drag.y)/(68*drag.k),false);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,e=>{
 if(e.pointerId!==drag?.id)return;const q=drag;drag=null;if(name==='pointerup')act(input,true);
 else act(q.v,false);
});
plunger.onkeydown=e=>{
 if(e.key==='Home'){e.preventDefault();release();return;}
 const n={ArrowDown:input+.17,ArrowUp:input-.17,End:1,Home:0,Enter:input}[e.key];
 if(n!==undefined){e.preventDefault();act(n,true);}
};
window.AquaReplay.bind($('shaftReset'),()=>{discardCargo();cancelRebound();s=clean();input=0;say('中身をえらび、押し棒を下へ動かそう。');save();render();});
render();sizeGrip();
if(window.ResizeObserver)new ResizeObserver(sizeGrip).observe(stage);
else window.addEventListener?.('resize',sizeGrip);
stage.dataset.ready='true';
})();
