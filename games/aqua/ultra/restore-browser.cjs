const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const width of [1280,834,390]){
  const p=await b.newPage({viewport:{width,height:width>=834?1000:844},hasTouch:width<1280});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'restore.html')).href);
  const e=id=>p.locator('#'+id),tap=id=>width<1280?e(id).tap():e(id).click();
  const room=e('cityRoom'),won=e('cityWon'); const state=v=>p.waitForFunction(v=>document.querySelector('#cityRoom').dataset.status===v,v);
  const shot=async n=>{if((width===834||width===390)&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,n+'-'+width+'.png'),animations:'disabled'});}};
  await room.waitFor();await shot('city-before');A.equal(await won.isVisible(),false);
  await tap('gate7');await state('noAir');A.equal(await room.getAttribute('data-water'),'9');await tap('gate7');
  await tap('hose7');await tap('vent7');await tap('gate7');await state('bookWet');A.equal(await e('bookWet7').isVisible(),true);A.match(await e('note7').textContent(),/ぬれた/);A.equal(await e('meter7').textContent(),'0 / 5');
  await tap('resetWater7');await tap('plug7');await tap('gate7');await state('garden');A.equal(await e('meter7').textContent(),'0 / 5');
  await tap('resetWater7');await tap('hose7');await tap('gate7');await state('turning');A.equal(await room.getAttribute('data-running-wheel'),'true');A.equal(await e('breath7').isVisible(),true);A.equal(await e('bookWet7').isVisible(),false);
  await won.waitFor();A.equal(await p.locator('.companion').getAttribute('data-companion'),'delight');A.equal(await room.getAttribute('data-city'),'true');A.equal(await e('meter7').textContent(),'5 / 5');await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('#cityLights7')).opacity)>.9);await shot('city-restored');
  await p.reload();A.equal(await won.isVisible(),true);
  p.once('dialog',d=>d.accept());await tap('reset7');A.equal(await won.isVisible(),false);A.equal(await room.getAttribute('data-water'),'9');A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  A.deepEqual(errors,[]);await p.close();console.log(eng,width,'city exact offline, no vent, wet relic, wrong branch, restoration animation, reload/reset');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
