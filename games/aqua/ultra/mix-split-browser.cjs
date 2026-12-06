const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium',b=await pw[engine].launch();
 try{for(const [width,height] of [[834,1112],[390,844],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'mix.html')).href);
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap(),panel=e('overfillWitness6'),prior=e('overfillPrior6'),right=e('overfillAfter6');
  const count=()=>e('recipe6').evaluate(n=>[+n.dataset.water,+n.dataset.gold]);
  const read=()=>e('mixroom').evaluate(n=>[n.querySelector('#amountDial6').dataset.reading,n.querySelector('#ratioDial6').dataset.reading]);
  const ready=async()=>{if(!(await e('handle6').isVisible()))await tap('mixAssistToggle');};
  const doses=async(k,n,d=2)=>{
   await ready(); const meter=e('mixroom');
   if(Number(await meter.getAttribute('data-dose'))!==d)await tap('doseButton6');
   for(let i=0;i<n;i++){
    await tap(k+'6');await tap('handle6');await tap('handle6');
    await tap('cup6');await tap('handle6');await tap('handle6');
   }
  };
  A.equal(await panel.isVisible(),false);
  await doses('water',2);await doses('gold',1);
  A.deepEqual(await count(),[4,2]);A.equal(await panel.isVisible(),false);
  await tap('inspect6');
  A.deepEqual(await read(),['high','match']);A.equal(await e('mixWon').isVisible(),false);
  await panel.waitFor();
  A.equal(await prior.getAttribute('data-total'),'6');A.equal(await right.isVisible(),false);
  A.equal(await e('assayWitness6').isVisible(),false);
  await tap('splitTap6');A.deepEqual(await count(),[2,1]);
  A.equal(await e('splitSample6').isVisible(),true);A.equal(await e('mixWon').isVisible(),false);
  await p.reload();A.deepEqual(await count(),[2,1]);A.equal(await e('splitSample6').isVisible(),true);
  await tap('inspect6');await e('mixWon').waitFor();
  await right.waitFor();A.equal(await right.getAttribute('data-total'),'3');
  const colors=await p.evaluate(()=>[getComputedStyle(document.querySelector('#flaskSurface6')).stopColor,getComputedStyle(document.querySelector('#splitSample6')).fill]);
  A.equal(colors[0],colors[1]);
  if(process.env.ULTRA_SHOTS)await e('mixroom').screenshot({path:join(process.env.ULTRA_SHOTS,'mix-split-'+width+'.png')});
  await p.reload();await right.waitFor();A.equal(await e('splitSample6').isVisible(),true);
  await tap('reset6');await e('aquaReplayYes').click();A.equal(await panel.isVisible(),false);
  A.deepEqual(await count(),[0,0]);
  await doses('water',1);await doses('gold',2);
  A.deepEqual(await count(),[2,4]);
  await tap('inspect6');A.deepEqual(await read(),['high','goldHeavy']);
  const tintBefore=await e('flaskSurface6').getAttribute('stop-color');
  await tap('splitTap6');A.deepEqual(await count(),[1,2]);
  A.equal(await e('splitSample6').getAttribute('fill'),tintBefore);
  await tap('inspect6');A.deepEqual(await read(),['match','goldHeavy']);
  A.equal(await e('mixWon').isVisible(),false);
  await p.reload();A.deepEqual(await count(),[1,2]);A.equal(await e('mixWon').isVisible(),false);
  await tap('reset6');await e('aquaReplayYes').click();A.deepEqual(await count(),[0,0]);
  if(width===834){
   await p.emulateMedia({reducedMotion:'no-preference'});
   await p.evaluate(()=>{
    const animate=Element.prototype.animate;
    Element.prototype.animate=function(...args){
     const a=animate.apply(this,args);
     if(this.id==='drop6')Object.defineProperty(a,'onfinish',{set(){}});
     return a;
    };
   });
   await ready();await tap('water6');await tap('handle6');await tap('handle6');await tap('cup6');await tap('handle6');
   A.deepEqual(await count(),[1,0]);
   await p.waitForFunction(()=>document.getElementById('drop6').hasAttribute('hidden'),null,{polling:80,timeout:4000});
  }
  A.deepEqual(errors,[]);
  console.log(engine,width,height,'real half-sample 4+2 to 2+1, identical colors, no automatic win, reload/reset');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
