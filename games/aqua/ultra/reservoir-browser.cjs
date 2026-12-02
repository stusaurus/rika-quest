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
  A.equal(await e('reservoir').getAttribute('data-ready'),'true');
  for(const id of ['ventLow5','ventHigh5','valve5','chute5']){
   const tapBox=await e(id).locator('.largeTap').boundingBox();
   A.ok(tapBox.width>=44&&tapBox.height>=44,JSON.stringify({id,width,tapBox}));
  }A.equal(await e('nextFromReservoir').isVisible(),false);A.equal(await e('gateExit5').isVisible(),false);
  A.equal(await e('outlet').isVisible(),false);A.equal(await e('reservoir').getAttribute('data-air-source'),'none');await shot('reservoir-direct-first');
  await tap('ventLow5');await test(()=>+document.querySelector('#reservoir').dataset.spill>0);
  A.match(await e('note5').textContent(),/もれた/);A.match(await e('sideFlow5').getAttribute('d'),/^M323 /);A.equal(await e('flow5').getAttribute('d'),'');A.equal(await e('lowInlet5').isVisible(),false);await shot('reservoir-low-leak');
  await tap('refill');await tap('chute5');A.equal(await e('chute5').getAttribute('aria-pressed'),'true');await tap('valve5');
  await test(()=>document.querySelector('#reservoir').dataset.phase==='bubble');
  A.equal(await e('basin5').getAttribute('data-channel'),'1');A.equal(await e('bubbles5').isVisible(),true);A.equal(await e('inlet5').isVisible(),false);A.match(await e('note5').textContent(),/とぎれた/);A.equal(await e('flowCompare5').isVisible(),false);
  A.equal(await e('outletIntake5').isVisible(),true);
  A.equal(await e('upperIntake5').isVisible(),false);
  A.equal(await e('reservoir').getAttribute('data-air-source'),'outlet');
  await shot('reservoir-glug');
  await tap('ventHigh5');await test(()=>document.querySelector('#note5').textContent.includes('流れが続いた'));A.equal(await e('flowCompare5').isVisible(),true);await shot('reservoir-vent-flow-comparison');
  A.equal(await e('reservoir').getAttribute('data-air-source'),'upper');
  A.equal(await e('outletIntake5').isVisible(),false);
  A.equal(await e('upperIntake5').isVisible(),true);
  A.equal(await e('inlet5').isVisible(),true);A.match(await e('flowBody5').getAttribute('d'),/^M538 /);A.equal(await e('sideFlow5').getAttribute('d'),'');await shot('reservoir-separate-paths');
  await e('reservoirWon').waitFor();A.equal(await e('reservoir').getAttribute('data-air-source'),'none');A.equal(await p.locator('.companion').getAttribute('data-companion'),'delight');A.ok(+await e('basin5').getAttribute('data-channel')>=20);
  A.equal(await e('reservoir').getAttribute('data-water'),'0');A.equal(await e('flow5').getAttribute('d'),'');
  A.equal(await e('outlet').textContent(),'水がとどいた');A.equal(await e('outlet').isDisabled(),true);
  A.equal(await e('ventHigh5').getAttribute('tabindex'),'-1');
  const gate=await e('gateExit5').boundingBox();A.ok(gate.width>=44&&gate.height>=44);
  await test(()=>getComputedStyle(document.querySelector('#gateGlow5')).opacity==='1');await shot('reservoir-flow-won');
  await tap('gateExit5');await p.waitForURL(/mix\.html$/);A.equal(await e('mixroom').getAttribute('data-ready'),'true');
  await p.locator('a.brand').tap();await p.waitForURL(/reservoir\.html$/);A.equal(await e('reservoirWon').isVisible(),true);
  await p.reload();A.equal(await e('reservoirWon').isVisible(),true);A.equal(await e('flowCompare5').isVisible(),true);
  await tap('reservoirReset');await p.locator('#aquaReplayYes').click();
  A.equal(await e('reservoirWon').isVisible(),false);A.equal(await e('flowCompare5').isVisible(),false);A.equal(await e('gateExit5').isVisible(),false);A.equal(await e('reservoir').getAttribute('data-water'),'24');A.equal(await e('outlet').isDisabled(),false);
  await e('reservoirAssistToggle').focus();await p.keyboard.press('Enter');A.equal(await e('outlet').isVisible(),true);
  await tap('outlet');A.equal(await e('valve5').getAttribute('aria-pressed'),'true');
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);await p.close();
  console.log(eng,width,'reservoir offline pointer valve/sockets, side leakage, intermittent alternate and steady separate air/water, win/reset');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
