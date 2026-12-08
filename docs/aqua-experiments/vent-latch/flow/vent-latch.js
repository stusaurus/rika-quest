(() => {
 'use strict';
 const $=id=>document.getElementById(id), L=window.AquaVentLatch,M=window.AquaUltra, K='rika-quest.aqua.vent-latch.proof.v1';
 const dom=document.querySelector('main'),svg=$('panel'), vessel=$('vessel'),motion=window.AquaVentMotion,reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let s=L.newState(),p=M.sim(M.fresh(),'plain'), measured=false, grip=null,lastBubble=null,cycle=0,fillActive=false,displayed=0;
 try{const recovered=JSON.parse(localStorage.getItem(K));if(L.valid(recovered))s=recovered;}catch{}
 const save=()=>localStorage.setItem(K,JSON.stringify(s));
 function message(t){$('status').textContent=t;}
 function paint(){
  const releasing=s.phase==='release',inTransit=s.phase==='transport',open=s.fit==='open';
  dom.dataset.phase=s.phase;dom.dataset.fit=s.fit;dom.dataset.latched=String(s.latched);dom.dataset.wet=String(p.wet);
  svg.setAttribute('aria-label',releasing?'左にガラス器と給水栓、右に資料庫の扉':'水の中を通って、右側の台までコップを運ぶ');
  $('chamber').toggleAttribute('hidden',!releasing);$('crossing').toggleAttribute('hidden',releasing);
  for(const id of ['plug','tapeFit','open','retry','dock','assist'])$(id).hidden=!inTransit;
  $('inlet').hidden=!releasing||s.latched;
  $('inlet').setAttribute('aria-disabled',String(fillActive));
  $('pierce').hidden=!(releasing&&!fillActive&&s.attempted&&s.fit==='plain');
  $('remove').hidden=!(releasing&&s.latched);
  for(const [i,k] of [['plug','plug'],['tapeFit','tape'],['open','open']])$(i).setAttribute('aria-pressed',String(s.fit===k));
  if(!fillActive)drawRelease(s.latched?L.HEAD:measured?L.inlet(s.fit):0,s.latched?1:0,0,false);
  $('hole').setAttribute('visibility',open?'visible':'hidden');
  vessel.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+p.a+')');
  vessel.setAttribute('visibility',inTransit?'visible':'hidden');
  $('liquid').setAttribute('points',inTransit?p.wetPoly.map(v=>v.join(',')).join(' '):'');
  $('stain').setAttribute('visibility',p.wet?'visible':'hidden');
  $('cork').setAttribute('visibility',s.fit==='plug'?'visible':'hidden');
  $('tape').setAttribute('visibility',s.fit==='tape'?'visible':'hidden');
  $('onDock').setAttribute('visibility',s.phase==='done'?'visible':'hidden');
  $('escape').setAttribute('visibility',inTransit&&lastBubble?.medium==='water'?'visible':'hidden');
  if(lastBubble){$('escape').setAttribute('cx',lastBubble.x);$('escape').setAttribute('cy',lastBubble.y);}
  $('angle').value=String(p.a);$('value').value=p.a+'°';
 }
 function drawRelease(h,gate,flow,air,progress=0){
  displayed=h;
  const rise=h*.90;
  $('level').setAttribute('y',265-rise);$('level').setAttribute('height',rise);
  $('lift').style.transform='translateY('+(-rise)+'px)';
  $('wire').setAttribute('d','M287 '+(243-rise)+'V109H577v'+(25-21*gate));
  $('gateFace').style.transform='translateY('+(-102*gate)+'px)';
  const gripMove=Math.min(1,progress*5);
  const gripReturn=Math.max(0,(progress-.73)/.27);
  const turn=47*(1-(1-gripMove)**3)*(1-gripReturn**2);
  $('feedWheel').setAttribute('transform','rotate('+turn.toFixed(2)+' 87 277)');
  $('feedGlow').setAttribute('stroke-dashoffset',String(27-progress*225));
  $('feedGlow').setAttribute('opacity',String(.53*flow));
  $('outflow').setAttribute('visibility',air&&flow>.08?'visible':'hidden');
  dom.dataset.flow=String(flow>.08);
 }
 const action=ev=>{s=L.step(s,ev,p,M);save();paint();};
 function resetScroll(){p=M.sim(M.fresh(),s.fit);lastBubble=null;delete dom.dataset.leak;paint();}
 $('inlet').onclick=()=>{
  if(fillActive||s.latched||s.phase!=='release')return;
  const initial=displayed,fit=s.fit,target=L.inlet(fit),id=++cycle;
  const finish=()=>{
   if(id!==cycle)return;
   const key=document.activeElement===$('inlet');
   fillActive=false;measured=true;dom.dataset.filling='false';
   action('inlet');if(key&&s.latched)$('remove').focus({preventScroll:true});
   message(s.latched?'浮きが上がって、扉を開けた！　水を抜いてコップを外せそう。':'水を送っても、コップの中の浮きは線に届かない。');
  };
  if(reduced.matches){finish();return;}
  fillActive=true;dom.dataset.filling='true';paint();message('下から水が入ってくる。コップの中の浮きを見よう。');
  const started=performance.now(),duration=fit==='open'?760:520;
  function fill(now){
   if(id!==cycle)return;
   const frame=motion.sample(now-started,duration,initial,target,L.RISE_AT);
   drawRelease(frame.height,frame.gate,frame.flow,fit==='open',Math.min(1,Math.max(0,(now-started)/duration)));
   if(frame.done)finish();else requestAnimationFrame(fill);
  }
  requestAnimationFrame(fill);
 };
 $('pierce').onclick=()=>{const key=document.activeElement===$('pierce');measured=false;action('pierce');if(key)$('inlet').focus({preventScroll:true});message('上に小さな穴ができた。下の給水栓で、もう一度試せる。');};
 $('remove').onclick=()=>{action('remove');resetScroll();message('さっき扉を開けたコップに古文書を入れた。向こう岸の台までぬらさず運ぼう。');vessel.focus();};
 for(const [id,fit] of [['plug','plug'],['tapeFit','tape'],['open','open']])$(id).onclick=()=>{
  if(p.y>161){message('水から引き上げて、上の穴を直そう。');return;}
  action(fit);message(fit==='open'?'上の穴が開いた。':'上の穴をふさいだ。');};
 $('retry').onclick=()=>{resetScroll();message('新しい古文書を入れた。コップの道具はそのまま。');vessel.focus();};
 $('dock').onclick=()=>{action('dock');message(s.phase==='done'?'古文書は乾いたまま、向こう岸に届いた！':p.wet?'この紙はぬれた。入れ直して試せる。':'まだ置けない。向こう岸の目印へ、コップをまっすぐ運ぼう。');};
 $('reset').onclick=()=>{cycle++;fillActive=false;dom.dataset.filling='false';measured=false;action('reset');resetScroll();message('扉が閉じている。水の管はコップの下からつながっている。');$('inlet').focus();};
 // A touch-up just after dragging may not dispatch a compatibility click.
 // Respond to deliberate touch taps and drop the single duplicate if it does.
 let touchActivation=null;
 document.addEventListener('click',e=>{
  if(!touchActivation||e.detail===0)return;
  if(performance.now()-touchActivation.t<600&&Math.hypot(e.clientX-touchActivation.x,e.clientY-touchActivation.y)<20){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 for(const b of document.querySelectorAll('#actions button,.target,#reset,#assist summary')){
  let finger=null,handledAt=-Infinity;
  const summary=b.tagName==='SUMMARY';
  const trigger=summary?()=>{$('assist').open=!$('assist').open;}:b.onclick;b.onclick=null;
  b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.isPrimary)finger={id:e.pointerId,x:e.clientX,y:e.clientY};});
  b.addEventListener('pointercancel',()=>{finger=null;});
  b.addEventListener('pointerup',e=>{
   const f=finger;finger=null;
   if(e.pointerType!=='touch'||f?.id!==e.pointerId||Math.hypot(e.clientX-f.x,e.clientY-f.y)>12||b.disabled)return;
   handledAt=performance.now();touchActivation={x:e.clientX,y:e.clientY,t:handledAt};e.preventDefault();trigger();
  });
  b.addEventListener('click',e=>{
   if(summary)e.preventDefault();
   if(e.detail!==0&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)&&performance.now()-handledAt<600)return;
   trigger();
  });
 }
 const pt=e=>{const v=svg.createSVGPoint();v.x=e.clientX;v.y=e.clientY;return v.matrixTransform(svg.getScreenCTM().inverse());};
 function move(x,y,a){
  if(s.phase!=='transport')return;
  const next=M.traverse(p,{x:Math.max(65,Math.min(685,x)),y:Math.max(85,Math.min(333,y)),a},s.fit,false);
  if(next.escapeSample)lastBubble=next.escapeSample;
  if(next.blocked&&!p.blocked&&!next.wet)message('石の壁で止まった。下の水路なら向こうへ続いている。');
  if(next.wet&&!p.wet){
   dom.dataset.leak=lastBubble?.port??'unknown';
   message(lastBubble?.port==='top'?'上の穴から空気が出て、紙がぬれた。':lastBubble?.port==='rim'?'かたむけると、下のふちから空気が出て、紙がぬれた。':'水が紙に届いた。');
  }
  p=next;paint();
 }
 vessel.onpointerdown=e=>{if(s.phase!=='transport'||e.button!==0||grip)return;e.preventDefault();const q=pt(e);grip={id:e.pointerId,dx:q.x-p.x,dy:q.y-p.y};vessel.setPointerCapture(e.pointerId);};
 vessel.onpointermove=e=>{if(e.pointerId!==grip?.id)return;const q=pt(e);move(q.x-grip.dx,q.y-grip.dy,p.a);};
 for(const name of ['pointerup','pointercancel','lostpointercapture'])vessel.addEventListener(name,e=>{if(e.pointerId===grip?.id)grip=null;});
 vessel.onkeydown=e=>{const d={ArrowUp:[0,-12],ArrowDown:[0,12],ArrowLeft:[-12,0],ArrowRight:[12,0]}[e.key];if(!d)return;e.preventDefault();move(p.x+d[0],p.y+d[1],p.a);};
 $('angle').oninput=()=>move(p.x,p.y,Number($('angle').value));
 if(s.phase==='transport'){resetScroll();message('浮きで開けた扉はそのまま。古文書を向こう岸へ運ぼう。');}
 else if(s.phase==='done'){resetScroll();message('古文書は乾いたまま、向こう岸に届いた！');}
 else if(s.latched){message('浮きで開けた扉はそのまま。同じコップを外せそう。');}
 paint();
})();
