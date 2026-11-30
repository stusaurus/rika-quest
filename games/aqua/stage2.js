(() => {
 'use strict';
 const $=x=>document.getElementById(x),scene=$('stageScene'),M=AquaStage2;
 const KEY='rika-quest.aqua.stage-2.v1',S='http://www.w3.org/2000/svg',REDUCE=matchMedia('(prefers-reduced-motion: reduce)');
 const START={x:426,y:326};
 const PUSH=205,PULL=122;
 const floatLift=()=>Math.min(10,shownAir/M.CAP*10);
 let tip={...START},air={...M.INIT},piston={...M.HANDLE},capture=null,status='',sparks=[],shownAir=0,lastFrame=performance.now();
 function store(){try{localStorage.setItem(KEY,JSON.stringify({tip,air,piston}))}catch{}}
 function load(){
  try{
   const v=JSON.parse(localStorage.getItem(KEY)||'null');
   if(!v||!v.air||!v.tip||!v.piston)return;
   const a=v.air;
   if(!['air','water','strokes','spill','vented'].every(k=>Number.isSafeInteger(a[k])&&a[k]>=0)||a.air+a.water!==M.CAP)return;
   if(Number.isFinite(v.tip.x)&&Number.isFinite(v.tip.y))tip={x:v.tip.x,y:v.tip.y};
   constrainTip();air={air:a.air,water:a.water,spill:a.spill,vented:a.vented,strokes:a.strokes};
   if(Number.isFinite(v.piston.travel)&&typeof v.piston.primed==='boolean')piston={travel:M.clamp(v.piston.travel,0,1),primed:v.piston.primed};
  }catch{}
 }
 function constrainTip(){
  tip.x=M.clamp(tip.x,345,789);tip.y=M.clamp(tip.y,170,389);
  if(tip.y>=223&&tip.y<347&&tip.x>530&&tip.x<669){
   const near=[tip.x-530,669-tip.x,347-tip.y,tip.y-222];
   const side=near.indexOf(Math.min(...near));
   if(side===0)tip.x=530;else if(side===1)tip.x=669;else if(side===2)tip.y=347;else tip.y=222;
  }
 }
 function render(){
  const y=PUSH-(PUSH-PULL)*piston.travel;
  $('shaft').setAttribute('d',`M209 198V${y}`);
  $('piston').setAttribute('transform',`translate(0 ${y})`);
  $('hoseTip').setAttribute('transform',`translate(${tip.x} ${tip.y})`);
  const d=`M319 309C368 301 355 ${Math.min(382,tip.y+54)} ${tip.x-7} ${tip.y+2}`;
  $('hosePath').setAttribute('d',d);$('hoseBack').setAttribute('d',d);
  waterPaint();
  $('airMeter').style.width=(air.air/M.CAP*100)+'%';
  const vessel=$('vesselState');
  vessel.dataset.air=String(air.air);vessel.textContent=air.air===0?'水でいっぱい':air.air===M.CAP?'空気でいっぱい':'空気が集まり、水がへった';
  $('pumpPress').textContent=piston.primed?'ポンプをおす':'ポンプをひく';
  const ready=air.air===M.CAP;
  $('passed').hidden=!ready;$('stageSeal').textContent=ready?'✓':'Ⅱ';$('stageSeal').setAttribute('aria-label',ready?'水門が開きました':'水門は閉まっています');
  $('gateLeaf').style.transform=ready?'translateY(-126px)':'';
  $('gateCounter').style.transform=`translateY(${air.air/M.CAP*30}px) rotate(${air.air/M.CAP*70}deg)`;
  $('clue').textContent=status||(ready?'コップを満たした。もう一度押すと、余った空気が口から出る。':air.air>0?'あわがコップに集まり、水が押し出された。もう一度ポンプを動かそう。':'ホースの先を動かし、ポンプをひいてから押してみよう。');
 }
 function waterPaint(){
  const line=224+shownAir/M.CAP*115, up=floatLift();
  $('liftCup').setAttribute('transform',`translate(0 ${-up})`);
  $('gateRope').setAttribute('d',`M599 ${221-up}V199q0-12 13-12h178q17 0 17 16v${28+up*2}`);
  $('gateRopeShadow').setAttribute('d',$('gateRope').getAttribute('d'));
  $('cupWater2').setAttribute('y',String(line));$('cupWater2').setAttribute('height',String(Math.max(0,338-line)));
  $('cupLevel2').setAttribute('d',line>224&&line<337?`M541 ${line}h116`:'');
 }
 function bubble(x,y,i,kind){
  const n=document.createElementNS(S,'circle');n.setAttribute('r',String(3+(i%3)*1.25));n.setAttribute('fill','#d9fff049');n.setAttribute('stroke','#d9fff1');n.setAttribute('stroke-width','1.4');
  n.setAttribute('cx',String(x));n.setAttribute('cy',String(y));$('effects2').append(n);
  sparks.push({n,x,y,i,kind,t:performance.now()+i*52});
 }
 function release(amount){
  if(!amount)return;
  const old=air, x=tip.x+13,y=tip.y-9;
  air=M.stroke(air,{tipX:x,tipY:y,linked:true,upright:true,inletAbove:true},amount);
  const took=air.air>old.air,over=air.vented>old.vented;
  if(y>211&&!REDUCE.matches){
   const bx=over&&!took?659:x;
   for(let i=0;i<(took?6:4);i++)bubble(bx+(i%3)*4,y,i,took?'caught':over?'overflow':'spill');
  }
  if(took)status=air.air===M.CAP?'空気でいっぱい。浮かんだコップが縄を引いて、水門が開いた！':'あわがコップの中に入った！ 空気に押されて水がへった。';
  else if(over)status='もう空気でいっぱい。入りきらない空気は、下の口から外へ出る。';
  else status=y<=211?'空気は水の外へ出た。ホースの先を、水の中に入れてみよう。':'あわがコップの外を通った。ホースの先をコップの口の下にずらしてみよう。';
 }
 function pistonTo(f,end){const r=M.plunger(piston,f,end);piston=r.state;release(r.release);render();if(end)store()}
 function toggle(){pistonTo(piston.primed?0:1,true)}
 function local(e){const p=scene.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(scene.getScreenCTM().inverse());}
 function attach(id,kind){
  const g=$(id);
  g.addEventListener('pointerdown',e=>{
   if(e.button!==0||capture)return;
   e.preventDefault();const p=local(e);
   capture={id:e.pointerId,startX:p.x,startY:p.y,tip:{...tip},piston:{...piston},moved:false};
   g.setPointerCapture(e.pointerId);
  });
  g.addEventListener('pointermove',e=>{
   if(capture?.id!==e.pointerId)return;
   const lo=local(e);
   capture.moved ||= Math.hypot(lo.x-capture.startX,lo.y-capture.startY)>6;
   if(!capture.moved)return;
   if(kind==='pump'){pistonTo(capture.piston.travel+(capture.startY-lo.y)/(PUSH-PULL),false);}
   else{
    tip={x:capture.tip.x+lo.x-capture.startX,y:capture.tip.y+lo.y-capture.startY};
    constrainTip();render();
   }
  });
  function finish(e){
   if(capture?.id!==e.pointerId)return;
   const a=capture;capture=null;
   if(e.type==='pointerup'){
    if(kind==='pump'){
     if(a.moved) pistonTo(piston.travel,true);else toggle();
    }else{render();store();}
   }else{piston={...a.piston};tip={...a.tip};render();}
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])g.addEventListener(ev,finish);
 }
 function step(k){
  const v={left:[-20,0],right:[20,0],up:[0,-12],down:[0,12]}[k];
  if(!v)return;tip={x:tip.x+v[0],y:tip.y+v[1]};constrainTip();render();store();
 }
 document.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>step(b.dataset.move));
 $('pumpPress').onclick=toggle;
 $('hoseTip').onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();step(e.key.slice(5).toLowerCase());}};
 $('pumpHandle').onkeydown=e=>{
  if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){
   e.preventDefault();if(e.key==='ArrowUp')pistonTo(1,true);else if(e.key==='ArrowDown')pistonTo(0,true);else toggle();
  }
 };
 $('stageReset').onclick=()=>{
  tip={...START};air={...M.INIT};piston={...M.HANDLE};capture=null;status='';shownAir=0;
  sparks.forEach(x=>x.n.remove());sparks=[];render();try{localStorage.removeItem(KEY);}catch{}
 };
 attach('hoseTip','hose');attach('pumpHandle','pump');
 function tick(t){
  const dt=Math.max(0,Math.min(.06,(t-lastFrame)/1000));lastFrame=t;
  if(shownAir!==air.air){
   shownAir=REDUCE.matches?air.air:shownAir+(air.air-shownAir)*Math.min(1,dt*9);
   if(Math.abs(air.air-shownAir)<.05)shownAir=air.air;waterPaint();
  }
  sparks=sparks.filter(b=>{
   const dt=(t-b.t)/1000;
   const top=b.kind==='caught'?Math.min(337,224+shownAir/M.CAP*115)-floatLift():212;
   if(dt>1.22||b.y-Math.max(0,dt)*107<top){b.n.remove();return false;}
   b.n.setAttribute('cy',String(b.y-Math.max(0,dt)*107));b.n.setAttribute('cx',String(b.x+Math.sin(dt*9)*3));
   b.n.setAttribute('opacity',dt<0?'0':String(Math.max(0,1-dt*.64)));
   return true;
  });
  requestAnimationFrame(tick);
 }
 load();shownAir=air.air;render();requestAnimationFrame(tick);
})();
