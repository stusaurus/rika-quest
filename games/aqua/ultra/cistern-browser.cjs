const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium',b=await pw[engine].launch();
 try{for(const [width,height] of [[834,1112],[390,844]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true});const errors=[];p.on('pageerror',x=>errors.push(x.message));
 await p.goto(pathToFileURL(join(__dirname,'cistern.html')).href);
 const air=p.locator('#vesselState'),pump=p.locator('#pumpPress'),h=p.locator('#hoseConnect');
 const trail=p.locator('#airTrail2'),path=p.locator('#airTrailPath2'),escape=p.locator('#airEscape2');
 const stage=p.locator('#stageScene'),wake=p.locator('#surfaceWake2'),depth=p.locator('#hoseDepthWitness2');
 const touchPairs=[['#pumpTouch2','.pumpHit'],['#hoseTouch2','.hoseHit']];
 const mouth=p.locator('#floatingMouthArt2');
 const lip=()=>mouth.locator('ellipse').evaluate(n=>{const point=n.ownerSVGElement.createSVGPoint();point.x=n.cx.baseVal.value;point.y=n.cy.baseVal.value;return point.matrixTransform(n.getCTM()).matrixTransform(n.ownerSVGElement.getCTM().inverse()).y;});
 A.ok(await mouth.isVisible());A.ok(Math.abs(await lip()-337)<.05);
 A.equal(await mouth.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
 if(process.env.ULTRA_SHOTS)await stage.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-open-mouth-'+width+'.png'),animations:'disabled'});

 async function aligned(){
  for(const [hit,art] of touchPairs){
   const loc=p.locator(hit),a=await loc.boundingBox(),b=await p.locator(art).boundingBox();
   A.ok(a&&b&&['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<1.5),JSON.stringify({hit,a,b}));
   A.ok(a.width>=44&&a.height>=44,JSON.stringify({hit,a}));
   A.equal(await loc.evaluate(e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.id;}),hit.slice(1));
  }
 }
 await aligned();
 const stroke=async()=>{await drag([209,177],[209,81]);await drag([209,81],[209,177]);};
 const airIs=n=>p.waitForFunction(v=>document.querySelector('#vesselState').dataset.air===String(v),n);
 const bellEntry=p.locator('#bellEntry2');
 await airIs(0);A.equal(await bellEntry.isVisible(),false);A.equal(await p.locator('#bellAlcove2').isVisible(),false);A.equal(await pump.isVisible(),false);A.equal(await depth.isVisible(),false);
  for(const selector of ['.pumpHit', '.hoseHit','.couplerTarget']){const b=await p.locator(selector).boundingBox();A.ok(b.width>=44&&b.height>=44,JSON.stringify({selector,width,b}));}
 const disk=p.locator('#pistonDisk2'),wood=p.locator('#pumpWood2');
 A.equal(await wood.isVisible(),true);A.equal(await disk.getAttribute('transform'),'translate(0 310)');
 const firstRod=await p.locator('#shaft').getAttribute('d');
 await drag([209,177],[209,81]);
 A.match(await disk.getAttribute('transform'),/^translate\(0 24[3-5](?:\.[0-9]+)?\)$/);
 A.notEqual(await p.locator('#shaftShadow2').getAttribute('d'),firstRod);
 if(width===834&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-pump-raised.png'),animations:'disabled'});}
 await drag([209,81],[209,177]);A.equal(await disk.getAttribute('transform'),'translate(0 310)');
 A.match(await p.locator('#clue').textContent(),/ポンプの口/);A.equal(await wake.isVisible(),false);
 A.equal(await trail.getAttribute('data-outlet'),'pump');A.equal(await escape.isVisible(),true);
 A.equal(await escape.getAttribute('transform'),'translate(322 310)');
 A.equal(await path.getAttribute('d'),'M250 318h47l10-8h15');
 const coupler=p.locator('#hoseCoupler'),entry=p.locator('#gateExit');
 const weight=p.locator('#gateCounter'),roller=p.locator('#gatePulley2'),rope=p.locator('#gateRope');
 const guide=p.locator('#gateWeightGuide2');
 A.ok(await weight.isVisible()&&await guide.isVisible());A.equal(await weight.getAttribute('transform'),'translate(0 0)');
 A.equal(await roller.getAttribute('transform'),'rotate(0 796 198)');
 A.match(await rope.getAttribute('d'),/Q807 187 807 203 V231$/);
 const weightInScene=()=>weight.evaluate(n=>n.getBoundingClientRect().top-n.ownerSVGElement.getBoundingClientRect().top);
 const weightAtRest=await weightInScene();
 if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-weight-before-'+width+'.png'),animations:'disabled'});
 A.equal(await entry.isVisible(),false);
 const glimpse=p.locator('#shaftGlimpse2');
 await p.waitForFunction(()=>getComputedStyle(document.getElementById('shaftGlimpse2')).opacity==='0');
 A.equal(await glimpse.evaluate(n=>getComputedStyle(n).opacity),'0');
 A.equal(await glimpse.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
 if(width===834&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-direct-first.png'),animations:'disabled'});}
 await coupler.tap();
 A.equal(await h.getAttribute('aria-pressed'),'true');
 await drag([433,285],[433,172]);await stroke();
 A.equal(await trail.getAttribute('data-outlet'),'air');A.equal(await escape.isVisible(),true);
 A.match(await path.getAttribute('d'),/C392 335.*q4-11 13-9$/);
 A.equal(await p.locator('#effects2 circle').count(),0);
 await drag([433,172],[433,285]);A.equal(await trail.getAttribute('data-outlet'),'none');
 await stroke();A.equal(await trail.getAttribute('data-outlet'),'water');A.equal(await escape.isVisible(),false);
 if(width===834&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-visible-air-route.png'),animations:'allow'});
 await p.waitForFunction(()=>!document.querySelector('#effects2').childElementCount);await airIs(0);
 A.equal(await p.locator('#nextShaft').isVisible(),false);
 if(width===390){
  for(const [w,h] of [[844,390],[1112,834]]){
   await p.setViewportSize({width:w,height:h});await stage.scrollIntoViewIfNeeded();await aligned();
   await airIs(0);
   A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   A.equal(await stage.evaluate(e=>getComputedStyle(e).touchAction),'pan-y');
   if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-landscape-'+w+'.png'),animations:'disabled'});
   await drag([433,285],[454,285]);await drag([454,285],[433,285]);
   A.match(await p.locator('#hoseTip').getAttribute('transform'),/^translate\(43[1-5](?:\.[0-9]+)? 28[3-7](?:\.[0-9]+)?\)$/);
  }
  await p.setViewportSize({width,height});
 }
 async function drag(a,b,steps=16){
  await stage.scrollIntoViewIfNeeded();
  const [u,v]=await stage.evaluate((s,pts)=>pts.map(([x,y])=>{const q=s.createSVGPoint();q.x=x;q.y=y;const w=q.matrixTransform(s.getScreenCTM());return [w.x,w.y]}),[a,b]);
  if(engine==='chromium'){
   const d=await p.context().newCDPSession(p);
   await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:u[0],y:u[1]}]});
   for(let j=1;j<=steps;j++)await d.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:u[0]+(v[0]-u[0])*j/steps,y:u[1]+(v[1]-u[1])*j/steps}]});
   await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await d.detach();
  }else{await p.mouse.move(...u);await p.mouse.down();await p.mouse.move(...v,{steps});await p.mouse.up();}
 }
 await drag([433,285],[710,365]);
 if(width===390)await p.emulateMedia({reducedMotion:'reduce'});
 await stroke();
 if(width===390)A.equal(await trail.evaluate(n=>n.getAnimations().length),0);
 await wake.waitFor({state:'visible'});await airIs(0);
 const exchange=p.locator('#cupExchange2');
 A.equal(await exchange.isVisible(),false,'a missed bubble never displaces water inside the cup');
 A.match(await wake.getAttribute('transform'),/^translate\(7[01-4][0-9](?:\.[0-9]+)? 211\)$/);
 if(width===390)A.equal(await wake.locator('path').first().evaluate(x=>getComputedStyle(x).animationName),'none');
 if(width===834&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-surface-escape.png'),animations:'disabled'});
 await p.waitForFunction(()=>!document.querySelector('#effects2').childElementCount);
 await depth.waitFor({state:'visible'});
 const ruler=await depth.getAttribute('transform');
 A.equal(await depth.getAttribute('data-matched'),'true');
 if(process.env.ULTRA_SHOTS){
  mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});
  await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-depth-witness-'+width+'.png'),animations:'disabled'});
 }
 await drag([710,365],[710,327]);
 A.equal(await depth.getAttribute('transform'),ruler);A.equal(await depth.getAttribute('data-matched'),'false');
 await drag([710,327],[710,365]);A.equal(await depth.getAttribute('data-matched'),'true');
 const comparison=p.locator('#hoseComparison'),cards=p.locator('#hoseCards2');
 const rows=()=>cards.locator('figure').evaluateAll(xs=>xs.map(x=>({
  tx:x.querySelector('.hoseSketchTip2').getAttribute('transform'),fill:x.querySelector('.hoseSketchFill2').getAttribute('d'),
  x:+x.dataset.x,y:+x.dataset.y,after:+x.dataset.after
 })));
 A.equal(await comparison.isVisible(),false);A.equal(await cards.isVisible(),false);
 await drag([710,365],[600,365]);A.equal(await depth.getAttribute('transform'),ruler);A.equal(await depth.getAttribute('data-matched'),'true');
 await drag([209,177],[209,81]); await drag([209,81],[209,177]);
 await airIs(8);await comparison.waitFor();await cards.waitFor();
 await exchange.waitFor({state:'visible'});
 A.equal(await exchange.getAttribute('data-flow'),'out');
 A.equal(await exchange.getAttribute('transform'),'translate(0 337)');
 A.equal(await exchange.locator('.exchangeOut2').isVisible(),true);
 A.equal(await exchange.locator('.exchangeIn2').isVisible(),false);
 A.equal(await exchange.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
 if(width===390)A.equal(await exchange.locator('.exchangeTrace2').evaluate(x=>getComputedStyle(x).animationName),'none');
 if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-rim-water-out-'+width+'.png')});
 A.equal(await comparison.getAttribute('data-kind'),'matched');
 A.deepEqual(await cards.locator('.hoseSketchStart2').evaluateAll(xs=>xs.map(x=>x.getAttribute('d'))),['M544 224H655','M544 224H655']);
 A.deepEqual(await cards.locator('.hoseSketchCurrent2').evaluateAll(xs=>xs.map(x=>x.getAttribute('d'))),['M544 224H655','M544 280.5H655']);
 A.equal(await p.locator('#hoseLineLegend2').isVisible(),true);
 const actual=await rows();
 A.ok(actual[0].x>700&&actual[1].x>=550&&actual[1].x<=650&&Math.abs(actual[0].y-actual[1].y)<=9,JSON.stringify(actual));
 A.deepEqual(actual.map(r=>r.after),[0,8]);
 A.deepEqual(actual.map(r=>r.fill),['M544 224H655V337H544Z','M544 280.5H655V337H544Z']);
 A.ok(actual.every(r=>r.tx===`translate(${r.x} ${r.y})`));
 if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-real-observations-'+width+'.png'),animations:'disabled'});
 A.equal(await wake.isVisible(),false);A.equal(await depth.isVisible(),false);A.equal(await p.locator('#liftCup').getAttribute('data-lift'),'0');A.equal(await p.locator('#passed').isVisible(),false);
 if(width===834&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-half.png'),animations:'disabled'});}
 const valve=p.locator('#cupVent2'),knob=p.locator('#cupVentHandle2');
 for(const [id,w,h] of [['cupVentPipePaint2',376,216],['cupVentHandlePaint2',312,232]]){
  const art=p.locator('#'+id);A.deepEqual(await art.evaluate(async n=>{const im=new Image;im.src=n.href.baseVal;await im.decode();return [im.naturalWidth,im.naturalHeight,getComputedStyle(n).pointerEvents];}),[w,h,'none']);
 }
 A.equal(await knob.locator('image').count(),1);
 A.equal(await valve.getAttribute('aria-disabled'),'false');
 const valveBox=await valve.locator('.cupVentHit2').boundingBox();A.ok(valveBox.width>=44&&valveBox.height>=44,JSON.stringify(valveBox));
 const snapVent=async k=>{if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-valve-'+k+'-'+width+'.png'),animations:'disabled'});};
 const raisedTip=await p.locator('#hoseTip').getAttribute('transform');
 await snapVent('caught');
 if(width===834)await valve.tap();else{await valve.focus();await p.keyboard.press('Enter');}
 await p.waitForFunction(()=>document.getElementById('effects2').childElementCount>0);
 A.match(await knob.getAttribute('transform'),/rotate/);
 await p.waitForFunction(()=>document.getElementById('cupExchange2')?.dataset.flow==='in');
 A.equal(await exchange.locator('.exchangeOut2').isVisible(),false);
 A.equal(await exchange.locator('.exchangeIn2').isVisible(),true);
 if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-rim-water-in-'+width+'.png')});
 await airIs(0);await p.waitForFunction(()=>!document.getElementById('effects2').childElementCount);
 A.match(await p.locator('#clue').textContent(),/水が入り、最初と同じ水面/);
 A.equal(await valve.getAttribute('aria-disabled'),'true');A.equal(await p.locator('#cupWater2').getAttribute('y'),'224');
 A.equal(await p.locator('#hoseTip').getAttribute('transform'),raisedTip);
 A.equal(await h.getAttribute('aria-pressed'),'true');A.deepEqual(await rows(),actual);
 await snapVent('refilled');await p.reload();
 A.equal(await exchange.isVisible(),false);
 A.equal(await p.locator('#hoseTip').getAttribute('transform'),raisedTip);
 A.equal(await h.getAttribute('aria-pressed'),'true');await airIs(0);A.deepEqual(await rows(),actual);
 await stroke();await airIs(8);
 await stroke();await airIs(16);A.equal(await p.locator('#liftCup').getAttribute('data-lift'),'35');await p.waitForFunction(()=>{const n=document.querySelector('#floatingMouthArt2 ellipse'),q=n.ownerSVGElement.createSVGPoint();q.x=598.5;q.y=337;return Math.abs(q.matrixTransform(n.getCTM()).matrixTransform(n.ownerSVGElement.getCTM().inverse()).y-302)<.05});A.equal(await p.locator('#floatPulley').getAttribute('transform'),'rotate(143.5 610 198)');A.equal(await p.locator('#passed').isVisible(),true);A.match(await p.locator('#clue').textContent(),/縄/);
 A.equal(await weight.getAttribute('transform'),'translate(0 26)');
 A.equal(await roller.getAttribute('transform'),'rotate(143.5 796 198)');
 A.match(await rope.getAttribute('d'),/Q807 187 807 203 V257$/);
 A.ok(await weightInScene()>weightAtRest+7);
 if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-weight-open-'+width+'.png'),animations:'disabled'});
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 if(width===834&&process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-open.png'),animations:'disabled'});
 await entry.waitFor();
 await p.waitForFunction(()=>Number(getComputedStyle(document.getElementById('restoredCanal')).opacity)>.95);
 await p.waitForFunction(()=>Number(getComputedStyle(document.getElementById('shaftGlimpse2')).opacity)===1);
 A.equal(await glimpse.evaluate(n=>getComputedStyle(n).opacity),'1');
 A.equal(await glimpse.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
 A.match(await p.locator('#passed p').textContent(),/昇降機のかご/);
 if(process.env.ULTRA_SHOTS)await stage.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-shaft-glimpse-'+width+'.png'),animations:'disabled'});
 const alcove=p.locator('#bellAlcove2'),bellPage=alcove.locator('summary');
 for(const [w,h] of width===390?[[812,375],[390,844]]:[[834,1112]]){
  await p.setViewportSize({width:w,height:h});await p.evaluate(()=>scrollTo(0,0));
  const hit=p.locator('#bellEntryHit2'),r=await hit.boundingBox();
  A.ok(r.width>=44&&r.height>=44&&r.y>=0&&r.y+r.height<=h,JSON.stringify({w,h,r}));
  A.equal(await hit.evaluate(n=>{const r=n.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[role=button]')?.id;}),'bellEntry2');
  A.equal(await entry.getAttribute('aria-hidden'),'false');
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-bell-entrance-'+w+'.png'),animations:'disabled'});
  if(w===390){await bellEntry.focus();await p.keyboard.press('Enter');}else await bellEntry.tap();
  A.equal(await alcove.evaluate(n=>n.open),true);
  A.equal(await bellEntry.getAttribute('aria-expanded'),'true');
  A.equal(await bellPage.evaluate(n=>document.activeElement===n),true);
  A.equal(await alcove.getAttribute('data-rung'),'false');
  if(w===812){
   await p.locator('#bellReturn2').tap();
   A.equal(await alcove.evaluate(n=>n.open),false);
   A.equal(await bellEntry.getAttribute('aria-expanded'),'false');
   A.equal(await bellEntry.evaluate(n=>document.activeElement===n),true);
  }
 }
 const bubbleAlive=()=>p.waitForFunction(()=>document.querySelector('#bellBubbles2').children.length>0);
 const lose=p.locator('#bellTapLeft2'),win=p.locator('#bellTapRight2');
 const source=p.locator('#bellSource2');
 async function rim(target,{reverse=false,cancel=false,holdShot=false}={}){
  await target.locator('rect').scrollIntoViewIfNeeded();
  const rect=await target.locator('rect').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
  const hits=await p.evaluate(([x,y])=>{
   const t=document.elementFromPoint(x,y),inside=t?.closest('.bellTap2');
   window.bellPointerWitness=[];
   for(const type of ['pointerdown','pointermove','pointercancel','pointerup'])document.getElementById('bellTank2').addEventListener(type,e=>window.bellPointerWitness.push([type,e.pointerType,e.isPrimary,e.target.closest('.bellTap2')?.id]),{once:true});
   return inside?.id;
  },[x,y]);
  A.equal(hits,await target.getAttribute('id'),JSON.stringify({engine,width,x,y,hits}));
  const amount=(await p.locator('#bellTank2').boundingBox()).width/420*48*(reverse?1:-1);
  if(engine==='chromium'){
   const c=await p.context().newCDPSession(p);
   await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let i=1;i<=6;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+amount*i/6}]});
   if(holdShot&&process.env.ULTRA_SHOTS)await alcove.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-air-bell-hold-'+width+'.png'),animations:'disabled'});
   A.equal(await source.getAttribute('data-preview'),'true',JSON.stringify({engine,width,reverse,cancel,events:await p.evaluate(()=>window.bellPointerWitness)}));
   if(!reverse)A.notEqual(await source.getAttribute('transform'),'rotate(0 170 219)');
   if(!reverse)A.ok(await p.locator('#bellSourceAir2').evaluate(n=>{
    const m=n.getCTM();return Math.abs(m.b)<.001&&Math.abs(m.c)<.001;
   }), 'while the glass tilts, the air-water boundary stays horizontal');
   A.equal(await p.locator('#bellBubbles2 circle').count(),0);

   await c.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});
   await c.detach();
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+amount,{steps:6});
   if(holdShot&&process.env.ULTRA_SHOTS)await alcove.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-air-bell-hold-'+width+'.png'),animations:'disabled'});
   A.equal(await source.getAttribute('data-preview'),'true',JSON.stringify({engine,width,reverse,cancel,events:await p.evaluate(()=>window.bellPointerWitness)}));
   await p.mouse.up();
  }
  A.equal(await source.getAttribute('data-preview'),null);
 }
 await rim(lose,{reverse:true});
 A.equal(await source.getAttribute('transform'),'rotate(0 170 219)');
 if(engine==='chromium'){await rim(lose,{cancel:true});A.equal(await source.getAttribute('transform'),'rotate(0 170 219)');}
 A.equal(await p.locator('#bellBubbles2').locator('circle').count(),0);
 for(const target of [lose,win]){
  const b=await target.boundingBox();A.ok(b&&b.width>44&&b.height>44,JSON.stringify(b));
 }
 if(process.env.ULTRA_SHOTS)await alcove.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-air-bell-before-'+width+'.png'),animations:'disabled'});
 await lose.tap();await bubbleAlive();
 await p.locator('#bellRetry2').waitFor();
 A.equal(await alcove.getAttribute('data-caught'),'0');A.equal(await alcove.getAttribute('data-lost'),'8');
 A.equal(await p.locator('#bellLight2').isVisible(),false);
 if(process.env.ULTRA_SHOTS)await alcove.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-air-bell-missed-'+width+'.png'),animations:'disabled'});
 await p.locator('#bellRetry2').tap();
 A.equal(await alcove.getAttribute('data-lost'),'0');
 const dock=p.locator('#bellDockLeft2'),float=p.locator('#bellFloat2'),tank=p.locator('#bellTank2');
 async function slideFloat(dir,{cancel=false,short=false,shot=false}={}){
  const grip=p.locator('#bellFloatGrip2 rect');await grip.scrollIntoViewIfNeeded();
  const hit=await grip.boundingBox(),x=hit.x+hit.width/2,y=hit.y+hit.height/2;
  const unit=await tank.evaluate(e=>e.getScreenCTM().a),dx=dir*(short?38:156)*unit;
  A.ok(hit.width>=44&&hit.height>=44,JSON.stringify(hit));
  A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.parentElement?.id,[x,y]),'bellFloatGrip2');
  const initial=await alcove.getAttribute('data-dock'),old=await float.getAttribute('transform');
  function touch(type,touchPoints=[]){return session.send('Input.dispatchTouchEvent',{type,touchPoints});}
  const session=engine==='chromium'?await p.context().newCDPSession(p):null;
  if(session){await touch('touchStart',[{x,y}]);for(let k=1;k<=6;k++)await touch('touchMove',[{x:x+dx*k/6,y}]);}
  else {await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:6});}
  await p.waitForFunction(v=>document.getElementById('bellFloat2').getAttribute('transform')!==v,old);
  A.equal(await alcove.getAttribute('data-dock'),initial,'preview must not commit the new dock');
  A.equal(await p.locator('#bellBubbles2 circle').count(),0);
  A.equal(await p.locator('#bellLink2').evaluate(e=>getComputedStyle(e).fill),'none');
  if(shot&&process.env.ULTRA_SHOTS)await alcove.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-float-slide-'+width+'.png'),animations:'disabled'});
  if(session){await touch(cancel?'touchCancel':'touchEnd');await session.detach();}else await p.mouse.up();
  A.equal(await float.getAttribute('data-drag'),null);
  if(cancel||short){A.equal(await alcove.getAttribute('data-dock'),initial);A.equal(await float.getAttribute('transform'),old);}
  else A.equal(await alcove.getAttribute('data-dock'),dir<0?'left':'right');
 }
 await slideFloat(-1,{short:true});
 if(engine==='chromium')await slideFloat(-1,{cancel:true});
 await slideFloat(-1,{shot:true});
 A.equal(await dock.getAttribute('aria-pressed'),'true');
 A.match(await p.locator('#bellMessage2').textContent(),/左の金具/);
 if(width===834){await slideFloat(1);await rim(win,{holdShot:true});}
 else {
  const b=await dock.boundingBox();A.ok(b.width>=44&&b.height>=44,JSON.stringify(b));
  await lose.focus();await lose.press('Enter');
 }

 await bubbleAlive();
 await p.waitForFunction(()=>document.getElementById('bellAlcove2').dataset.rung==='true');
 A.equal(await p.locator('#bellFloat2').getAttribute('transform'),width===834?'translate(0 -54)':'translate(-188 -54)');
 A.equal(await dock.getAttribute('aria-disabled'),'true');
 A.equal(await p.locator('#bellLight2').isVisible(),true);
 A.equal(await alcove.getAttribute('data-caught'),'8');A.equal(await alcove.getAttribute('data-lost'),'0');
 A.match(await p.locator('#bellMessage2').textContent(),/今度のあわ/);
 A.equal(await bellEntry.getAttribute('data-rung'),'true');
 if(process.env.ULTRA_SHOTS)await alcove.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-air-bell-rung-'+width+'.png'),animations:'disabled'});
 await p.locator('#bellReturn2').tap();
 A.equal(await alcove.evaluate(n=>n.open),false);
 A.equal(await bellEntry.evaluate(n=>document.activeElement===n),true);
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 if(width===834)await entry.tap();else await p.locator('#nextShaft').click();await p.waitForFunction(()=>document.querySelector('#shaft')?.dataset.ready==='true');
 A.match(p.url(),/shaft[.]html$/);await p.locator('.brand').click();await airIs(16);
 await p.reload();await airIs(16);A.equal(await alcove.getAttribute('data-dock'),width===834?'right':'left');A.equal(await bellEntry.getAttribute('data-rung'),'true');A.equal(await alcove.getAttribute('data-rung'),'true');A.equal(await comparison.isVisible(),true);A.equal(await h.getAttribute('aria-pressed'),'true');
 A.deepEqual(await rows(),actual);
 await p.evaluate(()=>{
  const key='rika-quest.aqua.ultra2.v1',d=JSON.parse(localStorage.getItem(key));
  d.observed=d.observed.map(({y,caught})=>({y,caught}));localStorage.setItem(key,JSON.stringify(d));
 });
 await p.reload();await airIs(16);
 A.equal(await comparison.isVisible(),true);A.equal(await comparison.getAttribute('data-kind'),'unpaired');
 A.match(await comparison.textContent(),/変えてみよう/);A.equal(await cards.isVisible(),false,'old observations must not invent horizontal positions');
 A.equal(await p.locator('#hoseLineLegend2').isVisible(),false);
 await p.locator('#stageReset').click();await p.locator('#aquaReplayYes').click();await airIs(0);A.equal(await bellEntry.isVisible(),false);A.equal(await alcove.isVisible(),false);A.equal(await alcove.getAttribute('data-rung'),'false');A.equal(await comparison.isVisible(),false);A.equal(await cards.isVisible(),false);A.equal(await h.getAttribute('aria-pressed'),'false');
 const toggle=p.locator('#cisternAssistToggle');await toggle.focus();await p.keyboard.press('Enter');
 A.equal(await weight.getAttribute('transform'),'translate(0 0)');
 A.equal(await alcove.getAttribute('data-dock'),'right');
 A.equal(await h.isVisible(),true);await h.click();A.equal(await coupler.getAttribute('aria-pressed'),'true');
 A.deepEqual(errors,[]);console.log(engine,width,'cistern offline hose/piston drag, detached and missed, caught bubbles, gate, save/reset');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
