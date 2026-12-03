(()=>{
'use strict';
const M=window.AquaMix,$=id=>document.getElementById(id),K='rika-quest.aqua.ultra6.v1',scene=$('mixroom');
// An equal height by itself is intentionally ambiguous. Color is a separate observation.
const tint=(water,gold)=>{
 const mix=(a,b)=>a.map((v,i)=>Math.round(v+(b[i]-v)*gold/(water+gold||1))).join(',');
 return ['rgb('+mix([115,220,225],[255,225,151])+')','rgb('+mix([43,130,154],[146,98,37])+')'];
};
function samples(){
 const sample=M.counterexample(s.assaySample),prior=$('assayPrior6'),after=$('assayAfter6');
 const memory=$('assayGlassMemory6'),line=$('memoryBridge6');
 memory.toggleAttribute('hidden',!sample);
 if(sample){
  const oldTotal=sample.water+sample.gold,level=surfaceFor(oldTotal);
  const equal=s.water+s.gold===oldTotal;
  $('memoryLevel6').setAttribute('d',`M525 ${level}H559`);
  $('memoryLight6').setAttribute('d',`M524 ${level}H558V327H524Z`);
  $('memoryLight6').setAttribute('fill',tint(sample.water,sample.gold)[0]);
  line.toggleAttribute('hidden',!equal);
  line.setAttribute('d',`M560 ${level}H${585+(333-level)*.77}`);
  memory.dataset.match=String(equal);
  memory.setAttribute('aria-label',`前の記録は、水が${sample.water}、金色の水が${sample.gold}。${equal?'今と水面の高さが同じ。':'今とは水面の高さがちがう。'}`);
 }
 $('assayWitness6').hidden=!sample;
 if(!sample)return;
 after.hidden=!s.won;
 function show(which,q){
  which.querySelector('.sampleLiquid6').style.background='linear-gradient('+tint(q.water,q.gold).join(',')+')';
  which.querySelector('.sampleDose6').textContent='水 '+q.water+' ／ 金色の水 '+q.gold;
 }
 show(prior,sample);if(s.won)show(after,s);
 $('assayFinding6').textContent=s.won?'液の高さは同じ。しずくの内訳を変えたら、石の扉が開いた。':'液は目印まで来た。でも、石の扉は開かない。';
}
function volumeRecord(){
 const prev=M.amountExample(s.assayOverfill);
 const card=$('overfillWitness6'),after=$('overfillAfter6');
 card.hidden=!prev;after.hidden=!prev||!s.won;
 if(!prev)return;
 const oldTotal=prev.water+prev.gold;
 for(const [id,trial] of [['overfillPrior6',prev],['overfillAfter6',s]]){
  if(id==='overfillAfter6'&&!s.won)continue;
  const row=$(id),glass=row.querySelector('.sampleGlass6'),liquid=row.querySelector('.sampleLiquid6');
  const total=trial.water+trial.gold;
  const level=Math.max(0,Math.min(100,100-82*total/oldTotal));
  liquid.style.top=level+'%';
  liquid.style.background='linear-gradient('+tint(trial.water,trial.gold).join(',')+')';
  row.dataset.total=String(total);
  glass.style.setProperty('--target-fill-6',100-82*(M.recipe.water+M.recipe.gold)/oldTotal+'%');
  row.querySelector('.sampleDose6').textContent='水 '+trial.water+' ／ 金色の水 '+trial.gold;
 }
 $('overfillFinding6').textContent=s.won?'しずくの割合が同じなら、色も同じ。全体の量を目印に合わせたら、扉が開いた。':
 '水と金色の水の割合が合い、色は見本と同じだった。でも、水面は目印より上だった。';
}
const bays={air:{x:310,y:177},water:{x:208,y:292},gold:{x:438,y:292},cup:{x:670,y:201}};
const rest={x:314,y:324};
const TIP_OFFSET=5,shade=k=>k==='gold'?'#ffd887':'#76dce2';
// Chromium may pan a transformed SVG descendant despite its touch-action.
// An HTML hit plane tracks the accessible SVG grip without stealing focus.
const svgGrip=$('grip6'),touchGrip=$('touchGrip6'),touchBulb=$('touchBulb6'),box=scene.viewBox.baseVal,frame=scene.parentElement;
const g=Object.fromEntries(['x','y','width','height'].map(k=>[k,Number(svgGrip.getAttribute(k))]));
const h=$('bulbHit6'),bulbPad={r:Number(h.getAttribute('r')),cy:Number(h.getAttribute('cy'))};
let touchProjection=null;
function placeGrip(at){
 const t=touchProjection;
 touchGrip.hidden=touchBulb.hidden=!t||s.won;
 if(!touchGrip.hidden){
  touchGrip.style.left=t.x+(at.x+g.x-box.x)*t.k+'px';
  touchGrip.style.top=t.y+(at.y+g.y-box.y)*t.k+'px';
  touchBulb.style.left=t.x+(at.x-bulbPad.r-box.x)*t.k+'px';
  touchBulb.style.top=t.y+(at.y+bulbPad.cy-bulbPad.r-box.y)*t.k+'px';
 }
}
function resizeGrip(){
 const a=scene.getBoundingClientRect(),b=frame.getBoundingClientRect();
 const k=Math.min(a.width/box.width,a.height/box.height);
 touchProjection=k>0?{k,x:a.left-b.left-frame.clientLeft+(a.width-box.width*k)/2,y:a.top-b.top-frame.clientTop+(a.height-box.height*k)/2}:null;
 if(touchProjection){
  touchGrip.style.width=g.width*k+'px';touchGrip.style.height=g.height*k+'px';
  touchBulb.style.width=touchBulb.style.height=2*bulbPad.r*k+"px";
 }
 placeGrip(s.won?rest:p);
}
let s=M.fresh(),p={...bays.air},drag=null,bulbGesture=null,assayDrag=null,fx=new Map(),stillTimer=0;
try{
 const q=JSON.parse(localStorage.getItem(K));
 if(M.valid(q)){const {tipPose,...model}=q;s={dose:1,carried:M.load(model),...model,assaySample:M.counterexample(model.assaySample),assayOverfill:M.amountExample(model.assayOverfill),splitSample:M.sample(model.splitSample)};p=M.savedPose(tipPose)??p;}
}catch{}
const save=()=>{try{localStorage.setItem(K,JSON.stringify({...s,tipPose:drag?.old??p}))}catch{}};
const msg=v=>$('note6').textContent=v;
const site=()=>M.locateTip(p.x,p.y-TIP_OFFSET);
const surfaceFor=total=>333-Math.min(56,total*10);
const surface=()=>surfaceFor(s.water+s.gold);
function draw(){
 $('pipetteCompare6').hidden=!(s.wrongAir&&s.observed);
 const at=s.won?rest:p;
 $('pipette6').setAttribute('transform',`translate(${at.x} ${at.y})`);
 placeGrip(at);
 const where=site(),wet=!s.won&&(where==='water'||where==='gold');
 scene.dataset.tip=where;
 $('tipSpark6').toggleAttribute('hidden',!wet);
 const contact=$('wellContact6');
 contact.toggleAttribute('hidden',!wet);
 if(wet){
  const a=M.APERTURES[where];
  // Fit the surface trace inside the glass even near the edge of the usable aperture.
  const span=Math.min(1,(a.half+15-Math.abs(p.x-a.x))/18);
  contact.setAttribute('transform',`translate(${p.x} ${a.surface}) scale(${span} 1)`);
  contact.dataset.liquid=where;
 }
 const dose=s.dose??1,carried=M.load(s),limit=s.won||s.pressed||!!s.contents;
 scene.dataset.dose=String(dose);
 const knob=$('doseCam6'),choice=$('doseButton6');
 for(const e of [knob,choice])e.setAttribute('aria-pressed',String(dose===2));
 knob.setAttribute('aria-disabled',String(limit));knob.setAttribute('tabindex',s.won?'-1':'0');
 knob.setAttribute('aria-label',dose===1?'スポイトの量のつまみ。しずく一つ分。二つ分に切り替える':'スポイトの量のつまみ。しずく二つ分。一つ分に切り替える');
 choice.textContent='採る量：'+dose+'しずく分';choice.disabled=limit;
 const ridge=carried===2?-88:-56;
 $('liquid6').setAttribute('d',`M-8 ${ridge}Q0 ${ridge-4} 8 ${ridge}V-44Q8-39 5-34L2-8H-2L-5-34Q-8-39-8-44Z`);
 $('liquid6').dataset.amount=String(carried);
 $('carriedDose6').textContent=carried?'スポイトの中：'+carried+'しずく分':'';
 $('liquid6').style.display=s.contents?'inline':'none';$('liquid6').dataset.liquid=s.contents??'';$('liquid6').setAttribute('fill',shade(s.contents));
 $('handle6').setAttribute('aria-pressed',String(s.pressed));$('bulb6').setAttribute('aria-pressed',String(s.pressed));
 $('handle6').textContent=s.pressed?'ゴムをはなす':'ゴムを押す';
 $('bulb6').setAttribute('aria-label',s.pressed?'スポイトのゴムをはなす':'スポイトのゴムを押す');
 const canReturn=M.canReturn(s);
 const cue=s.won?'開いた石の扉から、さいごの神殿へ。':canReturn?'受けびんを持ち上げて戻すこともできる。水面と色がどうなるか見よう。':M.canSplit(s)?'量が上の目印まで来た。受けびんのレバーで半分を分けて、量と色を見くらべられる。':s.water+s.gold?'丸いゴムは押し下げるかタップ。調合は、びんの横の真鍮レバーを下に引いて確認。':'管をつかんで動かす。丸いゴムは下へ押し、上へ戻す。タップでも操作できる。';
 if($('mixTouchCue').textContent!==cue)$('mixTouchCue').textContent=cue;
 $('grip6').setAttribute('aria-valuenow',String(Object.keys(bays).indexOf(where)));
 $('grip6').setAttribute('aria-valuetext',({air:'空中',water:'水',gold:'金色の水',cup:'調合びん'})[where]);
 $('recipe6').textContent='水 '+s.water+' ／ 金色の水 '+s.gold;$('recipe6').dataset.water=String(s.water);$('recipe6').dataset.gold=String(s.gold);
 if(s.won)window.AquaCompanion?.('delight',true);
 const y=surface();
 $('mixture6').setAttribute('d',s.water+s.gold>0?`M${585+(333-y)*.77} ${y}H${753-(333-y)*.77}l${(333-y)*.77} ${333-y}H585Z`:'');
 const q=M.sample(s.splitSample),canSplit=M.canSplit(s),splitTap=$('splitTap6'),jar=$('splitSample6');
 splitTap.setAttribute('aria-disabled',String(!(canSplit||canReturn)));splitTap.setAttribute('tabindex',canSplit||canReturn?'0':'-1');
 splitTap.dataset.mode=canReturn?'return':canSplit?'split':'idle';
 splitTap.setAttribute('aria-label',canReturn?'受けびんを持ち上げ、分けた液を戻す':'受けびんの横のレバー。上の目印から半分を分ける');
 $('splitButton6').textContent=canReturn?'受けびんの液を戻す':'受けびんに半分を分ける';
 $('splitButton6').hidden=!(canSplit||canReturn);jar.toggleAttribute('hidden',!q);
 $('returnHint6').toggleAttribute('hidden',!canReturn);
 if(q)jar.setAttribute('fill',tint(q.water,q.gold)[0]);
 const flush=$('flushTap6'),canFlush=!s.won&&s.water+s.gold>0;
 flush.setAttribute('aria-disabled',String(!canFlush));
 flush.setAttribute('tabindex',canFlush?'0':'-1');
 $('rinse6').disabled=!canFlush;
 const colors=tint(s.water,s.gold);
 $('flaskSurface6').setAttribute('stop-color',colors[0]);$('flaskBottom6').setAttribute('stop-color',colors[1]);
 samples();volumeRecord();
 for(const [id,on] of [['doseWaterOne6',s.water>=1],['doseWaterTwo6',s.water>=2],['doseGoldOne6',s.gold>=1]])$(id).classList.toggle('filled',on);
 $('doseExtra6').toggleAttribute('hidden',!(s.water>M.recipe.water||s.gold>M.recipe.gold));
 const reading=s.won||s.event==='recipe'?M.assayReading(s):null;
 const dials=$('assayDials6'),ray=$('assayLightRay6');dials.toggleAttribute('hidden',!reading);
 const optical=!!reading&&reading.ratio!=='empty';
 ray.toggleAttribute('hidden',!optical);
 if(optical)ray.setAttribute('stroke',colors[0]);
 $('assay6').dataset.reading=s.won?'open':reading?'retry':'idle';
 if(reading){
  const amounts={low:['量は少ない',-53],match:['量は目印と同じ',0],high:['量は多い',53]};
  const ratios={empty:['割合は測れない',0],goldHeavy:['金色の水の割合が多い',-53],
   match:['割合は合っている',0],waterHeavy:['水の割合が多い',53]};
  const a=amounts[reading.amount],r=ratios[reading.ratio];
  const size=$('amountDial6'),lenses=$('ratioDial6');
  size.dataset.reading=reading.amount;
  size.querySelector('.assayPointer6').setAttribute('transform',`rotate(${a[1]})`);
  lenses.dataset.reading=reading.ratio;
  $('assayCurrentGlass6').setAttribute('fill',optical?colors[0]:'#2c3732');
  $('assayReferenceGlass6').setAttribute('fill',tint(M.recipe.water,M.recipe.gold)[0]);
  dials.setAttribute('aria-label',a[0]+'。光で色を見くらべた。'+r[0]+'。');
 }
 $('mixWon').hidden=!s.won;document.documentElement.dataset.mixWon=String(s.won);
 const vault=$('vaultMechanism6');
 vault.dataset.door=s.won?'open':'closed';
 if(!s.won)vault.classList.remove('unlock6');
 $('sealExit6').toggleAttribute('hidden',!s.won);$('sealExit6').setAttribute('tabindex',s.won?'0':'-1');
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function effectsStop(){
 if(stillTimer)clearTimeout(stillTimer);stillTimer=0;
 for(const [a,t] of fx){clearTimeout(t);a.onfinish=null;a.cancel();}fx.clear();
 $('ripple6').classList.remove('static6');
 for(const id of ['drop6','dropExtra6','bubbles6','ripple6','airWitness6'])$(id).toggleAttribute('hidden',true);
}
function play(id,k,duration,wait=0){
 const e=$(id);e.toggleAttribute('hidden',false);
 const a=e.animate(k,{duration,delay:wait,easing:'ease-out',fill:'both'});
 const finish=()=>{
  if(!fx.has(a))return;
  clearTimeout(fx.get(a));fx.delete(a);a.onfinish=null;
  if(id!=='liquid6')e.toggleAttribute('hidden',true);
  a.cancel();
 };
 // A throttled compositor may omit finish. Never leave transient drops
 // covering the flask; the timer is scoped to this animation, not the model.
 fx.set(a,setTimeout(finish,wait+duration+180));a.onfinish=finish;
}
function feedback(event,from,amount){
 effectsStop();
 const x=p.x,y=p.y-TIP_OFFSET;
 // Atmosphere remains distinguishable from liquid without requiring motion or audio.
 if(event==='air'){
  $('airWitness6').setAttribute('transform',`translate(${x} ${y})`);
  $('airWitness6').toggleAttribute('hidden',false);
  stillTimer=setTimeout(effectsStop,540);
  return;
 }
 if(reduced.matches){
  if(event==='bubbles'){
   $('bubbles6').setAttribute('transform',`translate(${x} ${y})`);
   $('bubbles6').toggleAttribute('hidden',false);
  }else if(event==='drop'||event==='lost'){
   $('drop6').setAttribute('fill',shade(from));
   $('drop6').setAttribute('transform',`translate(${x} ${event==='drop'?Math.max(y+4,surface()):Math.min(429,y+48)})`);
   $('drop6').toggleAttribute('hidden',false);
   if(amount===2){
    const b=$('dropExtra6');b.setAttribute('fill',shade(from));b.setAttribute('transform',`translate(${x} ${Math.max(y+4,(event==='drop'?surface():Math.min(429,y+48))-13)})`);b.toggleAttribute('hidden',false);
   }
   if(event==='drop'){
    $('ripple6').setAttribute('cx',x);$('ripple6').setAttribute('cy',surface());
    $('ripple6').classList.add('static6');$('ripple6').toggleAttribute('hidden',false);
   }
  }
  stillTimer=setTimeout(effectsStop,540);
  return;
 }
 // Clear attributes used by a previous reduced-motion witness before re-enabling animation.
 for(const id of ['drop6','dropExtra6','bubbles6'])$(id).removeAttribute('transform');
 if(event==='bubbles'){
  const x=p.x,y=p.y-TIP_OFFSET;
  play('bubbles6',[{transform:`translate(${x}px,${y+2}px)`,opacity:.8},{transform:`translate(${x}px,${y-21}px)`,opacity:0}],420);
 }
 if(event==='draw')play('liquid6',[{transform:'scaleY(.06)',opacity:.42},{transform:'scaleY(1)',opacity:1}],290);
 if(event==='drop'||event==='lost'){
  const x=p.x,y=p.y-TIP_OFFSET;
  const end=event==='drop'?Math.max(y+4,surface()):Math.min(429,y+48);
  $('drop6').setAttribute('fill',shade(from));
  play('drop6',[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x}px,${end}px)`,opacity:.92}],275);
  if(amount===2){$('dropExtra6').setAttribute('fill',shade(from));play('dropExtra6',[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x}px,${end}px)`,opacity:.92}],275,100);}
  if(event==='drop'){
   $('ripple6').setAttribute('cx',x);$('ripple6').setAttribute('cy',surface());
   play('ripple6',[{opacity:0},{opacity:.9,offset:.4},{opacity:0}],380,250);
  }
 }
}
function handle(){
 if(s.won||bulbGesture||drag||assayDrag)return;
 const from=s.contents,amount=M.load(s);
 const q=s.pressed?M.release(s,site()):M.push(s,site());if(q===s)return;s=q;
 const lines={expelled:'空気を押し出した。',bubbles:'先から空気のあわが出た。',draw:'先を液の中に入れたままはなすと、液が'+M.load(s)+'しずく分入った。',air:'先が液の外にあったので、空気が入った。',resetAir:'ゴムが元の形に戻り、空気が入った。',drop:'調合びんに、'+amount+'しずく分入った。',lost:'液が調合びんの外へ出た。'};
 msg(lines[s.event]);if(s.event==='bubbles')window.AquaSound?.('glug');
 if(['draw','drop'].includes(s.event))window.AquaSound?.('drop');
 if(s.event==='draw')window.AquaCompanion?.('inspect');else if(['lost','air'].includes(s.event))window.AquaCompanion?.('surprise');draw();feedback(s.event,from,amount);save();
}
function choose(label){if(s.won||bulbGesture||drag||assayDrag)return;effectsStop();p={...bays[label]};draw();save()}
function button(id,fn){const e=$(id);e.onclick=fn;e.onkeydown=k=>{if(k.key===' '||k.key==='Enter'){k.preventDefault();fn();}}}
for(const label of Object.keys(bays))$(''+label+'6').onclick=()=>choose(label);
button('wellWater',()=>choose('water'));button('wellGold',()=>choose('gold'));button('mixVessel',()=>choose('cup'));
// Commit a touch on the pushbutton itself on pointer-up, without waiting for
// a compatibility click after a preceding SVG drag. Mouse, key and AT clicks work normally.
function bindPress(pressControl,svg=false,activate=handle){
 let pressTouch=null,lastTouch=-Infinity;
pressControl.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.isPrimary)pressTouch={id:e.pointerId,x:e.clientX,y:e.clientY};
 else if(e.isPrimary)lastTouch=-Infinity;
});
pressControl.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){lastTouch=-Infinity;if(svg){e.preventDefault();activate();}}});
pressControl.addEventListener('pointercancel',e=>{if(pressTouch?.id===e.pointerId)pressTouch=null;});
pressControl.addEventListener('pointerup',e=>{
 if(pressTouch?.id!==e.pointerId)return;
 const a=pressTouch;pressTouch=null;
 if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>14)return;
 const box=pressControl.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
 lastTouch=performance.now();activate();
});
pressControl.onclick=e=>{
 // WebKit may send the follow-up as a plain MouseEvent with no touch metadata.
 if(performance.now()-lastTouch<700&&(e.detail!==0||e.clientX!==0||e.clientY!==0||e.pointerType==='touch'))return;
 activate();
};
}
bindPress($('handle6'));
const bulb=$('bulb6'),rubber=$('bulbShape6');
let lastBulbPointer=-Infinity;
function discardBulb(){
 bulbGesture=null;
 delete bulb.dataset.squeeze;
 rubber.style.removeProperty('--rubber-x');rubber.style.removeProperty('--rubber-y');
}
function previewBulb(e,q){
 const dx=e.clientX-q.x,dy=e.clientY-q.y;
 if(!q.moved&&Math.hypot(dx,dy)<6)return;
 q.moved=true;
 const motion=(q.pressed?-dy:dy)/q.k;
 q.squeeze=motion>0&&Math.abs(dx)<Math.abs(dy)*1.22?Math.min(1,motion/49):0;
 const a=q.pressed?1-q.squeeze:q.squeeze;
 bulb.dataset.squeeze='true';
 rubber.style.setProperty('--rubber-x',String(1+a*(s.dose===2?.17:.11)));
 rubber.style.setProperty('--rubber-y',String(1-a*(s.dose===2?.67:.46)));
}
for(const control of [touchBulb,bulb]){
control.addEventListener('pointerdown',e=>{
 if(s.won||drag||bulbGesture||assayDrag||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
 const k=Math.abs(scene.getScreenCTM()?.d)||1;
 bulbGesture={id:e.pointerId,x:e.clientX,y:e.clientY,k,pressed:s.pressed,moved:false,squeeze:0};
 try{control.setPointerCapture(e.pointerId)}catch{}
});
control.addEventListener('pointermove',e=>{if(bulbGesture?.id===e.pointerId)previewBulb(e,bulbGesture)});
for(const t of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(t,e=>{
 const q=bulbGesture;if(q?.id!==e.pointerId)return;
 if(t==='pointerup')previewBulb(e,q);
 discardBulb();
 lastBulbPointer=performance.now();
 if(t==='pointerup'&&(!q.moved||q.squeeze>=.66))handle();
});
control.addEventListener('click',e=>{
 if(performance.now()-lastBulbPointer<700&&(e.detail||e.clientX||e.clientY||e.pointerType==='touch'))return;
 handle();
});
}
bulb.addEventListener('keydown',e=>{
 if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)handle();}
});

