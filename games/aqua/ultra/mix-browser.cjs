const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const width of [834,390]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'mix.html')).href);
  const d=eng==='chromium'?await p.context().newCDPSession(p):null;
  const e=id=>p.locator('#'+id),scene=e('mixroom');
  const send=(type,coords)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:coords});
  const tap=async id=>{
   if(id==='bulb6')id='touchBulb6';
   if(!d||id==='nextFromMix'||id==='sealExit6'||id==='reset6')return e(id).tap();
   await e(id).scrollIntoViewIfNeeded();
   const z=await e(id).boundingBox();if(!z)throw Error('No tap target: '+id);
   await send('touchStart',[{x:z.x+z.width/2,y:z.y+z.height/2}]);await send('touchEnd',[]);
  };
  const shot=async n=>{if(width===834&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,n+'.png'),animations:'disabled'});}};
  A.equal(await scene.getAttribute('data-ready'),'true');
  A.match(await e('recipeTablet6').getAttribute('aria-label'),/水を2しずく、金色の水を1しずく/);
  A.equal(await e('recipeWaterMarks6').locator('use').count(),2);
  A.equal(await e('recipeGoldMarks6').locator('use').count(),1);
  A.equal(await e('recipeTablet6').evaluate(n=>getComputedStyle(n).pointerEvents),'none');
  const vault=e('vaultMechanism6'),stairs=e('vaultStairs6'),right=e('vaultRight6'),circuit=e('vaultCircuit6');
  const opacity=n=>n.evaluate(el=>Number(getComputedStyle(el).opacity));
  const gap=async()=>await right.evaluate(el=>el.getBoundingClientRect().left-el.ownerSVGElement.querySelector('#vaultLeft6').getBoundingClientRect().right);
  A.equal(await vault.getAttribute('data-door'),'closed');A.equal(await opacity(stairs),0);A.equal(await opacity(circuit),0);
  const closedGap=await gap();
  A.equal(await e('recipeTablet6').isVisible(),true);A.equal(await e('nextFromMix').isVisible(),false);A.equal(await e('sealExit6').isVisible(),false);A.equal(await scene.locator('.dose6.filled').count(),0);
  for(const id of ['grip6','touchGrip6','bulbHit6']){
   const b=await e(id).boundingBox();A.ok(b.width>=44&&b.height>=44,JSON.stringify({id,width,b}));
  }
  const assayHit=await e('assayHit6').boundingBox();
  A.ok(assayHit.width>=44&&assayHit.height>=44,JSON.stringify({width,assayHit}));
  const dials=e('assayDials6');
  const readings=async()=>[await e('amountDial6').getAttribute('data-reading'),await e('ratioDial6').getAttribute('data-reading')];
  const optics=async({equal,active})=>{
   const now=await e('assayCurrentGlass6').getAttribute('fill'),reference=await e('assayReferenceGlass6').getAttribute('fill');
   const conduit=e('assayLightRay6');
   A.equal(await conduit.isVisible(),active);
   A.equal(now===reference,equal);
   if(active){A.equal(now,await e('flaskSurface6').getAttribute('stop-color'));A.equal(now,await conduit.getAttribute('stroke'));}
   A.equal(await e('assayDials6').evaluate(g=>getComputedStyle(g).pointerEvents),'none');
   const root=await scene.boundingBox();
   for(const id of ['assayCurrentGlass6','assayReferenceGlass6']){
    const box=await e(id).boundingBox();
    A.ok(box&&box.x>=root.x&&box.x+box.width<=root.x+root.width+.5,JSON.stringify({width,id,box,root}));
   }
  };
  A.equal(await dials.isVisible(),false);
  await e('assay6').focus();await p.keyboard.press('Enter');
  A.equal(await dials.isVisible(),true);A.deepEqual(await readings(),['low','empty']);await optics({equal:false,active:false});
  A.equal(await e('assay6').getAttribute('data-reading'),'retry');A.equal(await e('mixWon').isVisible(),false);
  const aligned=async()=>{
   const box=await e('touchGrip6').boundingBox(),svg=await e('grip6').boundingBox();
   A.ok(['x','y','width','height'].every(k=>Math.abs(box[k]-svg[k])<1.5),JSON.stringify({box,svg}));
   A.equal(await e('touchGrip6').evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.id;}),'touchGrip6');
  };
  await aligned();
  const shape=e('bulbShape6');
  const base=await shape.boundingBox();
  const para=await e('touchBulb6').boundingBox(),svgBulb=await e('bulbHit6').boundingBox();
  A.ok(['x','y','width','height'].every(k=>Math.abs(para[k]-svgBulb[k])<1.5),JSON.stringify({para,svgBulb}));
  // Compare intrinsic SVG shapes. CSS device bounds include painted stroke
  // which makes a tall, intentionally narrow stem look wider to some engines.
  const forms=await p.evaluate(()=>{
   const measure=id=>{const box=document.getElementById(id).getBBox();return [box.width,box.height];};
   return {grip:measure('bulbShape6'),tube:measure('pipetteStem6')};
  });
  A.ok(forms.grip[0]>1.8*forms.tube[0]&&forms.grip[1]>1.55*forms.tube[0],JSON.stringify(forms));
  A.equal(await e('liquid6').isVisible(),false);
  A.equal(await e('handle6').isVisible(),false);await shot('mix-direct-first');
  A.equal(await p.locator('.recipeAssist6').isVisible(),false);
  if(process.env.ULTRA_SHOTS)await scene.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-etched-recipe-'+width+'.png'),animations:'disabled'});
  async function squeeze(dir,{short=false,cancel=false,wrong=false,witness=false}={}){
   const target=e('touchBulb6');await target.scrollIntoViewIfNeeded();
   const {a,y:unit}=await scene.evaluate(n=>({a:n.getScreenCTM().a,y:n.getScreenCTM().d}));
   const b=await target.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'touchBulb6');
   const pressed=await e('bulb6').getAttribute('aria-pressed');
   const contents=await e('liquid6').getAttribute('data-liquid');
   const mixContent=await e('recipe6').textContent();
   const dx=wrong?48*a:0,dy=wrong?0:dir*(short?22:49)*unit;
   if(d){
    await send('touchStart',[{x,y}]);
    for(let j=1;j<=7;j++)await send('touchMove',[{x:x+dx*j/7,y:y+dy*j/7}]);
   }else {await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:7});}
   A.equal(await e('bulb6').getAttribute('data-squeeze'),'true',JSON.stringify({eng,width,dir}));
   A.equal(await e('bulb6').getAttribute('aria-pressed'),pressed);
   A.equal(await e('liquid6').getAttribute('data-liquid'),contents);
   A.equal(await e('recipe6').textContent(),mixContent);
   if(!short&&!wrong){
    const scale=await shape.evaluate(n=>Number(n.style.getPropertyValue('--rubber-y')));
    A.ok(dir>0?scale<.66:scale>.88,JSON.stringify({dir,scale}));
   }
   if(witness&&process.env.ULTRA_SHOTS)await scene.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-bulb-held-'+width+'.png'),animations:'disabled'});
   if(d)await send(cancel?'touchCancel':'touchEnd',[]);else await p.mouse.up();
   A.equal(await e('bulb6').getAttribute('data-squeeze'),null);
   if(short||cancel||wrong){A.equal(await e('bulb6').getAttribute('aria-pressed'),pressed);A.equal(await e('liquid6').getAttribute('data-liquid'),contents);}
   else A.equal(await e('bulb6').getAttribute('aria-pressed'),dir>0?'true':'false');
  }
  await squeeze(1,{short:true});
  await squeeze(1,{wrong:true});
  if(d)await squeeze(1,{cancel:true});
  await squeeze(1,{witness:true});
  await p.waitForFunction(size=>document.querySelector('#bulbShape6').getBoundingClientRect().height<size*.66,base.height);
  A.ok((await shape.boundingBox()).width>base.width);
  A.equal(await e('liquid6').isVisible(),false);
  await shot('mix-bulb-squeezed');
  await squeeze(-1);A.match(await e('note6').textContent(),/空気が入った/);A.equal(await e('liquid6').isVisible(),false);A.equal(await e('pipetteCompare6').isVisible(),false);
  A.equal(await e('airWitness6').isVisible(),true);await shot('mix-air-witness');
  async function dragTip(a,b){
   await scene.scrollIntoViewIfNeeded();
   const [u,v]=await scene.evaluate((s,coords)=>coords.map(([x,y])=>{const q=s.createSVGPoint();q.x=x;q.y=y;const c=q.matrixTransform(s.getScreenCTM());return [c.x,c.y]}),[a,b]);
   if(d){
    await send('touchStart',[{x:u[0],y:u[1]}]);
    for(let i=1;i<=16;i++)await send('touchMove',[{x:u[0]+(v[0]-u[0])*i/16,y:u[1]+(v[1]-u[1])*i/16}]);
    await send('touchEnd',[]);
   }else{await p.mouse.move(...u);await p.mouse.down();await p.mouse.move(...v,{steps:16});await p.mouse.up();}
  }
  const contact=e('wellContact6');A.equal(await contact.isVisible(),false);
  const rims=e('frontMouths6');
  const readNeck=()=>p.evaluate(()=>{
   const overlay=document.getElementById('frontMouths6'),stem=document.getElementById('pipetteStem6');
   const a=document.getElementById('waterLip6').getBoundingClientRect(),b=stem.getBoundingClientRect();
   const g=a.left+a.width/2;
   return {inFront:Boolean(stem.compareDocumentPosition(overlay)&Node.DOCUMENT_POSITION_FOLLOWING),
    crossing:g>b.left&&g<b.right&&a.top>b.top&&a.bottom<b.bottom,events:getComputedStyle(overlay).pointerEvents};
  });
  A.equal(await rims.isVisible(),true);A.equal(await rims.locator(':scope > g').count(),3);
  A.deepEqual(await readNeck(),{inFront:true,crossing:false,events:'none'});
  await tap('bulb6');A.equal(await e('bulb6').getAttribute('aria-pressed'),'true');
  // The tip is inside the same vessel's neck but stays just above the physical surface.
  await dragTip([310,124],[208,211]);
  A.equal(await scene.getAttribute('data-tip'),'air');A.equal(await contact.isVisible(),false);
  A.deepEqual(await readNeck(),{inFront:true,crossing:true,events:'none'});
  A.equal(await e('bulb6').getAttribute('aria-pressed'),'true');
  await tap('bulb6');A.match(await e('note6').textContent(),/空気が入った/);A.equal(await e('liquid6').isVisible(),false);
  A.equal(await contact.isVisible(),false);A.equal(await e('airWitness6').isVisible(),true);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-same-well-above-'+width+'.png'),animations:'disabled'});
  await tap('bulb6');
  // Same x, same source, same bulb release; only tip depth changes.
  await dragTip([208,211],[208,241]);
  A.equal(await e('grip6').getAttribute('aria-valuetext'),'水');A.equal(await scene.getAttribute('data-tip'),'water');A.equal(await e('tipSpark6').isVisible(),true);
  A.equal(await contact.isVisible(),true);A.equal(await contact.getAttribute('data-liquid'),'water');
  A.deepEqual(await readNeck(),{inFront:true,crossing:true,events:'none'});
  const contactAt=(await contact.getAttribute('transform')).match(/^translate\(([0-9.]+) 275\)/);A.ok(contactAt&&Math.abs(Number(contactAt[1])-208)<3);
  A.equal(await e('handle6').getAttribute('aria-pressed'),'true','drag must never release the bulb');
  const dippedPose=await e('pipette6').getAttribute('transform');
  await p.reload();await p.waitForFunction(()=>document.getElementById('mixroom').dataset.ready==='true');
  A.equal(await e('pipette6').getAttribute('transform'),dippedPose,'reload preserves the actual drag endpoint, not a preset bay');
  A.equal(await scene.getAttribute('data-tip'),'water');
  A.equal(await e('bulb6').getAttribute('aria-pressed'),'true');
  A.equal(await e('liquid6').isVisible(),false);
  if(width===834)await squeeze(-1);else {await e('bulb6').focus();await p.keyboard.press('Enter');}
  await p.waitForFunction(()=>document.getElementById('liquid6').dataset.liquid==='water',null,{timeout:2000}).catch(async ex=>{throw Error('Release after drag: '+await e('note6').textContent()+' / '+await e('handle6').getAttribute('aria-pressed'),{cause:ex})});
  await e('liquid6').waitFor({state:'visible',timeout:2000});
  A.equal(await e('bulb6').getAttribute('aria-pressed'),'false');
  await p.waitForFunction(()=>getComputedStyle(document.getElementById('bulbShape6')).transform==='none',null,{timeout:2000});
  const returned=await shape.evaluate(n=>{
   const y=n.getScreenCTM().d;
   return n.getBoundingClientRect().height/y;
  });
  A.ok(returned>=forms.grip[1]*.95,JSON.stringify({returned,forms}));
  A.equal(await e('liquid6').getAttribute('fill'),'#76dce2');
  A.equal(await p.locator('.companion').getAttribute('data-companion'),'inspect');A.equal(await e('pipetteCompare6').isVisible(),true);await shot('mix-draw');
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-same-well-dipped-'+width+'.png'),animations:'disabled'});
  await tap('mixVessel');A.equal(await scene.getAttribute('data-tip'),'cup');A.equal(await contact.isVisible(),false);await tap('bulb6');A.equal(await e('recipe6').getAttribute('data-water'),'1');
  A.equal(await e('drop6').isVisible(),true);A.equal(await e('drop6').getAttribute('fill'),'#76dce2');
  await p.waitForFunction(()=>document.getElementById('drop6').hasAttribute('hidden'),null,{polling:80,timeout:4000});
  A.equal(await e('airWitness6').isVisible(),false);
  A.equal(await scene.locator('#doseWaterOne6.filled').count(),1);A.equal(await scene.locator('#doseWaterTwo6.filled').count(),0);await shot('mix-one-dose');
  await tap('inspect6');A.equal(await e('mixWon').isVisible(),false);A.equal(await e('pipetteCompare6').isVisible(),true);
  await e('mixAssistToggle').focus();await p.keyboard.press('Enter');A.equal(await e('handle6').isVisible(),true);A.equal(await p.locator('.recipeAssist6').isVisible(),true);
  for(const k of ['water6','gold6']){await tap(k);await tap('handle6');await tap('cup6');await tap('handle6');}
  A.equal(await e('recipe6').getAttribute('data-water'),'2');A.equal(await e('recipe6').getAttribute('data-gold'),'1');
  await tap('gold6');await tap('handle6');await tap('cup6');await tap('handle6');A.equal(await e('doseExtra6').isVisible(),true);
  await tap('inspect6');A.equal(await e('sealExit6').isVisible(),false);await shot('mix-extra-dose');
  for(const k of ['water6','water6']){await tap(k);await tap('handle6');await tap('cup6');await tap('handle6');}
  A.equal(await e('recipe6').getAttribute('data-water'),'4');A.equal(await e('recipe6').getAttribute('data-gold'),'2');
  A.equal(await dials.isVisible(),false);await tap('assayHit6');
  A.deepEqual(await readings(),['high','match']);await optics({equal:true,active:true});
  A.match(await e('note6').textContent(),/割合.*量が多すぎ/);
  A.equal(await e('mixWon').isVisible(),false);A.equal(await e('assayGlassMemory6').isVisible(),false);
  await shot('mix-correct-ratio-too-much');
  await tap('rinse6');A.equal(await dials.isVisible(),false);A.equal(await scene.locator('.dose6.filled').count(),0);A.equal(await e('doseExtra6').isVisible(),false);
  A.equal(await e('flaskLevelMark6').isVisible(),true);
  for(const k of ['water6','gold6','gold6']){await tap(k);await tap('handle6');await tap('cup6');await tap('handle6');}
  A.equal(await e('assayWitness6').isVisible(),false);A.equal(await e('assayGlassMemory6').isVisible(),false);
  const wrongColor=await e('flaskSurface6').getAttribute('stop-color');
  const threeDropSurface=await e('mixture6').getAttribute('d');A.match(threeDropSurface,/ 303H/);
  A.equal(await e('recipe6').getAttribute('data-water'),'1');A.equal(await e('recipe6').getAttribute('data-gold'),'2');
  const geometry=await scene.evaluate(svg=>{
   const r=id=>document.getElementById(id).getBoundingClientRect();
   return {first:r('doseWaterOne6').left,stem:r('pipetteStem6').right,dial:r('mountedDial6').right,scene:svg.getBoundingClientRect().right};
  });
  A.ok(geometry.first>geometry.stem&&geometry.dial<geometry.scene,JSON.stringify(geometry));
  A.equal(await scene.locator('.dose6.filled').count(),2);A.equal(await e('doseExtra6').isVisible(),true);
  await tap('assayHit6');A.equal(await e('assay6').getAttribute('data-reading'),'retry');A.equal(await e('mixWon').isVisible(),false);A.equal(await vault.getAttribute('data-door'),'closed');A.equal(await opacity(circuit),0);A.equal(await gap(),closedGap);A.match(await e('note6').textContent(),/高さは目印と合った.*しずくの数がちがう/);
  A.deepEqual(await readings(),['match','goldHeavy']);await optics({equal:false,active:true});
  A.match(await dials.getAttribute('aria-label'),/目印と同じ.*金色の水の割合が多い/);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-level-matched-wrong-'+width+'.png'),animations:'disabled'});
  A.equal(await e('assayWitness6').isVisible(),true);A.equal(await e('assayAfter6').isVisible(),false);
  A.match(await e('assayPrior6').textContent(),/水 1 ／ 金色の水 2/);
  const memory=e('assayGlassMemory6'),line=e('memoryBridge6'),memoryLight=e('memoryLight6');
  A.equal(await memory.isVisible(),true);A.equal(await line.evaluate(n=>getComputedStyle(n).display!=='none'),true);
  A.equal(await memory.getAttribute('data-match'),'true');
  A.equal(await memoryLight.getAttribute('fill'),wrongColor);
  A.equal(await line.getAttribute('d'),'M560 303H608.1');
  A.equal(await memory.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
  const drain=e('flushTap6'),stream=e('flushFlow6'),target=e('flushHit6');
  A.equal(await drain.getAttribute('aria-disabled'),'false');
  const flushBox=await target.boundingBox();A.ok(flushBox.width>=44&&flushBox.height>=44,JSON.stringify({width,flushBox}));
  await tap('flushHit6');A.equal(await e('mixture6').getAttribute('d'),'');
  A.equal(await drain.getAttribute('data-draining'),'true');A.equal(await stream.isVisible(),true);
  A.equal(await drain.getAttribute('aria-disabled'),'true');A.equal(await drain.getAttribute('tabindex'),'-1');
  if(process.env.ULTRA_SHOTS)await scene.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-drain-actual-'+width+'.png')});
  await stream.waitFor({state:'hidden'});
  A.equal(await drain.getAttribute('data-draining'),null);
  A.equal(await memory.isVisible(),true);A.equal(await line.evaluate(n=>getComputedStyle(n).display!=='none'),false);A.equal(await memory.getAttribute('data-match'),'false');
  A.equal(await memoryLight.getAttribute('fill'),wrongColor);
  await p.reload();await p.waitForFunction(()=>document.getElementById('mixroom').dataset.ready==='true');
  A.equal(await e('assayWitness6').isVisible(),true);
  A.equal(await memory.isVisible(),true);A.equal(await line.evaluate(n=>getComputedStyle(n).display!=='none'),false);
  A.equal(await memoryLight.getAttribute('fill'),wrongColor);
  await e('mixAssistToggle').press('Enter');A.equal(await e('handle6').isVisible(),true);
  for(const k of ['water6','water6','gold6']){await tap(k);await tap('handle6');await tap('cup6');await tap('handle6');}
  A.equal(await e('mixture6').getAttribute('d'),threeDropSurface,'the same total rises to the exact same measured level');
  A.notEqual(await e('flaskSurface6').getAttribute('stop-color'),wrongColor);
  A.equal(await line.evaluate(n=>getComputedStyle(n).display!=='none'),true);A.equal(await line.getAttribute('d'),'M560 303H608.1');
  A.equal(await memoryLight.getAttribute('fill'),wrongColor);
  A.match(await memory.getAttribute('aria-label'),/水が1、金色の水が2。今と水面の高さが同じ/);
  A.equal(await scene.locator('.dose6.filled').count(),3);A.equal(await e('doseExtra6').isVisible(),false);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-level-matched-right-'+width+'.png'),animations:'disabled'});
  const lever=e('assay6'),arm=e('assayArm6');
  await e('assayHit6').scrollIntoViewIfNeeded();
  async function pullLever(dx,dy,end){
   const k=await scene.evaluate(n=>n.getScreenCTM().a),box=await e('assayHit6').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
   if(d){
    await send('touchStart',[{x,y}]);
    for(let j=1;j<=9;j++)await send('touchMove',[{x:x+dx*k*j/9,y:y+dy*k*j/9}]);
   }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx*k,y+dy*k,{steps:9});}
   A.equal(await vault.getAttribute('data-door'),'closed');A.equal(await lever.getAttribute('data-detent'),dy>=37&&dy>=Math.abs(dx)*1.15?'true':'false');
   A.match(await arm.getAttribute('transform'),/^translate/);
   if(end==='finish'&&process.env.ULTRA_SHOTS)await scene.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-assay-lever-held-'+width+'.png')});
   if(d)await send(end==='cancel'?'touchCancel':'touchEnd',[]);else await p.mouse.up();
   A.equal(await arm.getAttribute('transform'),null);
  }
  await pullLever(-47,5,'miss');A.equal(await vault.getAttribute('data-door'),'closed');
  await pullLever(0,22,'miss');A.equal(await vault.getAttribute('data-door'),'closed');
  if(d){await pullLever(0,49,'cancel');A.equal(await vault.getAttribute('data-door'),'closed');}
  await pullLever(0,49,'finish');A.equal(await e('assay6').getAttribute('data-reading'),'open');A.equal(await e('mixWon').isVisible(),true);A.equal(await vault.getAttribute('data-door'),'open');
  await p.waitForFunction(()=>getComputedStyle(document.getElementById('vaultStairs6')).opacity==='1');A.equal(await opacity(circuit),1);A.ok(await gap()>closedGap+15);A.equal(await e('pipette6').getAttribute('transform'),'translate(314 324)');A.equal(await p.locator('.companion').getAttribute('data-companion'),'delight');await shot('mix-won');
  A.deepEqual(await readings(),['match','match']);A.equal(await dials.isVisible(),true);await optics({equal:true,active:true});
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-assay-open-'+width+'.png'),animations:'disabled'});
  A.match(await e('assayAfter6').textContent(),/水 2 ／ 金色の水 1/);
  const samples=await e('assayWitness6').evaluate(n=>[...n.querySelectorAll('.sampleLiquid6')].map(el=>({h:el.offsetHeight,paint:getComputedStyle(el).backgroundImage})));
  A.equal(samples[0].h,samples[1].h);A.notEqual(samples[0].paint,samples[1].paint);
  if(process.env.ULTRA_SHOTS)await e('assayWitness6').screenshot({path:join(process.env.ULTRA_SHOTS,'mix-equal-height-samples-'+width+'.png'),animations:'disabled'});
  const seal=await e('sealExit6').boundingBox();A.ok(seal.width>=44&&seal.height>=44);
  await tap('sealExit6');await p.waitForURL(/restore\.html$/);A.equal(await e('cityRoom').getAttribute('data-ready'),'true');
  await p.locator('a.brand').tap();await p.waitForURL(/mix\.html$/);A.equal(await e('mixWon').isVisible(),true);
  await p.reload();A.equal(await vault.getAttribute('data-door'),'open');A.equal(await vault.evaluate(n=>n.classList.contains('unlock6')),false);A.equal(await opacity(stairs),1);A.equal(await e('assay6').getAttribute('data-reading'),'open');A.equal(await e('mixWon').isVisible(),true);A.equal(await e('pipetteCompare6').isVisible(),true);A.equal(await e('sealExit6').isVisible(),true);A.equal(await e('assayAfter6').isVisible(),true);
  await tap('reset6');await p.locator('#aquaReplayYes').click();A.equal(await e('mixWon').isVisible(),false);A.equal(await e('assay6').getAttribute('data-reading'),'idle');A.equal(await e('pipetteCompare6').isVisible(),false);
  A.equal(await e('assayWitness6').isVisible(),false);A.equal(await e('assayGlassMemory6').isVisible(),false);
  // A new round with no air experiment: release in the receiving flask
  // only resets the bulb. It must not turn on the comparison.
  await tap('bulb6');await tap('wellWater');await tap('bulb6');
  await tap('mixVessel');await tap('bulb6');await tap('bulb6');
  A.equal(await e('recipe6').getAttribute('data-water'),'1');
  A.equal(await e('airWitness6').isVisible(),false);
  A.equal(await e('pipetteCompare6').isVisible(),false);
  A.match(await e('note6').textContent(),/ゴムが元の形/);
  await tap('reset6');await p.locator('#aquaReplayYes').click();
  A.equal(await e('recipe6').getAttribute('data-water'),'0');
  if(width===390){
   await p.emulateMedia({reducedMotion:'reduce'});
   await tap('wellWater');A.equal(await contact.isVisible(),true);A.equal(await contact.evaluate(o=>o.getAnimations().length),0);await tap('bulb6');await e('bubbles6').waitFor({state:'visible'});
   A.equal(await e('bubbles6').evaluate(o=>o.getAnimations().length),0);
   await tap('bulb6');await e('liquid6').waitFor({state:'visible'});
   await tap('mixVessel');await tap('bulb6');
   A.equal(await e('drop6').evaluate(o=>o.getAnimations().length),0);
   await e('ripple6').waitFor({state:'visible'});
   A.equal(await e('recipe6').getAttribute('data-water'),'1');
   await e('ripple6').waitFor({state:'hidden'});
   const state=await e('recipe6').textContent();
   for(const [w,h] of [[844,390],[1112,834]]){
    await p.setViewportSize({width:w,height:h});
    A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    A.equal(await e('recipe6').textContent(),state);
    A.equal(await scene.evaluate(n=>getComputedStyle(n).touchAction),'pan-y');
    A.equal(await e('touchGrip6').evaluate(n=>getComputedStyle(n).touchAction),'none');
    if(w===844){
     await p.evaluate(()=>scrollTo(0,0));
     if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-short-before-scroll.png'),animations:'disabled'});
     const layout=await scene.evaluate(o=>{const r=o.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height,view:innerHeight};});
     A.ok(layout.top>=0&&layout.bottom<=layout.view+1,JSON.stringify(layout));
     for(const id of ['wellWater','wellGold','mixVessel']){
      const r=await e(id).boundingBox();
      A.ok(r.y>=0&&r.y+r.height<=h+1,JSON.stringify({id,r,view:h}));
     }
    }
    await e('touchGrip6').scrollIntoViewIfNeeded();
    await aligned();
    const grip=await e('touchGrip6').boundingBox();A.ok(grip.width>=44&&grip.height>=44);
    if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-landscape-'+w+'.png'),animations:'disabled'});
    if(w===844&&d){
     await p.evaluate(()=>scrollTo(0,0));
     const svg=await scene.boundingBox(),x=svg.x+25,y=Math.min(svg.y+svg.height-24,h-22);
     const oldY=await p.evaluate(()=>scrollY);
     A.ok(y-110>svg.y);
     await send('touchStart',[{x,y}]);
     for(let i=1;i<=8;i++)await send('touchMove',[{x,y:y-i*13}]);
     await send('touchEnd',[]);
     await p.waitForFunction(old=>scrollY>old+30,oldY,{timeout:2000});
     A.equal(await e('recipe6').textContent(),state);
    }
   }
   await p.setViewportSize({width:390,height:844});
   A.equal(await e('recipe6').textContent(),state);
  }
  await tap('reset6');await p.locator('#aquaReplayYes').click();
  await p.emulateMedia({reducedMotion:'reduce'});
  const cock=await e('doseCamHit6').boundingBox();A.ok(cock.width>=44&&cock.height>=44,JSON.stringify(cock));
  A.equal(await scene.getAttribute('data-dose'),'1');
  await tap('doseCam6');A.equal(await scene.getAttribute('data-dose'),'2');
  await tap('bulb6');await tap('bulb6'); // release in open air, even the large choice draws none
  A.equal(await e('liquid6').getAttribute('data-amount'),'0');A.equal(await e('airWitness6').isVisible(),true);
  await tap('bulb6');await tap('wellWater');await tap('bulb6');
  A.equal(await e('liquid6').getAttribute('data-amount'),'2');
  A.match(await e('carriedDose6').textContent(),/2しずく/);
  A.equal(await e('doseCam6').getAttribute('aria-disabled'),'true');
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-dose2-loaded-'+width+'.png'),animations:'disabled'});
  await p.reload();A.equal(await e('liquid6').getAttribute('data-amount'),'2');A.equal(await scene.getAttribute('data-dose'),'2');
  await tap('mixVessel');await tap('bulb6');
  A.equal(await e('recipe6').getAttribute('data-water'),'2');A.equal(await e('dropExtra6').isVisible(),true);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-dose2-dispensed-'+width+'.png'),animations:'disabled'});
  await tap('bulb6');
  if(width===390){await e('doseCam6').focus();await e('doseCam6').press('Enter');}else await tap('doseCam6');
  A.equal(await scene.getAttribute('data-dose'),'1');
  await tap('bulb6');await tap('wellGold');await tap('bulb6');
  A.equal(await e('liquid6').getAttribute('data-amount'),'1');
  await tap('mixVessel');await tap('bulb6');
  A.equal(await e('recipe6').getAttribute('data-gold'),'1');A.equal(await e('dropExtra6').isVisible(),false);
  await tap('assay6');A.equal(await e('mixWon').isVisible(),true);A.equal(await vault.getAttribute('data-door'),'open');A.equal(await vault.evaluate(n=>n.classList.contains('unlock6')),false);A.equal(await opacity(stairs),1);
  await optics({equal:true,active:true});
  A.equal(await e('assayWitness6').isVisible(),false,'a correct first attempt does not invent a mistake');A.equal(await e('assayGlassMemory6').isVisible(),false);
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-dose2-alternate-clear-'+width+'.png'),animations:'disabled'});
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);await p.close();
  console.log(eng,width,'mix offline actual pipette drag, immersed draw, counted dispense, check/reload/reset');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
