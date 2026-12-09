const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await PW[eng].launch(),url=pathToFileURL(join(__dirname,'index.html')).href;
 const widths=[[834,1112],[390,844],[812,375]];
 try{for(const [width,height] of widths){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap(),tank=e('tank');
  await tap('findCup');await p.waitForFunction(()=>!document.querySelector('#launch').disabled);await tap('launch');await tank.waitFor();
  const move=async (a,z,cancel=false)=>{
   await tank.scrollIntoViewIfNeeded();
   const tr=await tank.evaluate((s,q)=>q.map(([x,y])=>{const u=s.createSVGPoint();u.x=x;u.y=y;const v=u.matrixTransform(s.getScreenCTM());return [v.x,v.y]}),[a,z]);
   if(eng==='chromium'){
    const c=await p.context().newCDPSession(p),send=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
    await send('touchStart',[{x:tr[0][0],y:tr[0][1]}]);
    for(let j=1;j<=22;j++)await send('touchMove',[{x:tr[0][0]+(tr[1][0]-tr[0][0])*j/22,y:tr[0][1]+(tr[1][1]-tr[0][1])*j/22}]);
    await send(cancel?'touchCancel':'touchEnd',[]);await c.detach();
   }else{await p.mouse.move(...tr[0]);await p.mouse.down();await p.mouse.move(...tr[1],{steps:22});await p.mouse.up();}
  };
  A.equal(await e('paperStain').isVisible(),false);
  const drips=e('cupDrips');
  A.equal(await drips.isVisible(),false);
  await move([174,145],[174,178]);
  A.equal(await tank.getAttribute('data-wet'),'false');
  A.equal(await drips.isVisible(),false);
  await move([174,178],[174,145]);
  A.equal(await tank.getAttribute('data-wet'),'false');
  A.equal(await drips.getAttribute('data-witness'),'rim');
  A.match(await e('cupDripLanding').getAttribute('transform'),/^translate\(.+ 223\)$/);
  A.equal(await drips.evaluate(n=>[...n.querySelectorAll('*')].flatMap(x=>x.getAnimations()).length),0);
  A.equal(await drips.evaluate(x=>getComputedStyle(x).pointerEvents),'none');
  if(false){
   mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});
   await p.screenshot({path:join(process.env.ULTRA_SHOTS,'glass-rim-drip.png'),animations:'disabled'});
  }
  await drips.waitFor({state:'hidden'});A.equal(await e('paperStain').isVisible(),false);
  if(eng==='chromium'){
   await move([174,145],[343,271],true);
   A.equal(await tank.getAttribute('data-wet'),'false');
   A.equal(await e('paperStain').isVisible(),false);
  }
  await move([174,145],[343,253]);
  A.equal(await tank.getAttribute('data-wet'),'true',JSON.stringify({eng,width}));
  A.equal(await e('paperContact').isVisible(),true);
  A.equal(await e('paperStain').isVisible(),false);
  const wet=await e('paperWaterTint').getAttribute('points');
  await move([343,253],[343,151]);
  A.equal(await tank.getAttribute('data-wet'),'true');
  A.equal(await e('paperContact').isVisible(),false);
  A.equal(await e('paperStain').isVisible(),true);
  A.equal(await e('paper').getAttribute('data-previous-contact'),'true');
  A.match(await e('observation').textContent(),/しみが残った/);
  A.equal(await e('paperStainFill').getAttribute('points'),wet);
  await e('tiltWheel').focus();await p.keyboard.press('ArrowRight');
  A.equal(await e('paperStainFill').getAttribute('points'),wet,'the stain stays on the parchment instead of staying horizontal in the room');
  if(process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'parchment-stain-'+width+'.png'),animations:'disabled'});}
  await tap('findTools');await tap('findPlug');
  await p.waitForFunction(()=>document.getElementById('findPlug').dataset.found==='true');
  await tap('workshopDoor');await e('bench').waitFor();
  A.equal(await e('benchPaperStain').isVisible(),true);
  const expect=wet.trim().split(' ').map(pt=>{const [x,y]=pt.split(',').map(Number);return [139+x*1.2,202+y*1.56+x*.033];});
  const seen=(await e('benchPaperSoak').getAttribute('points')).trim().split(' ').map(pt=>pt.split(',').map(Number));
  A.equal(seen.length,expect.length);
  for (let i=0;i<seen.length;i++)for(let j=0;j<2;j++)A.ok(Math.abs(expect[i][j]-seen[i][j])<.025);
  A.match(await e('benchHint').textContent(),/しみが残っている/);
  await tap('benchRestore');
  A.equal(await e('benchPaperStain').isVisible(),true,'swapping glass cannot remove the parchment stain');
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'workshop-wet-'+width+'.png'),animations:'disabled'});
  await tap('fromBench');await tank.waitFor();A.equal(await tank.getAttribute('data-wet'),'false');
  await tap('backWorkshop');await e('bench').waitFor();
  A.equal(await e('benchPaperStain').isVisible(),false,'a new trial uses a fresh parchment');
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'workshop-dry-'+width+'.png'),animations:'disabled'});
  A.deepEqual(errors,[]);
  console.log(eng,width,height,'observed stain carries through temple and vessel swap; new attempt clears it');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