function changeDose(){
 if(s.won||drag||bulbGesture||assayDrag)return;
 const q=M.doseMode(s,(s.dose??1)===1?2:1);
 if(q===s){msg('量を変えるときは、スポイトを空にして、ゴムを元の形に戻そう。');return;}
 s=q;window.AquaSound?.('contact');msg('つまみを'+s.dose+'に合わせた。今度は、どこまで液が入るかな？');draw();save();
}
bindPress($('doseCam6'),true,changeDose);bindPress($('doseButton6'),false,changeDose);
function assay(){
 if(s.won||bulbGesture||drag||assayDrag)return;
 const lever=$('assay6'),arm=$('assayArm6');
 if(!reduced.matches){arm.getAnimations().forEach(a=>a.cancel());
  arm.animate([{transform:'translateY(0)'},{transform:'translateY(8px)',offset:.32},{transform:'translateY(0)'}],{duration:270});}

 const prior=s.won;s=M.check(s);
 if(s.won&&!prior){
  $('vaultMechanism6').classList.toggle('unlock6',!reduced.matches);
  window.AquaSound?.('win');
 }
 lever.dataset.reading=s.won?'open':'retry';
 const total=s.water+s.gold;
 msg(s.won?'調合台から光が走り、石の扉が開いた！':
  total===M.recipe.water+M.recipe.gold?'液の高さは目印と合った。光を通すと見本と色がちがう。２種類のしずくの数がちがうみたい。':
  M.assayReading(s).ratio==='match'&&total>M.recipe.water+M.recipe.gold?'しずくの割合は合った。でも、全体の量が多すぎる。':
  s.water>M.recipe.water||s.gold>M.recipe.gold?'多く入れすぎた。びんを空けて試そう。':'まだ必要なしずくがそろっていない。');
 draw();save();
}
const lever6=$('assay6'),arm6=$('assayArm6');
let suppressAssay6=0;
function clearAssay6(){
 assayDrag=null;delete lever6.dataset.pulling;delete lever6.dataset.detent;
 arm6.removeAttribute('transform');
}
function pullAssay6(e){
 if(assayDrag?.id!==e.pointerId)return;
 const a=assayDrag,z=point(e),dx=z.x-a.sx,dy=z.y-a.sy;
 if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>6)a.moved=true;
 const vertical=dy>0&&dy>=Math.abs(dx)*1.15;
 a.engaged=a.moved&&vertical&&dy>=37;
 if(a.moved){
  lever6.dataset.pulling='true';
  lever6.dataset.detent=String(a.engaged);
  arm6.setAttribute('transform',`translate(0 ${vertical?Math.min(27,dy*.66):0})`);
 }
}
lever6.addEventListener('touchstart',e=>{if(!s.won&&e.touches.length===1&&e.cancelable)e.preventDefault();},{passive:false});
lever6.onpointerdown=e=>{
 if(s.won||drag||bulbGesture||assayDrag||!e.isPrimary||e.button!==0)return;
 const a=point(e);e.preventDefault();
 arm6.getAnimations().forEach(anim=>anim.cancel());
 assayDrag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:a.x,sy:a.y,moved:false,engaged:false};
 try{lever6.setPointerCapture(e.pointerId);}catch{}
};
lever6.onpointermove=pullAssay6;
lever6.onpointerup=e=>{
 if(assayDrag?.id!==e.pointerId)return;
 pullAssay6(e);const a=assayDrag,correct=a.engaged||(!a.moved&&lever6.contains(document.elementFromPoint(e.clientX,e.clientY)));
 clearAssay6();suppressAssay6=performance.now()+700;
 if(correct)assay();
};
lever6.onpointercancel=lever6.onlostpointercapture=e=>{
 if(assayDrag?.id===e.pointerId){clearAssay6();suppressAssay6=performance.now()+700;}
};
lever6.onclick=e=>{
 if(performance.now()<suppressAssay6&&(e.detail||e.pointerType||e.clientX||e.clientY))return;
 assay();
};
lever6.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)assay();}
};
$('inspect6').onclick=assay;
let flushTimer6=0,splitTimer6=0,returnTimer6=0;
function clearReturn6(){
 clearTimeout(returnTimer6);returnTimer6=0;
 $('returnPour6').toggleAttribute('hidden',true);
 $('splitJar6').classList.remove('jarLifting6');
}
function clearFlush6(){
 clearReturn6();
 clearTimeout(flushTimer6);flushTimer6=0;clearTimeout(splitTimer6);splitTimer6=0;$('splitStream6').toggleAttribute('hidden',true);
 $('flushFlow6').toggleAttribute('hidden',true);
 delete $('flushTap6').dataset.draining;
}
function rinse6(){
 if(s.won||bulbGesture||drag||assayDrag||s.water+s.gold===0)return;
 clearFlush6();effectsStop();
 const [surfaceTint]=tint(s.water,s.gold),o=$('flushTap6');
 $('flushStream6').setAttribute('stroke',surfaceTint);$('flushPool6').setAttribute('fill',surfaceTint);
 $('flushFlow6').toggleAttribute('hidden',false);o.dataset.draining='true';
 flushTimer6=setTimeout(clearFlush6,610);
 s=M.rinse(s);msg('下のつまみから流して、調合びんを空けた。');window.AquaSound?.('water');draw();save();
 if(document.activeElement===o||document.activeElement===$('rinse6'))lever6.focus({preventScroll:true});
}
function split6(){
 if(bulbGesture||drag||assayDrag||returnTimer6||splitTimer6)return;
 if(M.canReturn(s)){
  const before=s,q=M.returnSplit(s);s=q;effectsStop();
  const tone=tint(before.splitSample.water,before.splitSample.gold)[0],flow=$('returnPour6');
  $('returnJarFill6').setAttribute('fill',tone);$('returnStream6').setAttribute('stroke',tone);
  $('splitJar6').classList.add('jarLifting6');
  flow.toggleAttribute('hidden',false);
  returnTimer6=setTimeout(clearReturn6,590);
  window.AquaSound?.('water');
  const same=before.water*q.gold===before.gold*q.water;
  msg(same?'分けた液を戻すと、水面は上がった。内訳の割合が同じだから、色は同じ。':'受けびんの液を戻した。今のしずくの内訳をもう一度たしかめよう。');
  draw();save();
  if(document.activeElement===$('splitTap6')||document.activeElement===$('splitButton6'))lever6.focus({preventScroll:true});
  return;
 }
 const q=M.split(s);if(q===s)return;s=q;effectsStop();
 const flow=$('splitStream6');flow.setAttribute('stroke',tint(q.water,q.gold)[0]);flow.toggleAttribute('hidden',false);
 clearTimeout(splitTimer6);splitTimer6=setTimeout(()=>{splitTimer6=0;flow.toggleAttribute('hidden',true)},590);

 window.AquaSound?.('water');msg('受けびんに半分を分けた。水面は下がった。色も変わったかな？');draw();save();
 if(document.activeElement===$('splitTap6')||document.activeElement===$('splitButton6'))lever6.focus({preventScroll:true});
}
bindPress($('splitTap6'),true,split6);bindPress($('splitButton6'),false,split6);
bindPress($('flushTap6'),true,rinse6);$('rinse6').onclick=rinse6;
window.AquaReplay.bind($('reset6'),()=>{discardBulb();clearAssay6();clearFlush6();drag=null;effectsStop();s=M.fresh();p={...bays.air};window.AquaCompanion?.('idle',true);msg('スポイトのゴムを押したり、はなしたりしてみよう。');draw();save();});
function point(e){const a=scene.createSVGPoint();a.x=e.clientX;a.y=e.clientY;return a.matrixTransform(scene.getScreenCTM().inverse());}
function startGrip(e){
 if(s.won||drag||bulbGesture||assayDrag||(e.pointerType==='mouse'&&e.button!==0))return;
 e.preventDefault();effectsStop();const q=point(e);
 drag={id:e.pointerId,dx:q.x-p.x,dy:q.y-p.y,old:p};
 try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
}
svgGrip.addEventListener('pointerdown',startGrip);
touchGrip.addEventListener('pointerdown',startGrip);
document.addEventListener('pointermove',e=>{if(e.pointerId===drag?.id){const q=point(e);p=M.position(q.x-drag.dx,q.y-drag.dy)??p;draw();}});
for(const e of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(e,k=>{if(k.pointerId===drag?.id){if(e!=='pointerup')p=drag.old;drag=null;draw();if(e==='pointerup')save();}});
$('grip6').onkeydown=e=>{const keys=Object.keys(bays),v=keys.indexOf(site());if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(keys[(v+(e.key==='ArrowLeft'?3:1))%4]);}};
draw();resizeGrip();scene.dataset.ready='true';
if(window.ResizeObserver)new ResizeObserver(resizeGrip).observe(scene);
else window.addEventListener('resize',resizeGrip);
})();
