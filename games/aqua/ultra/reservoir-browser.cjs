const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const width of [834,390]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'reservoir.html')).href);
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap();
  const test=js=>p.waitForFunction(js);
  const shot=async name=>{if(width===834&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,name+'.png'),animations:'disabled'});}};
  A.equal(await e('reservoir').getAttribute('data-ready'),'true');A.equal(await e('thresholdBench5').isVisible(),false);A.equal(await e('benchStation5').isVisible(),false);
  const bars=()=>e('outletPattern5').locator('i').evaluateAll(a=>a.map(x=>x.dataset.drop));
  A.equal(await e('outletRecord5').isVisible(),false);A.equal(await e('sameRun5').isVisible(),false);
  A.equal(await e('outletLens5').isVisible(),false);
  const lens=e('outletLens5');
  for(const [id,width] of [['outletLensCasePaint5',546],['outletLensCutawayPaint5',390]]){
   const art=e(id);A.equal(await art.getAttribute('pointer-events'),'none');
   A.equal(await art.evaluate(async node=>{const i=new Image();i.src=node.getAttribute('href');await i.decode();return i.naturalWidth;}),width);
  }
  const glass=()=>lens.evaluate(q=>({
   mode:q.dataset.reading,steady:q.dataset.steady,closed:q.hasAttribute('hidden'),
   air:!q.querySelector('#lensAir5').hasAttribute('hidden'),water:!q.querySelector('#lensWater5').hasAttribute('hidden'),
   pointer:getComputedStyle(q).pointerEvents
  }));
  A.equal(await e('outletPattern5').locator('i').count(),12);
  for(const id of ['ventLow5','ventHigh5','valve5','chute5']){
   const tapBox=await e(id).locator('.largeTap').boundingBox();
   A.ok(tapBox.width>=44&&tapBox.height>=44,JSON.stringify({id,width,tapBox}));
  }A.equal(await e('nextFromReservoir').isVisible(),false);A.equal(await e('gateExit5').isVisible(),false);
  A.equal(await e('supplyLever5').getAttribute('aria-disabled'),'true');
  const supplyTap=async()=>{
   const box=await e('supplyLever5').locator('.largeTap').boundingBox();
   A.ok(box.width>=44&&box.height>=44,JSON.stringify({width,box}));
   await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
  };
  const floatY=()=>e('sluiceFloat5').evaluate(n=>parseFloat(n.style.getPropertyValue('--float-5')));
  A.equal(await floatY(),402);
  A.equal(await e('sluiceLink5').getAttribute('pointer-events'),'none');
  A.equal(await e('sluiceSignal5').evaluate(n=>getComputedStyle(n).opacity),'0');
  A.equal(await e('outlet').isVisible(),false);A.equal(await e('reservoir').getAttribute('data-air-source'),'none');await shot('reservoir-direct-first');
  const pawl=e('windowPawl5'),dialRing=e('windowRemainingRing5');
  A.equal(await pawl.getAttribute('data-engaged'),'true');
  A.equal(await dialRing.getAttribute('stroke-dasharray'),'100 100');
  await tap('ventLow5');await test(()=>+document.querySelector('#reservoir').dataset.spill>0);
  A.match(await e('note5').textContent(),/もれた/);A.match(await e('sideFlow5').getAttribute('d'),/^M323 /);A.equal(await e('flow5').getAttribute('d'),'');A.equal(await e('lowInlet5').isVisible(),false);await shot('reservoir-low-leak');
  A.equal(await e('basin5').getAttribute('data-channel'),'0');
  A.ok(+await e('reservoir').getAttribute('data-side-leak')>0);
  A.match(await e('leakTrayWater5').getAttribute('d'),/^M/);
  A.equal(await e('missedPool5').isVisible(),false);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-loss-side-'+width+'.png'),animations:'disabled'});
  await p.reload();
  A.match(await e('leakTrayWater5').getAttribute('d'),/^M/);
  A.equal(await e('missedPool5').isVisible(),false);
  await tap('refill');
  A.equal(await e('leakTrayWater5').getAttribute('d'),'');
  await tap('ventHigh5');await tap('valve5');
  await test(()=>+document.querySelector('#reservoir').dataset.missedChute>=3);
  A.equal(await e('basin5').getAttribute('data-channel'),'0');
  A.equal(await e('reservoir').getAttribute('data-side-leak'),'0');
  A.equal(await e('missedPool5').isVisible(),true);
  A.match(await e('note5').textContent(),/床にたまった/);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-loss-chute-'+width+'.png'),animations:'disabled'});
  await p.reload();
  A.equal(await e('missedPool5').isVisible(),true);
  A.equal(await e('leakTrayWater5').getAttribute('d'),'');
  await tap('reservoirReset');await p.locator('#aquaReplayYes').click();
  A.equal(await e('missedPool5').isVisible(),false);
  await tap('refill');await tap('chute5');A.equal(await e('chute5').getAttribute('aria-pressed'),'true');await tap('valve5');
  await test(()=>document.querySelector('#outletLens5').dataset.reading==='water');
  A.deepEqual(await glass(),{mode:'water',steady:'false',closed:false,air:false,water:true,pointer:'none'});
  await test(()=>document.querySelector('#reservoir').dataset.phase==='bubble');
  A.deepEqual(await glass(),{mode:'air',steady:'false',closed:false,air:true,water:false,pointer:'none'});
  A.equal(await e('basin5').getAttribute('data-channel'),'1');A.equal(await e('bubbles5').isVisible(),true);A.equal(await e('inlet5').isVisible(),false);A.match(await e('note5').textContent(),/とぎれた/);A.equal(await e('flowCompare5').isVisible(),false);
  A.equal(await e('outletIntake5').isVisible(),true);
  A.equal(await e('upperIntake5').isVisible(),false);
  A.equal(await e('reservoir').getAttribute('data-air-source'),'outlet');
  A.match(await e('reservoirCue').textContent(),/もう一度.*時計が止まる/);
  await tap('valve5');
  A.equal(await e('windowDial5').getAttribute('data-window'),'paused');
  A.equal(await pawl.getAttribute('data-engaged'),'true');
  const pausedRing=await dialRing.getAttribute('stroke-dasharray');
  A.ok(parseFloat(pausedRing)<100);
  await shot('reservoir-clock-pawl-paused');
  A.equal(await lens.isVisible(),false);
  A.match(await e('windowStatus5').textContent(),/一時停止中/);
  const held=await e('reservoir').getAttribute('data-remaining');
  await tap('ventHigh5');
  A.equal(await e('reservoir').getAttribute('data-remaining'),held);
  A.equal(await dialRing.getAttribute('stroke-dasharray'),pausedRing);
  A.equal(await pawl.getAttribute('data-engaged'),'true');
  await tap('valve5');await test(()=>document.querySelector('#note5').textContent.includes('流れが続いた'));A.equal(await e('flowCompare5').isVisible(),true);await shot('reservoir-vent-flow-comparison');
  A.equal(await e('reservoir').getAttribute('data-air-source'),'upper');
  A.equal(await pawl.getAttribute('data-engaged'),'false');
  A.ok(parseFloat(await dialRing.getAttribute('stroke-dasharray'))<parseFloat(pausedRing));

  A.equal(await e('outletIntake5').isVisible(),false);
  A.equal(await e('upperIntake5').isVisible(),true);
  A.deepEqual(await glass(),{mode:'water',steady:'true',closed:false,air:false,water:true,pointer:'none'});
  const witness=await p.evaluate(()=>({
   channel:+document.getElementById('basin5').dataset.channel,
   y:parseFloat(document.getElementById('sluiceFloat5').style.getPropertyValue('--float-5'))
  }));
  A.ok(witness.channel>1&&witness.channel<20);
  A.ok(Math.abs(witness.y-(405-witness.channel*2.1))<.05,'the float follows the actual receiving surface');
  A.equal(await e('sluiceSignal5').evaluate(n=>getComputedStyle(n).opacity),'0');
  await test(()=>getComputedStyle(document.querySelector('#ventHigh5 .pulledPlug5')).transform!=='none');
  A.equal(await e('inlet5').isVisible(),true);A.match(await e('flowBody5').getAttribute('d'),/^M538 /);A.equal(await e('sideFlow5').getAttribute('d'),'');await shot('reservoir-separate-paths');
  await e('reservoirWon').waitFor();A.equal(await lens.isVisible(),false);A.equal(await e('reservoir').getAttribute('data-air-source'),'none');A.equal(await p.locator('.companion').getAttribute('data-companion'),'delight');A.ok(+await e('basin5').getAttribute('data-channel')>=20);
  A.ok(+await e('reservoir').getAttribute('data-water')<5);A.equal(await e('flow5').getAttribute('d'),'');
  A.equal(await e('outlet').textContent(),'水がとどいた');A.equal(await e('outlet').isDisabled(),true);
  A.equal(await e('ventHigh5').getAttribute('tabindex'),'-1');
  const gate=await e('gateExit5').boundingBox();A.ok(gate.width>=44&&gate.height>=44);
  await test(()=>getComputedStyle(document.querySelector('#gateGlow5')).opacity==='1');
  await test(()=>getComputedStyle(document.querySelector('#sluiceBloom5')).opacity==='0.75');
  A.ok(await floatY()<363);A.equal(await e('sluiceSignal5').evaluate(n=>getComputedStyle(n).opacity),'1');
  A.notEqual(await e('sluiceLatch5').evaluate(n=>getComputedStyle(n).transform),'none');
  A.equal(await e('outletRecord5').isVisible(),true);
  const firstTrace=await bars();
  A.equal(firstTrace.filter(x=>x!=='pending').length,12-(+await e('reservoir').getAttribute('data-remaining')));
  A.equal(firstTrace.reduce((n,x)=>n+(x==='pending'?0:+x),0),+await e('basin5').getAttribute('data-channel'));
  await shot('reservoir-flow-won');
  const bench=e('thresholdBench5'),openBench=bench.locator('summary'),seen=bench.locator('.benchObserve5');
  A.equal(await bench.getAttribute('open'),null);
  const station=e('benchStation5'),stationTarget=station.locator('.largeTap');
  const targetBox=await stationTarget.boundingBox();
  A.ok(targetBox.width>=44&&targetBox.height>=44,JSON.stringify({width,targetBox}));
  A.equal(await station.getAttribute('aria-expanded'),'false');
  await p.touchscreen.tap(targetBox.x+targetBox.width/2,targetBox.y+targetBox.height/2);
  A.equal(await station.getAttribute('aria-expanded'),'true');
  await test(()=>document.querySelector('#thresholdBench5 summary')===document.activeElement);
  A.equal(await e('benchConclusion5').isVisible(),false);
  const handle=e('benchHandle5');A.equal(await handle.isVisible(),false);
  const fullTray=bench.locator('[data-tray=full]'),shallowTray=bench.locator('[data-tray=shallow]');
  const line=el=>el.locator('.benchLevel5').getAttribute('d');
  const wet=el=>el.locator('.benchWaterline5').getAttribute('d');
  const original=[await wet(fullTray),await wet(shallowTray)];
  A.equal(await line(fullTray),await line(shallowTray));A.notEqual(...original);
  for(const id of ['bench5-full','bench5-shallow']){
   const bounds=await e(id).boundingBox();A.ok(bounds.width>=44&&bounds.height>=44);
  }
  await tap('bench5-shallow');
  A.equal(await shallowTray.locator('.benchAir5').isVisible(),true);
  A.match(await shallowTray.locator('.benchCap5').getAttribute('class'),/lifted5/);
  A.equal(await shallowTray.locator('.benchSideFlow5').isVisible(),false);
  A.equal(await fullTray.locator('.benchAir5').isVisible(),false);
  A.equal(await e('benchConclusion5').isVisible(),false);
  await tap('bench5-full');
  A.equal(await fullTray.locator('.benchAir5').isVisible(),false);
  A.equal(await fullTray.locator('.benchSideFlow5').isVisible(),true);
  A.deepEqual(await seen.evaluateAll(ns=>ns.map(n=>n.dataset.result)),['water','air']);
  A.equal(await e('benchConclusion5').isVisible(),true);
  A.equal(await e('bench5-full').evaluate(n=>getComputedStyle(n).backgroundImage),'none');
  A.equal(await e('bench5-full').evaluate(n=>getComputedStyle(n).boxShadow),'none');
  A.deepEqual(await bars(),firstTrace);
  await bench.scrollIntoViewIfNeeded();await shot('reservoir-same-hole');
  A.equal(await handle.isVisible(),true);
  const handleBox=await handle.boundingBox();A.ok(handleBox.width>=44&&handleBox.height>=44);
  const fixedHole=await line(fullTray);
  const stableSave=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra5.v1'));
  const sampleShallow=await wet(shallowTray);
  for(const [n,mode,air,side,after] of [[2,'water',false,true,9],[3,'water',false,true,7],[4,'water',false,true,6],[5,'level',false,false,6],[6,'crossed',false,false,5],[7,'air',true,false,2]]){
   if(n===5){await handle.focus();await p.keyboard.press('Enter');}else await tap('benchHandle5');
   A.equal(await bench.getAttribute('data-frame'),String(n));
   A.equal(await fullTray.locator('.benchObserve5').getAttribute('data-result'),mode);
   A.equal(await fullTray.locator('.benchAir5').isVisible(),air);
   A.equal(await fullTray.locator('.benchSideFlow5').isVisible(),side);
   A.equal(await line(fullTray),fixedHole);
   A.equal(await wet(fullTray),`M37 ${126-5*after}h68`);
   A.equal(await wet(shallowTray),sampleShallow);
   A.deepEqual(await bars(),firstTrace);
   A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra5.v1')),stableSave);
   if(process.env.ULTRA_SHOTS&&[2,5,7].includes(n))await bench.screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-bench-crossing-'+n+'-'+width+'.png'),animations:'disabled'});
  }
  A.equal(await handle.isDisabled(),true);A.match(await e('benchContinue5').textContent(),/水の出口から空気の入口/);
  await tap('benchReset5');A.deepEqual([await wet(fullTray),await wet(shallowTray)],original);
  A.equal(await e('benchConclusion5').isVisible(),false);A.equal(await handle.isVisible(),false);
  await tap('benchBack5');
  A.equal(await bench.getAttribute('open'),null);
  A.equal(await station.getAttribute('aria-expanded'),'false');
  A.equal(await station.evaluate(n=>n===document.activeElement),true);
  await p.keyboard.press('Enter');A.equal(await station.getAttribute('aria-expanded'),'true');
  await openBench.click();await test(()=>document.querySelector('#benchStation5').getAttribute('aria-expanded')==='false');

  await tap('gateExit5');await p.waitForURL(/mix\.html$/);A.equal(await e('mixroom').getAttribute('data-ready'),'true');
  await p.locator('a.brand').tap();await p.waitForURL(/reservoir\.html$/);A.equal(await e('reservoirWon').isVisible(),true);
  await p.reload();A.equal(await e('reservoirWon').isVisible(),true);A.equal(await e('flowCompare5').isVisible(),true);
  A.deepEqual(await bars(),firstTrace);
  await tap('reservoirReset');await p.locator('#aquaReplayYes').click();
  A.equal(await e('reservoirWon').isVisible(),false);A.equal(await e('benchStation5').isVisible(),false);A.equal(await e('flowCompare5').isVisible(),false);A.equal(await e('gateExit5').isVisible(),false);A.equal(await e('reservoir').getAttribute('data-water'),'24');
  A.equal(await e('reservoir').getAttribute('data-remaining'),'12');
  A.equal(await floatY(),402);
  await tap('chute5');await tap('valve5');
  await test(()=>document.querySelector('#reservoir').dataset.expired==='true');
  const partial=+await e('basin5').getAttribute('data-channel');
  A.ok(partial>0&&partial<20);A.equal(await e('gateExit5').isVisible(),false);
  A.equal(await e('outletRecord5').isVisible(),true);
  A.deepEqual(await bars(),['1','0','0','0','0','1','0','0','0','0','1','0']);
  A.equal(await e('valve5').getAttribute('aria-disabled'),'true');
  A.match(await e('note5').textContent(),/時間切れ.*右の目印/);await shot('reservoir-sealed-timed-out');
  if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-sealed-phone.png'),animations:'disabled'});
  await p.reload();
  A.equal(await e('reservoir').getAttribute('data-expired'),'true');A.equal(await e('gateExit5').isVisible(),false);
  A.equal(await e('outletRecord5').isVisible(),true);
  await p.evaluate(()=>{
   const key='rika-quest.aqua.ultra5.v1',a=JSON.parse(localStorage.getItem(key));
   delete a.outletBeats;
   localStorage.setItem(key,JSON.stringify(a));
  });
  await p.reload();
  A.equal(await e('reservoir').getAttribute('data-expired'),'true');
  A.equal(await e('outletRecord5').isVisible(),false,'no invented data for earlier saved versions');
  A.equal(await e('supplyLever5').getAttribute('aria-disabled'),'false');
  A.match(await e('reservoirCue').textContent(),/左の給水レバー/);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-supply-ready-'+width+'.png'),animations:'disabled'});
  await supplyTap();
  A.equal(await e('supplyLever5').getAttribute('aria-disabled'),'true');
  A.equal(await e('reservoir').getAttribute('data-water'),'24');
  A.equal(await e('reservoir').getAttribute('data-remaining'),'12');
  A.equal(await e('reservoir').getAttribute('data-expired'),'false');
  A.equal(await e('outlet').isDisabled(),false);
  await e('reservoirAssistToggle').focus();await p.keyboard.press('Enter');A.equal(await e('outlet').isVisible(),true);
  await tap('high');await tap('outlet');A.equal(await e('valve5').getAttribute('aria-pressed'),'true');
  await e('reservoirWon').waitFor();
  A.ok(+await e('basin5').getAttribute('data-channel')>=20);
  await e('sameRun5').waitFor();
  const physical=()=>e('closedPattern5').locator('i').evaluateAll(a=>a.map(x=>x.dataset.drop));
  const timedClosed=['1','0','0','0','0','1','0','0','0','0','1','0'];
  const timedHigh=['3','3','3','3','3','3','3','pending','pending','pending','pending','pending'];
  A.deepEqual(await physical(),timedClosed);A.deepEqual(await bars(),timedHigh);
  A.match(await e('outletRecordCaption5').textContent(),/栓だけを変えた/);
  if(process.env.ULTRA_SHOTS)await e('outletRecord5').screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-actual-two-runs-'+width+'.png'),animations:'disabled'});
  await p.reload();A.equal(await e('sameRun5').isVisible(),true);
  A.deepEqual(await physical(),timedClosed);A.deepEqual(await bars(),timedHigh);

  if(width===834){
   // Actual touch: discover the air route late; the vessel does not clear
   // until a new attempt with the same preparation from the beginning.
   await tap('reservoirReset');await p.locator('#aquaReplayYes').click();
   await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
   await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
   const direct=async id=>{const target=e(id).locator('.largeTap');await target.evaluate(n=>n.scrollIntoView({block:'nearest'}));const box=await target.boundingBox();await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);};
   await direct('chute5');await direct('valve5');await p.clock.runFor(7*390);
   A.equal(await e('reservoir').getAttribute('data-remaining'),'5');
   await direct('ventHigh5');await p.clock.runFor(5*390);
   A.equal(await e('reservoir').getAttribute('data-expired'),'true');
   A.equal(await e('gateExit5').isVisible(),false);
   A.ok(await floatY()>363);
   A.equal(await e('basin5').getAttribute('data-channel'),'17');
   A.match(await e('note5').textContent(),/上の口から空気.*右の目印/);
   A.match(await e('reservoirCue').textContent(),/つなぎ方はそのまま/);
   const late=['1','0','0','0','0','1','0','3','3','3','3','3'];
   A.deepEqual(await bars(),late);A.equal(await e('outletRecord5').isVisible(),true);
   await p.clock.resume();await shot('reservoir-right-idea-timeout');
   await p.reload();A.match(await e('note5').textContent(),/上の口から空気/);A.deepEqual(await bars(),late);
   A.equal(await e('supplyLever5').getAttribute('tabindex'),'0');
   await e('supplyLever5').focus();await p.keyboard.press('Enter');
   A.equal(await e('outletRecord5').isVisible(),false);
   A.equal(await e('ventHigh5').getAttribute('aria-pressed'),'true');
   A.equal(await e('chute5').getAttribute('aria-pressed'),'true');
   A.equal(await e('reservoir').getAttribute('data-remaining'),'12');
   await tap('valve5');await e('reservoirWon').waitFor();
   A.equal(await e('gateExit5').isVisible(),true);
   A.deepEqual(await bars(),['3','3','3','3','3','3','3','pending','pending','pending','pending','pending']);
   A.equal(await e('sameRun5').isVisible(),false,'a run that changed the stopper midstream is not a matched control');
   await shot('reservoir-prepared-from-start');
  }
  if(width===390){
   // Check first landscape frame: clockwise cue, outlet and actual fill line together.
   await tap('reservoirReset');await p.locator('#aquaReplayYes').click();
   await p.setViewportSize({width:844,height:390});await p.evaluate(()=>scrollTo(0,0));
   const oneView=await e('reservoir').evaluate(svg=>{
    const all=['reservoir','windowDial5','valve5','ventHigh5','chute5','ventLow5'];
    return all.map(id=>{
     const el=document.getElementById(id),a=(el.querySelector('.largeTap')||el).getBoundingClientRect();
     return {id,x:a.x,y:a.y,right:a.right,bottom:a.bottom,w:a.width,h:a.height};
    }).concat([...svg.querySelectorAll('.targetLine5,.targetMarker5')].map(a=>{const b=a.getBoundingClientRect();return {id:a.getAttribute('class'),x:b.x,y:b.y,right:b.right,bottom:b.bottom};}));
   });
   for(const a of oneView)A.ok(a.x>=0&&a.y>=0&&a.right<=845&&a.bottom<=391,JSON.stringify(a));
   for(const a of oneView.filter(a=>['valve5','ventHigh5','chute5','ventLow5'].includes(a.id)))A.ok(a.w>=44&&a.h>=44,JSON.stringify(a));
   const wide=async k=>{if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-landscape-'+k+'.png'),animations:'disabled'});};
   await wide('first');
   await tap('chute5');await tap('valve5');
   await test(()=>document.querySelector('#reservoir').dataset.expired==='true');
   A.ok(+await e('basin5').getAttribute('data-channel')<20);
   A.equal(await e('gateExit5').isVisible(),false);await p.evaluate(()=>scrollTo(0,0));await wide('sealed');
   await tap('refill');await tap('ventHigh5');await tap('valve5');
   await e('reservoirWon').waitFor();A.equal(await e('gateExit5').isVisible(),true);await p.evaluate(()=>scrollTo(0,0));await wide('open');
  }
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);await p.close();
  console.log(eng,width,'reservoir offline pointer valve/sockets, side leakage, intermittent alternate and steady separate air/water, win/reset');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
