const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium', b=await pw[engine].launch();
 try{
  for(const width of [834,390]){
   const page=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'}); const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(pathToFileURL(join(__dirname,'shaft.html')).href);
   await page.locator('#shaft[data-ready=true]').waitFor();
   await page.evaluate(()=>document.fonts.ready);
   const stage=page.locator('.visual'),mount=page.locator('#shaftMounting3');
   A.ok(await mount.isVisible());A.equal(await mount.locator('use[href="#shaftRailSeat3"]').count(),6);
   const inert=await mount.evaluate(g=>[...g.querySelectorAll('*'),g].every(el=>getComputedStyle(el).pointerEvents==='none'));
   A.equal(inert,true);
   const hit=async()=>page.evaluate(()=>Object.fromEntries([['#shaftTouchGrip','shaftTouchGrip'],['#chargeWater3 .chargeHit3','chargeWater3'],['#shaftCoupler .shaftCoupleHit','shaftCoupler'],['#shaftPin .pinHit','shaftPin'],['#cargoDock3 .cargoHit3','cargoDock3']].map(([sel,id])=>{
    const r=document.querySelector(sel).getBoundingClientRect();
    const n=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return [id,{id:n?.closest('[role=button],#shaftTouchGrip')?.id,w:r.width,h:r.height}];
   })));
   const targets=await hit(); for(const [name,q] of Object.entries(targets))A.ok(q.id===name&&q.w>=44&&q.h>=44,JSON.stringify({width,name,q}));
   if(process.env.ULTRA_SHOTS){
    await mount.evaluate(n=>{n.style.display='none'});
    await stage.screenshot({path:join(process.env.ULTRA_SHOTS,'before-'+width+'.png'),animations:'disabled'});
    await mount.evaluate(n=>{n.style.removeProperty('display')});
    await stage.screenshot({path:join(process.env.ULTRA_SHOTS,'after-'+width+'.png'),animations:'disabled'});
   }
   A.deepEqual(await hit(),targets);
   await page.locator('#chargeWater3').tap();
   A.equal(await page.locator('#shaft').getAttribute('data-medium'),'water');
   A.deepEqual(errors,[]);
   await page.close();console.log(engine,width,'mounted shaft art, inert layer, same real hit locations');
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
