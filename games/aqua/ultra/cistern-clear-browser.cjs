const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const [width,height] of [[390,844],[834,1112]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(join(__dirname,'cistern.html')).href);
  const e=id=>p.locator('#'+id),cue=e('cisternTouchCue'),pump=e('pumpHandle'),tip=e('hoseTip'),fixture=e('hoseCoupler'),gate=e('gateExit');
  A.match(await cue.textContent(),/ドラッグ/);A.equal(await pump.getAttribute('tabindex'),'0');
  await fixture.tap();await tip.focus();
  for(let i=0;i<10;i++)await p.keyboard.press('ArrowRight');
  for(let i=0;i<5;i++)await p.keyboard.press('ArrowDown');
  await pump.focus();for(let i=0;i<2;i++){await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowDown');}
  await e('passed').waitFor({timeout:15000});A.equal(await gate.getAttribute('tabindex'),'0');
  A.equal(await p.evaluate(()=>document.activeElement.id),'gateExit');
  A.match(await cue.textContent(),/縄.*右の水門/);
  for(const n of [pump,tip,fixture]){
   A.equal(await n.getAttribute('tabindex'),'-1');A.equal(await n.getAttribute('aria-disabled'),'true');
  }
  const pos=await tip.getAttribute('transform'),linked=await fixture.getAttribute('aria-pressed'),note=await e('clue').textContent();
  await fixture.dispatchEvent('click');await tip.dispatchEvent('keydown',{key:'ArrowRight'});await pump.dispatchEvent('keydown',{key:'ArrowUp'});
  A.equal(await tip.getAttribute('transform'),pos);A.equal(await fixture.getAttribute('aria-pressed'),linked);A.equal(await e('clue').textContent(),note);
  A.equal(await e('cisternAssist').isVisible(),false);
  A.equal(await e('bellEntry2').getAttribute('tabindex'),'0');
  A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra2.v1')).s.won),true);
  await p.reload();await e('passed').waitFor();A.match(await cue.textContent(),/右の水門/);
  A.match(await e('clue').textContent(),/浮いて.*縄.*水門/);
  if(process.env.ULTRA_SHOTS)await cue.screenshot({path:join(process.env.ULTRA_SHOTS,'stage2-clear-cue-'+width+'.png')});
  await e('stageReset').tap();await e('aquaReplayYes').click();
  A.equal(await e('passed').isVisible(),false);A.equal(await pump.getAttribute('tabindex'),'0');A.match(await cue.textContent(),/ドラッグ/);
  A.deepEqual(errors,[]);console.log(eng,width,height,'real clear redirects focus from pump, locks successful equipment, preserves bell/reset and restored cue');await p.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
