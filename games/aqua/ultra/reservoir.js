(()=>{
'use strict';
const M=window.AquaReservoir,$=id=>document.getElementById(id),SAVE='rika-quest.aqua.ultra5.v1';
let s=M.fresh(),vent='sealed',open=false,aligned=false,job=0,sideFlow=false,noted=new Set(),outletBeats=[],sealedRecord=null,comparisonKind=null,previousWater=null;
const checkedClosed=xs=>Array.isArray(xs)&&xs.length===M.WINDOW&&xs.every((v,i)=>v===(i%5===0?1:0));
try{
 const a=JSON.parse(localStorage.getItem(SAVE));
 if(a&&M.valid(a.s)&&Object.hasOwn(M.vents,a.vent)&&typeof a.aligned==='boolean'){
  s={...M.fresh(),...a.s};vent=a.vent;aligned=a.aligned;noted=new Set(a.notes??[]);
  const trace=a.outletBeats;
  outletBeats=Array.isArray(trace)&&trace.length===M.WINDOW-s.remaining&&
   trace.every(x=>Number.isInteger(x)&&x>=0&&x<=3)&&trace.reduce((a,b)=>a+b,0)===s.channel
   ?trace:s.remaining===M.WINDOW&&s.channel===0?[]:null; // Old saves have no evidence for elapsed beats.
  const prior=M.readDistribution(a.previousWater);
  previousWater=prior&&prior[1]<M.ENOUGH?prior:null;
  sealedRecord=checkedClosed(a.sealedRecord)?a.sealedRecord:null;
  comparisonKind=s.won&&a.completedHigh===true&&outletBeats?.every(v=>v===3)?'high':null;
 }
}catch{}
function save(){try{localStorage.setItem(SAVE,JSON.stringify({s,vent,aligned,notes:[...noted],outletBeats,sealedRecord,previousWater,completedHigh:s.won&&comparisonKind==='high'}));}catch{}}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let ripple,spray,supplyPulse;
const spillEffects=new Map();
function clearSpill(id){
 const prev=spillEffects.get(id);clearTimeout(prev?.timer);prev?.animation?.cancel();
 $(id).toggleAttribute('hidden',true);spillEffects.delete(id);
}
function splash(id){
 clearSpill(id);
 const e=$(id);e.toggleAttribute('hidden',false);
 const animation=reduceMotion.matches?null:e.animate([{opacity:.89},{opacity:0}],{duration:295,easing:'ease-out'});
 const timer=setTimeout(()=>clearSpill(id),330);
 spillEffects.set(id,{animation,timer});
}
function impact(before){
 if(s.sideLeak>before.sideLeak){splash('spillSideImpact5');window.AquaSound?.('spillTray5');}
 if(s.missedChute>before.missedChute){splash('spillChuteImpact5');window.AquaSound?.('spillStone5');}
 if(s.channel<=before.channel)return;
 const steady=s.channel-before.channel>1;
 // Where water actually lands determines the sound, not which plug was
 // selected. The steady main stream already sounds through its own loop.
 if(!steady)window.AquaSound?.('basin5');
 if(reduceMotion.matches)return;
 ripple?.cancel();spray?.cancel();
 ripple=$('basinRipple5').animate([{opacity:steady ? .86 : .54,transform:'scale(.16)'},{opacity:0,transform:'scale(1)'}],{duration:steady?350:265,easing:'ease-out'});
 spray=$('basinSpray5').animate([{opacity:0,transform:'translateY(3px) scale(.58)'},{opacity:steady ? .77 : .42,offset:.22},{opacity:0,transform:'translateY(-7px) scale(1)'}],{duration:360,easing:'ease-out'});
}
const bench=$('thresholdBench5'),benchDone=new Set(),benchTimeline=M.benchTimeline(),benchHandle=$('benchHandle5'),benchArt=$('benchHandleArt5');
let benchFrame=0;
const benchParts=Object.fromEntries([...bench.querySelectorAll('[data-tray]')].map(el=>[el.dataset.tray,el]));
function paintBench(key,result){
 const el=benchParts[key],shown=result??M.benchRun(key),level=result?shown.after:shown.start,y=126-5*level;
 el.querySelector('.benchFluid5').setAttribute('d',`M37 ${y}h68v${126-y}H37Z`);
 el.querySelector('.benchWaterline5').setAttribute('d',`M37 ${y}h68`);
 el.querySelector('.benchCap5').classList.toggle('lifted5',!!result);
 el.querySelector('.benchSideFlow5').toggleAttribute('hidden',!result?.side);
 el.querySelector('.benchAir5').toggleAttribute('hidden',!result?.air);
 const bottom=el.querySelector('.benchBottom5');
 bottom.toggleAttribute('hidden',!result?.bottom);
 bottom.classList.toggle('steady5',!!result?.air);
 const note=el.querySelector('.benchObserve5');
 note.dataset.result=result?(shown.air?'air':shown.level?'level':'water'):'waiting';
 note.textContent=result?(shown.air?'穴から空気が入った。下の出口から水が流れた。':shown.level?'穴と水面がほぼ同じ高さ。水の出口と空気の入口はまだ分かれていない。':'穴から水がこぼれた。下の出口の流れは弱い。'):'まだ開けていない';
 $('bench5-'+key).setAttribute('aria-disabled',String(!!result));
}
function resetBench(){
 benchDone.clear();benchFrame=0;bench.dataset.frame='0';
 benchHandle.hidden=$('benchContinue5').hidden=true;benchArt.toggleAttribute('hidden',true);
 benchHandle.disabled=false;delete benchArt.dataset.stepped;
 $('benchContinue5').textContent='こんどは左の水そうだけ。下の真鍮のバルブを動かし、水面が下がる様子を見よう。';
 for(const name of Object.keys(benchParts))paintBench(name,null);
 $('benchConclusion5').hidden=$('benchReset5').hidden=true;
}
for(const key of Object.keys(benchParts))$('bench5-'+key).onclick=()=>{
 if(!s.won||!bench.open||benchDone.has(key))return;
 const result=M.benchRun(key);
 if(!result)return;benchDone.add(key);
 paintBench(key,result);$('benchReset5').hidden=false;
 $('benchConclusion5').hidden=benchDone.size!==2;
 if(benchDone.size===2){
  benchFrame=1;bench.dataset.frame='1';benchHandle.hidden=$('benchContinue5').hidden=false;
  benchArt.toggleAttribute('hidden',false);
 }
 window.AquaSound?.(result.air?'glug':'drop');
};
benchHandle.onclick=()=>{
 if(!s.won||!bench.open||benchDone.size!==2||benchFrame>=benchTimeline.length)return;
 const r=benchTimeline[benchFrame++];bench.dataset.frame=String(benchFrame);
 paintBench('full',r);
 if(r.level&&r.after<r.start){
  const note=benchParts.full.querySelector('.benchObserve5');
  note.dataset.result='crossed';note.textContent='水面が穴より下がった。次に流すと、横の穴ではどちらが動くかな？';
 }
 benchArt.dataset.stepped=String(benchFrame%2===0);
 if(benchFrame===benchTimeline.length){benchHandle.disabled=true;$('benchContinue5').textContent='横の穴は同じ場所。水が下がって、水の出口から空気の入口に変わった。';}
 else $('benchContinue5').textContent='横の穴は同じ場所。左の下のバルブでもう一度、水の流れを見よう。';
 window.AquaSound?.(r.air?'glug':r.side?'drop':'contact');
};
$('benchReset5').onclick=()=>{resetBench();$('bench5-full').focus({preventScroll:true});};
resetBench();

const msg=t=>$('note5').textContent=t;
const recoveredFlow=()=>s.expired&&s.upperObserved&&vent==='high'&&aligned;
const expiredNote=()=>recoveredFlow()
 ?'上の口から空気が入って、水の流れは続いた。でも右の目印まであと少し。水を入れ直して、同じつなぎ方で最初から試そう。'
 :'時間切れで出口が閉じた。右の目印に届かなかった。水を入れ直して試そう。';
const running=()=>!!s.water&&open&&(s.phase==='stream'||s.phase==='spill')&&M.vents[vent]!==null&&M.vents[vent]>s.water;
function newBars(id){
 const pattern=$(id);
 return Array.from({length:M.WINDOW},()=>{
  const n=document.createElement('i');n.setAttribute('aria-hidden','true');pattern.append(n);return n;
 });
}
const pattern=$('outletPattern5'),bars=newBars('outletPattern5'),closedBars=newBars('closedPattern5');
// These are copies of observed beats, not a second simulation or save write.
let replayTrace5=null,replayIndex5=0;
function paintReplay5(){
 if(!replayTrace5)return;
 const end=Math.min(...replayTrace5.map(a=>a.length));
 replayIndex5=Math.min(end,Math.max(0,replayIndex5));
 const sum=a=>a.slice(0,replayIndex5).reduce((t,n)=>t+n,0);
 const amounts=replayTrace5.map(sum);
 for(const [i,k] of ['Closed','Open'].entries()){
  const n=amounts[i],y=84-2.8*n,left=23-(84-y)*8/70,right=117+(84-y)*8/70;
  $('replay'+k+'Water5').setAttribute('d',n?`M${left} ${y}H${right}L117 84H23Z`:'');
  $('replay'+k+'Float5').setAttribute('y',y-5);
  $('replay'+k+'Value5').textContent=n+'目盛り';
 }
 $('replayPrev5').disabled=replayIndex5===0;$('replayNext5').disabled=replayIndex5===end;
 const label=replayIndex5===0?'出口を開ける前':replayIndex5+'拍目';
 $('replayStep5').textContent=label+'（閉 '+amounts[0]+'／開 '+amounts[1]+'）';
}
$('replayPrev5').onclick=()=>{replayIndex5--;paintReplay5();};
$('replayNext5').onclick=()=>{replayIndex5++;paintReplay5();};
function drawOutletRecord(){
 const show=Boolean(outletBeats?.length&&(s.expired||s.won));
 const pair=show&&s.won&&comparisonKind==='high'&&checkedClosed(sealedRecord);
 $('outletRecord5').hidden=!show;$('sameRun5').hidden=!pair;
 const replay=$('basinReplay5');replay.hidden=!pair;
 if(!pair){replay.open=false;replayTrace5=null;replayIndex5=0;}
 else if(!replayTrace5){replayTrace5=[sealedRecord.slice(),outletBeats.slice()];paintReplay5();}
 $('outletRecordCaption5').textContent=pair?'同じ水の量と水路で、上の栓だけを変えた':'出口を開けていた間の流れ';
 if(!show)return;
 bars.forEach((n,i)=>{n.dataset.drop=String(outletBeats[i]??'pending');});
 pattern.setAttribute('aria-label','右へ届いた水の記録。最初から順に '+outletBeats.join('、')+'。');
 if(pair){
  closedBars.forEach((n,i)=>{n.dataset.drop=String(sealedRecord[i]);});
  $('closedPattern5').setAttribute('aria-label','栓を閉じたときに右へ届いた水。最初から順に '+sealedRecord.join('、')+'。');
 }
}
const waterPlaces=['貯水そうに残った','右の水そうに届いた','下の口からもれた','水路を外れてこぼれた'];
function drawWaterRecord(){
 const done=s.won||s.expired||!s.water;
 const now=done?M.distribution(s):null, past=previousWater;
 const primary=past??now, compare=past&&now;
 $('waterRecord5').hidden=!primary;
 if(!primary)return;
 const writeWater=(id,a,title)=>{
  const row=$(id);row.hidden=!a;if(!a)return;
  row.querySelector('b').textContent=title;
  row.querySelectorAll('li').forEach((e,i)=>{
   e.dataset.amount=String(a[i]);
   e.querySelector('span').textContent=waterPlaces[i];
   e.querySelector('strong').textContent=String(a[i]);
   e.querySelector('i').style.setProperty('--tilt-water5',100*a[i]/M.MAX+'%');
  });
 };
 writeWater('waterBefore5',primary,past?'前に試したとき':s.won?'門が開いたとき':'出口が閉じたとき');
 writeWater('waterAfter5',compare?now:null,s.won?'門が開いたとき':'今回、出口が閉じたとき');
}
function draw(){
 bench.hidden=!s.won;
 const station=$('benchStation5');
 station.toggleAttribute('hidden',!s.won);station.setAttribute('tabindex',s.won?'0':'-1');
 window.AquaWaterFlow?.(running());
 const left=Math.ceil(s.remaining*M.BEAT_MS/1000), paused=!open&&s.remaining<M.WINDOW&&!s.expired&&s.water>0;
 const clock=s.won?'met':s.expired||!s.water?'spent':open?'open':paused?'paused':'ready';
 $('windowDial5').setAttribute('data-window',clock);
 $('windowPawl5').setAttribute('data-engaged',String(clock!=='open'));
 $('windowRemainingRing5').setAttribute('stroke-dasharray',`${100*s.remaining/M.WINDOW} 100`);
 $('windowHand5').setAttribute('transform',`rotate(${360*(1-s.remaining/M.WINDOW)} 602 137)`);
 $('windowDigits5').textContent=s.won?'達成':s.expired||!s.water?'閉':`${left} 秒`;
 $('windowStatus5').textContent=s.won?'右の目印まで届いた':s.expired?'時間切れ。水を入れ直そう':open?`出口が閉じるまで 約 ${left} 秒`:paused?`一時停止中・残り 約 ${left} 秒`:'出口を開けるまで時計は動かない';
 $('reservoir').dataset.remaining=String(s.remaining);
 $('reservoir').dataset.expired=String(s.expired);
 const y=343-8.45*s.water;
 const wave=`M142 ${y}q40 -6 75 0t75 0 75 0 73 0`;
 const filled=s.water?wave+'V347H142Z':'';
 $('tankWater5').setAttribute('d',filled);
 $('tankDepthFill5').setAttribute('d',filled);
 $('tankDryMask5').setAttribute('d',s.water?wave+'V99H142Z':'M142 99H440V347H142Z');
 const z=405-s.channel*2.1;
 $('sluiceFloat5').style.setProperty('--float-5',Math.min(402,z).toFixed(1)+'px');
 $('basinImpactPoint5').setAttribute('transform',`translate(675 ${z.toFixed(1)})`);
 $('poolWater5').setAttribute('d',s.channel?`M641 ${z}q18 -2 40 0t40 0 40 0 56 0V411H641Z`:'');
 $('basinMeter5').style.width=s.channel/M.MAX*100+'%';
 $('basin5').textContent=s.channel===0?'まだ流れていない':s.channel<M.ENOUGH?'水がたまってきた':'水がとどいた';
 $('basin5').dataset.channel=String(s.channel);
 $('flowCompare5').hidden=!(s.priorSlow&&s.upperObserved);drawOutletRecord();drawWaterRecord();
 $('reservoir').dataset.phase=s.phase;
 $('reservoir').dataset.outlet=String(open);
 $('reservoir').dataset.water=String(s.water);
 $('reservoir').dataset.spill=String(s.spill);
 const side=s.sideLeak??0,miss=s.missedChute??0;
 $('reservoir').dataset.sideLeak=String(side);
 $('reservoir').dataset.missedChute=String(miss);
 if(side){const r=6+side*1.48;
  $('leakTrayWater5').setAttribute('d',`M${370-r} 394Q370 ${386-side*.18} ${370+r} 392Q370 ${404+side*.05} ${370-r} 394Z`);
 }else $('leakTrayWater5').setAttribute('d','');
 const patch=$('missedPool5');
 patch.toggleAttribute('hidden',!miss);
 const grow=.20+Math.sqrt(miss/M.MAX)*.71;
 patch.setAttribute('transform',`translate(592 421) scale(${grow} ${grow})`);
 $('bubbles5').hidden=s.phase!=='bubble';$('bubbles5').toggleAttribute('hidden',s.phase!=='bubble');
 const atOutlet=s.water>0&&open&&s.phase==='bubble',atTop=vent==='high'&&running();
 $('outletIntake5').toggleAttribute('hidden',!atOutlet);
 $('upperIntake5').toggleAttribute('hidden',!atTop);
 $('tankAirRoute5').toggleAttribute('hidden',!atTop);
 $('reservoir').dataset.airSource=atOutlet?'outlet':atTop?'upper':vent==='low'&&running()?'lower':'none';
 const carriesWater=s.water>0&&open&&['stream','spill'].includes(s.phase);
 const mode=atOutlet?'air':carriesWater?'water':'waiting';
 const lens=$('outletLens5');
 lens.toggleAttribute('hidden',!open||!s.water);
 lens.dataset.reading=mode;
 lens.dataset.steady=String(carriesWater&&running());
 $('lensAir5').toggleAttribute('hidden',mode!=='air');
 $('lensWater5').toggleAttribute('hidden',mode!=='water');
 const reading=mode==='air'?'空気が入る':mode==='water'?'水が出る':'動きなし';
 $('lensReading5').textContent=reading;
 lens.setAttribute('aria-label','出口の中。'+reading+'。');

 $('inlet5').toggleAttribute('hidden',!s.water||!open||vent!=='high'||s.phase==='idle');
 $('lowInlet5').toggleAttribute('hidden',!s.water||!open||vent!=='low'||s.water>=M.vents.low||!['stream','spill'].includes(s.phase));
 let f='';
 if(s.phase==='stream')f=`M538 349v11h115q12 2 21 ${Math.max(4,z+2-362)}`;
 if(s.phase==='spill')f='M538 349v11q30 14 54 56';

 for(const id of ['flow5','flowBody5'])$(id).setAttribute('d',s.water?f:'');
 $('sideFlow5').setAttribute('d',sideFlow&&s.water?'M323 292q16 2 26 23t23 77':'');
 const canSupply=!s.won&&(s.expired||!s.water);
 const supply=$('supplyLever5');
 supply.dataset.ready=String(canSupply);supply.setAttribute('aria-disabled',String(!canSupply));supply.setAttribute('tabindex',canSupply?'0':'-1');
 const cue=s.won?'右の目印まで水がとどいた。光った門から次の神殿へ。':s.expired||!s.water?(recoveredFlow()?'つなぎ方はそのまま。左の給水レバーで再挑戦。':'左の給水レバーで水を入れ直せるよ。'):open?'出口のハンドルをもう一度触ると、時計が止まるよ。':paused?'考え直したら、出口のハンドルで再開。':'栓と出口のハンドルはタップ。水路の取っ手は動かせるよ。';
 if($('reservoirCue').textContent!==cue)$('reservoirCue').textContent=cue;
 $('refill').classList.toggle('primary',!s.won&&(s.expired||!s.water));
 for(const [id,place] of [['ventHigh5','high'],['ventLow5','low']]){
  const v=vent===place;$(id).setAttribute('aria-pressed',String(v));$(id).setAttribute('aria-label',(place==='high'?'上':'下')+'の栓を'+(v?'閉じる':'外す'));
 }
 $('valve5').setAttribute('aria-pressed',String(open));$('valve5').setAttribute('aria-label',open?'出口を閉じる':'出口を開ける');
 $('ventHigh5').classList.toggle('ventOpen',vent==='high');$('ventLow5').classList.toggle('ventOpen',vent==='low');
 for(const v of ['sealed','low','high'])$(v).setAttribute('aria-pressed',String(vent===v));
 $('waterRoute').setAttribute('aria-pressed',String(aligned));$('waterRoute').textContent=aligned?'水路をはずす':'水路をつなぐ';
 $('chute5').setAttribute('aria-pressed',String(aligned));$('chute5').setAttribute('aria-label',aligned?'水路をはずす':'水路をつなぐ');
 $('outlet').setAttribute('aria-pressed',String(open));$('outlet').textContent=s.won?'水がとどいた':open?'出口を閉じる':'出口を開ける';
 for(const id of ['sealed','low','high','waterRoute'])$(id).disabled=s.won||s.expired;
 $('refill').disabled=s.won;
 $('outlet').disabled=s.won||s.expired||!s.water;
 for(const id of ['ventHigh5','ventLow5','valve5','chute5']){const target=$(id),disabled=s.won||s.expired||(id==='valve5'&&!s.water);target.setAttribute('aria-disabled',String(disabled));target.setAttribute('tabindex',disabled?'-1':'0');}
 document.documentElement.dataset.reservoirLinked=String(aligned);
 document.documentElement.dataset.reservoirWon=String(s.won);$('reservoirWon').hidden=!s.won;$('gateExit5').toggleAttribute('hidden',!s.won);$('gateExit5').setAttribute('tabindex',s.won?'0':'-1');
}
function step(){
 if(document.hidden)return;
 if(!s.water){open=false;clearInterval(job);job=0;draw();return;}
 const before=s;sideFlow=vent==='low'&&s.water>M.vents.low;s=M.tick(s,{vent,open,aligned});
 if(outletBeats&&s.remaining===before.remaining-1){
  if(before.remaining===M.WINDOW){
   comparisonKind=before.water===M.MAX&&!before.cycle&&aligned&&['sealed','high'].includes(vent)?vent:null;
  }
  outletBeats.push(s.channel-before.channel);
  if(s.expired&&comparisonKind==='sealed'&&checkedClosed(outletBeats))sealedRecord=outletBeats.slice();
 }
 const observe=(id,line)=>{if(!noted.has(id)){noted.add(id);msg(line);}};
 if(sideFlow){if(!noted.has('low'))window.AquaCompanion?.('surprise');observe('low','下の口が水につかっていると、そこから下の受け皿へ水がもれた。右の水そうには届かない。');}
 if(s.phase==='spill')observe('spill','水は流れたけれど、水路を外れて床にたまった。');
 if(s.priorSlow&&!before.priorSlow)observe('slow','同じ口から水が出たり、空気が入ったりして、流れがとぎれた。');
 if(s.phase==='bubble'&&before.phase!=='bubble')window.AquaSound?.('glug');
 if(s.upperObserved&&!before.upperObserved){window.AquaCompanion?.('inspect');observe('upper','上の口から空気が入り、下の出口の流れが続いた。');}
 if(s.won&&!before.won){window.AquaSound?.('sluice');window.AquaCompanion?.('delight',true);msg('時間内に右の目印まで水がとどいた！');}
 if(s.expired&&!before.expired)msg(expiredNote());
 if(s.won||s.expired){open=false;clearInterval(job);job=0;}
 if(!s.water){if(!s.won&&!s.expired)msg('水そうが空になった。水を入れ直して、ちがうやり方を試そう。');open=false;clearInterval(job);job=0;}
 draw();impact(before);save();
}
function sync(){
 const need=!!s.water&&!s.won&&!s.expired&&(open||(vent==='low'&&s.water>M.vents.low));
 if(need&&!job)job=setInterval(step,M.BEAT_MS);
 if(!need&&job){clearInterval(job);job=0;}
 if(!open&&!sideFlow)s={...s,phase:'idle'};
 draw();save();
}
function choose(v){if(s.won||s.expired)return;if(v!==vent&&s.remaining<M.WINDOW)comparisonKind=null;vent=v;window.AquaSound?.('item');sideFlow=false;s={...s,phase:'idle'};msg(v==='sealed'?'栓を閉じた。':v==='low'?'下の栓を外した。':'上の栓を外した。');sync();}
function route(){if(s.won||s.expired)return;if(s.remaining<M.WINDOW)comparisonKind=null;aligned=!aligned;window.AquaSound?.('metal');msg(aligned?'水路をつないだ。':'水路をはずした。');sync();}
function toggle(){if(s.won||s.expired||!s.water)return;open=!open;s={...s,phase:'idle'};window.AquaSound?.('contact');msg(open?'出口を開けた。右の目印まで水を届けよう。':'出口を閉じた。残り時間はそのままだよ。');sync();}
for(const v of ['sealed','low','high'])$(v).onclick=()=>choose(v);
$('outlet').onclick=toggle;$('waterRoute').onclick=route;
function button(id,fn){
 const e=$(id),enabled=()=>e.getAttribute('aria-disabled')!=='true';
 let finger=null,handledAt=-Infinity;
 const moved=k=>finger?.id===k.pointerId&&Math.hypot(k.clientX-finger.x,k.clientY-finger.y)>13;
 e.addEventListener('pointerdown',k=>{
  if(!k.isPrimary)return;
  if(k.pointerType==='touch'&&enabled())finger={id:k.pointerId,x:k.clientX,y:k.clientY};
  else handledAt=-Infinity;
 });
 e.addEventListener('pointermove',k=>{if(moved(k))finger.escaped=true;});
 e.addEventListener('pointercancel',k=>{if(finger?.id===k.pointerId)finger=null;});
 e.addEventListener('pointerup',k=>{
  if(finger?.id!==k.pointerId)return;
  const cancelled=finger.escaped||moved(k);finger=null;
  handledAt=performance.now();
  if(!cancelled&&enabled()&&e.contains(document.elementFromPoint(k.clientX,k.clientY)))fn();
 });
 // Some touch engines omit or delay click; if it does arrive after touch-up,
 // ignore it once and leave keyboard/assistive activation independent.
 e.onclick=k=>{
  if(performance.now()-handledAt<700&&(k.detail||k.pointerType==='touch'||k.clientX||k.clientY))return;
  if(enabled())fn();
 };
 e.onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();if(!k.repeat&&enabled())fn();}};
}
button('ventHigh5',()=>choose(vent==='high'?'sealed':'high'));button('ventLow5',()=>choose(vent==='low'?'sealed':'low'));button('valve5',toggle);button('chute5',route);
// Only the visible brass grip owns a drag. The larger chute area, keyboard,
 // and fallback stay tap controls; dragging elsewhere can still scroll.
