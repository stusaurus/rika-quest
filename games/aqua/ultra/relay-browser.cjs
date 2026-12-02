const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const width of [834,390]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'relay.html')).href);
  const click=id=>p.locator('#'+id).click(),loc=id=>p.locator('#'+id),scene=loc('relay');
  A.equal(await scene.getAttribute('data-ready'),'true');
  for(const selector of ['.rearHit','.valveHit']){const b=await p.locator(selector).boundingBox();A.ok(b.width>=44&&b.height>=44,JSON.stringify({selector,width,b}));}A.equal(await loc('nextReservoir').isVisible(),false);
  const note=loc('relayNote'),front=loc('frontMarker'),knob=loc('rearKnob');
  A.equal(await loc('bridgeExit').isVisible(),false);
  async function drag(rear){
   await scene.scrollIntoViewIfNeeded();
   const [u,v]=await scene.evaluate((s,v)=>[[209,220],[209+116*v,220]].map(([x,y])=>{const z=s.createSVGPoint();z.x=x;z.y=y;const a=z.matrixTransform(s.getScreenCTM());return [a.x,a.y]}),rear);
   if(eng==='chromium'){
    const d=await p.context().newCDPSession(p);await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:u[0],y:u[1]}]});
    for(let i=1;i<=18;i++)await d.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:u[0]+(v[0]-u[0])*i/18,y:u[1]}]});
    await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await d.detach();
   }else{await p.mouse.move(...u);await p.mouse.down();await p.mouse.move(...v,{steps:18});await p.mouse.up();}
  }
  const shot=async n=>{if(width===834&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,n+'.png'),animations:'disabled'});}};
  const advance=async n=>{await knob.focus();for(let i=0;i<n;i++)await p.keyboard.press('ArrowRight');};
  const releaseAndSettle=async()=>{await click('relayFire');await p.waitForFunction(()=>!document.getElementById('relayFire').disabled);};
  let init=await loc('sealedSpace').getAttribute('d');
  A.equal(await loc('relaySeal').isVisible(),false);await shot('relay-direct-first');
  await loc('gateValve').tap();
  A.equal(await loc('relaySeal').getAttribute('aria-pressed'),'false');
  await drag(.52);
  A.equal(await loc('ventWisps').isVisible(),true,'pushing with open vent emits a local breath');
  A.equal(await loc('pocketLines').getAttribute('d'),'','open air does not look compressed');
  A.equal(await scene.getAttribute('data-pocket'),'1');
  await shot('relay-air-escape');
  await releaseAndSettle();A.match(await note.textContent(),/空気が出て/);
  const wind=loc('ventWisps'),pocketLines=loc('pocketLines');
  A.equal(await wind.isVisible(),false,'release does not create backwards air escape');
  const compare=loc('relayCompare');A.equal(await compare.isVisible(),false);
  const priorForce=loc('relayForceWitness');A.equal(await priorForce.isVisible(),false,'does not suggest a second trial with the same vent');

  await loc('gateValve').tap();
  A.equal(await priorForce.isVisible(),true);
  A.equal(await priorForce.getAttribute('data-matched'),'false');
  await shot('relay-prior-stroke');
  await click('relayFront');A.equal(await front.isVisible(),false);A.equal(await priorForce.isVisible(),false);await advance(8);await releaseAndSettle();A.match(await note.textContent(),/前の玉がなく/);
  await click('relayFront');await drag(.52);A.ok(+await knob.getAttribute('aria-valuenow')>=46);A.notEqual(await loc('sealedSpace').getAttribute('d'),init);A.equal(await loc('pocketTag').isVisible(),true);
  A.notEqual(await pocketLines.getAttribute('d'),'','sealed marks compress into the actual inter-marker pocket');
  A.equal(await priorForce.getAttribute('data-matched'),'true');

  A.equal(await wind.isVisible(),false,'a sealed chamber cannot show escaping air');
  await shot('relay-compression');
  await releaseAndSettle();A.equal(await compare.isVisible(),true);A.equal(await priorForce.isVisible(),false);await shot('relay-vent-comparison');A.match(await loc('nearSeal').getAttribute('class'),/lit/);A.equal(await loc('relayWon').isVisible(),false);
  A.match(await loc('nearCable').getAttribute('class'),/live/);A.doesNotMatch(await loc('farCable').getAttribute('class'),/live/);
  await click('second');await advance(3);await releaseAndSettle();A.match(await note.textContent(),/届かなかった/);
  A.equal(await scene.getAttribute('data-outcome'),'short');
  A.notEqual(await loc('trackTrace').getAttribute('d'),'');
  await shot('relay-trace');
  await knob.focus();for(let i=0;i<8;i++)await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');
  await loc('relayWon').waitFor();await p.waitForFunction(()=>+getComputedStyle(document.getElementById('bridgeLanterns')).opacity>.95);await shot('relay-bridge');
  if(width===834)await click('bridgeExit');else await click('nextReservoir');await p.waitForFunction(()=>document.querySelector('#reservoir')?.dataset.ready==='true');
  A.match(p.url(),/reservoir[.]html$/);await p.locator('.brand').click();await loc('relayWon').waitFor();
  await p.reload();A.equal(await loc('relayWon').isVisible(),true);A.equal(await compare.isVisible(),true);
  await click('relayReset');await p.locator('#aquaReplayYes').click();A.equal(await loc('relayWon').isVisible(),false);A.equal(await compare.isVisible(),false);A.equal(await loc('sealedSpace').getAttribute('d'),init);
  await loc('relayAssistToggle').focus();await p.keyboard.press('Enter');A.equal(await loc('forceUp').isVisible(),true);
  await click('forceUp');A.equal(await knob.getAttribute('aria-valuenow'),'10');
  await p.emulateMedia({reducedMotion:'reduce'});
  await loc('gateValve').tap();
  await advance(1);
  A.equal(await wind.isVisible(),true);
  A.equal(await wind.locator('.ventNear').evaluate(el=>getComputedStyle(el).animationName),'none');
  await wind.waitFor({state:'hidden'});
  await loc('gateValve').tap();A.equal(await wind.isVisible(),false);
  A.notEqual(await pocketLines.getAttribute('d'),'');
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);
  console.log(eng,width,'relay offline sealed pocket, missing marker and leak, physical slide, both goals, reload reset');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
