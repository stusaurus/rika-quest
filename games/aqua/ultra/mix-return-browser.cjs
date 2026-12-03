const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const E=process.env.ENGINE||'chromium',b=await PW[E].launch();
 try{for(const width of [390,834]){
  const p=await b.newPage({viewport:{width,height:width===390?844:1112},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(join(__dirname,'mix.html')).href);
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap(),tint=()=>e('flaskSurface6').getAttribute('stop-color');
  const count=()=>e('recipe6').evaluate(n=>[+n.dataset.water,+n.dataset.gold]);
  const done=id=>e(id).waitFor({state:'hidden'});
  await tap('mixAssistToggle');await tap('doseButton6');
  for(const which of ['water','water','gold']){
   await tap(which+'6');await tap('handle6');await tap('handle6');await tap('cup6');await tap('handle6');await tap('handle6');
  }
  A.deepEqual(await count(),[4,2]);const before=await tint();
  await tap('splitTap6');await done('splitStream6');A.deepEqual(await count(),[2,1]);
  A.equal(await e('returnHint6').isVisible(),true);A.equal(await e('splitSample6').getAttribute('fill'),before);
  if(process.env.PROOF_DIR)await e('mixroom').screenshot({path:join(process.env.PROOF_DIR,`ready-${width}.png`)});
  await p.reload();A.deepEqual(await count(),[2,1]);A.equal(await e('splitTap6').getAttribute('data-mode'),'return');
  await tap('splitTap6');
  A.deepEqual(await count(),[4,2]);A.equal(await tint(),before);A.equal(await e('mixWon').isVisible(),false);
  A.match(await e('note6').textContent(),/水面は上がった.*色は同じ/);
  if(process.env.PROOF_DIR&&width===390){
   await e('returnPour6').waitFor({state:'visible'});
   await e('mixroom').screenshot({path:join(process.env.PROOF_DIR,'pour-390.png')});
  }
  await done('returnPour6');await p.reload();A.deepEqual(await count(),[4,2]);
  A.equal(await e('splitSample6').isVisible(),false);A.equal(await e('splitTap6').getAttribute('data-mode'),'split');
  await tap('mixAssistToggle');await tap('inspect6');A.equal(await e('amountDial6').getAttribute('data-reading'),'high');
  A.equal(await e('mixWon').isVisible(),false);
  await tap('splitTap6');await done('splitStream6');await tap('inspect6');await e('mixWon').waitFor();
  A.equal(await e('splitTap6').getAttribute('aria-disabled'),'true');
  await tap('reset6');await e('aquaReplayYes').click();A.deepEqual(await count(),[0,0]);
  A.deepEqual(errors,[]);await p.close();console.log(E,width,'real split, reload, recombine, exact color/overfill, repeat, clear and reset');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
