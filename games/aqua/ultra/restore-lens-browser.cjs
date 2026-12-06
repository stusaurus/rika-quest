const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium',b=await pw[engine].launch();
 try{for(const [width,height] of [[834,1112],[390,844],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'restore.html')).href);
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap(),lens=e('cityLens7'),opener=e('cityLensOpen7'),art=e('cityLensArt7');
  const val=(k,v)=>p.waitForFunction(([k,v])=>document.querySelector('#cityRoom').dataset[k]===v,[k,v]);
  const save=()=>p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra7.v1'));
  A.equal(await opener.isVisible(),false);A.equal(await lens.isVisible(),false);
  for(const id of ['bookCase7','mouth7','branch7','sluice7'])await tap(id);
  await val('status','gardenReady');
  await tap('branch7');await tap('sluice7');await e('cityView7').waitFor();
  const saved=await save();A.ok(saved);
  await tap('cityView7');await tap('lookCrown7');await tap('cityMap7');
  const bb=await opener.boundingBox();
  A.ok(bb&&bb.width>=44&&bb.height>=44);
  A.equal(await opener.evaluate(n=>{const b=n.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('button')?.id;}),'cityLensOpen7');
  await tap('cityLensOpen7');await lens.waitFor();
  A.equal(await lens.getAttribute('data-target'),'crown');A.equal(await lens.getAttribute('data-lit'),'true');
  A.equal(await e('cityLensTitle7').textContent(),'丘の塔');
  A.equal(await e('lensCrown7').getAttribute('aria-pressed'),'true');
  A.equal(await p.evaluate(()=>document.activeElement?.id),'cityLensClose7');
  const tx=await e('lensTown7').getAttribute('transform');
  const lit=await art.screenshot(process.env.ULTRA_SHOTS?{path:join(process.env.ULTRA_SHOTS,'lens-lit-'+width+'.png')}:{});
  for(const [id,key] of [['lensBank7','bank'],['lensTerrace7','terrace']]){
   await tap(id);A.equal(await lens.getAttribute('data-target'),key);
   A.notEqual(await e('lensTown7').getAttribute('transform'),tx);
  }
  const modal=await lens.boundingBox();A.ok(modal.x>=0&&modal.y>=0&&modal.x+modal.width<=width+.2&&modal.y+modal.height<=height+.2,JSON.stringify(modal));
  await p.keyboard.press('Tab');
  A.equal(await lens.evaluate(d=>d.contains(document.activeElement)),true);
  await p.keyboard.press('Escape');await lens.waitFor({state:'hidden'});
  await p.waitForFunction(()=>document.activeElement?.id==='cityLensOpen7');
  A.equal(await e('manuscriptOverlay7').isVisible(),true);
  A.equal(await save(),saved);
  // The same view must physically switch the windows off in replay phase 0,
  // not just change the caption. Same crop isolates the pixels in the SVG.
  await tap('cityReplayDial7');await val('lampPhase','0');await tap('cityLensOpen7');
  await tap('lensCrown7');
  A.equal(await e('lensTown7').getAttribute('transform'),tx);
  A.equal(await lens.getAttribute('data-lit'),'false');
  const dark=await art.screenshot(process.env.ULTRA_SHOTS?{path:join(process.env.ULTRA_SHOTS,'lens-dark-'+width+'.png')}:{});
  A.ok(!lit.equals(dark),'replay 0 vs restored must render different lights in the lens');
  await tap('cityLensClose7');await lens.waitFor({state:'hidden'});
  A.equal(await roomPhase(),'0');await tap('cityView7');A.equal(await roomPhase(),'3');
  A.equal(await opener.isVisible(),false);A.equal(await save(),saved);
  await p.reload();A.equal(await e('cityWon').isVisible(),true);A.equal(await lens.isVisible(),false);
  A.deepEqual(errors,[]);console.log(engine,width,height,'3 district views, modal focus, replay lights and unchanged save');await p.close();
  function roomPhase(){return e('cityRoom').getAttribute('data-lamp-phase');}
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
