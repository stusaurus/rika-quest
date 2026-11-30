(()=>{
 'use strict';
 const $=x=>document.getElementById(x),M=AquaLift,K='rika-quest.aqua.stage-3.v1';
 let fluid='air',latched=true,requested=0,obs={air:false,water:false},win=false,drag=null;
 function save(){try{localStorage.setItem(K,JSON.stringify({fluid,latched,requested,obs,win}))}catch{}}
 function restore(){try{
  const v=JSON.parse(localStorage.getItem(K));if(!v||!['air','water'].includes(v.fluid)||typeof v.latched!=='boolean')return;
  fluid=v.fluid;latched=v.latched;requested=M.clamp(Number.isFinite(v.requested)?v.requested:0,0,M.STOP);
  obs={air:v.obs?.air===true,water:v.obs?.water===true};win=v.win===true&&obs.air&&obs.water;
 }catch{}}
 function sample(){
  const r=M.inspect({material:fluid,requested,latched});
  if(latched&&requested>=M.STOP*.85)obs[fluid]=true;
  if(r.goal&&obs.air&&obs.water)win=true;
  return r;
 }
 function draw(r=M.inspect({material:fluid,requested,latched})){
  const tint=fluid==='water'?'#399ec4':'#b2c9b0';
  $('pushArt').setAttribute('transform',`translate(0 ${r.input*1.45})`);
  $('inputMedium').setAttribute('fill',tint);$('inputMedium').setAttribute('y',String(245+r.input*1.45));$('inputMedium').setAttribute('height',String(123-r.input*1.45));
  $('outputMedium').setAttribute('fill',tint);$('outputMedium').setAttribute('y',String(311-r.output*.85));$('outputMedium').setAttribute('height',String(58+r.output*.85));
  $('conduit').setAttribute('stroke',tint);
  $('liftPlatform').setAttribute('transform',`translate(0 ${-r.output*.85})`);
  $('latchBar').setAttribute('d',latched?'M780 340L822 316':'M780 340L817 360');
  const b=$('latched');b.setAttribute('aria-pressed',String(latched));b.textContent=latched?'止め金：かけている':'止め金：はずしている';
  for(const e of document.querySelectorAll('[data-medium]'))e.setAttribute('aria-pressed',String(e.dataset.medium===fluid));
  $('liftPush').textContent=requested?'ピストンをもどす':'ピストンを押す';
  $('liftState').dataset.output=String(r.output);
  $('liftState').textContent=latched?'止め金で台は止まっている':r.goal?'台が上の足場に届いた':r.output>0?'台は少しだけ上がった':'台は下にある';
  $('liftHint').textContent=!obs.air||!obs.water?'止め金で台が動かないようにして、同じ押し方で空気と水を試そう。':latched?'空気の方がよくちぢんだ。止め金を外して、どちらで台が高く上がるか試そう。':win?'上の通路に着いた。空気と水の試し方は、あとから変えられるよ。':'止め金を外したよ。押した分が液体のちぢみにあまり使われない方を試そう。';
  $('airWitness').textContent=obs.air?'大きく押しこめた':'まだ観察していない';
  $('waterWitness').textContent=obs.water?'ほんの少ししか押しこめなかった':'まだ観察していない';
  $('liftSeal').textContent=win?'✓':'Ⅲ';$('liftWin').hidden=!win;
 }
 function setRequest(v,commit){requested=M.clamp(v,0,M.STOP);draw(commit?sample():undefined);if(commit)save()}
 const toggle=()=>setRequest(requested?0:M.STOP,true);
 function latch(){latched=!latched;setRequest(0,true)}
 const p=$('pusher'),svg=$('liftScene');
 const yOf=e=>{const q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;return q.matrixTransform(svg.getScreenCTM().inverse()).y;};
 p.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;e.preventDefault();drag={id:e.pointerId,y:yOf(e),request:requested,moved:false};p.setPointerCapture(e.pointerId)});
 p.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const delta=yOf(e)-drag.y;drag.moved||=Math.abs(delta)>5;if(drag.moved)setRequest(drag.request+delta/1.45,false)});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])p.addEventListener(ev,e=>{
  if(drag?.id!==e.pointerId)return;const d=drag;drag=null;
  if(ev==='pointerup'){if(d.moved)setRequest(requested,true);else toggle();}else setRequest(d.request,false);
 });
 p.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Enter'||e.key===' '){
  e.preventDefault();if(e.key==='ArrowDown')setRequest(M.STOP,true);else if(e.key==='ArrowUp')setRequest(0,true);else toggle();
 }};
 $('latchedControl').onclick=latch;$('latchedControl').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();latch()}};
 for(const b of document.querySelectorAll('[data-medium]'))b.onclick=()=>{fluid=b.dataset.medium;setRequest(0,true)};
 $('latched').onclick=latch;$('liftPush').onclick=toggle;
 $('liftReset').onclick=()=>{fluid='air';latched=true;obs={air:false,water:false};win=false;requested=0;drag=null;draw();try{localStorage.removeItem(K)}catch{}};
 restore();draw();
})();
