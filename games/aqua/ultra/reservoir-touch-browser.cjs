const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',browser=await pw[eng].launch();
 const url=pathToFileURL(join(__dirname,'reservoir.html')).href;
 try{for(const [width,height] of [[834,1112],[390,844],[844,390]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:eng==='chromium',deviceScaleFactor:1});
  const c=eng==='chromium'?await p.context().newCDPSession(p):null;
  const touch=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
  const get=id=>p.locator('#'+id);
  const state=()=>p.evaluate(()=>({route:document.getElementById('chute5').getAttribute('aria-pressed'),valve:document.getElementById('valve5').getAttribute('aria-pressed'),vent:document.getElementById('ventHigh5').getAttribute('aria-pressed')}));
  const center=async id=>{
   const box=await get(id).locator('.largeTap').boundingBox();
   A.ok(box&&box.width>=44&&box.height>=44,JSON.stringify({id,width,box}));
   return {x:box.x+box.width/2,y:box.y+box.height/2};
  };
  for(let i=0;i<4;i++){
   await p.goto(url);await p.evaluate(()=>localStorage.clear());await p.reload();
   await p.waitForFunction(()=>document.getElementById('reservoir').dataset.ready==='true');
   let route=await center('chute5'),valve=await center('valve5');
   if(route.y>height-25){await p.evaluate(d=>scrollBy(0,d),route.y-height*.74);route=await center('chute5');valve=await center('valve5');}
   const footprint=await p.evaluate(([a,b])=>[a,b].map(t=>document.elementFromPoint(t.x,t.y)?.closest('[role=button]')?.id),[route,valve]);
   A.deepEqual(footprint,['chute5','valve5']);
   if(i===2)await p.evaluate(()=>{
    // Model a browser/tap stream which does not deliver the compatibility click.
    addEventListener('click',e=>{
     if(e.target.closest?.('#valve5, #chute5'))e.stopImmediatePropagation();
    },true);
   });
   const t=at=>p.touchscreen.tap(at.x,at.y);
   await t(route);await t(valve);
   const after=await state();
   A.deepEqual(after,{route:'true',valve:'true',vent:'false'},JSON.stringify({eng,width,i,after}));
   await t(valve);A.equal((await state()).valve,'false','each touch toggles exactly once');
   if(i===3&&c&&width===390){
    const original=await state();
    await touch('touchStart',[valve]);
    for(let n=1;n<=8;n++)await touch('touchMove',[{x:valve.x,y:valve.y-n*11}]);
    await touch('touchEnd',[]);
    A.deepEqual(await state(),original,'swipe to scroll must never toggle a mechanism');
    await p.evaluate(()=>scrollTo(0,0));
   }
   if(i===3){
    await get('ventHigh5').focus();await p.keyboard.press('Enter');A.equal((await state()).vent,'true');
    await get('ventHigh5').click();A.equal((await state()).vent,'false');
   }
  }
  await p.close();console.log(eng,width,height,'4 direct rapid touch pairs; one toggle per tap, swipe safety where supported, keyboard/click intact');
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