const chute=$('chute5'),grip=$('chuteGripHit5'),tank=$('reservoir');
let chuteDrag=null,gripUp=-Infinity;
function gripPoint(e){
 const p=tank.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(tank.getScreenCTM().inverse());
}
function clearChuteGrip(){
 if(!chuteDrag)return;
 chuteDrag=null;delete chute.dataset.dragging;chute.style.removeProperty('--chute-preview');
}
function gripMove(e){
 const d=chuteDrag;if(!d||d.id!==e.pointerId)return;
 const p=gripPoint(e),dy=p.y-d.start.y;
 d.moved=d.moved||Math.hypot(e.clientX-d.x,e.clientY-d.y)>6;
 if(!d.moved)return;
 const angle=Math.max(0,Math.min(22,(d.aligned?0:22)+dy*.59));
 chute.dataset.dragging='true';chute.style.setProperty('--chute-preview',angle+'deg');
 d.snapped=d.aligned?angle>=18:angle<=4;
}
grip.addEventListener('touchstart',e=>{
 if(e.touches.length===1&&!s.won&&!s.expired&&e.cancelable)e.preventDefault();
},{passive:false});
grip.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||chuteDrag||s.won||s.expired)return;
 e.preventDefault();e.stopPropagation();
 grip.setPointerCapture(e.pointerId);
 chuteDrag={id:e.pointerId,aligned,start:gripPoint(e),x:e.clientX,y:e.clientY,moved:false,snapped:false};
});
grip.addEventListener('pointermove',gripMove);
grip.addEventListener('pointerup',e=>{
 if(chuteDrag?.id!==e.pointerId)return;
 e.stopPropagation();gripMove(e);
 const d=chuteDrag;gripUp=performance.now();clearChuteGrip();
 if(aligned===d.aligned&&(!d.moved||d.snapped))route();
});
for(const name of ['pointercancel','lostpointercapture'])grip.addEventListener(name,e=>{
 if(chuteDrag?.id===e.pointerId)clearChuteGrip();
});
grip.addEventListener('click',e=>{
 if(performance.now()-gripUp<700&&(e.detail||e.pointerType||e.clientX||e.clientY))e.stopPropagation();
});
// Keep the synthetic mouse down after a touch from pulling focus out of the bench.
$('benchStation5').addEventListener('pointerdown',e=>{if(e.pointerType==='touch')e.preventDefault();});
button('benchStation5',()=>{
 if(!s.won)return;
 bench.open=true;$('benchStation5').setAttribute('aria-expanded','true');
 const summary=bench.querySelector('summary');
 summary.scrollIntoView({block:'start',behavior:'instant'});
 summary.focus({preventScroll:true});
 window.AquaSound?.('contact');
});
$('benchBack5').onclick=()=>{
 bench.open=false;
 const station=$('benchStation5');station.setAttribute('aria-expanded','false');
 station.focus({preventScroll:true});
 station.scrollIntoView({block:'center',behavior:'instant'});
};
bench.addEventListener('toggle',()=>$('benchStation5').setAttribute('aria-expanded',String(bench.open)));
function refill(all){
 clearChuteGrip();resetBench();bench.open=false;
 supplyPulse?.cancel();for(const id of spillEffects.keys())clearSpill(id);
 if(job)clearInterval(job);job=0;open=false;sideFlow=false;ripple?.cancel();spray?.cancel();window.AquaCompanion?.('idle',true);
 if(all)previousWater=null;else if(!s.won&&(s.expired||!s.water))previousWater=M.distribution(s)??previousWater;
 s={...M.fresh(),priorSlow:!all&&s.priorSlow};outletBeats=[];comparisonKind=null;if(all)sealedRecord=null;
 if(all){aligned=false;vent='sealed';noted.clear();}
 else {if(vent==='low')vent='sealed';noted.delete('upper');}
 msg(all?'まず出口を開けて、流れ方を見よう。':'貯水そうを満たした。');draw();save();
}
button('supplyLever5',()=>{
 if(s.won||(!s.expired&&s.water))return;
 refill(false);window.AquaSound?.('contact');
 if(!reduceMotion.matches)supplyPulse=$('refillPulse5').animate([{opacity:0,strokeDashoffset:1},{opacity:.97,offset:.27},{opacity:0,strokeDashoffset:0}],{duration:560,easing:'ease-out'});
});
$('refill').onclick=()=>{if(!s.won)refill(false);};
window.AquaReplay.bind($('reservoirReset'),()=>{refill(true);});
if(s.won){window.AquaCompanion?.('delight',true);msg('時間内に右の目印まで水がとどいた！');}
if(!s.won){s={...s,phase:'idle'};if(s.expired)msg(expiredNote());}draw();$('reservoir').dataset.ready='true';
})();
