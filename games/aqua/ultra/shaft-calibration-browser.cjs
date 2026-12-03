const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium',b=await PW[engine].launch();
 try{for(const [width,height] of [[834,1112],[390,844],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(join(__dirname,'shaft.html')).href);
  const e=id=>p.locator('#'+id),cal=e('liftCalibrator3'),lever=e('shaftPlunger'),air=e('airPressureFlag3'),water=e('waterPressureFlag3'),link=e('calibrationLink3');
  const state=async q=>{A.equal(await cal.getAttribute('data-calibration'),q);A.equal(await link.isVisible(),q==='coupled');};
  await state('empty');A.equal(await air.isVisible(),false);A.equal(await water.isVisible(),false);
  await lever.focus();await p.keyboard.press('End');await state('one');
  A.equal(await air.isVisible(),true);A.equal(await water.isVisible(),false);
  await e('chargeWater3').tap();await lever.focus();
  for(let i=0;i<4;i++)await p.keyboard.press('ArrowDown');
  await state('different');
  A.notEqual(await air.getAttribute('transform'),await water.getAttribute('transform'));
  A.equal(await e('liftExit').getAttribute('aria-hidden'),'true');
  await p.keyboard.press('End');await state('coupled');
  A.equal(await air.getAttribute('transform'),await water.getAttribute('transform'));
  A.equal(await e('liftExit').getAttribute('aria-hidden'),'true');
  await p.reload();await state('coupled');
  A.equal(await e('shaftPassed').isVisible(),false);
  await e('shaftReset').tap();await e('aquaReplayYes').click();await state('empty');
  A.deepEqual(errors,[]);await p.close();console.log(engine,width,'separate, mismatched, paired and persisted calibration explicitly seen before exit');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
