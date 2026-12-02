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
  const checkComposition=async()=>{
   const a=await p.locator('.cityActor').boundingBox(),b=await room.boundingBox(),c=await e('cityScene').boundingBox();
   A.ok(Math.abs(b.height-c.height)<2,JSON.stringify({room:b,svg:c}));
   A.ok(a.width/b.width>=.13&&a.width/b.width<=.15,JSON.stringify({actor:a,room:b}));
   A.ok(a.x>=b.x&&a.x+a.width<b.x+b.width*.2);
   A.ok(a.y>b.y+b.height*.6&&a.y+a.height<=b.y+b.height);
  };
  await room.waitFor();await checkComposition();A.equal(await room.getAttribute('data-lamp-phase'),'0');await shot('city-before');
  const knobs=['bookCase7','mouth7','sluice7','branch7'];
  const touchAreas=await e('cityScene').evaluate((svg,items)=>items.map(id=>{
   const hit=document.querySelector('#'+id+' .cityTap'),b=hit.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
   return {id,w:b.width,h:b.height,actual:document.elementFromPoint(x,y)?.closest('[role=button]')?.id};
  }),knobs);
  for(const a of touchAreas)A.ok(a.w>=44&&a.h>=44&&a.id===a.actual,JSON.stringify({width,...a}));
  A.equal(await won.isVisible(),false);A.equal(await e('cityReadings7').isVisible(),false);A.equal(await e('plug7').isVisible(),false);
  await tap('sluice7');await state('noAir');A.equal(await room.getAttribute('data-water'),'9');await tap('sluice7');
  await tap('branch7');await tap('mouth7');await tap('sluice7');await state('bookWet');A.equal(await e('bookWet7').isVisible(),true);A.equal(await e('leak7').isVisible(),true);A.match(await e('note7').textContent(),/ぬれた/);A.match(await e('resetWater7').getAttribute('class'),/primary/);A.equal(await e('meter7').textContent(),'0 / 5');
  await tap('resetWater7');await tap('bookCase7');await tap('sluice7');await state('garden');A.equal(await e('meter7').textContent(),'0 / 5');
  for(const id of ['noAir','bookWet','garden'])A.equal(await e('witness-'+id).isVisible(),true);
  A.equal(await e('witness-spill').isVisible(),false);
  await tap('resetWater7');await tap('branch7');await tap('sluice7');await state('turning');A.equal(await room.getAttribute('data-running-wheel'),'true');A.equal(await e('breath7').isVisible(),true);A.equal(await e('bookWet7').isVisible(),false);
  await p.waitForFunction(()=>Number(document.querySelector('#cityRoom').dataset.lampPhase)>=1);
  A.ok(await e('chargeBars7').locator('.chargeOn7').count()>=2);
  await won.waitFor();A.equal(await p.locator('.companion').getAttribute('data-companion'),'delight');A.equal(await room.getAttribute('data-city'),'true');A.equal(await e('branch7').getAttribute('tabindex'),'-1');A.equal(await e('meter7').textContent(),'5 / 5');A.equal(await room.getAttribute('data-running-wheel'),'false');A.equal(await e('routeStream7').getAttribute('d'),'');
  A.equal(await room.getAttribute('data-water'),'4');A.equal(await room.getAttribute('data-lamp-phase'),'3');
  await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.lampCrown7')).opacity)>.9);await checkComposition();await shot('city-restored');
  await p.reload();A.equal(await won.isVisible(),true);A.equal(await e('witness-garden').isVisible(),true);A.equal(await room.getAttribute('data-lamp-phase'),'3');A.equal(await e('routeStream7').getAttribute('d'),'');
  await tap('reset7');await p.locator('#aquaReplayYes').click();A.equal(await won.isVisible(),false);A.equal(await e('cityReadings7').isVisible(),false);A.equal(await room.getAttribute('data-water'),'9');A.equal(await room.getAttribute('data-lamp-phase'),'0');A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await e('cityAssistToggle').focus();await p.keyboard.press('Enter');A.equal(await e('plug7').isVisible(),true);
  await tap('plug7');A.equal(await e('bookCase7').getAttribute('aria-pressed'),'true');
  await e('cityAssistToggle').focus();await p.keyboard.press('Enter');A.equal(await e('plug7').isVisible(),false);
  A.deepEqual(errors,[]);await p.close();console.log(eng,width,'city exact offline, no vent, wet relic, wrong branch, restoration animation, reload/reset');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
