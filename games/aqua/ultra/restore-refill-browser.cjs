const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const model=require('./restore-model.js');
for(const n of [4,5]){
 let s={...model.INITIAL,seal:true,vent:true,flow:true};
 for(let i=0;i<n;i++)s=model.act(s,'tick');
 A.deepEqual(model.recoveryNeed(s),{available:11-n,needed:7,short:n===5});
 const q=model.act(model.act(s,'flow',false),'recover');
 A.deepEqual(model.recoveryNeed(s),model.recoveryNeed(q));
}
A.deepEqual(model.recoveryNeed({...model.INITIAL,reservoir:4,turbine:2,garden:1}),{available:4,needed:4,short:false});
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const [width,height,ticks] of [[390,844,4],[834,1112,5],[390,844,5]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.clock.install({time:new Date('2026-12-03T00:00:00Z')});
  await p.goto(pathToFileURL(join(__dirname,'restore.html')).href);
  const e=id=>p.locator('#'+id),cue=e('cityTapCue'),reset=e('resetWater7'),room=e('cityRoom');
  async function tap(id){
   const n=e(id);await n.evaluate(n=>n.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
   const point=await n.evaluate(n=>{const b=n.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]});
   await p.touchscreen.tap(...point);
  }
  await tap('bookCase7');await tap('mouth7');
  A.equal(await e('bookCase7').getAttribute('aria-pressed'),'true');
  A.equal(await e('mouth7').getAttribute('aria-pressed'),'true');
  const now=await p.evaluate(()=>Date.now());
  await p.clock.pauseAt(new Date(now+200));
  await tap('sluice7');await p.clock.runFor(400*ticks+20);await tap('sluice7');
  A.equal(await room.getAttribute('data-water'),String(9-ticks));
  A.equal(await room.getAttribute('data-catch-water'),'2');
  A.equal(await e('recover7').isEnabled(),true);
  A.equal(await reset.evaluate(n=>n.classList.contains('primary')),ticks===5);
  if(ticks===5)A.match(await cue.textContent(),/全部戻しても.*足りない/);
  else A.doesNotMatch(await cue.textContent(),/足りない/);
  await tap('recover7');
  A.equal(await room.getAttribute('data-water'),String(11-ticks));
  A.equal(await reset.evaluate(n=>n.classList.contains('primary')),ticks===5);
  if(ticks===5){
   await tap('resetWater7');A.equal(await room.getAttribute('data-water'),'9');
   A.equal(await e('bookCase7').getAttribute('aria-pressed'),'true');
   A.equal(await e('mouth7').getAttribute('aria-pressed'),'true');
   A.equal(await room.getAttribute('data-branch'),'none');
   A.doesNotMatch(await cue.textContent(),/足りない/);
  }
  await tap('branch7');await tap('sluice7');await p.clock.runFor(845);
  A.equal(await room.getAttribute('data-status'),'gardenReady');
  await tap('branch7');await tap('sluice7');await p.clock.runFor(2045);
  A.equal(await room.getAttribute('data-status'),'restored');A.equal(await e('cityWon').isVisible(),true);
  A.deepEqual(errors,[]);console.log(eng,width,height,ticks,'physical taps, exact spill budget, recovery, correct refill highlight and complete clear');await p.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
