const A=require('node:assert/strict'),{join}=require('node:path'),{mkdirSync}=require('node:fs'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),engine=process.env.ENGINE||'chromium';
(async()=>{
 const b=await pw[engine].launch();
 try{
 for(const [width,height,reduce] of [[834,1112,false],[390,844,true]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:reduce?'reduce':'no-preference'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'cistern.html')).href);
  const chamber=p.locator('#pumpAirVolume2'),bore=p.locator('#brassPump2'),scene=p.locator('#stageScene');
  const capture=async n=>{if(!process.env.ULTRA_SHOTS)return;mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await scene.screenshot({path:join(process.env.ULTRA_SHOTS,`pump-cutaway-${n}-${width}.png`)});};
  const sample=()=>bore.evaluate(el=>{
   const g=id=>document.getElementById(id);
   const painted=id=>getComputedStyle(g(id)).display!=='none';
   return {phase:el.dataset.stroke,intake:painted('pumpAirIntake2'),discharge:painted('pumpAirDischarge2'),
    amount:+g('pumpAirVolume2').getAttribute('height'),air:+g('vesselState').dataset.air,
    motion:getComputedStyle(g('pumpAirIntake2').querySelector('.pumpAirTrack2')).animationName};
  });
  const a=await sample();A.deepEqual([a.phase,a.intake,a.discharge,a.air],['rest',false,false,0]);A.equal(a.amount,17);
  A.equal(await chamber.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
  await capture('rest');
  await p.locator('#pumpHandle').focus();
  await p.keyboard.press('ArrowDown');A.equal((await sample()).phase,'rest');
  await p.keyboard.press('ArrowUp');
  const up=await sample();A.deepEqual([up.phase,up.intake,up.discharge,up.amount,up.air],['intake',true,false,84,0]);A.equal(up.motion,reduce?'none':'pumpAirSweep2');
  await capture('intake');
  await p.keyboard.press('ArrowDown');
  const down=await sample();A.deepEqual([down.phase,down.intake,down.discharge,down.amount,down.air],['discharge',false,true,17,0]);
  A.equal(await p.locator('#airTrail2').getAttribute('data-outlet'),'pump');
  await capture('discharge');
  await p.waitForFunction(()=>document.querySelector('#brassPump2').dataset.stroke==='rest');
  await p.reload();
  A.equal((await sample()).phase,'rest');
  A.deepEqual(errors,[]);await p.close();
  console.log(engine,width,'actual pump input shows intake, cylinder travel, disconnected air exit, and motion-limited rest without adding cup air');
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
