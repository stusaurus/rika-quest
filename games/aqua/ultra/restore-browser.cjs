const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
// Read actual rendered socket centres, not a serialized CSS custom property.
async function readCharge(bank,p){
 const png=await bank.screenshot({timeout:5000});
 return p.evaluate(async data=>{
  const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();
  const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
  const paint=c.getContext('2d');paint.drawImage(im,0,0);
  return Array.from({length:5},(_,i)=>{
   // Use the opaque glass interior, rather than one antialiased sample of a painted reflection.
   const samples=[];
   for(const dx of [-1.5,0,1.5])for(const dy of [-.07,0,.07]){
    const x=Math.round((9+i*20+dx)*im.width/98-.5),y=Math.round((.445+dy)*im.height-.5);
    samples.push([...paint.getImageData(x,y,1,1).data].slice(0,3));
   }
   return [0,1,2].map(k=>samples.map(px=>px[k]).sort((a,b)=>a-b)[4]);
  });
 },png.toString('base64'));
}
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{
 for(const [w,h] of [[812,375],[844,390]]){
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'restore.html')).href);
  const e=id=>p.locator('#'+id);
  for(const q of ['#cityTapCue','#cityNow7','#resetWater7','#bookCase7 .cityTap','#mouth7 .cityTap','#branch7 .cityTap','#sluice7 .cityTap']){
   const r=await p.locator(q).boundingBox();
   A.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w&&r.y+r.height<=h,JSON.stringify({eng,w,h,q,r}));
   if(q.includes('cityTap')&&q!=='#cityTapCue')A.ok(r.width>=44&&r.height>=44,JSON.stringify({q,r}));
  }
  const tap=id=>e(id).tap(),state=v=>p.waitForFunction(v=>document.querySelector('#cityRoom').dataset.status===v,v);
  await tap('branch7');await tap('sluice7');await state('noAir');
  A.equal(await e('cityNow7').getAttribute('data-flow'),'blocked');
  await tap('mouth7');await state('bookWet');A.equal(await e('bookWet7').isVisible(),true);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'city-compact-wet-'+w+'.png'),animations:'disabled'});
  await tap('bookCase7');await tap('resetWater7');A.equal(await e('bookWet7').isVisible(),false);
  A.equal(await e('bookCase7').getAttribute('aria-pressed'),'true');
  await p.evaluate(()=>{
   const room=document.querySelector('#cityRoom'),stages=[];
   const read=()=>{const g=room.dataset.garden,hidden=id=>document.getElementById(id).hasAttribute('hidden');
    const a=[g,hidden('gardenDry7'),hidden('gardenSprout7'),hidden('gardenBloom7')];
    if(String(stages.at(-1))!==String(a))stages.push(a);
   };read();
   new MutationObserver(read).observe(room,{attributeFilter:['data-garden']});
   window.gardenStageWitness=stages;
  });
  await tap('sluice7');await state('gardenReady');
  A.deepEqual(await p.evaluate(()=>window.gardenStageWitness),[
   ['0',false,true,true],['1',true,false,true],['2',true,true,false]
  ]);
  A.equal(await e('gardenBed7').getAttribute('data-bloom-animated'),'true');
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'city-garden-bloom-'+w+'.png'),animations:'disabled'});
  A.equal(await e('gardenMeter7').textContent(),'2 / 2'); A.equal(await p.evaluate(()=>scrollY),0);
  await tap('branch7');await tap('sluice7');await e('cityView7').waitFor();
  await tap('cityView7');await tap('lookBank7');
  A.equal(await e('cityTourTitle7').textContent(),'川べり');
  A.equal(await p.locator('.cityControls').isVisible(),false);A.equal(await e('cityNow7').isVisible(),false);
  const note=await e('cityTourNote7').boundingBox();A.ok(note.y>=0&&note.y+note.height<=h,JSON.stringify({eng,w,h,note}));
  await tap('cityView7');A.equal(await e('cityTourNote7').isVisible(),false);
  A.equal(await p.evaluate(()=>scrollY),0);A.deepEqual(errors,[]);
  await p.close();
 }
 for(const width of [1280,834,390]){
  const p=await b.newPage({viewport:{width,height:width>=834?1000:844},hasTouch:width<1280,reducedMotion:width===390?'reduce':'no-preference'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   const start=window.setInterval.bind(window),stop=window.clearInterval.bind(window),timers=new Set();
   window.__cityClocks=()=>timers.size;
   window.setInterval=(fn,d,...a)=>{const id=start(fn,d,...a);if(d===400)timers.add(id);return id;};
   window.clearInterval=id=>{timers.delete(id);return stop(id);};
  });
  await p.goto(pathToFileURL(join(__dirname,'restore.html')).href);
  const recordSound=()=>p.evaluate(()=>{window.__citySound=false;const real=window.AquaWaterFlow;
   window.AquaWaterFlow=on=>{window.__citySound=on;real?.(on);};
  });
  await recordSound();
  const clocks=()=>p.evaluate(()=>window.__cityClocks()), audible=()=>p.evaluate(()=>window.__citySound);
  A.equal(await clocks(),0);
  const e=id=>p.locator('#'+id),tap=id=>width<1280?e(id).tap():e(id).click();
  const room=e('cityRoom'),won=e('cityWon');
  const selector=e('branch7'),preview=e('routePreview7');
  if(width===834||width===390){
   const r=await selector.locator('.cityTap').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
   const drag=async(dx,dy,wanted,before)=>{
    const c=eng==='chromium'?await p.context().newCDPSession(p):null;
    if(c){
     await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
     await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]});
    }else{
     await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:6});
    }
    A.equal(await room.getAttribute('data-branch'),before);
    A.equal(await selector.getAttribute('data-preview'),wanted??'');
    if(wanted){A.match(await preview.getAttribute('d'),/^M454/); A.equal(await e('routeStream7').getAttribute('d'),'');}
    if(width===834&&wanted==='garden'&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'city-junction-preview.png'),animations:'disabled'});
    if(c){await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}else await p.mouse.up();
    A.equal(await room.getAttribute('data-branch'),wanted??before);
    A.equal(await preview.getAttribute('d'),'');
   };
   await drag(29,4,'wheel','none');
   await drag(19,23,'garden','wheel');
   await drag(-25,2,null,'garden');
   await drag(0,-25,'none','garden');
   if(eng==='chromium'){
    const c=await p.context().newCDPSession(p);
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+30,y:y+6}]});
    A.equal(await selector.getAttribute('data-preview'),'wheel');
    await c.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await c.detach();
    A.equal(await room.getAttribute('data-branch'),'none');
    A.equal(await preview.getAttribute('d'),'');
   }
   await selector.focus();
   for(const [key,to] of [['ArrowRight','wheel'],['ArrowDown','garden'],['ArrowUp','none']]){
    await p.keyboard.press(key);A.equal(await room.getAttribute('data-branch'),to);
   }
  }
  const status7=async(phase,reading)=>{A.equal(await e('cityNow7').getAttribute('data-flow'),phase);A.match(await e('cityNowText7').textContent(),reading);}; const state=v=>p.waitForFunction(v=>document.querySelector('#cityRoom').dataset.status===v,v);
  const shot=async n=>{if((width===834||width===390)&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,n+'-'+width+'.png'),animations:'disabled'});}};
  const checkComposition=async()=>{
   const a=await p.locator('.cityActor').boundingBox(),b=await room.boundingBox(),c=await e('cityScene').boundingBox();
   A.ok(Math.abs(b.height-c.height)<2,JSON.stringify({room:b,svg:c}));
   A.ok(a.width/b.width>=.13&&a.width/b.width<=.15,JSON.stringify({actor:a,room:b}));
   A.ok(a.x>=b.x&&a.x+a.width<b.x+b.width*.2);
   A.ok(a.y>b.y+b.height*.6&&a.y+a.height<=b.y+b.height);
  };
  await room.waitFor();await checkComposition();A.equal(await room.getAttribute('data-lamp-phase'),'0');A.equal(await e('cityView7').isVisible(),false);await status7('idle',/出口は閉じている/);A.equal(await e('cityLastLabel7').isVisible(),false);await shot('city-before');
  A.equal(await e('closedManuscript7').isVisible(),true);A.equal(await e('openManuscript7').isVisible(),false);
  const knobs=['bookCase7','mouth7','sluice7','branch7'];
  const touchAreas=await e('cityScene').evaluate((svg,items)=>items.map(id=>{
   const hit=document.querySelector('#'+id+' .cityTap'),b=hit.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
   return {id,w:b.width,h:b.height,actual:document.elementFromPoint(x,y)?.closest('[role=button]')?.id};
  }),knobs);
  for(const a of touchAreas)A.ok(a.w>=44&&a.h>=44&&a.id===a.actual,JSON.stringify({width,...a}));
  A.equal(await e('intakeOpening7').isVisible(),false);
  A.equal(await e('shutter7').getAttribute('transform'),'');
  A.equal(await e('lever7').getAttribute('transform'),'rotate(0 508 308)');
  A.equal(await room.getAttribute('data-branch'),'none');A.equal(await e('selector7').getAttribute('transform'),'rotate(-90 593 337)');
  A.equal(await won.isVisible(),false);A.equal(await e('cityReadings7').isVisible(),false);A.equal(await e('plug7').isVisible(),false);
  await tap('sluice7');await state('noAir');A.equal(await room.getAttribute('data-water'),'9');
  A.equal(await e('lever7').getAttribute('transform'),'rotate(55 508 308)');
  await status7('blocked',/出口は開いているが、水は流れていない/);
  A.equal(await e('cityLastLabel7').isVisible(),true);
  const firstResult=await e('note7').textContent();A.match(firstResult,/空気口が閉じていて、水は流れなかった/);
  A.equal(await clocks(),0);A.equal(await audible(),false);A.equal(await e('caseSpray7').isVisible(),false);A.equal(await e('lidDeflect7').isVisible(),false);await shot('city-blocked-inlet');
  await tap('sluice7');
  await tap('branch7');await tap('mouth7');
  A.equal(await e('intakeOpening7').isVisible(),true);
  A.equal(await e('shutter7').getAttribute('transform'),'rotate(80 432 258.5)');
  A.equal(await e('breath7').isVisible(),false,'opening the lid does not fake airflow before the outlet opens');
  await status7('primed',/空気口は開いた。出口はまだ閉じている/);
  A.equal(await e('note7').textContent(),firstResult);A.equal(await e('witness-noAir').isVisible(),true);
  const portFill=id=>e(id).evaluate(el=>getComputedStyle(el).fill);
  A.equal(await room.getAttribute('data-branch'),'garden');A.equal(await e('selector7').getAttribute('transform'),'rotate(44 593 337)');
  A.equal(await e('lever7').getAttribute('transform'),'rotate(0 508 308)');
  const docked=await portFill('branchPortGarden7');A.notEqual(docked,await portFill('branchPortWheel7'));
  A.equal(await room.getAttribute('data-current'),'stopped');
  if(width===390){const heights=await e('cityNow7').evaluate(el=>({box:el.offsetHeight,scroll:el.scrollHeight}));A.ok(heights.box<43&&heights.scroll<=heights.box,JSON.stringify(heights));}
  await shot('city-intake-open-no-flow');
  await p.reload();await status7('primed',/空気口は開いた。出口はまだ閉じている/);
  A.equal(await e('note7').textContent(),firstResult);A.equal(await e('witness-noAir').isVisible(),true);
  await recordSound();
  await tap('sluice7');await state('bookWet');A.equal(await clocks(),1);A.equal(await audible(),true);
  await status7('running',/水が庭へ流れている/);A.notEqual(await portFill('branchPortGarden7'),docked);await shot('city-wet-book');A.equal(await e('bookWet7').isVisible(),true);A.equal(await e('leak7').isVisible(),true);A.match(await e('note7').textContent(),/ぬれた/);A.match(await e('resetWater7').getAttribute('class'),/primary/);A.equal(await e('meter7').textContent(),'0 / 5');
  A.equal(await e('caseSpray7').isVisible(),true);A.equal(await e('lidDeflect7').isVisible(),false);
  await tap('bookCase7');A.equal(await e('lidDeflect7').isVisible(),true);A.equal(await e('leak7').isVisible(),false);
  A.equal(await e('bookWet7').isVisible(),true,'closing the lid cannot dry a previously soaked book');
  await tap('resetWater7');await status7('primed',/出口はまだ閉じている/);A.equal(await e('cityLastLabel7').isVisible(),false);A.equal(await e('witness-noAir').isVisible(),true);A.equal(await clocks(),0);A.equal(await audible(),false);A.equal(await e('lidDeflect7').isVisible(),false);
  A.equal(await e('bookCase7').getAttribute('aria-pressed'),'true');
  await tap('sluice7');await state('garden');A.equal(await e('meter7').textContent(),'0 / 5');
  A.equal(await e('caseSpray7').isVisible(),true);A.equal(await e('lidDeflect7').isVisible(),true);A.equal(await e('leak7').isVisible(),false);A.equal(await e('bookWet7').isVisible(),false);
  const flowMotion=await e('caseSpray7').locator('.caseMotion7').evaluate(path=>{
   const name=getComputedStyle(path).animationName;
   return {reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,name,
    running:path.getAnimations().some(a=>a.animationName==='stream7'&&a.playState==='running')};
  });
  A.equal(flowMotion.reduced,width===390,JSON.stringify(flowMotion));
  A.equal(flowMotion.name,width===390?'none':'stream7',JSON.stringify(flowMotion));
  A.equal(flowMotion.running,width!==390,JSON.stringify(flowMotion));
  await shot('city-shielded-book');
  await state('gardenReady');A.equal(await e('gardenBloom7').isVisible(),true);A.equal(await e('gardenMeter7').textContent(),'2 / 2');
  A.equal(await e('wheelFeedSpark7').evaluate(n=>getComputedStyle(n).opacity),'0');
  A.equal(await e('chargeBars7').locator('.chargeOn7').count(),0);
  const darkPixels=await readCharge(e('chargeBars7'),p);
  A.equal(await e('wheelCog7').evaluate((n,reduced)=>{const c=getComputedStyle(n);return reduced?c.animationName:c.animationPlayState;},width===390),width===390?'none':'paused');
  A.equal(await e('gardenSprout7').isVisible(),false);
  A.equal(await e('gardenBloom7').evaluate(n=>getComputedStyle(n).animationName),width===390?'none':'gardenUnfurl7');
  A.equal(await e('meter7').textContent(),'0 / 5');A.equal(await room.getAttribute('data-water'),'7');A.equal(await clocks(),0);
  A.equal(await won.isVisible(),false);
  for(const id of ['noAir','bookWet','garden'])A.equal(await e('witness-'+id).isVisible(),true);
  A.equal(await e('witness-spill').isVisible(),false);
  await tap('resetWater7');await tap('branch7');await tap('bookCase7');await tap('sluice7');await state('bookWet');
  await p.waitForFunction(()=>+document.getElementById('cityRoom').dataset.wheelCharge>=3);
  const witness=await p.evaluate(()=>{
   const room=document.getElementById('cityRoom');
   return {power:+room.dataset.wheelCharge,marks:document.querySelectorAll('#chargeBars7 .chargeOn7').length,lamps:room.dataset.lampPhase};
  });
  A.ok(witness.power>=3);A.equal(witness.marks,witness.power);A.equal(witness.lamps,'0');
  await tap('sluice7'); // Freeze the already observed charge before the image proof.
  const bank=e('chargeBars7'),n=await bank.locator('.chargeOn7').count();
  A.ok(n>=2&&n<=5);
  A.equal(await room.getAttribute('data-lamp-phase'),'0');
  const cells=await bank.locator('[data-charge-cell=lit]').evaluateAll(es=>Promise.all(es.map(async e=>{
   const art=new Image();art.src=e.getAttribute('href');await art.decode();
   return {on:Number(getComputedStyle(e).opacity),size:[art.naturalWidth,art.naturalHeight]};
  })));
  A.deepEqual(cells,Array.from({length:5},(_,i)=>({on:+(i<n),size:[90,125]})));
  // Computed opacity can be current while the screenshot still reads the prior SVG raster.
  // Require every charged and uncharged socket to match on two presented frames.
  const match=(pixels,i)=>i<n
   ?pixels[i][0]-pixels[i][2]>=24&&pixels[i][1]-pixels[i][2]>=20&&pixels[i][0]-darkPixels[i][0]>75
   :pixels[i].every((x,k)=>Math.abs(x-darkPixels[i][k])<=4);
  let wetPixels,stable=0;
  for(let frame=0;frame<5&&stable<2;frame++){
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   wetPixels=await readCharge(bank,p);
   stable=wetPixels.every((_,i)=>match(wetPixels,i))?stable+1:0;
  }
  A.equal(stable,2,JSON.stringify({n,wetPixels,darkPixels,condition:'all painted cells on two presented captures'}));
  A.equal(await bank.locator('.chargeOn7').count(),n,'capturing may not advance the charge after the gate is shut');
  A.equal(await e('wheelRig7').evaluate(n=>getComputedStyle(n).pointerEvents),'none');
  A.equal(await e('bookWet7').isVisible(),true);A.equal(await won.isVisible(),false);await shot('city-wet-wheel');
  A.equal(await e('openManuscript7').isVisible(),false,'water charge cannot reveal a wet manuscript');
  await tap('resetWater7');A.equal(await room.getAttribute('data-wheel-charge'),'0');
  await tap('bookCase7');await tap('sluice7');await state('turning');A.equal(await clocks(),1);A.equal(await audible(),true);A.equal(await room.getAttribute('data-running-wheel'),'true');A.equal(await e('selector7').getAttribute('transform'),'rotate(0 593 337)');A.equal(await e('breath7').isVisible(),true);A.equal(await e('bookWet7').isVisible(),false);

  const rig=await p.evaluate(()=>{const get=id=>getComputedStyle(document.getElementById(id));return {cog:get('wheelCog7').animationName,feed:get('wheelFeedSpark7').opacity,run:get('wheelCog7').animationPlayState};});
  A.equal(rig.feed,'1');if(width!==390)A.equal(rig.run,'running');A.equal(rig.cog,width===390?'none':'wheelGear7');
  await p.waitForFunction(()=>Number(document.querySelector('#cityRoom').dataset.lampPhase)>=1);
  A.ok(await e('chargeBars7').locator('.chargeOn7').count()>=2);
  await state('wheelReady');A.equal(await room.getAttribute('data-water'),'4');A.equal(await clocks(),0);
  A.equal(await e('wheelFeedSpark7').evaluate(n=>getComputedStyle(n).opacity),'0');
  A.equal(await e('wheelCog7').evaluate((n,reduced)=>{const c=getComputedStyle(n);return reduced?c.animationName:c.animationPlayState;},width===390),width===390?'none':'paused');
  A.equal(await e('chargeBars7').locator('.chargeOn7').count(),5);
  A.equal(await e('gardenBloom7').isVisible(),false);A.equal(await won.isVisible(),false);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'city-wheel-only-'+width+'.png'),animations:'disabled'});
  await tap('branch7');await tap('branch7');A.match(await e('branch7').getAttribute('aria-label'),/庭/);
  await tap('sluice7');
  await won.waitFor();A.equal(await e('gardenMeter7').textContent(),'2 / 2');A.equal(await e('gardenBloom7').isVisible(),true);await status7('lit',/町にあかり/);A.equal(await clocks(),0);A.equal(await audible(),false);A.equal(await p.locator('.companion').getAttribute('data-companion'),'delight');A.equal(await room.getAttribute('data-city'),'true');A.equal(await e('branch7').getAttribute('tabindex'),'-1');A.equal(await e('meter7').textContent(),'5 / 5');A.equal(await room.getAttribute('data-running-wheel'),'false');A.equal(await e('routeStream7').getAttribute('d'),'');
  A.equal(await room.getAttribute('data-water'),'2');A.equal(await room.getAttribute('data-lamp-phase'),'3');
  for(const id of ['caseSpray7','lidDeflect7','leak7'])A.equal(await e(id).isVisible(),false);
  A.equal(await e('closedManuscript7').isVisible(),false);A.equal(await e('openManuscript7').isVisible(),true);
  A.equal(await e('manuscriptInk7').evaluate(el=>getComputedStyle(el).animationName),width===390?'none':'inkReveal7');
  await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.lampCrown7')).opacity)>.9);await checkComposition();await shot('city-restored');
  if(process.env.ULTRA_SHOTS&&width!==1280)await e('cityScene').screenshot({path:join(process.env.ULTRA_SHOTS,'city-manuscript-unfurled-'+width+'.png'),animations:'disabled'});
  const viewButton=e('cityView7'),machine=e('cityMachine7'),viewBox=await viewButton.boundingBox();
  A.ok(viewBox.width>=44&&viewBox.height>=44);
  const cityLook=e('cityTour7'),lookNote=e('cityTourNote7');
  A.equal(await cityLook.isVisible(),false);
  const dial=e('cityReplayDial7');A.equal(await dial.isVisible(),false);
  const map=e('cityMap7'),paper=e('manuscriptOverlay7');
  A.equal(await map.isVisible(),false);A.equal(await paper.isVisible(),false);
  await tap('cityView7');A.equal(await room.getAttribute('data-overlook'),'true');
  A.equal(await machine.getAttribute('aria-hidden'),'true');A.match(await viewButton.textContent(),/水車にもどる/);
  A.equal(await cityLook.isVisible(),true);A.equal(await lookNote.isVisible(),true);A.equal(await p.locator('.cityControls').isVisible(),false);
  A.match(await e('cityTourTitle7').textContent(),/見晴らし台/);
  const box=await map.boundingBox();A.ok(box.width>=44&&box.height>=44);
  const winSave=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra7.v1'));
  await tap('cityMap7');A.equal(await map.getAttribute('aria-pressed'),'true');A.equal(await paper.isVisible(),true);
  A.match(await e('cityTourText7').textContent(),/町の灯りを見くらべ/);
  A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra7.v1')),winSave);
  if(process.env.ULTRA_SHOTS)await e('cityScene').screenshot({path:join(process.env.ULTRA_SHOTS,'city-manuscript-overlaid-'+width+'.png'),animations:'disabled'});

  for (const [id,name,key] of [['lookBank7','川べり','bank'],['lookTerrace7','石段','terrace'],['lookCrown7','丘の塔','crown']]){
   const h=await e(id).locator('rect').boundingBox();A.ok(h.width>=44&&h.height>=44,JSON.stringify({id,width,h}));
   if(key==='crown'){await e(id).focus();await p.keyboard.press('Enter');}else await tap(id);
   A.equal(await room.getAttribute('data-look-stop'),key);
   A.equal(await e(id).getAttribute('aria-pressed'),'true');
   A.equal(await cityLook.locator('g[aria-pressed=true]').count(),1);
   A.equal(await e('cityTourTitle7').textContent(),name);
   await p.waitForFunction(k=>Number(getComputedStyle(document.querySelector('#districtRoute7 path[data-stop='+k+']')).opacity)>.8,key);
   A.equal(await e('meter7').textContent(),'5 / 5');A.equal(await clocks(),0);
  }
  await map.focus();await p.keyboard.press('Enter');A.equal(await paper.isVisible(),false);
  A.equal(await room.getAttribute('data-look-stop'),'crown');
  await tap('cityMap7');A.equal(await paper.isVisible(),true);
  await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('#cityMachine7')).opacity)===0);
  for(const cls of ['reflectionBank7','reflectionTerrace7','reflectionCrown7'])
   A.ok(await room.locator('.'+cls).evaluate(el=>+getComputedStyle(el).opacity>.8));
  A.equal(await room.getAttribute('data-lamp-phase'),'3');A.equal(await e('meter7').textContent(),'5 / 5');A.equal(await clocks(),0);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'city-overlook-'+width+'.png'),animations:'disabled'});
  A.equal(await dial.isVisible(),true);
  const painted=dial.locator('image');
  A.equal(await painted.count(),2);
  for(const im of await painted.all())A.equal(await im.evaluate(async el=>{
   const pic=new Image();pic.src=el.href.baseVal;await pic.decode();
   return pic.naturalWidth>70&&getComputedStyle(el).pointerEvents==='none';
  }),true);
  const hit=await dial.locator('.replayHit7').boundingBox();
  A.ok(hit.width>=44&&hit.height>=44,JSON.stringify({width,hit}));
  const pageButton=await map.boundingBox();
  A.ok(hit.x+hit.width<=pageButton.x||pageButton.x+pageButton.width<=hit.x||hit.y+hit.height<=pageButton.y||pageButton.y+pageButton.height<=hit.y,JSON.stringify({width,hit,pageButton}));
  A.equal(await dial.locator('.replayHit7').evaluate(n=>{const r=n.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('[role=button]')?.id;}),'cityReplayDial7');
  for(let i=0;i<=3;i++){
   if(i===2){await dial.focus();await p.keyboard.press('Enter');}else await tap('cityReplayDial7');
   A.equal(await room.getAttribute('data-city-replay'),String(i));
   A.equal(await room.getAttribute('data-lamp-phase'),String(i));
   A.equal(await room.getAttribute('data-city'),'true');
   A.equal(await room.getAttribute('data-water'),'2');
   A.equal(await e('meter7').textContent(),'5 / 5');A.equal(await clocks(),0);
   A.equal(await e('cityReplayMarks7').locator('.currentReplay7').count(),1);
   A.match(await e('cityTourTitle7').textContent(),/灯りの記録/);
   A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra7.v1')),winSave);
   await p.waitForFunction(k=>['lampNear7','lampTerrace7','lampCrown7'].every((cls,i)=>{
    const z=Number(getComputedStyle(document.querySelector('.'+cls)).opacity);
    return i<k?z>.97:z<.03;
   }),i);
   if(process.env.ULTRA_SHOTS&&width!==1280&&[0,1,3].includes(i))await e('cityScene').screenshot({path:join(process.env.ULTRA_SHOTS,'city-replay-'+i+'-'+width+'.png'),animations:'disabled'});
  }
  await tap('cityReplayDial7');A.equal(await room.getAttribute('data-city-replay'),'-1');
  A.match(await e('cityTourTitle7').textContent(),/見晴らし台/);
  await tap('cityReplayDial7');await tap('lookBank7');A.equal(await room.getAttribute('data-city-replay'),'-1');
  A.equal(await room.getAttribute('data-lamp-phase'),'3');
  await tap('cityReplayDial7');A.equal(await room.getAttribute('data-city-replay'),'0');
  await viewButton.focus();await p.keyboard.press('Enter');A.equal(await room.getAttribute('data-overlook'),'false');
  A.equal(await map.isVisible(),false);A.equal(await paper.isVisible(),false);A.equal(await dial.isVisible(),false);
  A.equal(await room.getAttribute('data-lamp-phase'),'3');A.equal(await room.getAttribute('data-city-replay'),'-1');
  A.equal(await machine.getAttribute('aria-hidden'),'false');A.equal(await room.getAttribute('data-look-stop'),'');A.equal(await cityLook.isVisible(),false);A.equal(await lookNote.isVisible(),false);A.equal(await p.locator('.cityControls').isVisible(),true);
  await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('#cityMachine7')).opacity)===1);
  await p.reload();A.equal(await clocks(),0);A.equal(await won.isVisible(),true);A.equal(await room.getAttribute('data-overlook'),'false');A.equal(await e('witness-garden').isVisible(),true);A.equal(await room.getAttribute('data-lamp-phase'),'3');A.equal(await e('routeStream7').getAttribute('d'),'');
  A.equal(await e('gardenBed7').getAttribute('data-bloom-animated'),'false');
  A.equal(await e('openManuscript7').isVisible(),true);
  await tap('reset7');await p.locator('#aquaReplayYes').click();A.equal(await e('openManuscript7').isVisible(),false);A.equal(await e('closedManuscript7').isVisible(),true);A.equal(await won.isVisible(),false);A.equal(await viewButton.isVisible(),false);A.equal(await e('cityReadings7').isVisible(),false);await status7('idle',/出口は閉じている/);A.equal(await e('cityLastLabel7').isVisible(),false);A.equal(await room.getAttribute('data-water'),'9');A.equal(await room.getAttribute('data-lamp-phase'),'0');A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await e('cityAssistToggle').focus();await p.keyboard.press('Enter');A.equal(await e('plug7').isVisible(),true);
  await tap('plug7');A.equal(await e('bookCase7').getAttribute('aria-pressed'),'true');
  await e('cityAssistToggle').focus();await p.keyboard.press('Enter');A.equal(await e('plug7').isVisible(),false);
  if(width===390){
   // Use a new campaign state but keep the same page and input device across rotations.
   await tap('bookCase7');A.equal(await e('bookCase7').getAttribute('aria-pressed'),'false');
   const view=async(w,h)=>{
    await p.setViewportSize({width:w,height:h});await p.evaluate(()=>scrollTo(0,0));
    await p.waitForFunction(w=>innerWidth===w,w);
    const placement=await e('cityScene').evaluate((svg,ids)=>{
     const bounds=svg.getBoundingClientRect(),r=({x,y,width,height})=>({x,y,width,height});
     return {scene:r(bounds),checks:ids.map(id=>{
      const target=svg.querySelector('#'+id+' .cityTap').getBoundingClientRect(),x=target.x+target.width/2,y=target.y+target.height/2;
      return {id,...r(target),hit:document.elementFromPoint(x,y)?.closest('[role=button]')?.id};
     })};
    },knobs);
    A.ok(placement.scene.y>=0&&placement.scene.y+placement.scene.height<=h+1,JSON.stringify({w,h,placement}));
    for(const row of placement.checks)A.ok(row.width>=44&&row.height>=44&&row.hit===row.id&&row.y>=0&&row.y+row.height<=h+1,JSON.stringify({w,h,row}));
    return placement.scene;
   };
   const take=async(w,label)=>{if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'city-landscape-'+w+'-'+label+'.png'),animations:'disabled'});};
   const box=await view(844,390);await take(844,'first');
   if(eng==='chromium'){
    const cdp=await p.context().newCDPSession(p);
    const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const x=box.x+24,y=Math.min(box.y+box.height-14,390-15);
    await touch('touchStart',[{x,y}]);for(let i=1;i<=9;i++)await touch('touchMove',[{x,y:y-13*i}]);
    await touch('touchEnd',[]);await p.waitForFunction(()=>scrollY>25,null,{timeout:2500});
    await cdp.detach();await view(844,390);
   }
   await tap('bookCase7');await tap('mouth7');await tap('branch7');
   A.equal(await e('bookCase7').getAttribute('aria-pressed'),'true');
   A.equal(await e('mouth7').getAttribute('aria-pressed'),'true');
   A.match(await e('branch7').getAttribute('aria-label'),/庭/);
   await view(1112,834);await take(1112,'prepared');
   A.equal(await e('bookCase7').getAttribute('aria-pressed'),'true');
   A.equal(await e('mouth7').getAttribute('aria-pressed'),'true');
   A.match(await e('branch7').getAttribute('aria-label'),/庭/);
   await view(844,390);await tap('sluice7');await state('gardenReady');
   A.equal(await room.getAttribute('data-water'),'7');A.equal(await e('gardenBloom7').isVisible(),true);A.equal(await won.isVisible(),false);
   await tap('branch7');A.match(await e('branch7').getAttribute('aria-label'),/水車/);
   await tap('sluice7');await state('turning');
   await won.waitFor();A.equal(await clocks(),0);await take(844,'lit');
   await p.setViewportSize({width:390,height:844});await p.reload();
   A.equal(await room.getAttribute('data-city'),'true');
   A.equal(await e('meter7').textContent(),'5 / 5');
  }
  // An unconnected outlet loses one portion after the basin fills. Catch and reuse
  // only what was physically collected, without resetting either destination.
  await tap('reset7');await p.locator('#aquaReplayYes').click();
  A.equal(await e('catchControls7').isVisible(),false);
  await tap('bookCase7');await tap('mouth7');await tap('sluice7');
  await p.waitForFunction(()=>+document.getElementById('cityRoom').dataset.catchWater===2);
  A.equal(await e('recover7').isDisabled(),true);A.equal(await e('catchBowlGrip7').getAttribute('aria-disabled'),'true');A.equal(await e('catchOverflow7').isVisible(),true);
  await p.waitForFunction(()=>+document.getElementById('cityRoom').dataset.water<=6);
  await tap('sluice7');
  const retained=+(await room.getAttribute('data-water'));
  A.ok(retained>=5&&retained<=6);
  A.equal(await e('catchSurface7').isVisible(),true);A.equal(await e('catchFull7').isVisible(),true);A.equal(await e('catchOverflow7').isVisible(),false);
  A.equal(await e('recover7').isEnabled(),true);
  await shot('city-catch-full');
  await p.reload();
  A.equal(await room.getAttribute('data-catch-water'),'2');
  const reuse=await e('recover7').boundingBox();A.ok(reuse.width>=44&&reuse.height>=44);
  const bowl=e('catchBowlGrip7'),bowlHit=bowl.locator('.cityTap'),rim=e('returnRim7'),pour=e('returnPour7');
  A.equal(await bowl.getAttribute('aria-disabled'),'false');
  const sz=await bowlHit.boundingBox();A.ok(sz.width>=44&&sz.height>=44,JSON.stringify({width,sz}));
  const initialSave=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra7.v1'));
  const coords=async(x,y)=>e('cityScene').evaluate((n,[x,y])=>{const q=n.createSVGPoint();q.x=x;q.y=y;const r=q.matrixTransform(n.getScreenCTM());return [r.x,r.y];},[x,y]);
  async function carryTo(x,y,end){
   await e('cityScene').scrollIntoViewIfNeeded();
   const [a,b]=await coords(556,380),[c,d]=await coords(x,y);
   const touch=eng==='chromium'&&width<1280?await p.context().newCDPSession(p):null;
   if(touch){
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a,y:b}]});
    for(let i=1;i<=8;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a+(c-a)*i/8,y:b+(d-b)*i/8}]});
   }else{await p.mouse.move(a,b);await p.mouse.down();await p.mouse.move(c,d,{steps:8});}
   A.equal(await room.getAttribute('data-catch-water'),'2');
   A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra7.v1')),initialSave);
   A.equal(await rim.isVisible(),true);
   A.equal(await bowl.getAttribute('data-gesture'),x===360?'offer':'carry');
   if(end==='pour')await shot('city-water-bowl-held');
   if(touch){await touch.send('Input.dispatchTouchEvent',{type:end==='cancel'?'touchCancel':'touchEnd',touchPoints:[]});await touch.detach();}
   else await p.mouse.up();
  }
  await carryTo(408,260,'miss');
  A.equal(await room.getAttribute('data-catch-water'),'2');
  A.equal(await bowl.getAttribute('data-gesture'),'docked');
  A.equal(await rim.isVisible(),false);
  if(eng==='chromium'&&width<1280){
   await carryTo(360,227,'cancel');
   A.equal(await room.getAttribute('data-catch-water'),'2');
   A.equal(await bowl.getAttribute('data-gesture'),'docked');
  }
  if(width===1280){await bowl.focus();await p.keyboard.press('Enter');A.equal(await p.evaluate(()=>document.activeElement.id),'branch7');}
  else await carryTo(360,227,'pour');
  A.equal(await pour.isVisible(),true);
  await shot('city-water-bowl-poured');
  A.equal(+(await room.getAttribute('data-water')),retained+2);
  A.equal(await room.getAttribute('data-catch-water'),'0');
  A.equal(await bowl.getAttribute('tabindex'),'-1');
  await pour.waitFor({state:'hidden'});
  A.equal(await e('catchControls7').isVisible(),false);
  A.equal(await e('catchSurface7').isVisible(),false);
  A.equal(await e('meter7').textContent(),'0 / 5');A.equal(await e('gardenMeter7').textContent(),'0 / 2');
  A.match(await e('note7').textContent(),/水そうに戻した/);await shot('city-catch-returned');
  await tap('branch7');await tap('sluice7');await state('gardenReady');
  await tap('branch7');await tap('sluice7');await won.waitFor();
  A.equal(+(await room.getAttribute('data-water')),retained-5);
  A.deepEqual(errors,[]);await p.close();console.log(eng,width,'city exact offline, no vent, wet relic, wrong branch, restoration animation, reload/reset');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
