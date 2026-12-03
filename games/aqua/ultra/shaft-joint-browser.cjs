const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium',b=await PW[engine].launch();
 try{for(const width of [390,834]){
  const p=await b.newPage({viewport:{width,height:width===390?844:1112},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'shaft.html')).href);
  const e=id=>p.locator('#'+id),l=e('shaftPlunger'),pair=e('couplingCompare3'),mark=e('couplingMark3'),tube=e('shaftCoupler');
  const key=async (node,k)=>{await node.focus();await p.keyboard.press(k);};
  const cage=()=>e('shaftCage').getAttribute('transform');
  const tied=()=>e('liftExit').getAttribute('aria-hidden');
  await key(tube,'ArrowLeft');await key(l,'End');
  A.equal(await cage(),'translate(0 0)');A.equal(await pair.isVisible(),false);
  await key(e('shaftPin'),'Enter');await key(l,'End');
  A.equal(await cage(),'translate(0 0)');A.equal(await e('observe').textContent(),'押し棒は動いた。でも、切れ目の先のかごは動かなかった。');
  A.equal(await pair.isVisible(),false);
  await p.reload();
  A.equal(await tube.getAttribute('aria-pressed'),'false');
  await key(tube,'ArrowRight');await l.focus();
  for(let i=0;i<5;i++)await p.keyboard.press('ArrowDown');
  A.notEqual(await cage(),'translate(0 0)');A.equal(await pair.isVisible(),false,'85 does not match 100');
  await key(e('cargoDock3'),'Enter');await key(l,'End');
  A.equal(await pair.isVisible(),false,'different load is not comparable');
  await key(e('cargoDock3'),'Enter');await key(l,'End');
  A.equal(await pair.isVisible(),true);
  A.equal(await mark.isVisible(),true);
  A.equal(await e('apartCouplingResult3').textContent(),'動かない');
  A.equal(await e('joinedCouplingResult3').textContent(),'途中まで上がる');
  A.equal(await tied(),'true');
  const height=await e('couplingUp3').getAttribute('transform');
  await key(tube,'ArrowLeft');
  A.equal(await cage(),'translate(0 0)');
  A.equal(await e('couplingUp3').getAttribute('transform'),height);
  await p.reload();
  A.equal(await mark.isVisible(),true);
  if(process.env.PROOF_DIR){
   await e('shaft').screenshot({path:join(process.env.PROOF_DIR,`joint-scene-${width}.png`)});
   await pair.screenshot({path:join(process.env.PROOF_DIR,`joint-results-${width}.png`)});
  }
  await key(e('chargeWater3'),'Enter');
  A.equal(await pair.isVisible(),false,'different fill is not comparable');
  await e('shaftReset').click();await e('aquaReplayYes').click();
  A.equal(await mark.isVisible(),false);A.equal(await pair.isVisible(),false);
  A.deepEqual(errors,[]);
  await p.close();console.log(engine,width,'actual locked/disconnected, equal and mismatched comparison, reload, reset');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
