(()=>{
 'use strict';
 const $=n=>document.getElementById(n),M=AquaDrain,K='rika-quest.aqua.stage-5.v1',svg=$('reservoir'),pref=matchMedia('(prefers-reduced-motion: reduce)');
 let state={...M.INITIAL},drain=false,vent='cap',connected=false,grab=null,timer=null,flow=false,leak=false,note='';
 const point=([x,y])=>`translate(${x} ${y})`;
 const hoseOff=[509,360],hoseOn=[604,359],capAt={cap:[296,61],upper:[372,63],lower:[496,266]};
 function save(){try{localStorage.setItem(K,JSON.stringify({state,vent,connected,drain}))}catch{}}
 function load(){try{
  const q=JSON.parse(localStorage.getItem(K)||'null');if(!M.valid(q?.state))return;
  state=q.state;vent=['cap','upper','lower'].includes(q.vent)?q.vent:'cap';connected=q.connected===true;drain=q.drain===true;
 }catch{}}
 const work=()=>M.update(state,{vent,drain,connected});
 function pathHose(p){const path=`M382 354Q454 373 ${p[0]} ${p[1]}`;$('hose5').setAttribute('d',path);$('hose5back').setAttribute('d',path);$('hoseTip5').setAttribute('transform',point(p))}
 function show(){
  const line=307-state.tank/M.MAX*164,signal=$('waterInfo5'),goal=M.able(state);
  $('tank5').setAttribute('y',String(line));$('tank5').setAttribute('height',String(307-line));$('surf5').setAttribute('d',state.tank?`M140 ${line}h279`:'');
  $('cap5').setAttribute('transform',point(capAt[vent]));$('upperSeal5').setAttribute('visibility',vent==='lower'?'visible':'hidden');pathHose(connected?hoseOn:hoseOff);
  $('valveBar5').setAttribute('transform',drain?'rotate(90 0 0)':'');
  $('airArrow5').setAttribute('opacity',vent==='upper'&&state.tank>0?'1':'0');
  const a=connected?hoseOn:hoseOff;$('stream5').setAttribute('d',`M${a[0]} ${a[1]}q18 15 8 ${connected?32:47}`);
  $('stream5').setAttribute('opacity',flow?'1':'0');$('stream5').classList.toggle('running',flow);
  $('overflow5').setAttribute('opacity',leak?'1':'0');$('overflow5').classList.toggle('running',leak);
  const height=state.basin*23/M.MAX;$('basin5').setAttribute('height',height);$('basin5').setAttribute('y',401-height);
  $('wheel5').setAttribute('transform',`translate(731 315) rotate(${pref.matches?0:state.basin*12})`);
  signal.dataset.tank=state.tank;signal.dataset.basin=state.basin;signal.dataset.spill=state.sideSpill;
  signal.textContent=goal?'水が水車に届いた':state.tank===M.MAX?'貯水そうは満水':state.tank===0?'貯水そうは空になった':'貯水そうの水が少し減った';
  $('ventUpper').textContent=vent==='upper'?'上の穴を閉める':'上の穴を開ける';
  $('drain5').textContent=drain?'水の出口を閉める':'水を出す';
  for(const [n,v] of [['ventUpper',vent==='upper'],['ventLower',vent==='lower'],['attach5',connected],['drain5',drain]])$(n).setAttribute('aria-pressed',String(v));
  $('attach5').textContent=connected?'ホースをはずす':'ホースをつなぐ';
  $('drainSeal').textContent=goal?'✓':'Ⅴ';$('waterWin').hidden=!goal;
  $('drainHint').textContent=note||(goal?'水の出口とは別に、空気が入る道が必要だったね。':vent==='upper'?'上の穴は、水面より上で空気につながっている。':'出口から受け皿に水を送ってみよう。');
 }
 function plan(){
  if(timer!==null)return;
  const n=work();if(n.tank===state.tank&&!flow&&!leak)return;
  timer=setTimeout(()=>{
   timer=null;const action=M.transfer(state,{vent,drain});
   state=work();leak=action.spill>0;flow=action.amount>0;
   if(state.tank===0&&!M.able(state))note='受け皿に水が足りない。水を入れ直して比べてみよう。';
   else if(M.able(state))note='';
   else if(vent==='lower'&&leak)note='水の中にある横の穴から、水がもれている。空気は上から入れられるかな？';
   else if(drainStalled())note='はじめは少し出たけれど、流れが止まった。空気はどこから入れるかな？';
   else if(flow&&!connected)note='ホースが受け皿についていない。水が別の所へ流れている。';
   else if(flow&&vent==='upper')note='上から空気が入り、下の出口から水が続けて流れた。';
   show();save();plan();
  },255);
 }
 function drainStalled(){return drain&&vent==='cap'&&state.tank>0&&!flow&&!leak;}
 function configure(){
  if(timer!==null)clearTimeout(timer);timer=null;flow=leak=false;
  note=drainStalled()&&state.airAllowance===0?'流れが止まった。空気はどこから入れるかな？':'';show();save();plan();
 }
 function flipVent(where){if(M.able(state))return;vent=vent===where?'cap':where;configure()}
 function attach(){if(M.able(state))return;connected=!connected;configure()}
 function valve(){if(M.able(state))return;drain=!drain;configure()}
 $('ventUpper').onclick=()=>flipVent('upper');$('ventLower').onclick=()=>flipVent('lower');$('attach5').onclick=attach;$('drain5').onclick=valve;
 $('valve5').onclick=valve;
 function keyAction(id,action){$(id).onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action()}}}
 keyAction('valve5',valve);keyAction('cap5',()=>flipVent('upper'));keyAction('hoseTip5',attach);
 function coord(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
 function drag(id,kind){
  const el=$(id);
  el.addEventListener('pointerdown',e=>{if(e.button!==0||grab||M.able(state))return;e.preventDefault();const p=coord(e);grab={id:e.pointerId,x:p.x,y:p.y,moved:false};el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{
   if(grab?.id!==e.pointerId)return;const p=coord(e);grab.moved ||= Math.hypot(p.x-grab.x,p.y-grab.y)>9;if(!grab.moved)return;
   if(kind==='cap')el.setAttribute('transform',point([p.x,p.y]));else pathHose([p.x,p.y]);
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{
   if(grab?.id!==e.pointerId)return;const g=grab;grab=null;
   if(ev!=='pointerup'){show();return}
   if(!g.moved){if(kind==='cap')flipVent('upper');else attach();return}
   const p=coord(e);
   if(kind==='cap'){
    if(Math.hypot(p.x-296,p.y-61)<=33)vent='cap';else if(Math.hypot(p.x-457,p.y-266)<=34)vent='lower';else vent='upper';
   }else if(Math.hypot(p.x-hoseOn[0],p.y-hoseOn[1])<=44)connected=true;
   else if(Math.hypot(p.x-hoseOff[0],p.y-hoseOff[1])<=44)connected=false;
   configure();
  });
 }
 $('reset5').onclick=()=>{state={...M.INITIAL};drain=false;vent='cap';connected=false;grab=null;configure();try{localStorage.removeItem(K)}catch{}};
 drag('cap5','cap');drag('hoseTip5','hose');
 load();show();plan();
})();
