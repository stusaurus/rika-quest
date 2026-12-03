const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium',b=await pw[engine].launch();
 try{for(const [width,height] of [[834,1112],[390,844],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'reservoir.html')).href);
  const e=id=>p.locator('#'+id),chute=e('chute5'),grip=e('chuteGripHit5'),screen=e('reservoir'),tank=e('basin5');
  const linked=()=>chute.getAttribute('aria-pressed');
  const touches=engine==='chromium'?await p.context().newCDPSession(p):null;
  async function moveGrip(dy,finish='up',releaseLinked='false',mustPreview=true){
   await grip.scrollIntoViewIfNeeded();
   const b=await grip.boundingBox();
   A.ok(b&&b.width>=44&&b.height>=44,JSON.stringify({engine,width,height,b}));
   const start={x:b.x+b.width/2,y:b.y+b.height/2};
   A.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,start),'chuteGripHit5');
   const y=dy*Math.abs(await screen.evaluate(n=>n.getScreenCTM().d));
   if(touches){
    await touches.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
    for(let i=1;i<=8;i++)await touches.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x,y:start.y+y*i/8}]});
   }else{await p.mouse.move(start.x,start.y);await p.mouse.down();await p.mouse.move(start.x,start.y+y,{steps:8});}
   if(mustPreview)A.equal(await chute.getAttribute('data-dragging'),'true',JSON.stringify({engine,width,dy,start,y}));
   A.equal(await linked(),releaseLinked);
   if(finish==='shot'&&process.env.ULTRA_SHOTS)await screen.screenshot({path:join(process.env.ULTRA_SHOTS,'reservoir-chute-drag-'+width+'.png')});
   if(touches)await touches.send('Input.dispatchTouchEvent',{type:finish==='cancel'?'touchCancel':'touchEnd',touchPoints:[]});
   else await p.mouse.up();
   A.equal(await chute.getAttribute('data-dragging'),null);
  }
  A.equal(await linked(),'false');A.equal(await screen.getAttribute('data-remaining'),'12');
  await moveGrip(-18,'up','false',false);A.equal(await linked(),'false','short pull cannot connect');
  if(touches){await moveGrip(-43,'cancel');A.equal(await linked(),'false','cancel must roll back even at the target angle');}
  await moveGrip(-43,'shot');A.equal(await linked(),'true');
  A.equal(await screen.getAttribute('data-remaining'),'12');A.equal(await tank.getAttribute('data-channel'),'0');
  await moveGrip(43,'up','true');A.equal(await linked(),'false','route can be released');
  await chute.focus();await p.keyboard.press('Enter');A.equal(await linked(),'true');
  await p.reload();A.equal(await linked(),'true','only latched state is restored');
  // User can still choose the real valve and receive water, rather than
  // the UI merely marking the drag as successful.
  await e('ventHigh5').tap();await e('valve5').tap();
  await p.waitForFunction(()=>+document.querySelector('#basin5').dataset.channel>=3);
  A.equal(await screen.getAttribute('data-missed-chute'),'0');
  await e('reservoirWon').waitFor();
  A.ok(+await tank.getAttribute('data-channel')>=20);
  A.equal(await chute.getAttribute('aria-disabled'),'true');
  A.deepEqual(errors,[]);console.log(engine,width,height,'preview only, short/cancel rollback, latch, release, saved latch and water');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
