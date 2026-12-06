const A=require('node:assert/strict'),{readFileSync,mkdirSync}=require('node:fs'),{createServer}=require('node:http'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const names=['index.html','sound.js','replay-dialog.js','ultra.css','ultra.js','quest-model.js','assets/temple.webp','assets/tyranon-idle.webp','assets/tyranon-walk.webp','assets/lab-alcove.webp','assets/workbench.webp','assets/tyranon-react.webp','polish.css','immersive.css','mechanism.css','shore.css','adventure.css','assets/shore-distant-hall.webp','assets/submerged-ruins.webp','cistern.html','cistern.css','cistern.js','cistern-model.js','assets/cistern.webp'];
(async()=>{
 const s=createServer((q,r)=>{
  const requested=new URL(q.url,'http://127.0.0.1').pathname;
  const n=requested==='/'?'index.html':requested.slice(1);
  if(!names.includes(n)){r.writeHead(404);r.end();return;}
  const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp'};
  r.setHeader('Content-Type',types[n.split('.').at(-1)]);r.end(readFileSync(join(__dirname,n)));
 });
 await new Promise(x=>s.listen(0,'127.0.0.1',x));const browser=await pw[process.env.ENGINE||'chromium'].launch(process.env.ULTRA_BROWSER_PATH?{executablePath:process.env.ULTRA_BROWSER_PATH}:{});
 try{for(const [width,height,offline] of [[1280,900,false],[834,1112,false],[390,844,false],[834,1112,true]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion:offline?'reduce':'no-preference'});const errors=[];p.on('pageerror',x=>errors.push(x.message));
  await p.addInitScript(()=>{window.confirm=()=>{throw Error('native dialogs disabled in this test')};});
  await p.goto(offline?pathToFileURL(join(__dirname,'index.html')).href:'http://127.0.0.1:'+s.address().port);const click=id=>p.locator('#'+id).click();
  A.equal(await p.locator('#sound').getAttribute('aria-pressed'),'false');
  await click('sound');A.equal(await p.locator('#sound').getAttribute('aria-pressed'),'true');await click('sound');
  A.equal(await p.locator('#sound').getAttribute('aria-pressed'),'false');
  await p.locator('#actor img').evaluate(e=>e.decode());
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  A.equal(await p.locator('#nextCistern').isVisible(),false);
  A.equal(await p.locator('#world').getAttribute('data-first-tool'),'true');
  A.match(await p.locator('#task').textContent(),/コップ/);
  if(!offline&&(width===390||width===834)){
   const roomFrame=await p.evaluate(()=>{
    const m=document.querySelector('.mission'),w=document.getElementById('world'),b=document.querySelector('#world+.bar');
    const box=e=>e.getBoundingClientRect();
    return {caption:box(m).bottom,scene:box(w).top,bottom:box(b).bottom,height:innerHeight,
     objective:getComputedStyle(document.querySelector('#task')).color,
     target:[...b.querySelectorAll('button:not([hidden])')].every(e=>box(e).height>=44&&box(e).width>=44)};
   });
   A.ok(Math.abs(roomFrame.caption-roomFrame.scene)<1&&roomFrame.bottom<roomFrame.height&&roomFrame.target,JSON.stringify(roomFrame));
   A.equal(roomFrame.objective,'rgb(216, 235, 221)');
   if(process.env.ULTRA_SHOTS){
    mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});
    await p.screenshot({path:join(process.env.ULTRA_SHOTS,'temple-frame-'+width+'.png'),animations:'disabled'});
   }
  }
  A.equal(await p.locator('#findCup .toolIcon').isVisible(),true);
  const cupTarget=await p.locator('#findCup').boundingBox();A.ok(cupTarget.width>=44&&cupTarget.height>=44);
  const vessel=p.locator('#findCup');
  const place=await vessel.evaluate(x=>{
   const r=x.getBoundingClientRect(),w=x.closest('.world').getBoundingClientRect(),css=getComputedStyle(x);
   return {fraction:(r.y+r.height/2-w.y)/w.height,plain:css.backgroundImage==='none',
    hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height*.46)?.closest('button')===x,
    physical:!!x.querySelector('.cupPedestal')?.getBBox().width};
  });
  A.ok(place.fraction>.56&&place.fraction<.65&&place.plain&&place.hit&&place.physical,JSON.stringify(place));
  A.equal(await p.locator('#findCup .toolTick').isVisible(),false);
  A.equal(await p.locator('#observation').getAttribute('data-recheck'),'false');
  for(const id of ['findPlug','findTube','workshop','workshopDoor','scout'])A.equal(await p.locator('#'+id).isVisible(),false);
  if(width===390&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'first-journey-390.png'),animations:'disabled'});}
  await click('noteBtn');A.match(await p.locator('#findings').textContent(),/まだ発見/);A.equal(await p.locator('#pairReview').isVisible(),false);await click('noteBtn');
  if(width===390)await vessel.tap();else await click('findCup');
  await p.waitForFunction(()=>document.querySelector('#findCup').dataset.found==='true');
  A.equal(await vessel.locator('.toolTick').isVisible(),true);
  A.match(await p.locator('#speech').textContent(),/コップに古文書が入っている/);
  A.doesNotMatch(await p.locator('#speech').textContent(),/小さな穴/);
  A.equal(await vessel.locator('.cupInspectRim').isVisible(),false);
  A.equal(await p.locator('#scout').isVisible(),true);
  const dock=p.locator('#launch');
  A.equal(await dock.getAttribute('disabled'),null);
  A.ok(await dock.evaluate(el=>{
   const r=el.getBoundingClientRect();
   return r.width>=44&&r.height>=44&&el.querySelector('.landingRipples').getBBox().width>40&&
    document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el;
  }));
  if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'water-landing-ready-390.png'),animations:'disabled'});
  if(width===390)await dock.tap();else await click('launch');
  await p.locator('#experiment').waitFor();
  A.equal(await p.locator('#leaveWater').isVisible(),true);
  A.equal(await p.locator('#retry').isVisible(),false);
  A.equal(await p.locator('#tiltL').isVisible(),false);
  A.match(await p.locator('#labCoachText').textContent(),/コップ.*指.*動か/);
  A.equal(await p.locator('#firstDrag7').isVisible(),true);
  A.equal(await p.locator('#depthMemory').isVisible(),false);
  A.equal(await p.locator('#priorWaterWitness').isVisible(),false);
  A.equal(await p.locator('#depthGuide').isVisible(),true);
  A.equal(await p.locator('[data-close=experiment]').isVisible(),false);
  A.equal(await p.locator('#labHelp').isVisible(),false);
  await click('labHint');A.match(await p.locator('#labHelp').textContent(),/水にしずめて/);A.equal(await p.locator('#labHint').getAttribute('aria-expanded'),'true');
  await click('labHint');A.equal(await p.locator('#labHelp').isVisible(),false);
  if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'lab-first-390.png'),animations:'disabled'});
  for(const hit of ['.cup-hit','.dial-hit']){
   const box=await p.locator(hit).boundingBox();A.ok(box.width>=44&&box.height>=44,JSON.stringify({width,hit,box}));
  }
  const tank=p.locator('#tank');
  A.equal(await p.locator('#cup .opticalGlass').isVisible(),true);
  A.equal(await p.locator('#labAlly foreignObject').count(),0);
  A.equal(await p.locator('#labFootprint').isVisible(),true);
  A.equal(await p.locator('#labSprite .labIdleFrame').isVisible(),true);
  A.equal(await p.locator('#labSprite .labReactFrame').isVisible(),false);
  if(width===834&&!offline&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'lab-actor-834.png'),animations:'disabled'});

  A.equal(await p.locator('#paper .paperGrain').isVisible(),true);
  A.equal(await tank.getAttribute('data-dock-ready'),'false');
  A.equal(await p.locator('#bellEntry').isVisible(),false);
  A.equal(await p.locator('#dockRunes').isVisible(),false);
  A.equal(await p.locator('#sceneWaterGate').isVisible(),false);
  A.equal(await p.locator('#cupSurfaceContact').isVisible(),false);
  const wallBounds=await p.locator('#barrierSolid').evaluate(g=>{
   const dry=g.querySelector('rect').getBBox(),wet=g.querySelector('#wallSubmerged').getBBox();
   return {solid:[dry.x,dry.y,dry.width,dry.height],wet:[wet.x,wet.y,wet.width,wet.height],lift:getComputedStyle(g.closest('#barrier')).opacity};
  });
  A.deepEqual(wallBounds,{solid:[458,55,49,197],wet:[458,222,49,30],lift:'1'});


  await tank.scrollIntoViewIfNeeded();
  const touch=width<900&&process.env.ENGINE==='chromium'?await p.context().newCDPSession(p):null;
  async function drag(start,end,steps=17,cancel=false){
   await tank.scrollIntoViewIfNeeded();
   const [a,b]=await tank.evaluate((s,pts)=>pts.map(([x,y])=>{const m=s.createSVGPoint();m.x=x;m.y=y;const d=m.matrixTransform(s.getScreenCTM());return [d.x,d.y]}),[start,end]);
   if(touch){
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1]}]});
    for(let i=1;i<=steps;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a[0]+(b[0]-a[0])*i/steps,y:a[1]+(b[1]-a[1])*i/steps}]});
    if(cancel){
     A.equal(await tank.getAttribute('data-wet'),'true');
     A.equal(await p.evaluate(()=>window.aquaWrites),0);
    }
    await touch.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});
   }else{
    await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps});
    if(cancel){
     A.equal(await tank.getAttribute('data-wet'),'true');
     A.equal(await p.evaluate(()=>window.aquaWrites),0);
     await p.evaluate(()=>document.getElementById('cup').dispatchEvent(new PointerEvent('pointercancel',{pointerId:window.aquaPointer})));
    }
    await p.mouse.up();
   }
  }
  if(width===390){
   const before=await p.evaluate(()=>{
    window.aquaWrites=0;
    const before=localStorage.getItem('rika-quest.aqua.ultra1.v1'),s=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,...v){if(k==='rika-quest.aqua.ultra1.v1')window.aquaWrites++;return s.call(this,k,...v);};
    document.getElementById('cup').addEventListener('pointerdown',e=>window.aquaPointer=e.pointerId);
    return before;
   });
   await drag([174,145],[343,278],17,true);
   await p.waitForFunction(()=>document.querySelector('#tank').dataset.wet==='false');
   A.equal(await p.locator('#findTools').isVisible(),false);
   A.equal(await tank.getAttribute('data-escape-medium'),null);
   A.equal(await p.locator('#firstVentTrace').isVisible(),false);
   A.equal(await p.locator('#cupEntryWaves > g').count(),0);
   A.equal(await p.locator('#cupSurfaceContact').isVisible(),false);
   A.equal(await p.locator('#count').textContent(),'0');
   A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1')),before);
  }
  if(width===834&&!offline){
   // Real browser orientation media change during an active cup drag.
   const cp=p.locator('#cup'),before=await cp.getAttribute('transform');
   const saved=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1'));
   const [start,end]=await tank.evaluate(el=>[[174,145],[343,278]].map(([x,y])=>{
    const pt=el.createSVGPoint();pt.x=x;pt.y=y;const p=pt.matrixTransform(el.getScreenCTM());return [p.x,p.y];
   }));
   await p.mouse.move(...start);await p.mouse.down();await p.mouse.move(...end,{steps:16});
   A.equal(await tank.getAttribute('data-wet'),'true');
   await p.setViewportSize({width:1112,height:834});
   await p.waitForFunction(()=>matchMedia('(orientation: landscape)').matches&&document.querySelector('#tank').dataset.operating==='false');
   await p.mouse.up();A.equal(await cp.getAttribute('transform'),before);
   A.equal(await p.locator('#firstVentTrace').isVisible(),false);
   A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1')),saved);
   A.ok(await tank.evaluate(el=>el.getBoundingClientRect().width<=innerWidth));
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'lab-landscape-restored.png'),animations:'disabled'});
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>matchMedia('(orientation: portrait)').matches);
  }
  const shot=async name=>{if(width===834&&!offline&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,name+'.png'),animations:'disabled'});}};
  async function wetToTools(){
   await drag([174,145],[343,278]);
   A.equal(await tank.getAttribute('data-wet'),'true');
   A.equal(await p.locator('#firstDrag7').isVisible(),false);
   const route=p.locator('#failureChoices #findTools');
   await route.waitFor();
   A.equal(await p.locator('#bellEntry').isVisible(),true,'the first wet attempt reveals the bell before collecting tools');
   A.equal(await p.locator('#handleVisual').isVisible(),false);
   A.equal(await tank.getAttribute('data-escape-medium'),'air');
   A.equal(await p.locator('#bubbleFx circle').count(),0);
   const probe=p.locator('#firstVentTrace');
   A.equal(await probe.isVisible(),true);
   const witness=await probe.evaluate(n=>{
    const target=n.transform.baseVal.getItem(0).matrix,pose=n.ownerSVGElement.querySelector('#cup').transform.baseVal.getItem(0).matrix;
    return {d:Math.hypot(target.e-pose.e,target.f-(pose.f-56)),medium:n.dataset.medium,pass:getComputedStyle(n).pointerEvents};
   });
   A.ok(witness.d<=16.1&&witness.medium==='air'&&witness.pass==='none',JSON.stringify(witness));
   A.match(await p.locator('#observation').textContent(),/空気が出た場所/);
   A.equal(await p.locator('#labHelp').isVisible(),false);
   await click('labHint');
   A.match(await p.locator('#labHelp').textContent(),/ぬれる前.*どこから空気/);
   A.doesNotMatch(await p.locator('#labHelp').textContent(),/こうして|ふさ|栓/);
   await click('labHint');
   await tank.scrollIntoViewIfNeeded();
   A.equal(await route.locator('svg.lanternPlaque').count(),1);
   A.equal(await route.getAttribute('aria-label'),'神殿で道具をさがす');
   const plaque=await route.boundingBox();
   A.ok(plaque.height>=52&&plaque.width>=140);
   const pickPage=p.locator('#failureChoices');
   A.match(await pickPage.locator('p').textContent(),/入れ直して試す.*道具をさがす/);
   A.equal(await pickPage.locator('#retry').isVisible(),true);
   A.ok(await route.locator('span').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=14));
   A.ok(await route.evaluate(el=>{
    const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el;
   }));
  }
  async function scoutBeforeWater({briefVisit=false,persist=false}={}){
   await click('findCup');await p.waitForFunction(()=>document.querySelector('#findCup').dataset.found==='true');
   A.doesNotMatch(await p.locator('#speech').textContent(),/小さな穴/);
   if(briefVisit&&width===390&&!offline){
    await p.locator('#findCup').tap();
    await p.waitForFunction(()=>document.querySelector('#speech').textContent.includes('小さな穴'));
    A.equal(await p.locator('#findCup .cupInspectRim').isVisible(),true);
    A.equal(await p.locator('#count').textContent(),'0','looking closely does not invent an experiment result');
    if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'find-clue-at-cup-390.png'),animations:'disabled'});
   }
   if(briefVisit){
    await click('launch');await p.locator('#experiment').waitFor();
    A.equal(await tank.getAttribute('data-wet'),'false');
    await click('leaveWater');
   }
   await click('scout');
   if(persist)await p.reload();
   await p.locator('#findPlug').waitFor();
   A.equal(await p.locator('#workshop').isVisible(),false);
   A.equal(await p.locator('#count').textContent(),'0');
   A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')).introWet),false);
  }
  // Compare the dry upper section against the water outside while the glass
  // is half immersed. This ships no extra hints or rule changes.
  await drag([174,145],[255,212],8);
  A.equal(await p.locator('#cupSurfaceContact').isVisible(),true);
  A.equal(await tank.getAttribute('data-wet'),'false');
  A.equal(await tank.evaluate(t=>{
   const line=t.querySelector('#shoreWaterline').getAttribute('d'),counts=line.match(/M/g);
   return counts?.length===2&&line.includes(' 222H')&&!line.includes('NaN');
  }),true);
  if(offline)A.equal(await p.locator('#cupEntryWaves > g').count(),0);
  await shot('water-contact-834');
  if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'water-contact-390.png'),animations:'disabled'});
  await drag([255,212],[174,145],8);
  A.equal(await p.locator('#cupSurfaceContact').isVisible(),false);
  A.equal(await p.locator('#shoreWaterline').getAttribute('d'),'M-135 222H760');
  await wetToTools();
  await shot('story-first-failure');
  if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'failure-wayfinding-390.png'),animations:'disabled'});
  if(width===390){
   const replacement=p.locator('#failureChoices #retry');await replacement.waitFor();
   const b=await replacement.boundingBox();A.ok(b.width>=44&&b.height>=44);
   const oldNotes=Number(await p.locator('#count').textContent());A.ok(oldNotes>=1);
   await click('retry');
   A.equal(await tank.getAttribute('data-wet'),'false');
   A.equal(await replacement.isVisible(),false);
   A.equal(Number(await p.locator('#count').textContent()),oldNotes);
   A.equal(await p.locator('#findTools').isVisible(),true,'changing the scroll never withdraws a destination');
   A.equal(await p.locator('#leaveWater').isVisible(),false);
   const safeFirstDrag=await tank.evaluate(e=>{
    const pt=e.createSVGPoint();pt.x=174;pt.y=145;
    const p=pt.matrixTransform(e.getScreenCTM());
    return document.elementFromPoint(p.x,p.y)?.closest('#cup')?.id==='cup';
   });
   A.equal(safeFirstDrag,true,'the larger sign never intercepts a fresh cup drag');
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'search-after-retry-390.png'),animations:'disabled'});
   // Continue straight to search without wetting the replacement scroll.

  }
  const departure=Number((await p.locator('#actor').evaluate(el=>el.style.getPropertyValue('--at'))).replace('%',''));
  await click('findTools');
  await p.waitForFunction(()=>document.querySelector('main').dataset.arrival==='search'&&!document.querySelector('main').dataset.journey);
  const arrived=Number((await p.locator('#actor').evaluate(el=>el.style.getPropertyValue('--at'))).replace('%',''));
  A.ok(arrived<departure-8&&arrived>=51&&arrived<=58,JSON.stringify({arrived,departure}));
  A.equal(await p.locator('#actor').evaluate(el=>el.style.getPropertyValue('--face')),'-1');
  for(const id of ['findPlug','findTube']){
   A.equal(await p.locator('#'+id).isVisible(),true);
   A.ok(await p.locator('#'+id).evaluate(el=>el.classList.contains('searchSpot')));
  }
  A.equal(await p.locator('#workshopDoor').isVisible(),false);
  A.equal(await p.locator('#workshop').isVisible(),false);
  A.equal(await p.locator('.workshopLamplight').evaluate(el=>getComputedStyle(el).opacity),'0');
  for(const obj of ['cork','tape','tube']){
   const target=p.locator('.salvageContents[data-object='+obj+']');
   A.equal(await target.evaluate(e=>getComputedStyle(e).visibility),'visible');
   A.ok((await target.boundingBox()).width>=9);
  }
  if((width===390||width===834)&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'repair-trays-before-'+width+'.png'),animations:'disabled'});
  await shot('story-find-either-tool');
  if(width===390){
   const markers=await p.evaluate(()=>['findCup','findPlug','findTube'].map(id=>{
    const q=document.getElementById(id).getBoundingClientRect(),hit=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)?.closest('button')?.id;
    return {id,hit,l:q.left,r:q.right,t:q.top,b:q.bottom};
   }));
   for(const [i,a] of markers.entries()){
    A.equal(a.id,a.hit,JSON.stringify(markers));
    for(const b of markers.slice(i+1))A.ok(a.r<=b.l||b.r<=a.l||a.b<=b.t||b.b<=a.t,JSON.stringify(markers));
   }
  }
  const bag=p.locator('#actorToolSatchel');A.equal(await bag.isVisible(),false);
  const firstTool=width===1280?'findTube':'findPlug',secondTool=firstTool==='findPlug'?'findTube':'findPlug';
  await click(firstTool);await p.waitForFunction(id=>document.getElementById(id).dataset.found==='true',firstTool);
  A.equal(await bag.isVisible(),true);
  A.equal(await bag.getAttribute('data-kind'),firstTool==='findTube'?'tube':'repair');
  A.equal(await p.locator('#carryToolsRepair').isVisible(),firstTool==='findPlug');
  A.equal(await p.locator('#carryToolsTube').isVisible(),firstTool==='findTube');
  A.equal(await bag.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
  A.ok((await bag.boundingBox()).width>=18);
  if((width===390||width===834)&&process.env.ULTRA_SHOTS){
   mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});
   await p.screenshot({path:join(process.env.ULTRA_SHOTS,'tool-satchel-first-'+width+'.png'),animations:'disabled'});
  }
  A.equal(await p.locator('#world').getAttribute('data-workshop-ready'),'true');
  A.deepEqual(await p.locator('#'+firstTool+' .salvageContents').evaluateAll(a=>a.map(e=>getComputedStyle(e).visibility)),firstTool==='findTube'?['hidden']:['hidden','hidden']);
  A.ok(await p.locator('#'+secondTool+' .salvageContents').evaluateAll(a=>a.every(e=>getComputedStyle(e).visibility==='visible')));
  A.equal(await p.locator('#actor').evaluate(el=>el.style.getPropertyValue('--face')),'-1');
  A.doesNotMatch(await p.locator('#speech').textContent(),/左|工房|行って/);
  A.equal(await p.locator('#'+secondTool).getAttribute('data-found'),'false');
  A.ok(await p.locator('#'+secondTool).evaluate(el=>el.classList.contains('optionalSpot')));
  A.equal(await p.locator('#'+firstTool).evaluate(el=>el.classList.contains('optionalSpot')),false);
  A.equal(await p.locator('#workshopDoor').isVisible(),true);
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('.workshopLamplight')).opacity==='1');
  const workshopFixture=await p.locator('#workshopDoor').evaluate(el=>{
   const r=el.getBoundingClientRect(),l=el.querySelector('.workshopLanternGlass'),b=el.querySelector('.workshopBracket');
   const light=document.querySelector('.workshopLamplight');
   return {fixture:l.getBBox().height>=12&&b.getBBox().width>32,
    target:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el,
    appearance:getComputedStyle(light).backgroundImage.includes('radial-gradient'),
    passThrough:getComputedStyle(light).pointerEvents==='none'};
  });
  A.deepEqual(workshopFixture,{fixture:true,target:true,appearance:true,passThrough:true});
  if(width===390){
   const opening=await p.locator('#workshopDoor').boundingBox();
   const cup=await p.locator('#findCup').boundingBox();
   A.ok(opening.y+opening.height<=cup.y,'the workshop sign must not cover the cup after only one discovery');
   const marker=await p.locator('#findPlug').boundingBox(),actor=await p.locator('#actor').boundingBox();
   A.ok(marker.y+marker.height<actor.y+actor.height*.17,'found indicator must clear the silhouette of Tirannon’s goggles');

   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'workshop-entrance-390.png'),animations:'disabled'});
   await p.touchscreen.tap(opening.x+opening.width/2,opening.y+opening.height/2);
   await p.locator('#bench').waitFor();
   A.equal(await p.locator('[data-part=plug]').isVisible(),true);
   A.equal(await p.locator('[data-part=tape]').isVisible(),true);
   A.equal(await p.locator('[data-part=tube]').isVisible(),false);
   await p.locator('[data-close=bench]').click();
   await p.locator('#'+secondTool).waitFor();
  }
  await click(secondTool);await p.waitForFunction(id=>document.getElementById(id).dataset.found==='true',secondTool);
  A.equal(await bag.getAttribute('data-kind'),'all');
  A.equal(await p.locator('#carryToolsRepair').isVisible(),true);
  A.equal(await p.locator('#carryToolsTube').isVisible(),true);
  if((width===390||width===834)&&process.env.ULTRA_SHOTS){
   await p.screenshot({path:join(process.env.ULTRA_SHOTS,'tool-satchel-both-'+width+'.png'),animations:'disabled'});
  }
  for(const id of ['findCup','findPlug','findTube'])A.equal(await p.locator('#'+id+' .toolTick').isVisible(),true);
  if(width===834&&!offline&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'temple.png'),animations:'disabled'});}
  await p.waitForFunction(()=>document.querySelector('#actor').dataset.state==='delight');
  A.match(await p.locator('.reactionSprite').evaluate(e=>getComputedStyle(e).backgroundPosition),/^100%\s/);
  await p.locator('#workshopDoor').waitFor();
  for(const id of ['findPlug','findTube'])
   A.equal(await p.locator('#'+id).evaluate(el=>el.classList.contains('searchSpot')||el.classList.contains('optionalSpot')),false);
  const door=await p.locator('#workshopDoor').boundingBox();
  A.ok(door.width>=44&&door.height>=44);
  A.ok(await p.locator('#workshopDoor').evaluate(el=>{
   const r=el.getBoundingClientRect();
   return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el;
  }));
  await shot('story-workshop-door');
  if(width===390){
   const c=await p.locator('#findCup').boundingBox();A.ok(door.y+door.height<=c.y,'workshop entrance must not obscure the cup');
   await p.touchscreen.tap(door.x+door.width/2,door.y+door.height/2);
  }else await click('workshopDoor');
  await p.locator('#bench').waitFor();
  A.equal(await p.locator('main').getAttribute('data-arrival'),'workshop');
  A.ok(await p.locator('#actor').evaluate(el=>parseFloat(el.style.getPropertyValue('--at'))<22));
  A.equal(await p.locator('#socket-port').getAttribute('data-fit'),'open');
  A.equal(await p.locator('.benchScene #parts').isVisible(),true);
  const jointProof=await p.locator('#benchVessel').evaluate(svg=>[['port',140,58]].map(([id,x,y])=>{
   const r=document.getElementById('socket-'+id).getBoundingClientRect(),p=svg.createSVGPoint();p.x=x;p.y=y;
   const a=p.matrixTransform(svg.getScreenCTM());
   return {err:Math.hypot(r.x+r.width/2-a.x,r.y+r.height/2-a.y),width:r.width,height:r.height,cx:r.x+r.width/2};
  }));
  A.ok(jointProof.every(v=>v.err<1.6&&v.width>=44&&v.height>=44),JSON.stringify({width,jointProof}));
  A.equal(await p.locator('#socket-grip').isVisible(),false,'new games show only the relevant fitting socket');

  for(const [i,n] of (await p.locator('#parts button').all()).entries()){
   const b=await n.boundingBox();A.ok(b.width>=44&&b.height>=44,JSON.stringify({width,i,b}));
   A.equal(await n.locator('use').getAttribute('href'),'#prop-'+await n.getAttribute('data-part'));
  }
  if(width===390){
   const rows=await p.locator('#parts button').evaluateAll(nodes=>nodes.map(n=>Math.round(n.getBoundingClientRect().y)));
   A.equal(new Set(rows).size,1,'tool cabinet occupies one row at phone width');
  }

  const rack=await p.locator('#parts').evaluate(n=>{
   const label=n.querySelector('button span'),item=n.querySelector('button');
   const s=getComputedStyle(n),i=getComputedStyle(item);
   const colors=s.backgroundImage.match(/#[a-f0-9]+|rgba?\([^)]+\)/g)??[];
   return {grain:s.backgroundImage.includes('repeating-linear-gradient'),colors:colors.length,
    transparent:i.backgroundColor==='rgba(0, 0, 0, 0)'||i.backgroundColor==='transparent',
    flat:i.backgroundImage==='none',labelWidth:label.getBoundingClientRect().width,slotWidth:item.clientWidth};
  });
  A.ok(rack.grain&&rack.colors>=6&&rack.transparent&&rack.flat&&rack.labelWidth<=rack.slotWidth,JSON.stringify({width,rack}));
  await p.keyboard.press('Tab');
  await p.locator('[data-part=open]').focus();
  A.ok(await p.locator('[data-part=open]').evaluate(el=>{const s=getComputedStyle(el);return el.matches(':focus-visible')&&s.outlineStyle==='solid'&&parseFloat(s.outlineWidth)>=2;}));
  if((width===390||width===834)&&!offline&&process.env.ULTRA_SHOTS){
   await p.locator('[data-part=open]').blur();
   await p.screenshot({path:join(process.env.ULTRA_SHOTS,'workshop-rack-'+width+'.png'),animations:'disabled'});
  }
  A.equal(await p.locator('.benchScene #fromBench').isVisible(),true);
  A.equal(await p.locator('.benchScene #benchRestore').isVisible(),true);
  const off=await p.locator('#bench').evaluate(el=>el.scrollWidth>el.clientWidth+2);A.equal(off,false);
  if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'bench-discovery-390.png'),animations:'disabled'});
  await p.locator('[data-part=open]').click();await click('socket-port');A.equal(await p.locator('#socket-port').getAttribute('data-fit'),'open');
  if(width===834&&!offline){
   const part=p.locator('[data-part=plug] .benchProp'),port=p.locator('#socket-port'),carry=p.locator('#benchCarryProp');
   const a=await part.boundingBox(),b=await port.boundingBox();
   const saved=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1'));
   await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:16});
   A.equal(await carry.isVisible(),true);
   A.equal(await p.locator('#bench').getAttribute('data-seat'),'true');
   await p.setViewportSize({width:1112,height:834});
   await carry.waitFor({state:'hidden'});await p.mouse.up();
   A.equal(await p.locator('#bench').getAttribute('data-seat'),null);
   A.equal(await port.getAttribute('data-fit'),'open');
   A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1')),saved);
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'workshop-landscape-restored.png'),animations:'disabled'});
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>matchMedia('(orientation: portrait)').matches);
   await p.waitForFunction(()=>{
    const sp=document.querySelector('#socket-port'),svg=document.querySelector('#benchVessel'),m=svg.createSVGPoint();m.x=140;m.y=58;
    const q=m.matrixTransform(svg.getScreenCTM()),r=sp.getBoundingClientRect();
    return Math.hypot(r.x+r.width/2-q.x,r.y+r.height/2-q.y)<1.6;
   });
  }
  if(width===834){
   const e=p.locator('[data-part=plug] .benchProp'),f=p.locator('#socket-port'),a=await e.boundingBox(),b=await f.boundingBox();
   const carry=p.locator('#benchCarryProp');
   await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:18});
   const held=await carry.boundingBox();
   A.ok(Math.abs(held.x+held.width/2-(b.x+b.width/2))<1.2&&Math.abs(held.y+held.height/2-(b.y+b.height/2))<1.2);
   A.deepEqual(await e.boundingBox(),a,'tray stays in place while carrying');
   A.equal(await carry.locator('use').getAttribute('href'),'#prop-plug');
   A.equal(await carry.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
   await shot('workshop-carry-834');
   A.equal(await p.locator('#bench').getAttribute('data-seat'),'true');
   A.equal(await f.getAttribute('data-fit'),'open');
   await p.mouse.up();A.equal(await p.locator('#bench').getAttribute('data-seat'),null);
  }else if(width===390){
   const part=p.locator('[data-part=plug] .benchProp'),f=p.locator('#socket-port'),bench=p.locator('#bench');
   const tryOffset=async (offset,edge,expected,finish='release')=>{
    const a=await part.boundingBox(),b=await f.boundingBox(),x=a.x+a.width/2+offset,y=a.y+a.height/2;
    const endX=b.x+edge,endY=b.y+b.height/2;
    const old=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1'));
    if(touch){
     await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
     for(let i=1;i<=14;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(endX-x)*i/14,y:y+(endY-y)*i/14}]});
    }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(endX,endY,{steps:14});}
    const carry=p.locator('#benchCarryProp'),moved=await carry.boundingBox(),center=moved.x+moved.width/2;
    A.deepEqual(await part.boundingBox(),a,'only the art moves, not the source slot');
    A.equal(await carry.locator('use').getAttribute('href'),'#prop-plug');
    A.ok(Math.abs(center-(endX-offset))<1.5);
    A.equal(center>=b.x&&center<=b.x+b.width,expected);
    A.equal(await bench.getAttribute('data-seat'),String(expected));
    A.equal(await f.getAttribute('data-fit'),'open');
    A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1')),old);
    if(expected&&finish==='release'&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'workshop-carry-390.png'),animations:'disabled'});
    if(touch)await touch.send('Input.dispatchTouchEvent',{type:finish==='cancel'?'touchCancel':'touchEnd',touchPoints:[]});
    else await p.mouse.up();
    A.equal(await bench.getAttribute('data-seat'),null);
    if(!expected||finish==='cancel'){
     A.equal(await f.getAttribute('data-fit'),'open');
     A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1')),old);
    }
   };
   // Finger inside while cork is outside: no fit. Then cancel a valid hold on Chromium touch.
   await tryOffset(17,5,false);
   if(touch)await tryOffset(-17,-6,true,'cancel');
   // Finger outside while cork is inside: this visible placement fits.
   await tryOffset(-17,-6,true);
  }else{await p.locator('[data-part=plug]').click();await click('socket-port');}
  await p.waitForFunction(()=>document.getElementById('socket-port').dataset.fit==='plug');
  if(width===390&&!offline){
   const port=p.locator('#socket-port'),grip=p.locator('#socket-grip');
   const count=await p.locator('#count').textContent();
   const previousGrip=await grip.textContent();
   A.match(await port.getAttribute('aria-label'),/タップではずす/);
   await port.tap();
   A.equal(await port.getAttribute('data-fit'),'open');
   A.equal(await grip.textContent(),previousGrip);
   A.equal(await p.locator('#count').textContent(),count);
   A.match(await p.locator('#benchHint').textContent(),/穴が開いた/);
   await p.locator('[data-part=plug]').click();await click('socket-port');
   A.equal(await port.getAttribute('data-fit'),'plug');
  }
  A.equal(await p.locator('#benchCarryProp').isVisible(),false);
  if(width===834&&!offline&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'bench.png'),animations:'disabled'});
  await click('fromBench');
  const stage=p.locator('main');
  // Reduced motion collapses the walk on its first frame, which WebKit
  // can complete before click() returns.
  if(!offline)A.ok(await stage.evaluate(e=>e.dataset.journey==='water'||e.dataset.arrival==='water'));
  await p.locator('#experiment').waitFor();
  A.equal(await stage.getAttribute('data-room'),'water');
  A.equal(await stage.getAttribute('data-arrival'),'water');
  A.ok(await p.locator('#actor').evaluate(el=>parseFloat(el.style.getPropertyValue('--at'))>68));
  A.equal(await p.locator('#task').isVisible(),false);
  A.equal(await p.locator('#observation').getAttribute('data-recheck'),'false','shallow failure does not invent a reference');
  async function fit(id){
   await p.locator('[data-close=experiment]').click();
   await p.locator('[data-part='+id+']').click();
   await click('socket-port');await click('fromBench');
   await p.locator('#experiment').waitFor();
  }
  const dial=p.locator('#tiltWheel');
  await drag([269,117],[181,219],22);
  A.ok(Number(await dial.getAttribute('aria-valuenow'))>=60);
  await dial.focus();await p.keyboard.press('Home');
  A.equal(await dial.getAttribute('aria-valuenow'),'0');
  const assist=p.locator('#assistToggle');
  A.equal(await assist.getAttribute('aria-expanded'),'false');
  if(width===390)await assist.tap();
  else if(width===1280)await assist.click();
  else {await assist.focus();await p.keyboard.press('Enter');}
  A.equal(await assist.getAttribute('aria-expanded'),'true');
  A.equal(await p.locator('#tiltL').isVisible(),true);
  A.ok(await p.locator('#labControls').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.labScene').getBoundingClientRect().top));
  await p.locator('#tiltL').click();A.equal(await dial.getAttribute('aria-valuenow'),'-72');
  if(process.env.ULTRA_SHOTS&&!offline)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'operation-controls-'+width+'.png'),animations:'disabled'});
  await click('restartAssist');await click('assistToggle');
  A.equal(await p.locator('#tiltL').isVisible(),false);
  await drag([174,145],[343,301]);
  A.equal(await p.locator('#firstDrag7').isVisible(),false);
  A.match(await p.locator('#labCoachText').textContent(),/右の台/);
  await p.waitForFunction(()=>Number(document.querySelector('#count').textContent)>=1);
  A.equal(await tank.getAttribute('data-wet'),'false');A.equal(await tank.getAttribute('data-matched'),'false');
  A.equal(await tank.getAttribute('data-escape-medium'),null);
  await shot('tank');
  await drag([343,301],[662,301],1);
  A.match(await p.locator('#observation').textContent(),/石の壁/);
  A.doesNotMatch(await p.locator('#task').textContent(),/水門が開いた/);
  await fit('plug'); // same part again opens the existing hole.
  A.equal(await p.locator('#ventVisual').isVisible(),true);
  const mark=p.locator('#depthMemory');A.equal(await mark.isVisible(),true);
  A.equal(await p.locator('#depthGuide').isVisible(),false);
  A.ok(Math.abs(Number((await mark.getAttribute('transform')).slice(12,-1))-301)<1);
  A.equal(await mark.getAttribute('data-aligned'),'false');
  const priorY=Number((await mark.getAttribute('transform')).slice(12,-1));
  // Release just past the line, without making the player pixel-perfect.
  await drag([174,145],[343,priorY+1.6]);
  const seated=await p.locator('#cup').evaluate(n=>n.transform.baseVal.getItem(0).matrix.f);
  A.ok(Math.abs(seated-priorY)<.08,JSON.stringify({priorY,seated}));
  A.equal(await mark.getAttribute('data-aligned'),'true');
  A.equal(await tank.getAttribute('data-wet'),'true');A.equal(await p.locator('#paper').getAttribute('data-wet'),'true');
  A.equal(await tank.getAttribute('data-matched'),'true');
  const label=await mark.locator('text').boundingBox(), paperBox=await p.locator('#paper').boundingBox();
  A.ok(label.x+label.width<paperBox.x,'comparison label must not cover the manuscript');
  await p.waitForFunction(()=>+getComputedStyle(document.querySelector('.paperSoak')).opacity>.98);
  A.equal(await tank.getAttribute('data-dock-seat'),'false');
  await shot('flooded');
  const compareNow=p.locator('#turnRead');
  A.equal(await compareNow.getAttribute('data-review'),'pairReview');
  if(width===390)await compareNow.tap();else await compareNow.click();
  A.equal(await p.evaluate(()=>document.activeElement.id),'pairReview');
  const picture=p.locator('#pairEvidence svg').first();
  A.ok(await picture.evaluate(e=>e.getBoundingClientRect().height<=174));
  A.equal(await picture.locator('.traceFill').evaluate(e=>getComputedStyle(e).fill),'rgb(99, 190, 209)');
  A.equal(await picture.locator('.traceGlass').evaluate(e=>getComputedStyle(e).stroke),'rgb(188, 244, 232)');
  A.equal(await p.locator('#notebook').getAttribute('data-compare'),'pairReview');
  A.equal(await p.locator('#findings').isVisible(),false,'do not reveal written conclusions in the player’s moment of observation');
  A.match(await p.locator('#comparePrompt').textContent(),/左右でどうちがう/);
  const scenePose=await p.locator('#cup').getAttribute('transform');
  if(width===390&&!offline&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'notebook-match-390.png'),animations:'disabled'});
  const closeNotes=p.locator('#closeNotebook');
  A.match(await closeNotes.textContent(),/実験にもどる/);
  if(width===390)await closeNotes.tap();else await closeNotes.click();
  A.equal(await p.evaluate(()=>document.activeElement.id),'turnRead');
  A.equal(await p.locator('#notebook').isVisible(),false);
  A.equal(await p.locator('#cup').getAttribute('transform'),scenePose);
  A.equal(await tank.getAttribute('data-wet'),'true'); // closing notes does not restart the experiment.
  await drag([343,301],[343,328]);await drag([343,328],[659,328]);
  A.doesNotMatch(await p.locator('#task').textContent(),/水門が開いた/);
  await fit(width===390?'tape':'plug');
  await drag([174,145],[343,328]);await drag([343,328],[659,328]);
  await p.waitForFunction(()=>document.querySelector('#task').textContent.includes('水門が開いた'));
  A.equal(await tank.getAttribute('data-dock-ready'),'false');
  A.equal(await tank.getAttribute('data-dock-seat'),'true');
  A.equal(await p.locator('#dockRunes').isVisible(),true);
  const rune=await p.locator('#dockRunes').evaluate(e=>{
   const r=e.getBBox(),root=e.ownerSVGElement.viewBox.baseVal;
   return r.width>50&&r.y>350&&r.y+r.height<=root.y+root.height;
  });
  A.ok(rune,'dry delivery engraving stays by the dock within the main scene');
  const sceneGate=p.locator('#sceneWaterGate');
  A.equal(await sceneGate.isVisible(),true);
  A.match(await sceneGate.getAttribute('href'),/^cistern[.]html(?:[?]sfx=off)?$/);
  const safeGate=await sceneGate.evaluate(el=>{
   const g=el.getBoundingClientRect(),s=el.closest('.labScene').getBoundingClientRect(),b=document.querySelector('#bellEntry').getBoundingClientRect();
   const x=g.left+g.width/2,y=g.top+g.height/2;
   return g.width>=44&&g.height>=44&&g.left>s.left&&g.right<s.right&&g.top>s.top&&g.bottom<s.bottom&&
    g.right<=b.left&&document.elementFromPoint(x,y)?.closest('a')===el;
  });
  A.ok(safeGate,'scene gate stays tappable, inside the scene and separate from the glass bell');
  await shot('dry-delivery-engraving');
  if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'dry-delivery-engraving-390.png'),animations:'disabled'});

  A.equal(await tank.getAttribute('data-wet'),'false');
  A.equal(await p.locator('#count').textContent(),'4');
  await p.waitForFunction(()=>+getComputedStyle(document.querySelector('#barrier')).opacity<.05);
  await shot('restored');
  if(width===390&&!offline){
   // Real touch enters the next chamber, and returning rereads the prior win.
   const entering=p.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/cistern.html');
   await sceneGate.tap();
   const destination=await entering;
   A.equal(destination.status(),200,'the local server must serve the actual next stage');
   await p.locator('#hoseCoupler').waitFor();
   A.match(p.url(),/cistern[.]html(?:[?]sfx=off)?$/);
   A.equal(await p.locator('#vesselState').getAttribute('data-air'),'0');
   await p.locator('.brand').click();await p.locator('#nextCistern').waitFor();
   A.equal(await p.locator('#count').textContent(),'4');
  }else{
   await click('returnTemple');A.match(await p.locator('#speech').textContent(),/水路に光/);
   A.equal(await p.locator('#actor').getAttribute('data-state'),'delight');
  }
  A.ok(await p.locator('#world').evaluate(x=>x.classList.contains('restored')));
  await shot('temple-awakens');
  A.equal(await p.locator('#nextCistern').isVisible(),true);
  if(offline){
   await p.locator('#nextCistern').click();
   await p.locator('#hoseCoupler').waitFor();
   A.match(p.url(),/cistern[.]html(?:\?sfx=off)?$/);
   A.equal(await p.locator('#vesselState').getAttribute('data-air'),'0');
   await p.locator('.brand').click();await p.locator('#nextCistern').waitFor();
   A.equal(await p.locator('#count').textContent(),'4');
  }
  await p.reload();await p.locator('#findPlug').waitFor();A.equal(await p.locator('#findPlug').getAttribute('data-found'),'true');A.equal(await p.locator('#count').textContent(),'4');
  A.match(await p.locator('#task').textContent(),/水門が開いた/);
  await click('noteBtn');
  // Verify depth on the comparison and the actual saved measurements,
  // not on the separate signal that a successful repair was seen.
  A.match(await p.locator('#findings').textContent(),/穴をふさいで、古文書をぬらさず/);
  A.match(await p.locator('#pairHeading').textContent(),/同じくらいの深さ/);
  A.equal(await p.locator('#pairLimits').isVisible(),false);
  const match=await p.evaluate(()=>AquaUltra.repairComparison(JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')).trials));
  A.ok(match?.controlled&&match.grip==='same'&&match.delta<=.5,JSON.stringify(match));
  A.equal(await p.locator('#pairReview').isVisible(),true);A.match(await p.locator('#wetFit').textContent(),/穴が開いている/);
  A.match(await p.locator('#keptFit').textContent(),/せんをつけた/);
  A.equal(await p.locator('#pairEvidence').getAttribute('data-evidence'),'true');
  const observed=await p.locator('#pairEvidence svg').evaluateAll(a=>a.map(svg=>{
   const water=svg.querySelector('[data-trace=inside]').points;
   return {water:Math.min(...Array.from(water,pt=>pt.y)),paper:svg.querySelector('[data-trace=scroll]').getAttribute('points')};
  }));
  A.ok(observed[0].water>observed[1].water+50);
  A.equal(observed[0].paper,observed[1].paper);
  await shot('notebook-match');
  await click('noteBtn');
  await click('launch');await p.locator('#experiment').waitFor();
  A.equal(await p.locator('#reset').isVisible(),true);
  await click('reset');await p.locator('#aquaReplay[open]').waitFor();
  await click('aquaReplayCancel');
  A.match(await p.locator('#task').textContent(),/水門が開いた/);
  A.equal(await p.locator('#experiment').isVisible(),true);
  await click('reset');await click('aquaReplayYes');await p.reload();
  A.equal(await p.locator('#findPlug').getAttribute('data-found'),'false');A.equal(await p.locator('#count').textContent(),'0');
  if(width<=834){
   await scoutBeforeWater({briefVisit:true,persist:!offline});await shot('before-water-search');await click('findPlug');await p.waitForFunction(()=>document.querySelector('#findPlug').dataset.found==='true');
   await click('workshop');const spare=p.locator('#benchRestore'),vessel=p.locator('#benchVessel');
   await spare.waitFor();
   const art=spare.locator('.spareGlass'),badge=spare.locator('span'),hold=p.locator('#spareCarryGlass'),bench=p.locator('#bench');
   const source=await art.boundingBox(),base=await badge.boundingBox(),a=await spare.boundingBox(),b=await vessel.boundingBox();
   A.ok(a.width>=44&&a.height>=44);
   const sx=source.x+source.width/2+9,sy=source.y+source.height/2,ex=b.x+b.width*.5,ey=b.y+b.height*.58;
   async function dragSpare(x,y,fits,stop='up'){
    const before=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1'));
    if(touch){
     await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy}]});
     for(let i=1;i<=16;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:sx+(x-sx)*i/16,y:sy+(y-sy)*i/16}]});
    }else{await p.mouse.move(sx,sy);await p.mouse.down();await p.mouse.move(x,y,{steps:16});}
    A.deepEqual(await badge.boundingBox(),base,'the wooden badge stays on the worktop');
    A.deepEqual(await art.boundingBox(),source,'the source slot does not jump');
    const moved=await hold.boundingBox();
    A.ok(Math.abs(moved.x+moved.width/2-(x-9))<1.5&&Math.abs(moved.y+moved.height/2-y)<1.5);
    A.equal(await hold.locator('use').getAttribute('href'),'#spareGlassArt');
    A.equal(await bench.getAttribute('data-spare-fit'),String(fits));
    A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1')),before,'touch preview must not save');
    if(fits&&stop==='up'&&!offline&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'spare-glass-carried-'+width+'.png'),animations:'disabled'});
    if(touch)await touch.send('Input.dispatchTouchEvent',{type:stop==='cancel'?'touchCancel':'touchEnd',touchPoints:[]});
    else await p.mouse.up();
    A.equal(await hold.isVisible(),false);
    A.equal(await bench.getAttribute('data-spare-fit'),null);
    if(!fits||stop==='cancel')A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1')),before);
   }
   await dragSpare(a.x+a.width/2,a.y+a.height+20,false);
   A.equal(await p.locator('#socket-port').getAttribute('data-fit'),'open');
   if(touch)await dragSpare(ex,ey,true,'cancel');
   if(offline)await click('benchRestore');else await dragSpare(ex,ey,true);
   A.equal(await p.locator('#socket-port').getAttribute('data-fit'),'plain');
   await shot('bench-spare-replacement');
   await click('fromBench');
   await drag([174,145],[343,328]);await drag([343,328],[659,328]);
   await p.locator('#runeReward .questExit').waitFor({timeout:5000});
   A.equal(await tank.getAttribute('data-matched'),'false');
   await click('returnTemple');await p.locator('#nextCistern').waitFor({timeout:5000});
   await click('noteBtn');A.match(await p.locator('#findings').textContent(),/水の中でもぬらさず/);
   A.equal(await p.locator('#pairReview').isVisible(),false);
   A.doesNotMatch(await p.locator('#findings').textContent(),/空気がにげた場所/);
   await shot('alternate-replacement');
   if(!offline){
    await click('reset');await click('aquaReplayYes');
    await scoutBeforeWater();
    await click('findTube');await p.waitForFunction(()=>document.querySelector('#findTube').dataset.found==='true');
    for(const id of ['findCup','findTube'])A.equal(await p.locator('#'+id+' .toolTick').isVisible(),true);
    A.equal(await p.locator('#findPlug .toolTick').isVisible(),false);
    await click('workshop');await p.locator('[data-part=tube]').click();await click('socket-port');await click('fromBench');
    await p.locator('#experiment').waitFor();
    A.equal(await p.locator('#feedConnect').isEnabled(),false);
    await drag([174,145],[343,241]);
    A.equal(await tank.getAttribute('data-wet'),'false');
    const nozzle=p.locator('#hoseConnector');
    A.equal(await nozzle.getAttribute('aria-disabled'),'false');
    await drag([132,75],[227,130]);
    A.equal(await nozzle.isVisible(),true);
    A.equal(await p.locator('#feedStroke').isEnabled(),false);
    await drag([132,75],[343,185]);
    A.equal(await nozzle.isVisible(),false);
    A.equal(await p.locator('#airHose').isVisible(),true);
    const waterArea=()=>p.locator('#insideWater').evaluate(p=>{
     const n=p.points.length;if(n<3)return 0;
     return Math.abs(Array.from({length:n},(_,i)=>{const a=p.points.getItem(i),b=p.points.getItem((i+1)%n);return a.x*b.y-b.x*a.y;}).reduce((a,b)=>a+b,0))/2;
    });
    await shot('feed-before');
    if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'feed-connected-390.png'),animations:'disabled'});
    const pump=p.locator('#feedPump');
    const hit=await p.locator('#feedPump .pumpHit').boundingBox();
    A.ok(hit.width>=44&&hit.height>=44,JSON.stringify(hit));
    A.equal(await p.locator('#feedConnect').isVisible(),false);
    const before=await waterArea();
    A.equal(await p.locator('#feedPump').getAttribute('aria-disabled'),'false');
    if(width===390)await pump.tap();else await click('feedPump');
    const first=await waterArea();A.ok(first<before*.7&&first>before*.3);
    await p.locator('#feedPump').focus();await p.keyboard.press('Enter');
    A.ok(await waterArea()<first*.6);
    await click('assistToggle');await click('feedStroke');await click('assistToggle');
    A.ok(await waterArea()<before*.02);
    A.equal(await tank.getAttribute('data-wet'),'false');
    A.equal(await p.locator('#feedStroke').isEnabled(),false);
    await shot('feed-after');
    await drag([343,241],[343,328]);await drag([343,328],[659,328]);
    await p.locator('#runeReward .questExit').waitFor({timeout:5000});
    await click('returnTemple');await click('noteBtn');
    A.match(await p.locator('#findings').textContent(),/水がコップの口から押し出された/);
    A.equal(await p.locator('#pairReview').isVisible(),false);
    A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')).introWet),false);
    console.log(process.env.ENGINE,width,'supplemental no-failure pump displacement route passed');
   }
  }
  if(width<=834&&!offline){
   await click('reset');await click('aquaReplayYes');
   await scoutBeforeWater();await click('findPlug');await click('workshopDoor');
   await p.locator('[data-part=plug]').click();await click('socket-port');
   await click('fromBench');await p.locator('#experiment').waitFor();
   await click('noteBtn');A.equal(await p.locator('#turnReview').isVisible(),false);await click('noteBtn');
   await drag([174,145],[343,301]);
   A.equal(await tank.getAttribute('data-wet'),'false');
   // Rotate the same fitted cup in place, changing neither its centre nor the top part.
   const fixedPose=await p.locator('#cup').getAttribute('transform');
   await drag([438,273],[397,380],16);
   A.equal(await tank.getAttribute('data-wet'),'true');
   A.equal(await tank.getAttribute('data-escape-medium'),'water');
   A.equal(await p.locator('#cup').getAttribute('transform').then(s=>s.split(' rotate')[0]),fixedPose.split(' rotate')[0]);
   A.match(await p.locator('#observation').textContent(),/向きだけ/);
   await shot('angle-tipped-wet');
   await p.locator('#turnRead').waitFor();
   if(width===390)await p.locator('#turnRead').tap();else await p.locator('#turnRead').press('Enter');
   await p.locator('#turnReview').waitFor();
   A.equal(await p.locator('#turnNote').isVisible(),false);
   A.match(await p.locator('#comparePrompt').textContent(),/空気はどこから/);
   A.equal(await p.locator('#findings').isVisible(),false);
   const view=()=>p.locator('#turnEvidence .traceArt').evaluateAll(diagrams=>diagrams.map(x=>{
    const line=x.querySelector('[data-trace=level]').points;
    const level=[...Array(line.length)].map((_,i)=>line.getItem(i).y);
    const wet=x.querySelector('[data-trace=inside]').getAttribute('points');
    return {level,wet,pool:x.querySelector('.traceOutside').getAttribute('d')};
   }));
   const observed=await view();
   A.equal(observed.length,2);A.equal(observed[0].pool,observed[1].pool);
   A.equal(observed[1].level.length,2);A.equal(observed[1].level[0],observed[1].level[1]);
   A.notEqual(observed[0].wet,observed[1].wet);
   await shot('angle-fair-comparison');
   if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'angle-fair-comparison-390.png'),animations:'disabled'});
   const mouth=p.locator('#turnMouthMark'), reveal=p.locator('#turnExitProbe');
   A.equal(await mouth.isVisible(),false);
   A.equal(await p.locator('#turnExitCaption').isVisible(),false);
   if(width===390)await reveal.tap();else await reveal.press('Enter');
   A.equal(await mouth.isVisible(),true);
   A.equal(await reveal.getAttribute('aria-expanded'),'true');
   A.match(await p.locator('#turnExitCaption').textContent(),/コップの口/);
   const mouthPos=await mouth.getAttribute('transform');
   await shot('angle-rim-evidence');
   if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'angle-rim-evidence-390.png'),animations:'disabled'});
   await p.reload();await p.locator('#findPlug').waitFor();await click('noteBtn');
   A.equal(await p.locator('#turnReview').isVisible(),true);
   A.equal(await p.locator('#turnNote').isVisible(),true,'the general notebook preserves the discovered explanation');
   A.match(await p.locator('#turnNote').textContent(),/せん.*向きだけ.*口から空気/);
   A.deepEqual(await view(),observed);
   A.equal(await mouth.getAttribute('transform'),mouthPos);
   A.equal(await mouth.isVisible(),true);
   await click('noteBtn');await click('launch');await p.locator('#experiment').waitFor();
   const trial=p.locator('#tideTrial');
   A.equal(await trial.isVisible(),false);
   await drag([174,145],[343,301]);await drag([343,301],[635,301],9);
   await trial.waitFor();
   A.match(await p.locator('#observation').textContent(),/どちらを変えて試す/);
   const rock=p.locator('#stoneContact');
   A.equal(await rock.getAttribute('data-face'),'left');
   A.equal(await rock.evaluate(e=>!e.hasAttribute('hidden')&&e.getAttribute('pointer-events')==='none'),true);
   A.equal(await rock.evaluate(e=>e.transform.baseVal.getItem(0).matrix.e),458);
   A.ok(await rock.evaluate(e=>e.transform.baseVal.getItem(0).matrix.f<=252));

   for(const id of ['trialTurn','trialDepth']){
    const button=p.locator('#'+id),box=await button.boundingBox();
    A.ok(box.width>=44&&box.height>=44);
    A.ok(await button.evaluate(e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===e;}));
   }
   await p.evaluate(()=>{
    const tank=document.querySelector('#tank'),c=document.querySelector('#cup');
    window.trialWitness=[];
    new MutationObserver(()=>{
     if(!tank.dataset.trialMotion)return;
     const list=c.transform.baseVal;
     window.trialWitness.push({kind:tank.dataset.trialMotion,x:list.getItem(0).matrix.e,y:list.getItem(0).matrix.f,a:list.getItem(1).angle});
    }).observe(c,{attributeFilter:['transform']});
   });
   const origin=await p.locator('#cup').evaluate(c=>c.transform.baseVal.getItem(0).matrix.f);
   await shot('physical-test-choices');
   if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'physical-test-choices-390.png'),animations:'disabled'});
   if(width===390){
    await p.evaluate(()=>{
     window.aquaActions=[];
     for(const t of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(t,e=>{
      window.aquaActions.push([t,e.pointerType,e.target?.id,e.target?.closest?.('button')?.id,e.clientX,e.clientY]);
     },true);
    });
    await p.locator('#trialTurn').tap();
    await p.waitForFunction(()=>{const {dataset:d}=document.querySelector('#tank');return d.wet==='true'&&!d.trialMotion;});
    const turnTrace=await p.evaluate(()=>window.trialWitness.filter(i=>i.kind==='turn'));
    A.ok(turnTrace.some(i=>i.a>8&&i.a<62&&Math.abs(i.x-343)<.15));
    A.ok(turnTrace.every(i=>Math.abs(i.y-origin)<.15),'the tilt test never changes depth');
    A.match(await p.locator('#observation').textContent(),/向きだけ/);
    const retry=p.locator('#retry');
    await retry.waitFor({timeout:4000}).catch(async err=>{
     const data=await p.evaluate(()=>({events:window.aquaActions,wet:document.querySelector('#tank').dataset.wet,
      hidden:document.querySelector('#retry').hidden,experiment:document.querySelector('#experiment').hidden,
      dragging:document.querySelector('#tank').dataset.operating,cup:document.querySelector('#cup').getAttribute('transform')}));
     throw Error(err.message+' after turn: '+JSON.stringify(data));
    });
    if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'physical-test-wet-retry-390.png'),animations:'disabled'});
    await click('retry');
    A.equal(await tank.getAttribute('data-wet'),'false');
    await drag([174,145],[343,301]);await drag([343,301],[635,301],9);
    await trial.waitFor();
    await p.evaluate(()=>{
     window.tideInputs=[];
     for(const t of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(t,e=>{
      window.tideInputs.push([t,e.pointerType,e.target?.id,e.target?.closest?.('button')?.id,e.clientX,e.clientY]);
     },true);
    });
    const lever=p.locator('#trialDepth');
    A.ok(await lever.evaluate(e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===e;}));
    await lever.tap();
   }else{
    await p.locator('#trialDepth').focus();
    await p.keyboard.press('Enter');
   }
   // This choice physically lowers the cup but does not take the player across.
   A.equal(await tank.getAttribute('data-wet'),'false');
   A.equal(await tank.getAttribute('data-dock-seat'),'false');
   await p.waitForFunction(()=>{const t=document.querySelector('#tank'),c=document.querySelector('#cup');
    return !t.dataset.trialMotion&&Math.abs(c.transform.baseVal.getItem(0).matrix.f-328)<.1;
   },{},{timeout:4200});
   const depthTrace=await p.evaluate(()=>window.trialWitness.filter(i=>i.kind==='depth'));
   A.ok(depthTrace.some(i=>i.y>302&&i.y<327));
   A.ok(depthTrace.every(i=>Math.abs(i.x-depthTrace[0].x)<.1&&Math.abs(i.a-depthTrace[0].a)<.1),'the depth test does not also carry or turn the cup');
   await trial.waitFor({state:'hidden',timeout:3500}).catch(async err=>{
    throw Error(err.message+' position: '+await p.locator('#cup').getAttribute('transform')+' inputs: '+JSON.stringify(await p.evaluate(()=>window.tideInputs??[])));
   });
   const position=await p.locator('#cup').evaluate(svg=>{
    const list=svg.transform.baseVal;
    return {x:list.getItem(0).matrix.e,y:list.getItem(0).matrix.f,a:list.getItem(1).angle};
   });
   A.ok(position.x>=265&&position.x<420&&Math.abs(position.y-328)<.1&&Math.abs(position.a)<.1,JSON.stringify(position));
   // DOMMatrix in WebKit can round a fraction of a CSS pixel, so start
   // the actual drag at the displayed vessel centre.
   await drag([position.x,position.y],[659,328]);
   A.equal(await tank.getAttribute('data-dock-seat'),'true');
   A.equal(await tank.getAttribute('data-wet'),'false');
   A.equal(await rock.getAttribute('hidden'),'');
   const bell=p.locator('#bellTrial'),valve=p.locator('#bellValve');
   A.equal(await bell.isVisible(),false);
   A.equal(await p.locator('#runeReward .questExit').isVisible(),true);
   const inWorldBell=p.locator('#bellEntry');
   A.ok(await inWorldBell.evaluate(e=>{
    const p=e.getBoundingClientRect(),scene=e.closest('.labScene').getBoundingClientRect();
    const cup=document.querySelector('#cup').getBoundingClientRect(),style=getComputedStyle(e);
    return p.width>=44&&p.height>=44&&p.left>scene.left&&p.right<scene.right&&p.top>scene.top&&p.bottom<scene.bottom&&
     Math.abs(p.left+p.width/2-(cup.left+cup.width/2))>=p.width*.6&&style.backgroundImage==='none'&&style.backgroundColor==='rgba(0, 0, 0, 0)'&&
     document.elementFromPoint(p.left+p.width/2,p.top+p.height/2)?.closest('button')===e;
   }), 'bell is reachable at its natural scene position');
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'in-world-bell-'+width+'.png'),animations:'disabled'});
   await click('bellEntry');await bell.waitFor();
   A.equal(await tank.isVisible(),false);
   A.equal(await p.locator('#bellNext').isVisible(),true);
   A.equal(await p.locator('#bellNext').getAttribute('href'),'cistern.html');
   A.equal(await p.locator('#bellOutcome').isVisible(),false);
   A.equal(await p.locator('#bellFormerLevel').isVisible(),false);
   A.equal(await p.locator('#bellFormerCaption').isVisible(),false);
   const old=Number(await bell.getAttribute('data-waterline'));
   A.equal(await p.locator('#bellRiseWitness').isVisible(),false);
   A.ok(old>155);
   const guess=bell.locator('[data-bell-predict=same]');
   await guess.click();
   A.equal(await guess.getAttribute('aria-pressed'),'true');
   A.equal(await bell.getAttribute('data-open'),'false');
   A.equal(Number(await bell.getAttribute('data-waterline')),old);
   await shot('bell-prediction');
   const valveBox=await valve.boundingBox();A.ok(valveBox.width>=44&&valveBox.height>=44);
   // The real brass wheel is SVG artwork beneath an intentionally translucent
   // hit target, not an opaque button. Catch generic theme rules covering it.
   const valveVisual=await valve.evaluate(e=>{
    const s=getComputedStyle(e),r=e.getBoundingClientRect();
    const colors=s.backgroundColor.match(/[\d.]+/g)?.map(Number);
    const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {backgroundImage:s.backgroundImage,alpha:colors?.length===4?colors[3]:1,hit:hit===e};
   });
   A.ok(valveVisual.backgroundImage==='none'&&valveVisual.alpha<.24&&valveVisual.hit,JSON.stringify(valveVisual));
   await p.evaluate(()=>{
    const s=document.getElementById('bellTrial'),b=document.getElementById('bellBubbles'),r=document.getElementById('bellVentRipples');
    window.bellVentFrames=[];
    new MutationObserver(()=>{
     if(s.dataset.phase==='venting')window.bellVentFrames.push({
      level:Number(s.dataset.waterline),bubble:!b.hasAttribute('hidden'),ripple:Number(r.getAttribute('opacity')),
      answer:document.getElementById('bellOutcome').textContent.includes('水が上がった'),
     });
    }).observe(s,{attributeFilter:['data-waterline','data-phase']});
   });
   if(width===390)await valve.tap();else await valve.press('Enter');
   await p.locator('#bellTrial[data-phase=vented]').waitFor();
   A.match(await p.locator('#bellOutcome').textContent(),/予想：そのまま.*観察：.*泡.*水が上がった/);
   const full=Number(await bell.getAttribute('data-waterline'));
   A.ok(full<old-90);
   const ventFrames=await p.evaluate(()=>window.bellVentFrames);
   A.ok(ventFrames.some(f=>f.level>full+10&&f.level<old-10&&f.bubble));
   A.ok(ventFrames.some(f=>f.ripple>.35));
   A.ok(ventFrames.every((f,i)=>!f.answer&&(!i||f.level<=ventFrames[i-1].level+.001)));
   const witness=p.locator('#bellRiseWitness');
   A.equal(await witness.isVisible(),true);
   A.equal(await p.locator('#bellRiseArrow').getAttribute('d'),`M344 ${old}h13V${full}m-6 7 6-7 6 7`);
   A.match(await p.locator('#bellOutcome').textContent(),/ベルの上まで/);
   const previousWater=p.locator('#bellFormerLevel');
   A.equal(await previousWater.isVisible(),true);
   A.ok(Math.abs(await previousWater.evaluate(el=>el.transform.baseVal.getItem(0).matrix.f)-old)<.001,'SVG float transform must agree with the modeled old line');
   A.match(await p.locator('#bellFormerCaption').textContent(),/開ける前.*中の水面/);
   A.equal(await p.locator('#bellFormerCaption').isVisible(),true);
   await shot('bell-result');
   if(width===390&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'bell-result-390.png'),animations:'disabled'});
   await p.locator('#bellOutcome').evaluate(e=>{e.scrollIntoView({block:'nearest'});});
   await p.evaluate(()=>{
    const exhibit=document.querySelector('#bellTrial');
    window.bellPoses=[];
    new MutationObserver(()=>{
     const d=exhibit.dataset;
     if(d.phase==='ready'||!d.rim)return;
     window.bellPoses.push({phase:d.phase,open:d.open,rim:Number(d.rim),level:Number(d.waterline)});
    }).observe(exhibit,{attributes:true,attributeFilter:['data-phase','data-rim']});
   });
   if(width===390)await p.locator('#bellRestart').tap();else await p.locator('#bellRestart').press('Enter');
   await p.locator('#bellTrial[data-phase=air]').waitFor();
   A.ok(Number(await bell.getAttribute('data-rim'))<49);
   A.equal(await previousWater.isVisible(),false);
   A.equal(await witness.isVisible(),false);
   A.equal(await p.locator('#bellFormerCaption').isVisible(),false);
   const exhibit=await p.locator('.bellScene').evaluate(e=>{
    const rim=e.querySelector('#bellCarriage ellipse').getBoundingClientRect();
    const surface=e.querySelector('#bellSurface').getBoundingClientRect();
    const wheel=e.querySelector('#bellHandwheel').getBoundingClientRect();
    const box=e.getBoundingClientRect();
    return {bellyAbove:surface.top-rim.bottom,wholeWheel:wheel.top>box.top+2,
     waterArtY:e.querySelector('#bellWetBackdrop image').y.baseVal.value,
     chamber:e.querySelector('#bellAirBackdrop image').getAttribute('href')};
   });
   A.ok(exhibit.bellyAbove>4&&exhibit.wholeWheel&&exhibit.waterArtY===49&&exhibit.chamber.endsWith('lab-alcove.webp'),JSON.stringify(exhibit));
   A.equal(Number(await bell.getAttribute('data-waterline')),183);
   A.equal(await valve.isVisible(),false);
   A.match(await p.locator('#bellOutcome').textContent(),/水の外.*水がぬけた.*空気/);
   if(process.env.ULTRA_SHOTS&&width===390)await p.locator('.bellScene').screenshot({path:join(process.env.ULTRA_SHOTS,'bell-lift-cleared-390.png')});
   await p.locator('#bellTrial[data-phase=ready]').waitFor({timeout:5500});
   const frames=await p.evaluate(()=>window.bellPoses);
   A.ok(frames.some(f=>f.phase==='air'&&f.rim<49&&f.level===183));
   if(await p.evaluate(()=>matchMedia('(prefers-reduced-motion:reduce)').matches)){
    A.ok(!frames.some(f=>f.phase==='rising'&&f.rim<183&&f.rim>49));
   }else{
    A.ok(frames.some(f=>f.phase==='rising'&&f.rim>49&&f.open==='true'));
    A.ok(frames.some(f=>f.phase==='lowering'&&f.rim>49&&f.open==='false'));
   }
   A.equal(await p.locator('#bellOutcome').isVisible(),false);
   A.equal(await p.locator('#bellFormerLevel').isVisible(),false);
   A.equal(await p.locator('#bellFormerCaption').isVisible(),false);
   A.equal(Number(await bell.getAttribute('data-waterline')),old);
   A.equal(await valve.evaluate(e=>e===document.activeElement),true);
   await click('bellValve');await p.locator('#bellTrial[data-phase=vented]').waitFor();
   A.doesNotMatch(await p.locator('#bellOutcome').textContent(),/予想：/);
   // A cancelled motion can never reopen the close-up or leave the valve disabled.
   await click('bellRestart');
   await click('bellClose');A.equal(await bell.isVisible(),false);
   await click('bellEntry');await bell.waitFor();
   A.equal(await bell.getAttribute('data-phase'),'ready');
   A.equal(await valve.isEnabled(),true);
   A.equal(Number(await bell.getAttribute('data-waterline')),old);
   if(width===834){
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.evaluate(()=>{window.bellPoses.length=0;window.bellVentFrames.length=0;});
    await click('bellValve');await p.locator('#bellTrial[data-phase=vented]').waitFor();
    A.equal(Number(await bell.getAttribute('data-waterline')),full);
    A.equal(await p.evaluate(()=>window.bellVentFrames.length),0);
    await click('bellRestart');
    await p.locator('#bellTrial[data-phase=air]').waitFor();
    await p.locator('#bellTrial[data-phase=ready]').waitFor();
    const reducedFrames=await p.evaluate(()=>window.bellPoses);
    A.ok(reducedFrames.some(f=>f.phase==='air'&&f.rim<49&&f.level===183));
    A.ok(!reducedFrames.some(f=>f.rim<183&&f.rim>=49));
    await p.emulateMedia({reducedMotion:'no-preference'});
   }
   await click('bellClose');
   A.equal(await tank.isVisible(),true);
   A.equal(await p.evaluate(()=>document.activeElement.id),'bellEntry');
   A.equal(await tank.getAttribute('data-dock-seat'),'true');
   await click('returnTemple');await p.locator('#nextCistern').waitFor();
   await p.reload();await p.locator('#nextCistern').waitFor();await click('noteBtn');
   A.match(await p.locator('#findings').textContent(),/ガラスベル.*空気/);
  }
  if((width===834||width===390)&&!offline){
   await click('reset');await click('aquaReplayYes');await scoutBeforeWater();
   await click('findTube');await p.waitForFunction(()=>document.querySelector('#findTube').dataset.found==='true');
   await click('findPlug');await p.waitForFunction(()=>document.querySelector('#findPlug').dataset.found==='true');
   await click('launch');await p.locator('#experiment').waitFor();
   await drag([174,145],[343,301]);A.equal(await tank.getAttribute('data-wet'),'true');
   await click('backWorkshop');
   A.equal(await p.locator('[data-part=handle]').count(),0);
   A.equal(await p.locator('#socket-grip').isVisible(),false);
   await click('fromBench');await p.locator('#experiment').waitFor();
   A.equal(await p.locator('#handleVisual').isVisible(),false);
   A.equal(await p.locator('#bellEntry').isVisible(),true,'the first wet observation remains available after a workshop visit');
   await drag([174,145],[343,253]);
   const contact=p.locator('#paperContact'),mark=p.locator('#paperContactEdge');
   A.equal(await contact.isVisible(),true,'water-contact area should show');
   A.equal(await mark.isVisible(),true,'non-zero-area waterline band should show');
   const witness=await mark.evaluate(line=>{
    const v=Array.from(line.points),cup=line.closest('#cup').transform.baseVal.getItem(0).matrix;
    const tankY=Math.min(...Array.from(line.ownerSVGElement.querySelector('#insideWater').points).map(x=>x.y));
    const centers=[(v[0].y+v[3].y)/2,(v[1].y+v[2].y)/2];
    return {n:v.length,thickness:line.getBBox().height,drift:Math.max(...centers.map(y=>Math.abs(y+cup.f-tankY)))};
   });
   A.equal(witness.n,4);A.ok(witness.thickness>=1.96&&witness.drift<.06,JSON.stringify(witness));
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'paper-partial-wet-'+width+'.png'),animations:'disabled'});
   await drag([343,253],[343,158]);
   A.equal(await tank.getAttribute('data-wet'),'true');
   A.equal(await contact.isVisible(),false,'lifting removes only current contact, not past wetness');
   await click('retry');
   await drag([174,145],[343,301]);
   A.equal(await tank.getAttribute('data-wet'),'true');
   A.match(await p.locator('#observation').textContent(),/古文書がぬれた/);
   A.equal(await p.locator('#labHelp').isVisible(),false);
   await click('labHint');
   A.match(await p.locator('#labHelp').textContent(),/ぬれる前.*どこから空気/);
   A.doesNotMatch(await p.locator('#labHelp').textContent(),/ふさ|栓/);
   await click('labHint');
   await tank.scrollIntoViewIfNeeded();
   const trace=p.locator('#firstVentTrace');
   A.equal(await trace.isVisible(),true);
   A.ok(['air','water'].includes(await trace.getAttribute('data-medium')));
   A.equal(await trace.getAttribute('data-witness'),'settled-port');
   A.ok(await trace.evaluate(n=>{
    const m=n.transform.baseVal.getItem(0).matrix,c=n.ownerSVGElement.querySelector('#cup').transform.baseVal.getItem(0).matrix;
    return Math.hypot(m.e-c.e,m.f-c.f+56)<.2;
   }),'static marker must be attached to the actual port on the parked cup');
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'open-hole-wet-'+width+'.png'),animations:'disabled'});
   const earlyBell=p.locator('#bellEntry');
   A.equal(await earlyBell.isVisible(),true,'the wet scroll suggests another device to investigate');
   A.equal(await p.locator('#sceneWaterGate').isVisible(),false);
   const savedPose=await p.locator('#cup').getAttribute('transform');
   const beforeBell=await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')));
   if(width===390)await earlyBell.tap();else await earlyBell.click();
   A.equal(await p.locator('#bellTrial').isVisible(),true);
   A.equal(await p.locator('#bellNext').isVisible(),false,'the investigation cannot bypass dry delivery');
   const nearBell=p.locator('#bellTrial'),priorLevel=Number(await nearBell.getAttribute('data-waterline'));
   await p.locator('[data-bell-predict=same]').click();await click('bellValve');
   await nearBell.locator('#bellFormerCaption').waitFor();
   A.ok(Number(await nearBell.getAttribute('data-waterline'))<priorLevel,'water rises at the same submerged depth');
   A.match(await p.locator('#bellOutcome').textContent(),/予想：そのまま.*泡.*水が上がった/);
   A.equal(await p.locator('#bellNext').isVisible(),false);
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'early-bell-transfer-'+width+'.png'),animations:'disabled'});
   await click('bellClose');
   A.equal(await p.locator('#cup').getAttribute('transform'),savedPose);
   A.equal(await tank.getAttribute('data-wet'),'true','return to the same wet article without changing the result');
   const afterBell=await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')));
   A.deepEqual({...afterBell,seen:afterBell.seen.filter(x=>x!=='bell')},beforeBell);
   A.ok(afterBell.seen.includes('bell'));A.equal(afterBell.won,false);
 
   await drag([343,301],[386,301]);
   A.equal(await trace.isVisible(),false,'old port witness must not follow a later motion without new observed loss');
   await click('backWorkshop');await p.locator('[data-part=plug]').click();await click('socket-port');
   await click('fromBench');await p.locator('#experiment').waitFor();
  A.equal(await p.locator('#observation').getAttribute('data-recheck'),'true');
  A.match(await p.locator('#observation').textContent(),/前のしるし.*結果は変わる/);
  A.equal(await p.locator('#depthMemory').evaluate(e=>!e.hasAttribute('hidden')),true);
  if(width===390&&!offline&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'stage1-workshop-recheck-390.png'),animations:'disabled'});
   if(width===834){
    // Rotate the actual circular control by about 3°, not a scripted save
    // edit. A small angle is still a recorded trial but not a fair A/B.
    const [centre,dial]=await p.evaluate(()=>['cup','tiltWheel'].map(id=>{
     const m=document.getElementById(id).transform.baseVal.getItem(0).matrix;
     return [m.e,m.f];
    }));
    const a=3*Math.PI/180,dx=dial[0]-centre[0],dy=dial[1]-centre[1];
    await drag(dial,[centre[0]+dx*Math.cos(a)-dy*Math.sin(a),centre[1]+dx*Math.sin(a)+dy*Math.cos(a)],4);
    A.ok(Math.abs(Number(await p.locator('#tiltWheel').getAttribute('aria-valuenow'))-3)<=1);
    await drag([174,145],[343,301]);
    A.equal(await tank.getAttribute('data-wet'),'false');
    await click('noteBtn');await p.locator('#pairReview').waitFor();
    A.match(await p.locator('#pairLimits').textContent(),/向きも少しちがう/);
    A.equal(await p.locator('#pairLimits').isVisible(),true);
    const first=await p.evaluate(()=>AquaUltra.repairComparison(JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')).trials));
    A.ok(first.angle==='changed'&&!first.controlled&&Math.abs(first.dry.angle)>1,JSON.stringify(first));
    A.equal(await p.locator('#priorWaterWitness').getAttribute('hidden'),'','an angle mismatch never receives an in-scene water witness');
    A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')).seen.includes('repair')),false);
    A.match(await p.locator('#pairLimits').textContent(),/そろえて、穴だけ/);
    if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'comparison-angle-confound-834.png'),animations:'disabled'});
    await click('noteBtn');await p.locator('#tiltWheel').focus();await p.keyboard.press('Home');
    A.equal(await p.locator('#tiltWheel').getAttribute('aria-valuenow'),'0');
    const straight=await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')).trials.filter(t=>t.kind==='dry').map(t=>t.angle));
    A.ok(straight.includes(0)&&straight.some(a=>Math.abs(a)>1),JSON.stringify(straight));
   }else await drag([174,145],[343,301]);
   A.equal(await tank.getAttribute('data-wet'),'false');
   A.equal(await trace.isVisible(),false);
   A.equal(await tank.getAttribute('data-matched'),'true');
   const earlier=p.locator('#priorWaterWitness');
   A.equal(await earlier.isVisible(),true);
   A.ok(await earlier.evaluate(e=>{
    const s=JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1'));
    const p=AquaUltra.repairComparison(s.trials);
    const pose=e.transform.baseVal.getItem(0).matrix,cup=document.querySelector('#cup').transform.baseVal.getItem(0).matrix;
    const expected=AquaUltra.TOP-34+Math.min(...p.wet.view.inside.map(p=>p[1]));
    return p.controlled&&Math.abs(pose.f-expected)<.05&&Math.abs(pose.e-cup.e)<.05&&
     getComputedStyle(e).pointerEvents==='none'&&e.getBoundingClientRect().width>44;
   }),'gold line is matched actual earlier internal water, not outside water or a blocker');
   A.match(await p.locator('#observation').textContent(),/前は金色の線/);
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'previous-water-witness-'+width+'.png'),animations:'disabled'});
   await p.locator('#turnRead').click();await p.locator('#pairReview').waitFor();
   A.equal(await p.locator('#wetFit').textContent(),'穴が開いているとき');
   A.equal(await p.locator('#keptFit').textContent(),'せんをつけたとき');
   A.equal(await p.locator('#pairSameGrip').isVisible(),false);
   A.equal(await p.locator('#pairLimits').isVisible(),false);
   A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')).seen.includes('repair')),true);
   const savedWet=await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')).trials.filter(t=>t.kind==='wet'&&t.fit==='open').map(({handle,depth})=>({handle,depth})));
   A.ok(savedWet.length>0&&savedWet.every(trial=>trial.handle===false),JSON.stringify(savedWet));
   A.match(await p.locator('#pairEvidenceCaption').textContent(),/点線.*水面.*明るい青/);
   const referenceLines=await p.locator('#pairEvidence .traceOutside').evaluateAll(es=>es.map(el=>({y:el.getBBox().y,dash:getComputedStyle(el).strokeDasharray,drawnLast:el===el.parentNode.lastElementChild})));
   A.equal(referenceLines.length,2);
   A.ok(referenceLines.every(n=>n.y===34&&n.dash!=='none'&&n.drawnLast),JSON.stringify(referenceLines));
   A.equal(await p.locator('#pairEvidence').getAttribute('data-evidence'),'true');
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'hole-only-comparison-'+width+'.png'),animations:'disabled'});
  }
  A.deepEqual(errors,[]);console.log(process.env.ENGINE,width,offline?'file':'http','exploration/assembly, fair comparison, wall collision, wet failure, dry route, notes, save and reset');await p.close();
 }}finally{await browser.close();s.close();}
})().catch(e=>{console.error(e);process.exit(1)});
