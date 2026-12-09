const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium',b=await pw[engine].launch();
 try {for(const [width,height] of [[834,1112],[390,844],[844,390]]) {
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'reservoir.html')).href);
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap();
  const tank=e('reservoir'),channel=e('basin5'),float=e('sluiceFloat5'),gate=e('gate5'),latch=e('sluiceLatch5');
  const read=()=>channel.getAttribute('data-channel').then(Number);
  const y=()=>float.evaluate(n=>new DOMMatrix(getComputedStyle(n).transform).f);
  const contact=()=>p.evaluate(()=>{
   const strike=document.querySelector('#floatStrike5').getBoundingClientRect();
   const tip=document.querySelector('#floatTappet5').getBoundingClientRect();
   return tip.top<=strike.bottom&&tip.bottom>=strike.top;
  });
  const fall=()=>gate.evaluate(n=>new DOMMatrix(getComputedStyle(n).transform).f);
  const angle=()=>latch.evaluate(n=>new DOMMatrix(getComputedStyle(n).transform).b);
  const wait=async(test,value,ms=12000)=>p.waitForFunction(test,value,{polling:50,timeout:ms});
  const shot=tag=>process.env.ULTRA_SHOTS?tank.screenshot({path:join(process.env.ULTRA_SHOTS,'float-'+tag+'-'+width+'.png'),animations:'disabled'}):null;
  const expired=()=>wait(()=>document.querySelector('#reservoir').dataset.expired==='true');
  const flow=()=>wait(()=>+document.querySelector('#basin5').dataset.channel>=20);
  A.equal(await read(),0);const rest=await y();A.equal(rest,402);
  A.equal(await contact(),false);A.equal(await fall(),0);A.equal(await angle(),0);A.equal(await e('reservoirWon').isVisible(),false);await shot('empty');
  A.equal(await e('chute5').getAttribute('aria-pressed'),'false');
  await tap('chute5');A.equal(await e('chute5').getAttribute('aria-pressed'),'true');
  await tap('valve5');await expired();
  const sealed=await read();A.ok(sealed>0&&sealed<7);
  A.ok(await y()>385);A.equal(await contact(),false);A.equal(await fall(),0);A.equal(await angle(),0);
  A.equal(await e('gateExit5').isVisible(),false);await shot('sealed');
  A.equal(await e('refill').isVisible(),true);await tap('refill');
  A.equal(await read(),0);A.equal(await y(),rest);
  if(await e('chute5').getAttribute('aria-pressed')!=='true')await tap('chute5');
  await tap('ventLow5');await tap('valve5');await expired();
  A.ok(await read()<20);A.equal(await fall(),0);A.equal(await angle(),0);
  A.equal(await e('gateExit5').isVisible(),false);
  await tap('refill');
  if(await e('chute5').getAttribute('aria-pressed')!=='true')await tap('chute5');
  await tap('ventHigh5');await tap('valve5');await flow();
  A.equal(await read(),21);A.equal(+await y().then(n=>n.toFixed(1)),360.9);
  A.equal(await contact(),true);A.ok(await fall()<-140);A.ok(await angle()>.6);await e('reservoirWon').waitFor();
  await e('gateExit5').waitFor();await shot('open');
  await p.reload();await e('reservoirWon').waitFor();A.equal(await read(),21);
  A.ok(await fall()<-140);A.ok(await angle()>.6);A.equal(await read(),21);
  A.deepEqual(errors,[]);
  console.log(engine,width,height,'sealed and lower-only fail; float, goal, latch, reload and opened gate follow actual receiver');await p.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
