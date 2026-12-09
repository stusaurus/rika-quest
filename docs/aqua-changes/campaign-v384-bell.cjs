const {strict:A}=require('node:assert'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync,readFileSync,writeFileSync}=require('node:fs'),{createServer}=require('node:http');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const root=process.argv[2]; A.ok(root);
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript; charset=utf-8',webp:'image/webp'};
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(path)){res.writeHead(404).end();return;}
 try{const body=readFileSync(join(root,path));res.writeHead(200,{'Content-Type':types[path.split('.').at(-1)]});res.end(body);}
 catch{res.writeHead(404).end();}
});
(async()=>{
 const eng=process.env.ENGINE||'chromium';
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{})
 try{for(const [width,offline] of [[Number(process.env.V373_WIDTH)||(eng==='webkit'?834:390),process.env.OFFLINE==='1']]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});const errors=[],missing=[],timing=[];
  p.setDefaultTimeout(42000);p.setDefaultNavigationTimeout(42000);
  p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',q=>{const x=q.failure()?.errorText||'';if(!['net::ERR_ABORTED','Cancelled','Load request cancelled'].includes(x))missing.push(q.url()+' '+x);});
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))missing.push(r.url());});
  const e=id=>p.locator('#'+id),click=id=>e(id).click(),f=sel=>p.locator(sel);
  const touch=eng==='chromium'?await p.context().newCDPSession(p):null;
  const tapTouch=async id=>{
   if(!touch)return e(id).tap();
   await e(id).scrollIntoViewIfNeeded();const box=await e(id).boundingBox();A.ok(box);
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
   await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const url=name=>new RegExp('/'+name+'\\.html$');
  const gate=async(id,name)=>{A.equal(await e(id).isVisible(),true);await click(id);await p.waitForURL(url(name));};
  const ready=async id=>{await e(id).waitFor();A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);};
  const stat=async(id,k,v)=>p.waitForFunction(([id,k,v])=>document.getElementById(id)?.dataset[k]===v,[id,k,String(v)],{timeout:15000}).catch(async cause=>{throw Error(p.url()+' #'+id+' data-'+k+' expected '+v+' saw '+await e(id).getAttribute('data-'+k),{cause});});
  const vis=async id=>e(id).waitFor();
  const shot=async n=>{
   if(!process.env.ULTRA_SHOTS)return;
   mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});
   await p.screenshot({path:join(process.env.ULTRA_SHOTS,'campaign-'+width+'-'+n+'.png'),animations:'disabled'});
   const times=await p.evaluate(()=>new Promise(resolve=>{
    const rows=[];let last=0,count=0,active=true;
    const end=()=>{if(active){active=false;clearTimeout(limit);resolve(rows);}};
    const limit=setTimeout(end,1700);
    const f=t=>{
     if(!active)return;
     if(last)rows.push(t-last);
     last=t;
     if(++count>=29)end();else requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
   }));
   const samples=times.slice().sort((a,b)=>a-b);
   const q=k=>samples.length?Math.round(samples[Math.floor((samples.length-1)*k)]*100)/100:null;
   timing.push({stage:n,headlessCallbackCount:samples.length,medianMs:q(.5),p95Ms:q(.95),maxMs:q(1),over50ms:samples.filter(t=>t>50).length});
  };
  async function drag(id,a,z,steps=19){
   const scene=e(id);await scene.scrollIntoViewIfNeeded();
   const [u,v]=await scene.evaluate((s,ps)=>ps.map(([x,y])=>{const a=s.createSVGPoint();a.x=x;a.y=y;const b=a.matrixTransform(s.getScreenCTM());return [b.x,b.y]}),[a,z]);
   if(touch){
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:u[0],y:u[1]}]});
    for(let j=1;j<=steps;j++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:u[0]+(v[0]-u[0])*j/steps,y:u[1]+(v[1]-u[1])*j/steps}]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{await p.mouse.move(...u);await p.mouse.down();await p.mouse.move(...v,{steps});await p.mouse.up();}
  }
  if(process.env.BELL_VERIFIED_FIRST_STAGE_INPUT){
   const saved=JSON.parse(readFileSync(process.env.BELL_VERIFIED_FIRST_STAGE_INPUT));
   await p.addInitScript(x=>{for(const [k,v] of Object.entries(x))localStorage.setItem(k,v);},saved);
  }
  await p.goto(offline?pathToFileURL(join(root,'index.html')).href:`http://127.0.0.1:${server.address().port}/index.html`);
  let riverSeal=null;
  if(!process.env.BELL_VERIFIED_FIRST_STAGE_INPUT){
  // Stage 1: explore, compare at equal depth, and retrieve the paper dry.
  await ready('findCup');
  riverSeal=await e('scrollRiverSeal').locator('.riverImprint').getAttribute('d');A.ok(riverSeal?.startsWith('M-3-2'));
  A.equal(await e('nextCistern').isVisible(),false);A.equal(await e('worldWaterGate').isVisible(),false);
  await require('./archive-scroll-v354-v384-fixture.cjs')({p,e,tapTouch,click,stat,eng,width});
  await drag('tank',[174,145],[343,278]);await stat('tank','wet',true);A.equal(await e('dockPaper').isVisible(),false);await click('findTools');
  for(const id of ['findPlug','findTube']){await click(id);await stat(id,'found',true);}
  await click('workshop');await f('[data-part=open]').click();await click('socket-port');await stat('socket-port','fit','open');
  await f('[data-part=plug]').click();await click('socket-port');await stat('socket-port','fit','plug');await click('fromBench');
  await drag('tank',[174,145],[343,301]);await stat('tank','wet',false);
  const fit=async id=>{await f('[data-close=experiment]').click();await f('[data-part='+id+']').click();await click('socket-port');await tapTouch('fromBench');await vis('tank');};
  await fit('plug');await stat('socket-port','fit','open');await drag('tank',[174,145],[343,301]);await stat('tank','matched',true);await stat('tank','wet',true);
  await fit('tape');await stat('socket-port','fit','tape');await drag('tank',[174,145],[343,328]);await drag('tank',[343,328],[659,328]);await stat('tank','wet',false);
  A.match(await e('task').textContent(),/水門が開いた/);
  A.equal(await e('dockPaper').isVisible(),true);
  const image=await e('dockScrollPaint364').evaluate(async n=>{const i=new Image();i.src=n.href.baseVal;await i.decode();return [i.naturalWidth,i.naturalHeight,n.getAttribute('pointer-events')];});
  A.deepEqual(image,[340,88,'none']);
  if(process.env.BELL_VERIFIED_FIRST_STAGE_OUTPUT){
   const rows=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('rika-quest.'))));
   A.ok(Object.keys(rows).length>=1);
   writeFileSync(process.env.BELL_VERIFIED_FIRST_STAGE_OUTPUT,JSON.stringify(rows));
  }
  }
  if(process.env.BELL_VERIFIED_FIRST_STAGE_INPUT){
   A.match(await e('task').textContent(),/水門が開いた/);
   if(!await e('experiment').isVisible())await click('launch');
   await e('experiment').waitFor();
  }
  await require('./archive-bell-v384-flow.cjs')({p,e,tapTouch,click,stat,eng,width,proof:process.env.V373_FOCUS});
  if(process.env.V373_ONLY==='1'){A.deepEqual(errors,[]);A.deepEqual(missing,[]);await p.close();continue;}
  // Do not insert a rendering wait between return and first touch.
  await shot('01');await click('returnTemple');
  A.equal(await p.evaluate(()=>document.activeElement?.id),'worldWaterGate');
  const onArch=await e('worldWaterGate').evaluate(el=>{
   const a=el.getBoundingClientRect(),w=el.closest('#world').getBoundingClientRect();
   return a.width>=44&&a.height>=44&&a.left>w.left&&a.right<w.right&&a.top>w.top&&a.bottom<w.bottom&&
    document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)?.closest('a')===el;
  });
  A.ok(onArch,'the restored arch is a touchable exit inside the temple');
  await tapTouch('worldWaterGate');await p.waitForURL(url('cistern'));
  // Stage 2: connect hose, aim at the submerged vessel and pump.
  await ready('hoseCoupler');A.equal(await e('nextShaft').isVisible(),false);await tapTouch('hoseCoupler');
  await drag('stageScene',[433,285],[600,365]);
  const pumpCistern=async()=>{await drag('stageScene',[209,177],[209,81]);await drag('stageScene',[209,81],[209,177]);};
  await pumpCistern();await stat('vesselState','air',8);
  await p.waitForFunction(()=>document.getElementById('cupVent2').getAttribute('aria-disabled')==='false');
  const bleed=e('cupVent2').locator('.cupVentHit2');await bleed.scrollIntoViewIfNeeded();
  const ventBounds=await bleed.boundingBox();A.ok(ventBounds.width>=46.8&&ventBounds.height>=46.8);
  await p.touchscreen.tap(ventBounds.x+ventBounds.width/2,ventBounds.y+ventBounds.height/2);
  await stat('vesselState','air',0);await p.waitForFunction(()=>document.getElementById('cupVentHandle2').getAttribute('transform')==='');
  A.equal(await e('nextShaft').isVisible(),false);
  await pumpCistern();await stat('vesselState','air',8);await pumpCistern();await stat('vesselState','air',16);
  await tapTouch('bellEntry2');await vis('bellTapLeft2');
  await e('bellDockLeft2').press('Enter');
  await e('bellTapLeft2').press('Enter');await stat('bellAlcove2','caught',8);
  await p.reload();await stat('vesselState','air',16);
  A.equal(await e('bellEntry2').getAttribute('data-rung'),'true');
  await shot('02');await tapTouch('gateExit');await p.waitForURL(url('shaft'));
  console.log(eng,width,'main stages 1-2 passed, both portal and bell survive conversion');
  // Stage 3: compare equal effort in trapped air and water, then lift the cage.
  await ready('shaftPlunger');A.equal(await e('liftExit').getAttribute('aria-hidden'),'true');
  await click('shaftAssistToggle');await click('press');await click('release');await click('water');await click('press');await click('release');
  A.match(await e('readings').textContent(),/同じ力/);await click('pin');await click('press');
  await vis('shaftPassed');await shot('03');await e('liftExit').press('Enter');await p.waitForURL(url('relay'));
  console.log(eng,width,'main stage 3 passed');
  // Stage 4: compress the sealed pocket and send both markers.
  await ready('rearKnob');A.equal(await e('nextReservoir').isVisible(),false);
  console.log(eng,width,'entering stage 4');await drag('relay',[209,220],[269.3,220]);await click('relayFire');await p.waitForFunction(()=>!document.querySelector('#relayFire').disabled);
  A.match(await e('nearSeal').getAttribute('class'),/lit/);
  await click('second');await e('rearKnob').focus();for(let i=0;i<8;i++)await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');
  await vis('relayWon');await shot('04');await e('bridgeExit').press('Enter');await p.waitForURL(url('reservoir'));console.log(eng,width,'main stage 4 passed');
  // Stage 5: compare the intermittent outlet with a separate open air passage.
  await ready('reservoir');await stat('reservoir','ready','true');
  A.equal(await e('nextFromReservoir').isVisible(),false);
  await tapTouch('chute5');await tapTouch('valve5');await stat('reservoir','outlet','true');
  A.equal(await e('chute5').getAttribute('aria-pressed'),'true');
  // Validate the observed shared-mouth pulse rather than polling for one
  // transient painted frame when browsers are busy compressing screenshots.
  await p.waitForFunction(()=>document.getElementById('note5').textContent.includes('とぎれた'),null,{polling:25,timeout:4100});
  A.equal(await e('nextFromReservoir').isVisible(),false);
  await tapTouch('ventHigh5');await vis('reservoirWon');await vis('flowCompare5');
  await shot('05');await e('gateExit5').press('Enter');await p.waitForURL(url('mix'));console.log(eng,width,'main stage 5 passed');
  // Stage 6: direct drag into an immersed position, then release the soft bulb.
  await ready('mixroom');A.equal(await e('nextFromMix').isVisible(),false);
  const squeezeAsset=async (sx,sy)=>{
   const target=e('mixroom');await target.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
   const [a,b]=await target.evaluate((svg,[x,y])=>{const q=svg.createSVGPoint();q.x=x;q.y=y;const p=q.matrixTransform(svg.getScreenCTM());return [p.x,p.y];},[sx,sy]);
   A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[a,b]),'touchBulb6');
   await p.touchscreen.tap(a,b);
  };
  await squeezeAsset(310,45);
  await p.waitForFunction(()=>document.getElementById('bulb6').getAttribute('aria-pressed')==='true');
  await drag('mixroom',[310,124],[208,239]);
  await stat('mixroom','tip','water');
  await squeezeAsset(208,160);await stat('liquid6','liquid','water');
  await click('mixAssistToggle');
  await click('cup6');await click('handle6');
  for(const source of ['water6','gold6']){await click(source);await click('handle6');await click('cup6');await click('handle6');}
  await click('inspect6');await vis('mixWon');await shot('06');await e('sealExit6').press('Enter');await p.waitForURL(url('restore'));console.log(eng,width,'main stage 6 passed');
  // Stage 7: safe reservoir routing restores the town visibly and survives reload.
  await ready('cityRoom');A.equal(await e('cityWon').isVisible(),false);
  A.equal(await e('returnRiverSeal7').locator('.riverImprint').getAttribute('d'),riverSeal);
  A.equal(await e('closedManuscript7').isVisible(),true);A.equal(await e('openManuscript7').isVisible(),false);await click('bookCase7');await click('branch7');await click('sluice7');await stat('cityRoom','status','noAir');A.equal(await e('breath7').evaluate(x=>x.hasAttribute('hidden')),true);await click('sluice7');await tapTouch('mouth7');
  A.equal(await e('mouth7').getAttribute('aria-pressed'),'true');
  A.match(await e('shutter7').getAttribute('transform'),/rotate\(80 432 258.5\)/);
  await click('sluice7');await p.waitForFunction(()=>!document.querySelector('#breath7')?.hasAttribute('hidden'));
  await stat('cityRoom','status','gardenReady');A.equal(await e('cityWon').isVisible(),false);
  await click('branch7');await click('sluice7');await vis('cityWon');
  await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('#cityLights7')).opacity)>.9);
  A.equal(await e('closedManuscript7').isVisible(),false);A.equal(await e('openManuscript7').isVisible(),true);
  await shot('07');await p.reload();await vis('cityWon');A.equal(await e('openManuscript7').isVisible(),true);
  A.equal(await e('meter7').textContent(),'5 / 5');
  console.log(eng,width,'main stage 7 passed');
  let districtSaved=null;
  if(process.env.EXTENSIONS==='1'){
   await require('./district.cjs')({p,e,eng,width,log:console.log,root});
   districtSaved=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.canal-city.v1'));A.ok(districtSaved);
   if(process.env.MIRROR==='1'){
    await p.locator('#canal-actions [data-canal-action="clock-court"]').tap();
    await p.waitForFunction(()=>document.documentElement.dataset.canalRoom==='clock-court');
    await p.locator('#basin-outing a[href="basin.html"]').tap();
    await p.waitForURL('**/basin.html');
    await require('./mirror-v359-flow.cjs')(p,e,console.log,null);
    await p.locator('#solved a[href="starlight.html"]').tap();await p.waitForURL('**/starlight.html');
    await require('./roof-greenhouse-v360-flow.cjs')(p,e,console.log,null);
    A.ok(await e('glass-ice-entry').isVisible());
    if(process.env.ICE_FIXTURE_OUT){
      const fixture=await p.evaluate(()=>Object.fromEntries(['ultra7','canal-city','balance-basin','starlight-garden','glasshouse'].map(k=>['rika-quest.aqua.'+k+'.v1',localStorage.getItem('rika-quest.aqua.'+k+'.v1')])));
      A.ok(Object.values(fixture).every(Boolean));writeFileSync(process.env.ICE_FIXTURE_OUT,JSON.stringify(fixture));
    }
    await e('glass-ice-entry').locator('a').tap();await p.waitForURL('**/icewing.html');
    if(process.env.LV_FIXTURE_OUT){
      await require('./ice-to-reserve-v367.cjs')(p,e,console.log,null,{reachVessels:true});
      await vis('lv-game');
      const fixture=await p.evaluate(()=>Object.fromEntries([...Array(localStorage.length)].map((_,i)=>localStorage.key(i)).filter(k=>k&&k.startsWith('rika-quest.aqua.')).map(k=>[k,localStorage.getItem(k)])));
      A.ok(Object.keys(fixture).length>=7);
      writeFileSync(process.env.LV_FIXTURE_OUT,JSON.stringify(fixture));
      await require('./linked-reserve-v362-flow.cjs')(p,e,console.log,null,{full:true});
    }else await require('./ice-to-reserve-v367.cjs')(p,e,console.log,null,{linkedReserve:true});
    districtSaved=await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.canal-city.v1'));
   }

   await p.locator('footer a[href="restore.html"]').click();await p.waitForURL(url('restore'));await vis('cityWon');
  }
  const checkpoints=[['mix','mixWon'],['reservoir','reservoirWon'],['relay','relayWon'],['shaft','shaftPassed'],['cistern','passed'],['index','nextCistern']];
  for(const [name,win] of checkpoints){
   const link=f('a.brand');await link.scrollIntoViewIfNeeded();const href=await link.getAttribute('href');
   A.equal(href,name+'.html');await link.press('Enter');await p.waitForURL(url(name));await vis(win);
   console.log(eng,width,'revisited',name);
  }
  A.match(await e('task').textContent(),/水門が開いた/);
  if(!offline){
   const saved=()=>p.evaluate(()=>Array.from({length:7},(_,i)=>localStorage.getItem('rika-quest.aqua.ultra'+(i+1)+'.v1')));
   const all=await saved();A.ok(all.every(Boolean));
   await p.evaluate(()=>{localStorage.setItem('rika-quest.aqua.ultra.audio.v1','off');localStorage.setItem('unrelated-replay-guard','keep');});
   await click('reset');await click('aquaReplayWhole');await click('aquaReplayCancel');A.deepEqual(await saved(),all);
   await click('reset');await click('aquaReplayWhole');
   await Promise.all([p.waitForNavigation(),click('aquaReplayYes')]);
   await ready('findCup');
   A.ok((await saved()).every(v=>v===null));A.equal(await e('nextCistern').isVisible(),false);A.equal(await e('worldWaterGate').isVisible(),false);
   A.deepEqual(await p.evaluate(()=>[localStorage.getItem('rika-quest.aqua.ultra.audio.v1'),localStorage.getItem('unrelated-replay-guard')]),['off','keep']);
   if(districtSaved)A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.canal-city.v1')),districtSaved);
  }
  A.deepEqual(errors,[]);A.deepEqual(missing,[]);
  if(process.env.ULTRA_SHOTS)writeFileSync(join(process.env.ULTRA_SHOTS,'campaign-frame-sample-'+width+'.json'),JSON.stringify({
   browser:eng,width,delivery:offline?'file':'http',scope:'headless CI requestAnimationFrame scheduling after stage completion; not GPU FPS or physical-device results',timing
  },null,2));
  console.log(eng,width,offline?'file':'http','7 contiguous levels, 6 routes forward, 6 checkpoints revisited, no data seeding');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
