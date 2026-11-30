(()=>{
 'use strict';
 const $=n=>document.getElementById(n),R=AquaRelay,K='rika-quest.aqua.stage-4.v1',REDUCE=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=$('signalScene'),ram=$('ram4');
 let compress=0,aim=0,near=false,far=false,trial=null,flash=null,note='',grab=null,raf=0;
 function store(){try{localStorage.setItem(K,JSON.stringify({compress,aim,near,far}))}catch{}}
 function read(){try{
  const x=JSON.parse(localStorage.getItem(K));if(!x)return;
  compress=Number.isInteger(x.compress)&&x.compress>=0&&x.compress<=7?x.compress:0;aim=R.directions.includes(x.aim)?x.aim:0;
  near=x.near===true;far=near&&x.far===true;
 }catch{}}
 function show(){
  const left=69+compress*12;
  $('airChamber4').setAttribute('x',String(left));$('airChamber4').setAttribute('width',String(184-left));
  $('ramArt4').setAttribute('transform',`translate(${compress*12} 0)`);ram.setAttribute('aria-valuenow',String(compress));$('force4').value=compress;
  for(const b of document.querySelectorAll('[data-aim]'))b.setAttribute('aria-pressed',String(+b.dataset.aim===aim));
  for(const [i,n] of [[-1,'trackLow'],[0,'trackEven'],[1,'trackHigh']])$(n).classList.toggle('active',i===aim);
  $('nearSignal').dataset.lit=String(near);$('farSignal').dataset.lit=String(far);$('windGate').dataset.open=String(far);
  $('relayRecord').dataset.near=String(near);$('relayRecord').dataset.far=String(far);
  $('relayRecord').textContent='近く：'+(near?'点灯':'まだ')+' ／ 遠く：'+(far?'点灯':'まだ');
  $('windSeal').textContent=far?'✓':'Ⅳ';$('relayWin').hidden=!far;
  $('release4').disabled=!!trial||far;
  $('relayHint').textContent=note||(far?'両方を試せた。押しこみを変えると、しるしがとどく場所が変わったね。':near?'遠くのスイッチは少し高い。次は、向きと押しこみを変えてみよう。':'まず近くのスイッチ。空気室の押しこみと、しるしを送る向きを変えてみよう。');
 }
 function mark(v){if(trial)return;compress=Math.min(7,Math.max(0,Math.round(v)));note='';show();store();}
 function setAim(v){if(trial||!R.directions.includes(v))return;aim=v;note='';show();store();}
 function land(x){
  const result=x.result;
  if(result.hit){
   if(x.target==='near')near=true;
   if(x.target==='far')far=true;
   note=x.target==='near'?'近くのスイッチが点灯。次は、その先の高いスイッチ。':'遠くのスイッチも点灯した！';
  }else if(result.tooShort)note='手前で止まった。押しこみを変えて、もう一度。';
  else if(result.tooFar)note='スイッチを通りすぎた。少し浅く押すとどうなるかな？';
  else note='高さがちがった。しるしを送る向きを変えてみよう。';
  trial=null;flash=REDUCE.matches?null:{pos:x.end,until:performance.now()+420};
  $('sigil4').setAttribute('opacity',flash?'1':'0');compress=0;store();show();
 }
 function launch(){
  if(trial||far)return;if(!compress){note='空気室を押しこんでから、しるしを送ろう。';show();return;}
  const target=near?'far':'near',result=R.pulse({compress,aim,target});
  const end=result.hit?(target==='near'?[436,278]:[746,229]):[184+result.x*10.2,329-result.y*8.25];
  trial={result,target,end,t:performance.now(),amount:compress};note='';show();
  if(REDUCE.matches){land(trial);return;}
  flash=null;$('sigil4').setAttribute('opacity','1');queueFrame();
 }
 function queueFrame(){if(!raf)raf=requestAnimationFrame(draw)}
 function draw(now){
  raf=0;
  if(trial){
   const t=Math.min(1,(now-trial.t)/560);
   const x=184+(trial.end[0]-184)*t,y=328+(trial.end[1]-328)*t-29*Math.sin(Math.PI*t);
   $('sigil4').setAttribute('transform',`translate(${x} ${y})`);
   const v=Math.max(0,trial.amount*(1-t*2));$('ramArt4').setAttribute('transform',`translate(${v*12} 0)`);
   $('airChamber4').setAttribute('x',String(69+v*12));$('airChamber4').setAttribute('width',String(115-v*12));
   if(t>=1)land(trial);
  }
  if(flash&&now>=flash.until){flash=null;$('sigil4').setAttribute('opacity','0');}
  if(trial||flash)queueFrame();
 }
 const internal=e=>{const q=scene.createSVGPoint();q.x=e.clientX;q.y=e.clientY;return q.matrixTransform(scene.getScreenCTM().inverse()).x};
 ram.addEventListener('pointerdown',e=>{if(e.button!==0||trial||grab)return;e.preventDefault();grab={id:e.pointerId,start:internal(e),compress};ram.setPointerCapture(e.pointerId)});
 ram.addEventListener('pointermove',e=>{if(grab?.id===e.pointerId)mark(grab.compress+(internal(e)-grab.start)/12)});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])ram.addEventListener(ev,e=>{
  if(grab?.id!==e.pointerId)return;
  if(ev!=='pointerup')mark(grab.compress);grab=null;
 });
 ram.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();mark(compress+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1));}
  if(e.key==='Enter'){e.preventDefault();launch();}
 };
 $('force4').oninput=e=>mark(+e.target.value);
 for(const x of document.querySelectorAll('[data-aim]'))x.onclick=()=>setAim(+x.dataset.aim);
 $('release4').onclick=launch;
 $('reset4').onclick=()=>{compress=aim=0;near=far=false;trial=flash=grab=null;if(raf)cancelAnimationFrame(raf);raf=0;note='';$('sigil4').setAttribute('opacity','0');try{localStorage.removeItem(K)}catch{}show()};
 read();show();
})();
