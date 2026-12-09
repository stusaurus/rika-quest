const A=require('node:assert/strict');
module.exports=async function verifyCityIntake(p,e,shot,{lookAtFailure=true}={}){
 const h=async()=>+(await e('tank7').getAttribute('height'));
 const hidden=id=>e(id).evaluate(x=>x.hasAttribute('hidden'));
 const isOpen=()=>e('mouth7').getAttribute('aria-pressed');
 const expectStatus=value=>p.waitForFunction(v=>document.querySelector('#cityRoom')?.dataset.status===v,value);
 const expectAir=v=>p.waitForFunction(x=>document.querySelector('#breath7')?.hasAttribute('hidden')===!x,v);
 const expectOpen=v=>p.waitForFunction(x=>document.querySelector('#mouth7')?.getAttribute('aria-pressed')===String(x),v);
 const snap=async n=>{if(shot)await e('cityScene').screenshot({path:shot(n),animations:'disabled'});};
 const expectedStart=await h();A.equal(expectedStart,78);A.equal(await isOpen(),'false');A.equal(await hidden('intakeOpening7'),true);A.equal(await hidden('breath7'),true);
 const target=e('cityVentTouch7');const art=e('shutterPaint7');
 const tapCap=async()=>{
  await e('cityScene').scrollIntoViewIfNeeded();const b=await target.boundingBox();A.ok(b&&b.width>=43.9&&b.height>=43.9,b);
  const x=await art.evaluate(el=>{
   const svg=el.ownerSVGElement,p=svg.createSVGPoint();p.x=405;p.y=251;
   const q=p.matrixTransform(svg.getScreenCTM());return [q.x,q.y];
  });
  A.equal(await p.evaluate(([xx,y])=>document.elementFromPoint(xx,y)?.closest('g[role=button]')?.id,x),'mouth7');
  await p.touchscreen.tap(...x);
 };
 const validatedImages=await p.evaluate(async()=>{
  return await Promise.all(['ventCollarPaint7','shutterPaint7'].map(async id=>{
    const i=new Image();i.src=document.getElementById(id).getAttribute('href');await i.decode();return i.naturalWidth;
  }));
 });A.ok(validatedImages.every(w=>w>=180),validatedImages);
 await snap('closed');
 await e('bookCase7').tap();await e('branch7').tap();
 if(lookAtFailure){
  await e('sluice7').tap();await expectStatus('noAir');A.equal(await h(),expectedStart);await expectAir(false);
  await snap('blocked');await e('sluice7').tap();await expectAir(false);
 }
 await tapCap();await expectOpen(true);A.equal(await hidden('intakeOpening7'),false);A.match(await e('shutter7').getAttribute('transform'),/^rotate\(80 432 258.5\)$/);
 A.equal(await h(),expectedStart);await expectAir(false);
 await e('shutter7').evaluate(x=>Promise.all(x.getAnimations().map(a=>a.finished.catch(()=>{}))));
 await snap('open-idle');
 await p.reload();await expectOpen(true);A.equal(await h(),expectedStart);await expectAir(false);
 await e('mouth7').focus();await e('mouth7').press('Enter');await expectOpen(false);
 await e('mouth7').press('Space');await expectOpen(true);
 await e('sluice7').tap();await expectAir(true);
 A.match(await e('cityRoom').getAttribute('data-status'),/noAir|ready|garden/);
 await snap('air-current');await expectStatus('gardenReady');await expectAir(false);A.ok(await h()<expectedStart);
 await e('branch7').tap();await e('sluice7').tap();await e('cityWon').waitFor();await expectAir(false);
 await p.reload();await e('cityWon').waitFor();A.equal(await e('meter7').textContent(),'5 / 5');
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
};
