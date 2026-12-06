const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium', b=await pw[engine].launch();
 try{
  for(const width of [834,390]){
   const page=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'}); const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(pathToFileURL(join(__dirname,'mix.html')).href);
   await page.locator('#mixroom').waitFor();
   await page.evaluate(()=>document.fonts.ready);
   const stage=page.locator('.visual'),mount=page.locator('#mixBench6');
   A.ok(await mount.isVisible());A.equal(await mount.locator('use[href="#mixBenchRosette6"]').count(),2);
   const inert=await mount.evaluate(g=>[...g.querySelectorAll('*'),g].every(el=>getComputedStyle(el).pointerEvents==='none'));
   A.equal(inert,true);
   const hit=async()=>page.evaluate(()=>Object.fromEntries([['#doseCamHit6','doseCam6'],['#assayHit6','assay6'],['#touchBulb6','touchBulb6']].map(([sel,id])=>{
    const r=document.querySelector(sel).getBoundingClientRect();
    const n=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return [id,{id:n?.closest('[role=button],#shaftTouchGrip,#touchBulb6')?.id,w:r.width,h:r.height}];
   })));
   const targets=await hit(); for(const [name,q] of Object.entries(targets))A.ok(q.id===name&&q.w>=44&&q.h>=44,JSON.stringify({width,name,q}));
   if(process.env.ULTRA_SHOTS){
    await mount.evaluate(n=>{n.style.display='none'});
    await stage.screenshot({path:join(process.env.ULTRA_SHOTS,'before-'+width+'.png'),animations:'disabled'});
    await mount.evaluate(n=>{n.style.removeProperty('display')});
    await stage.screenshot({path:join(process.env.ULTRA_SHOTS,'after-'+width+'.png'),animations:'disabled'});
   }
   A.deepEqual(await hit(),targets);
   await page.locator('#doseCamHit6').tap();
   A.equal(await page.locator('#doseCam6').getAttribute('aria-pressed'),'true');
   A.deepEqual(errors,[]);
   await page.close();console.log(engine,width,'carved mixing workbench, inert layer, same real hit locations');
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
