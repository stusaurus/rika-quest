const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),engine=process.env.ENGINE||'chromium';
(async()=>{
 const b=await pw[engine].launch();
 try{
 for(const [width,height,reduce] of [[834,1112,false],[390,844,true],[844,390,false]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:reduce?'reduce':'no-preference'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'reservoir.html')).href);
  const id=s=>p.locator('#'+s),tap=s=>id(s).tap();
  const level=()=>id('reservoir').getAttribute('data-water');
  const shot=async n=>{const out=process.env.ULTRA_SHOTS;if(!out)return;mkdirSync(out,{recursive:true});await id('reservoir').screenshot({path:join(out,`reservoir-headspace-${n}-${width}.png`)});};
  const shared=async()=>{
   const {w,m,depth,pointer}=await p.evaluate(()=>{
    const n=id=>document.getElementById(id);
    return {w:n('tankWater5').getAttribute('d'),m:n('tankDryMask5').getAttribute('d'),depth:n('tankDepthFill5').getAttribute('d'),pointer:getComputedStyle(n('tankHeadspaceWitness5')).pointerEvents};
   });
   A.equal(depth,w);
   if(w)A.equal(m.replace('V99H142Z',''),w.replace('V347H142Z',''));
   else A.equal(m,'M142 99H440V347H142Z');
   A.equal(pointer,'none');
  };
  A.equal(await id('tankAirRoute5').isVisible(),false);await shared();
  const before=await level();
  await shot('rest');
  await tap('chute5');await tap('valve5');
  await p.waitForFunction(()=>document.querySelector('#reservoir').dataset.airSource==='outlet');
  A.equal(await id('tankAirRoute5').isVisible(),false);
  await tap('valve5');const held=await id('reservoir').getAttribute('data-remaining');
  await tap('ventHigh5');A.equal(await id('tankAirRoute5').isVisible(),false);
  A.equal(await id('reservoir').getAttribute('data-remaining'),held);
  await tap('valve5');await p.waitForFunction(()=>document.querySelector('#reservoir').dataset.airSource==='upper');
  A.equal(await id('tankAirRoute5').isVisible(),true);await shared();
  A.notEqual(await level(),before);
  A.equal(await id('tankAirRoute5').locator('.tankAirDashes5').evaluate(n=>getComputedStyle(n).animationName),reduce?'none':'tankBreathe5');
  await shot('steady');
  await id('reservoirWon').waitFor();A.equal(await id('tankAirRoute5').isVisible(),false);
  A.ok(+await id('basin5').getAttribute('data-channel')>=20);
  await p.reload();A.equal(await id('tankAirRoute5').isVisible(),false);await shared();A.deepEqual(errors,[]);
  await p.close();console.log(engine,width,'sealed gurgle, pause, upper air occupies only dry region as water falls, actual target and resume');
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
