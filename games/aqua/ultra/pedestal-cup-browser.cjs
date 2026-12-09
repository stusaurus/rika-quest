const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const mode=process.env.ENGINE||'chromium',b=await pw[mode].launch();
 try{for(const [width,height] of [[390,844],[834,1112],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'index.html')).href);
  const e=id=>p.locator('#'+id),cup=e('findCup'),dock=e('launch'),room=e('world');
  const found=()=>p.waitForFunction(()=>document.querySelector('#findCup').dataset.found==='true',null,{polling:60,timeout:10000});
  const bounds=()=>cup.boundingBox();
  const label=cup.locator('b'),pedestal=cup.locator('.cupPedestal'),ring=cup.locator('.cupInspectRim');
  const before=await bounds();
  A.ok(before?.width>=44&&before?.height>=44);A.equal(await label.isVisible(),true);A.equal(await dock.isDisabled(),true);
  const shot=tag=>process.env.ULTRA_SHOTS?room.screenshot({path:join(process.env.ULTRA_SHOTS,'pedestal-'+tag+'-'+width+'.png'),animations:'disabled'}):null;
  await shot('before');await cup.tap();await found();
  A.deepEqual(await bounds(),before);A.equal(await pedestal.isVisible(),true);A.equal(await label.isVisible(),true);
  A.equal(await dock.isEnabled(),true);A.equal(await e('cupCarryGhost').isVisible(),false);
  const c=await cup.evaluate(n=>getComputedStyle(n).backgroundColor);A.equal(c,'rgba(0, 0, 0, 0)');
  const actor=await e('actor').evaluate(n=>parseFloat(n.style.getPropertyValue('--at')));
  A.ok(actor>13&&actor<24,JSON.stringify({actor}));
  await shot('after');await p.reload();await found();A.deepEqual(await bounds(),before);
  await cup.tap();await ring.waitFor();A.equal(await ring.isVisible(),true);
  A.match(await e('speech').textContent(),/小さな穴/);
  await dock.tap();await e('tank').waitFor();A.equal(await e('tank').getAttribute('data-wet'),'false');
  A.deepEqual(errors,[]);await p.close();console.log(mode,width,height,'actual pedestal target remains after inspect/reload, aperture visible, water room reachable');
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
