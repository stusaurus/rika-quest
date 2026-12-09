const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const [width,height] of [[812,375],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const e=id=>p.locator('#'+id),tap=async(id,s='')=>{
   const o=e(id).locator(s||':scope');
   const q=await o.boundingBox();A.ok(q.width>=44&&q.height>=44);
   await p.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);
   A.equal(await p.evaluate(()=>scrollY),0);
  };
  const inFrame=async(id,s='')=>{
   const a=await e(id).locator(s||':scope').boundingBox();
   A.ok(a&&a.y>=0&&a.y+a.height<=height+.5,JSON.stringify({id,width,height,a}));
  };
  const state=(k,v)=>p.waitForFunction(([k,v])=>document.getElementById('reservoir').dataset[k]===v,[k,v],{polling:40,timeout:7000});
  await p.goto(pathToFileURL(join(__dirname,'reservoir.html')).href);
  for(const id of ['reservoir','windowStatus5','reservoirCue','refill','reservoirReset','reservoirAssistToggle'])await inFrame(id);
  for(const id of ['chute5','valve5','ventHigh5','ventLow5'])await inFrame(id,'.largeTap');
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-short-start-'+width+'.png'),animations:'disabled'});
  await tap('chute5','.largeTap');A.equal(await e('chute5').getAttribute('aria-pressed'),'true');
  await tap('valve5','.largeTap');await state('outlet','true');
  await state('expired','true');A.equal(await e('reservoirWon').isVisible(),false);
  A.equal(await e('ventHigh5').getAttribute('aria-pressed'),'false');
  for(const id of ['windowStatus5','reservoirCue','refill','reservoirReset'])await inFrame(id);
  A.match(await e('windowStatus5').textContent(),/時間切れ.*入れ直/);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-short-timeout-'+width+'.png'),animations:'disabled'});
  await tap('refill');await state('expired','false');
  A.equal(await e('chute5').getAttribute('aria-pressed'),'true');
  await tap('ventHigh5','.largeTap');A.equal(await e('ventHigh5').getAttribute('aria-pressed'),'true');
  await tap('valve5','.largeTap');
  await e('reservoirWon').waitFor();A.equal(await e('flowCompare5').isVisible(),true);
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  A.deepEqual(errors,[]);
  console.log(eng,width,height,'controls in view, sealed timeout, visible refill, aligned recovery and upper-vent clear');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
