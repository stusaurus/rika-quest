(() => {
'use strict';
const M=window.AquaShaft,$=id=>document.getElementById(id),stage=$('shaft'),plunger=$('shaftPlunger'),pin=$('shaftPin'),K='rika-quest.aqua.ultra3.v1';
const clean=()=>({material:'air',locked:true,linked:true,notes:[],readings:[],won:false});
let s=clean(),input=0,drag=null,reboundFrame=0;
const cancelRebound=()=>{if(reboundFrame){window.cancelAnimationFrame(reboundFrame);reboundFrame=0;}};
try{const v=JSON.parse(localStorage.getItem(K));if(v&&['air','water'].includes(v.material)&&Array.isArray(v.readings)&&Array.isArray(v.notes))s=v;}catch{}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{}};
const add=key=>{if(!s.notes.includes(key))s.notes.push(key)};
const say=t=>$('observe').textContent=t;
const lines={air:'空気は、押すと体積が小さくなった。',water:'同じように力をかけても、水の体積はほとんど変わらない。',pair:'同じ力でくらべると、空気と水のちぢみ方はちがった。',relay:'ほとんどちぢまない水は、押した力をかごまで伝えた。'};
function render(){
 const scale=s.locked||!s.linked?0:M.drive(s.material,input*M.STROKE,s).out;
 const test=s.locked&&s.linked?M.atForce(s.material,input):null;
 const moved=test?test.compressed:input*M.STROKE;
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
 $('shaftCage').setAttribute('transform',`translate(0 ${-shift})`);
 for(const id of ['shaftRam','shaftRamGlint'])$(id).setAttribute('y1',373-shift);
 const chain=s.linked?'M255 357H307Q335 357 335 382V413H471V374':'M255 357h50m22 1q8 8 8 24v31h136v-39';
 for(const i of ['circuit','circuitCore'])$(i).setAttribute('d',chain);
 $('circuitCore').setAttribute('stroke',s.material==='water'&&s.linked?'#568e95':'#ac8251');
 const forceTrace=$('shaftForceTrace');
 forceTrace.setAttribute('d',scale>0&&s.linked?chain:'');
 forceTrace.setAttribute('opacity',String(scale>0?Math.min(.86,.25+scale/90):0));
 pin.classList.toggle('off',!s.locked);pin.setAttribute('aria-pressed',String(s.locked));
 $('pin').textContent=s.locked?'止め金をはずす':'止め金をかける';$('pin').setAttribute('aria-pressed',String(s.locked));
 $('shaftCoupler').setAttribute('aria-pressed',String(s.linked));$('shaftCoupler').setAttribute('aria-label',s.linked?'管をはずす':'管をつなぐ');
 $('couple').textContent=s.linked?'管をはずす':'管をつなぐ';$('couple').setAttribute('aria-pressed',String(s.linked));
 for(const i of ['air','water'])$(i).setAttribute('aria-pressed',String(s.material===i));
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
 $('sameForce').hidden=!pair;
 if(pair){
  $('sameDetent').textContent='力の目盛り '+Math.round(pair.force*100)+' でくらべた';
  for(const k of ['air','water']){
   const remaining=pair[k].remaining/M.STROKE;
   $(k+'Remaining').style.setProperty('--held',(100*remaining)+'%');
   $(k+'Remaining').dataset.ratio=String(remaining);
  }
 }
 $('readings').hidden=!s.notes.length;
 $('readings').replaceChildren(...s.notes.map(q=>{const l=document.createElement('li');l.textContent=lines[q];return l}));
 $('shaftPassed').hidden=!s.won;
 $('liftExit').setAttribute('aria-hidden',String(!s.won));
 $('liftExit').setAttribute('tabindex',s.won?'0':'-1');document.documentElement.dataset.shaftOpen=String(s.won);
 $('seal').setAttribute('aria-label',s.won?'上の階の扉が開きました':'上の階の扉は閉じています');
}
function sample(){
 if(input<.5||s.won)return;
 window.AquaSound?.('pressure');
 if(!s.linked){say('管がはずれていて、かごには力が届かない。');return;}
 if(s.locked){
  const q=M.atForce(s.material,input);
  s.readings=[...s.readings.filter(v=>v.medium!==s.material||Math.abs(v.force-q.force)>.04),{medium:s.material,force:q.force}].slice(-12);
  add(s.material);
  if(M.paired(s.readings)){add('pair');say('同じ力でくらべられた。今度は止め金をはずしてみよう。');}
  else say('同じ強さで、もう一方も押してくらべよう。');
 }else{
  const q=M.drive(s.material,input*M.STROKE,s);
  if(q.gate&&M.paired(s.readings)){add('relay');s.won=true;window.AquaSound?.('win');say('かごが上の階に届いた！');}
  else if(q.gate)say('上まで動いた！ 止め金をもう一度かけ、同じ力で空気と水をくらべよう。');
  else say(q.out>0?'かごは動いたけれど、上の階には届かない。':'かごが動かない。押し棒の中をよく見てみよう。');
 }
 save();
}
function act(v,ended){cancelRebound();input=ended&&s.locked&&s.linked?M.detent(v):M.clamp(v,0,1);if(ended)sample();render();}
function medium(key){if(s.won)return;cancelRebound();s.material=key;input=0;say((key==='air'?'空気':'水')+'を入れた。');save();render();}
for(const k of ['air','water'])$(k).onclick=()=>medium(k);
function latch(){if(s.won)return;cancelRebound();s.locked=!s.locked;input=0;say(s.locked?'止め金でかごを固定した。':'止め金がはずれた。');save();render();}
pin.onclick=latch;$('pin').onclick=latch;
pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();latch();}};
function toggleTube(){if(s.won)return;cancelRebound();s.linked=!s.linked;input=0;say(s.linked?'管がつながった。':'管をはずした。');save();render();}
$('couple').onclick=$('shaftCoupler').onclick=toggleTube;
$('shaftCoupler').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleTube();}};
$('press').onclick=()=>act(1,true);
function release(){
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
function point(e){const p=stage.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(stage.getScreenCTM().inverse());}
stage.addEventListener('pointerdown',e=>{
 if(drag||(e.pointerType==='mouse'&&e.button!==0))return;
 const q=point(e),localY=q.y-(s.locked&&s.linked?M.atForce(s.material,input).compressed:input*M.STROKE);
 if(!e.target.closest('#shaftPlunger')&&(q.x<158||q.x>280||localY<137||localY>224))return;
 e.preventDefault();cancelRebound();drag={id:e.pointerId,y:q.y,v:input};
 try{stage.setPointerCapture(e.pointerId);}catch{}
});
document.addEventListener('pointermove',e=>{if(e.pointerId===drag?.id)act(drag.v+(point(e).y-drag.y)/68,false);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,e=>{
 if(e.pointerId!==drag?.id)return;const q=drag;drag=null;if(name==='pointerup')act(input,true);
 else if(name==='pointercancel')act(q.v,false);
});
plunger.onkeydown=e=>{
 if(e.key==='Home'){e.preventDefault();release();return;}
 const n={ArrowDown:input+.17,ArrowUp:input-.17,End:1,Home:0,Enter:input}[e.key];
 if(n!==undefined){e.preventDefault();act(n,true);}
};
window.AquaReplay.bind($('shaftReset'),()=>{cancelRebound();s=clean();input=0;say('中身をえらび、押し棒を下へ動かそう。');save();render();});
render();
stage.dataset.ready='true';
})();
