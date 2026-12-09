const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const [width,height] of [[390,844],[834,1112],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(join(__dirname,'shaft.html')).href);
  const e=id=>p.locator('#'+id),grip=e('shaftPlunger'),panel=e('sameForce');
  const sample=async id=>e(id).evaluate(n=>{
   const base=n.getBoundingClientRect(),rod=n.querySelector('b').getBoundingClientRect(),fill=n.querySelector('i').getBoundingClientRect();
   return {start:base.top,height:base.height,ratio:+n.dataset.ratio,rod:rod.height,flush:Math.abs(rod.bottom-fill.top)};
  });
  A.equal(await panel.isVisible(),false);
  await grip.focus();await p.keyboard.press('End');
  A.equal(await panel.isVisible(),false);
  await e('chargeWater3').tap();await grip.focus();await p.keyboard.press('End');await panel.waitFor();
  const x=await sample('airRemaining'),y=await sample('waterRemaining');
  A.equal(x.start,y.start);A.equal(x.height,y.height);
  A.ok(x.ratio<.45&&y.ratio>.94&&x.rod>y.rod+24,JSON.stringify({x,y}));
  A.ok(x.flush<3&&y.flush<3,JSON.stringify({x,y}));
  A.equal(await e('liftExit').getAttribute('aria-hidden'),'true');
  if(process.env.ULTRA_SHOTS)await panel.screenshot({path:join(process.env.ULTRA_SHOTS,'press-vials-'+width+'.png'),animations:'disabled'});
  await p.reload();await panel.waitFor();
  A.equal((await sample('airRemaining')).ratio,x.ratio);A.equal((await sample('waterRemaining')).ratio,y.ratio);
  A.deepEqual(errors,[]);
  console.log(eng,width,height,'actual equal force creates two correctly positioned rods at the same baseline; compare reload');await p.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
