const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const width of [834,390]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'shaft.html')).href);
  const touch=eng==='chromium'?await p.context().newCDPSession(p):null;
  const send=(type,touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints});
  const click=id=>p.locator('#'+id).click(),input=p.locator('#shaftPlunger'),svg=p.locator('#shaft'),won=p.locator('#shaftPassed');
  const press=async()=>{await input.focus();await p.keyboard.press('End');};
  const gel=p.locator('#mediumFill'),cage=p.locator('#shaftCage'),notes=p.locator('#readings');
  async function drag(a,bv,cancel=false,scroll=true,whileHeld){
   if(scroll)await svg.scrollIntoViewIfNeeded();
   const [u,v]=await svg.evaluate((s,ps)=>ps.map(([x,y])=>{const o=s.createSVGPoint();o.x=x;o.y=y;const w=o.matrixTransform(s.getScreenCTM());return [w.x,w.y]}),[a,bv]);
   if(touch){
    await send('touchStart',[{x:u[0],y:u[1]}]);
    for(let j=1;j<=18;j++)await send('touchMove',[{x:u[0]+(v[0]-u[0])*j/18,y:u[1]+(v[1]-u[1])*j/18}]);
    if(whileHeld)await whileHeld();
    await send(cancel?'touchCancel':'touchEnd',[]);
   }else{await p.mouse.move(...u);await p.mouse.down();await p.mouse.move(...v,{steps:18});if(whileHeld)await whileHeld();await p.mouse.up();}
  }
  const shot=async n=>{if(width===834&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,n+'.png'),animations:'disabled'});}};
  A.deepEqual(errors,[]);A.equal(await svg.getAttribute('data-ready'),'true');
  for(const selector of ['.plungerHit', '.pinHit','.shaftCoupleHit','#chargeAir3 .chargeHit3','#chargeWater3 .chargeHit3']){const b=await p.locator(selector).boundingBox();A.ok(b.width>=44&&b.height>=44,JSON.stringify({selector,width,b}));}
  async function carry(end,{cancel=false,snap=false,photo=false}={}){
   const hit=p.locator('#cargoDock3 .cargoHit3');await hit.scrollIntoViewIfNeeded();
   const old=await svg.getAttribute('data-cargo'),save=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra3.v1'));
   const [u,v]=await svg.evaluate((s,ps)=>ps.map(([x,y])=>{const a=s.createSVGPoint();a.x=x;a.y=y;const z=a.matrixTransform(s.getScreenCTM());return [z.x,z.y]}),[[794,347],end]);
   A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[role=button]')?.id,u),'cargoDock3');
   if(touch){await send('touchStart',[{x:u[0],y:u[1]}]);for(let i=1;i<=16;i++)await send('touchMove',[{x:u[0]+(v[0]-u[0])*i/16,y:u[1]+(v[1]-u[1])*i/16}]);}
   else{await p.mouse.move(...u);await p.mouse.down();await p.mouse.move(...v,{steps:16});}
   const ghost=p.locator('#cargoTransfer3');A.equal(await ghost.isVisible(),true);
   A.equal(await ghost.getAttribute('data-near'),String(snap));
   A.equal(await svg.getAttribute('data-cargo'),old);
   A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra3.v1')),save);
   if(photo&&process.env.ULTRA_SHOTS)await svg.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-cargo-in-hand-'+width+'.png'),animations:'disabled'});
   if(touch)await send(cancel?'touchCancel':'touchEnd',[]);else await p.mouse.up();
   A.equal(await ghost.isVisible(),false);
   A.equal(await svg.getAttribute('data-cargo'),snap&&!cancel?(old==='stone'?'basket':'stone'):old);
  }
  await carry([715,347]);
  if(touch)await carry([476,347],{snap:true,cancel:true});
  await carry([476,347],{snap:true,photo:true});
  A.equal(await p.locator('#liftBasket3').isVisible(),true);
  await p.locator('#cargoDock3').focus();await p.keyboard.press('Enter');
  A.equal(await svg.getAttribute('data-cargo'),'stone');
  A.equal(await notes.isVisible(),false);A.equal(await p.locator('#sameForce').isVisible(),false);A.equal(await p.locator('#nextRelay').isVisible(),false);
  A.equal(await p.locator('#press').isVisible(),false);
  A.equal(await p.locator('#shaftPalmGrip').isVisible(),true);
  A.equal(await p.locator('#shaftGuideRollers circle').count(),8);
  const rollerGeometry=()=>p.locator('#shaftGuideRollers circle').first().evaluate(n=>{
   const svg=n.ownerSVGElement;const pt=svg.createSVGPoint();pt.x=n.cx.baseVal.value;pt.y=n.cy.baseVal.value;
   return {local:pt.y,world:pt.matrixTransform(n.getCTM()).y};
  });
  const sleeve=p.locator('#shaftCouplerSleeve'),joint=p.locator('#shaftCoupler');
  const separation=()=>p.evaluate(()=>{
   const a=document.querySelector('#shaftCouplerSocket').getBoundingClientRect(),b=document.querySelector('#shaftCouplerSleeve').getBoundingClientRect();
   return a.left-b.right;
  });
  A.equal(await sleeve.getAttribute('data-position'),'joined');
  A.ok(await separation()<0,'closed faces overlap');
  const lowest=await rollerGeometry();await shot('shaft-initial');
  const airBottle=p.locator('#chargeAir3'),waterBottle=p.locator('#chargeWater3');
  for(const [control,id] of [[airBottle,'chargeAir3'],[waterBottle,'chargeWater3']]){
   const hit=await control.locator('.chargeHit3').evaluate(n=>{const b=n.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('[role=button]')?.id;});
   A.equal(hit,id);
  }
  A.equal(await airBottle.getAttribute('aria-pressed'),'true');
  await waterBottle.tap();A.equal(await svg.getAttribute('data-medium'),'water');
  A.equal(await waterBottle.getAttribute('aria-pressed'),'true');A.equal(await airBottle.getAttribute('aria-pressed'),'false');
  A.equal(await gel.getAttribute('fill'),'url(#fluid3)');
  if(process.env.ULTRA_SHOTS)await svg.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-bottles-water-'+width+'.png'),animations:'disabled'});
  await p.reload();A.equal(await waterBottle.getAttribute('aria-pressed'),'true');
  await airBottle.focus();await p.keyboard.press('Enter');A.equal(await svg.getAttribute('data-medium'),'air');A.equal(await gel.getAttribute('fill'),'transparent');
  A.equal(await notes.isVisible(),false,'selecting a source is not an observation');
  if(width===390){
   for(const [w,h] of [[812,375],[844,390]]){
    await p.setViewportSize({width:w,height:h});await p.reload();await p.evaluate(()=>scrollTo(0,0));
    for(const q of ['#shaftCue','#shaftReset','#shaftTouchGrip','#chargeWater3 .chargeHit3','#shaftPin .pinHit','#cargoDock3 .cargoHit3']){
     const r=await p.locator(q).boundingBox();
     A.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w&&r.y+r.height<=h,JSON.stringify({eng,w,h,q,r}));
     if(q!=='#shaftCue')A.ok(r.width>=44&&r.height>=44,JSON.stringify({q,r}));
    }
    await waterBottle.tap();A.equal(await svg.getAttribute('data-medium'),'water');
    await drag([220,180],[220,262],false,false);A.equal(await input.getAttribute('aria-valuenow'),'100');
    A.ok(+await gel.getAttribute('height')>115);
    A.ok(await p.evaluate(()=>scrollY)<=8,"all lift actions work without a scroll gesture");
    if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-compact-'+w+'.png'),animations:'disabled'});
    await click('shaftReset');
    const confirm=p.locator('#aquaReplayYes');
    await confirm.click();
    A.equal(await input.getAttribute('aria-valuenow'),'0');
    A.ok(await p.evaluate(()=>scrollY)<=8,"the reset stays in the first view");
   }
   await p.setViewportSize({width:390,height:844});await p.reload();
   await airBottle.tap();
  }
  const hold=p.locator('#shaftTouchGrip');
  const aligned=async()=>{
   const actual=await hold.boundingBox(),target=await input.locator('.plungerHit').boundingBox();
   A.ok(actual.width>=44&&actual.height>=44);
   A.ok(Math.abs(actual.x+actual.width/2-target.x-target.width/2)<2&&Math.abs(actual.y+actual.height/2-target.y-target.height/2)<2,JSON.stringify({actual,target}));
  };
  await aligned();
  await drag([220,180],[220,262]);A.equal(await input.getAttribute('aria-valuenow'),'100',JSON.stringify({eng,width,errors}));A.ok(+await gel.getAttribute('height')<90);A.match(await notes.textContent(),/空気/);
  const c0=await cage.getAttribute('transform'),spacing=p.locator('#airSpacing'),span=p.locator('#strokeSpan'),trace=p.locator('#shaftForceTrace');
  A.match(await spacing.getAttribute('d'),/^M192 /);
  A.match(await span.getAttribute('d'),/^M296 /);
  A.equal(await trace.getAttribute('d'),'','locked air must not energize the lift');
  await shot('shaft-air');
  await click('release');
  await p.waitForFunction(()=>+document.getElementById('mediumFill').getAttribute('height')===118);A.match(await p.locator('#observe').textContent(),/もどった/);
  const latch=()=>svg.evaluate(n=>{
   const r=id=>n.querySelector('#'+id).getBoundingClientRect();
   const stage=n.getBoundingClientRect();return {mount:r('shaftLatchMount').x-stage.x,bolt:r('shaftLatchBolt').x-stage.x,eye:r('shaftLatchEye').y-stage.y};
  });
  const latched=await latch();
  A.equal(await p.locator('#shaftPin').getAttribute('aria-pressed'),'true');
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-latch-engaged-'+width+'.png'),animations:'disabled'});
  await p.locator('#shaftPin').tap();A.equal(await p.locator('#shaftPin').getAttribute('aria-pressed'),'false');
  await p.waitForFunction(x=>document.querySelector('#shaftLatchBolt').getBoundingClientRect().x-document.querySelector('#shaft').getBoundingClientRect().x>x+9,latched.bolt);
  await press();A.equal(await won.isVisible(),false);A.notEqual(await cage.getAttribute('transform'),c0);
  const unlatched=await latch();
  A.ok(Math.abs(latched.mount-unlatched.mount)<.6);A.ok(unlatched.bolt>latched.bolt+9);A.ok(unlatched.eye<latched.eye);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-latch-released-'+width+'.png'),animations:'disabled'});
  const cargo=p.locator('#cargoDock3'),light=p.locator('#liftBasket3'),heavy=p.locator('#liftStone3'),record=p.locator('#cargoCompare3');
  const cargoHit=await cargo.locator('.cargoHit3').boundingBox();A.ok(cargoHit.width>=44&&cargoHit.height>=44,JSON.stringify(cargoHit));
  const receiver=p.locator('#unloadedStone3'),bridge=p.locator('#shaftBridge3'),tryLoad=p.locator('#receivingTrialLoad3'),tryObject=p.locator('#receivingTrialObject3');
  const pad=p.locator('#receivingPad3'),spring=p.locator('#receivingSpring3'),latchLight=p.locator('#receivingLatch3');
  const padTravel=()=>pad.evaluate(n=>new DOMMatrix(getComputedStyle(n).transform).f);
  const springTravel=()=>spring.evaluate(n=>new DOMMatrix(getComputedStyle(n).transform).d);
  const latchIdle=await latchLight.evaluate(n=>getComputedStyle(n).fill);
  A.equal(await padTravel(),0);A.equal(await springTravel(),1);
  A.equal(await svg.getAttribute('data-receiving'),'waiting');A.equal(await receiver.isVisible(),false);
  A.equal(await svg.getAttribute('data-cargo'),'stone');
  A.equal(await svg.getAttribute('data-light-landing'),'false');
  A.equal(await record.isVisible(),false);
  const stoneFlag=p.locator('#stoneFlag3'),basketFlag=p.locator('#basketFlag3');
  A.equal(await stoneFlag.isVisible(),true);
  A.equal(await basketFlag.isVisible(),false);
  const flagY=async n=>+((await n.getAttribute('transform')).match(/translate\(0 ([\d.]+)\)/)[1]);
  A.equal(await flagY(stoneFlag),375-4*(56-38*.62));
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-cargo-heavy-air-'+width+'.png'),animations:'disabled'});
  await cargo.tap();A.equal(await svg.getAttribute('data-cargo'),'basket');
  A.equal(await light.isVisible(),true);A.equal(await heavy.isVisible(),false);
  await drag([220,180],[220,254],false,true,async()=>{
   A.equal(await svg.getAttribute('data-receiving'),'bridged');
   A.equal(await tryLoad.isVisible(),false,'do not slide onto the pad during the uncommitted push');
   A.equal(await light.isVisible(),true);
  });
  A.equal(await svg.getAttribute('data-light-landing'),'true');
  A.equal(await svg.getAttribute('data-receiving'),'bridged');A.equal(await receiver.isVisible(),false);
  A.equal(await svg.getAttribute('data-plate'),'light');
  A.equal(await tryLoad.isVisible(),true);A.equal(await light.isVisible(),false);
  A.equal(await tryObject.getAttribute('href'),'#basketLoadArt3');
  await p.waitForFunction(()=>new DOMMatrix(getComputedStyle(document.getElementById('receivingPad3')).transform).f===1);
  A.equal(await springTravel(),.95);
  A.notEqual(await latchLight.evaluate(n=>getComputedStyle(n).fill),latchIdle);
  A.equal(await cage.getAttribute('transform'),'translate(0 -180)');A.equal(await won.isVisible(),false);
  A.match(await p.locator('#observe').textContent(),/軽いかごは上に届いた/);
  A.equal(await flagY(basketFlag),195);
  A.equal(await flagY(stoneFlag),375-4*(56-38*.62));
  A.ok(await flagY(basketFlag)<await flagY(stoneFlag));
  A.equal(await record.isVisible(),true);
  A.match(await p.locator('#cargoCompareLabel3').textContent(),/空気.*100/);
  A.equal(await p.locator('#stoneResult3').textContent(),'途中まで');
  A.equal(await p.locator('#basketResult3').textContent(),'上に届く');
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-cargo-light-air-'+width+'.png'),animations:'disabled'});
  await p.reload();A.equal(await svg.getAttribute('data-cargo'),'basket');A.equal(await record.isVisible(),true);
  A.equal(await svg.getAttribute('data-plate'),'rest');A.equal(await tryLoad.isVisible(),false);
  A.equal(await stoneFlag.isVisible(),true);A.equal(await basketFlag.isVisible(),true);
  A.equal(await flagY(basketFlag),195);
  await drag([220,180],[220,221]);
  A.equal(await input.getAttribute('aria-valuenow'),'60');
  A.equal(await stoneFlag.isVisible(),false,'do not align heights from unequal push amounts');
  A.equal(await basketFlag.isVisible(),true);
  if(width===390){await cargo.focus();await cargo.press('Enter');}else await cargo.tap();
  A.equal(await svg.getAttribute('data-cargo'),'stone');
  await waterBottle.tap();A.equal(await svg.getAttribute('data-medium'),'water');
  A.equal(await stoneFlag.isVisible(),false);A.equal(await basketFlag.isVisible(),false);
  const witness=p.locator('#forceWitness'),label=p.locator('#forceWitnessLabel');
  A.equal(await witness.isVisible(),false,'force witness must not compare while the lift is unlocked');
  await drag([327,360],[327,383]);A.equal(await joint.getAttribute('aria-pressed'),'true','vertical drag is not a tap');
  await drag([327,360],[290,360]);await press();A.equal(await cage.getAttribute('transform'),c0);
  A.equal(await sleeve.getAttribute('data-position'),'apart');
  await p.waitForFunction(()=>{const a=document.querySelector('#shaftCouplerSocket').getBoundingClientRect(),b=document.querySelector('#shaftCouplerSleeve').getBoundingClientRect();return a.left-b.right>2;});
  A.ok(await separation()>2,'the removed collar leaves room between real shapes');
  A.equal(await joint.getAttribute('aria-pressed'),'false');A.equal(await trace.getAttribute('d'),'');
  A.match(await p.locator('#circuit').getAttribute('d'),/H302M335 365/);
  if(process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-pipe-apart-'+width+'.png'),animations:'disabled'});}
  await p.reload();A.equal(await sleeve.getAttribute('data-position'),'apart');A.equal(await joint.getAttribute('aria-pressed'),'false');
  if(touch){
   await drag([308,360],[349,360],true);
   A.equal(await joint.getAttribute('aria-pressed'),'false','cancel leaves the real pipe separated');
   A.equal(await sleeve.getAttribute('transform'),'translate(-19 0)');
  }
  await drag([307,360],[350,360]);
  A.equal(await joint.getAttribute('aria-pressed'),'true');await press();A.equal(await won.isVisible(),false);
  A.equal(await sleeve.getAttribute('data-position'),'joined');
  A.equal(await svg.getAttribute('data-plate'),'weight');
  A.equal(await tryLoad.isVisible(),true);A.equal(await tryObject.getAttribute('href'),'#stoneLoadArt3');
  A.equal(await p.locator('#calibrationLink3').isVisible(),false);
  await p.waitForFunction(()=>new DOMMatrix(getComputedStyle(document.getElementById('receivingPad3')).transform).f===4);
  A.equal(await springTravel(),.8);
  A.match(await p.locator('#observe').textContent(),/もう一つの金具/);
  if(process.env.ULTRA_SHOTS)await svg.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-heavy-without-calibration-'+width+'.png'),animations:'disabled'});
  await p.waitForFunction(()=>{const a=document.querySelector('#shaftCouplerSocket').getBoundingClientRect(),b=document.querySelector('#shaftCouplerSleeve').getBoundingClientRect();return a.left-b.right<0;});
  A.ok(await separation()<0);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-pipe-reconnected-'+width+'.png'),animations:'disabled'});
  await p.locator('#shaftPin').tap();A.equal(await witness.isVisible(),true);
  A.equal(await p.locator('#liftCalibrator3').getAttribute('data-calibration'),'one');
  A.equal(await p.locator('#airPressureFlag3').isVisible(),true);
  A.equal(await p.locator('#waterPressureFlag3').isVisible(),false);
  A.equal(await p.locator('#calibrationLink3').isVisible(),false);
  if(process.env.ULTRA_SHOTS)await svg.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-calibrator-open-'+width+'.png')});

  A.match(await label.textContent(),/空気を押した力：100/);
  A.equal(await witness.getAttribute('data-matched'),'false');
  await shot('shaft-opposite-force-witness');
  await press();A.equal(await witness.getAttribute('data-matched'),'true');A.ok(+await gel.getAttribute('height')>115);A.match(await notes.textContent(),/同じ力/);
  A.match(await p.locator('#sameDetent').textContent(),/100/);
  const cal=p.locator('#liftCalibrator3');
  A.equal(await cal.getAttribute('data-calibration'),'coupled');
  A.equal(await p.locator('#airPressureFlag3').getAttribute('transform'),await p.locator('#waterPressureFlag3').getAttribute('transform'));
  A.equal(await p.locator('#matchedBolt3').evaluate(n=>!n.hasAttribute('hidden')&&getComputedStyle(n).display!=='none'&&n.getTotalLength()>10),true);
  A.equal(await p.locator('#calibrationLink3').isVisible(),true);
  if(process.env.ULTRA_SHOTS)await svg.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-calibrator-coupled-'+width+'.png')});

  A.ok(+await p.locator('#airRemaining').getAttribute('data-ratio')<.4);
  A.ok(+await p.locator('#waterRemaining').getAttribute('data-ratio')>.96);
  A.equal(await spacing.getAttribute('d'),'');
  A.equal(await span.getAttribute('d'),'','locked water does not appear to lose visible volume');
  A.match(await p.locator('#liveLevel').getAttribute('d'),/^M181 /);
  if(width===390){
   const saved=await notes.textContent();
   await p.emulateMedia({reducedMotion:'reduce'});
   for(const [w,h] of [[844,390],[1112,834]]){
    await p.setViewportSize({width:w,height:h});await p.evaluate(()=>scrollTo(0,0));
    await p.waitForFunction(()=>Math.abs(document.querySelector('#shaftTouchGrip').getBoundingClientRect().width-Math.max(44,112*Math.min(document.querySelector('#shaft').getBoundingClientRect().width/880,document.querySelector('#shaft').getBoundingClientRect().height/455)))<2);
    await aligned();A.equal(await notes.textContent(),saved);
    A.equal(await svg.evaluate(e=>getComputedStyle(e).touchAction),'pan-y');
    A.equal(await hold.evaluate(e=>getComputedStyle(e).touchAction),'none');
    const box=await svg.boundingBox();
    A.ok(box.y>=0&&box.y+box.height<=h+1,JSON.stringify({w,h,box}));
    if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-landscape-'+w+'.png'),animations:'disabled'});
    if(touch){
     const x=box.x+25,y=Math.min(box.y+box.height-19,h-20);
     if(w===844){
      await send('touchStart',[{x,y}]);for(let i=1;i<=8;i++)await send('touchMove',[{x,y:y-12*i}]);await send('touchEnd',[]);
      await p.waitForFunction(()=>scrollY>28,null,{timeout:2000});await p.evaluate(()=>scrollTo(0,0));
     }
     await click('release');await drag([220,180],[220,233],true);A.equal(await input.getAttribute('aria-valuenow'),'0');
     A.equal(await notes.textContent(),saved);
    }else await click('release');
    await drag([220,180],[220,262]);A.equal(await input.getAttribute('aria-valuenow'),'100');
   }
   await p.setViewportSize({width:390,height:844});await p.evaluate(()=>scrollTo(0,0));
   await p.waitForFunction(()=>Math.abs(document.querySelector('#shaftTouchGrip').getBoundingClientRect().width-Math.max(44,112*Math.min(document.querySelector('#shaft').getBoundingClientRect().width/880,document.querySelector('#shaft').getBoundingClientRect().height/455)))<2);
   await aligned();
   A.equal(await notes.textContent(),saved);
   A.equal(await p.locator('#sameForce').isVisible(),true);
   A.equal(await p.locator('#shaftPin').getAttribute('aria-pressed'),'true');

  }
  await shot('shaft-water-fixed');
  await shot('shaft-comparison');
  const clampPin=p.locator('#shaftPin');
  await clampPin.scrollIntoViewIfNeeded();
  if(touch){
   const b=await clampPin.locator('.pinHit').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('#shaftPin')?.id,[x,y]),'shaftPin');
   await send('touchStart',[{x,y}]);await send('touchEnd',[]);
  }else await clampPin.tap();
  await p.waitForFunction(()=>document.querySelector('#shaftPin').getAttribute('aria-pressed')==='false',null,{timeout:2400});
  await input.focus();await p.keyboard.press('End');
  A.equal(await won.isVisible(),true,JSON.stringify({eng,width,observe:await p.locator('#observe').textContent(),value:await input.getAttribute('aria-valuenow'),locked:await clampPin.getAttribute('aria-pressed'),coupled:await p.locator('#shaftCoupler').getAttribute('aria-pressed')}));
  A.match(await trace.getAttribute('d'),/^M255 /);
  const landed=await rollerGeometry();
  A.equal(landed.local,lowest.local);A.ok(landed.world<lowest.world-40,JSON.stringify({lowest,landed}));
  A.equal(await svg.getAttribute('data-receiving'),'unloaded');
  A.equal(await receiver.isVisible(),true);A.equal(await heavy.isVisible(),false);
  A.match(await p.locator('#observe').textContent(),/石箱が上の受け台を押し下げ/);
  await p.waitForFunction(()=>{const g=document.getElementById('unloadedStone3'),t=new DOMMatrix(getComputedStyle(g).transform);return t.e>617&&t.f>186;});
  A.equal(await bridge.evaluate(g=>new DOMMatrix(getComputedStyle(g).transform).b),0);
  await p.waitForFunction(()=>new DOMMatrix(getComputedStyle(document.getElementById('receivingPad3')).transform).f===4);
  A.equal(await padTravel(),4);
  A.ok(Math.abs(await springTravel()-.80)<.025);
  A.notEqual(await latchLight.evaluate(n=>getComputedStyle(n).fill),latchIdle);
  await p.waitForFunction(()=>new DOMMatrix(getComputedStyle(document.getElementById('shaftGate')).transform).f < -122);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'shaft-receiving-platform-'+width+'.png'),animations:'disabled'});
  await shot('shaft-landing');
  if(width===834)await click('liftExit');else await click('nextRelay');await p.waitForFunction(()=>document.querySelector('#relay')?.dataset.ready==='true');
  A.match(p.url(),/relay[.]html$/);await p.locator('.brand').click();await won.waitFor();
  A.equal(await padTravel(),4);A.equal(await pad.evaluate(n=>getComputedStyle(n).animationName),'none');
  await p.reload();A.equal(await won.isVisible(),true);A.match(await notes.textContent(),/かごまで伝えた/);
  A.equal(await receiver.isVisible(),true);A.equal(await svg.evaluate(s=>s.classList.contains('shaftUnloadPlay3')),false);
  A.equal(await receiver.evaluate(n=>new DOMMatrix(getComputedStyle(n).transform).e),618);
  await click('shaftReset');await p.locator('#aquaReplayYes').click();A.equal(await won.isVisible(),false);A.equal(await notes.isVisible(),false);A.equal(await p.locator('#sameForce').isVisible(),false);A.equal(await record.isVisible(),false);A.equal(await svg.getAttribute('data-cargo'),'stone');
  await p.locator('#shaftAssistToggle').focus();await p.keyboard.press('Enter');A.equal(await p.locator('#press').isVisible(),true);
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);
  console.log(eng,width,'shaft offline same force, rebound, disconnected, loaded lift, save and reset');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
