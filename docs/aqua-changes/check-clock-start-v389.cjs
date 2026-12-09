const A=require('node:assert/strict'),{join}=require('node:path'),{readFileSync:read,writeFileSync:write}=require('node:fs'),{createServer}=require('node:http'),{pathToFileURL}=require('node:url');
const [prior,next,fixtures,proof]=process.argv.slice(2),engine=process.env.ENGINE||'chromium',PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
let root=prior;
const server=createServer((req,res)=>{
 const n=new URL(req.url,'http://127.0.0.1').pathname.slice(1),types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'};
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(n))return res.writeHead(404).end();
 try{res.writeHead(200,{'Content-Type':types[n.split('.').at(-1)],'Cache-Control':'no-store'}).end(read(join(root,n)))}catch{res.writeHead(404).end()}
});
const CK='rika-quest.aqua.canal-city.v1', MAIN='rika-quest.aqua.ultra7.v1',M=require(join(next,'canal-route-model.js')),C=require(join(next,'clock-gate-model.js')),R=require(join(next,'restore-model.js'));
const recorded=JSON.parse(read(join(fixtures,'full-earned-'+engine+'.json'))),s=JSON.parse(recorded[CK]);A.equal(R.restore(JSON.parse(recorded[MAIN])).city,true);A.equal(s.lift.latched,true);
const prepared=M.restore({...s,room:'clock-court',clock:C.fresh(),skyNotes:s.skyNotes.filter(k=>k!=='clock')});A.ok(prepared);
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const b=await PW[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{}),out=[];
 try{for(const [width,offline] of [[320,false],[390,false],[1440,false],[834,true]]){
  const p=await b.newPage({viewport:{width,height:offline?1112:844},hasTouch:true,reducedMotion:'reduce'});p.setDefaultTimeout(16000);
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errs.push(r.url())});
  const svg=p.locator('#canal-svg'), main=p.locator('#clock-apparatus'),arm=p.locator('#clock-lever-motion');
  const storage=()=>p.evaluate(k=>localStorage.getItem(k),CK);
  const wait=st=>p.waitForFunction(st=>document.getElementById('clock-apparatus')?.dataset.clockState===st,st);
  const key=k=>p.locator('#canal-actions [data-canal-action="'+k+'"]').press('Enter');
  const art=async isNew=>{
   const v=await p.locator('#clock-painted-start-control image').evaluateAll(async els=>Promise.all(els.map(async n=>{
    const img=new Image();img.src=n.href.baseVal;await img.decode();
    return [n.href.baseVal,img.naturalWidth,img.naturalHeight,...['x','y','width','height'].map(k=>n[k].baseVal.value),n.getAttribute('pointer-events')];
   })));
   A.ok(v.every(row=>row[0].endsWith(isNew?'original-v389.webp':'painted-v1.webp')));
   A.deepEqual(v.map(x=>x.slice(1)),[[350,840,-35,-12,70,168,'none'],[310,140,-10,-14,62,28,'none']]);
  };
  const give=async()=>p.evaluate(([a,key,raw])=>{for(const [k,v] of Object.entries(a))localStorage.setItem(k,v);localStorage.setItem(key,raw)},[recorded,CK,JSON.stringify(prepared)]);
  const point=async(ux,uy,name,doTap)=>{
   await svg.scrollIntoViewIfNeeded();
   const h=await arm.evaluate((n,[ux,uy])=>{
    const v=n.ownerSVGElement.createSVGPoint();v.x=ux;v.y=uy;
    const p=v.matrixTransform(n.getScreenCTM()),hit=document.elementFromPoint(p.x,p.y)?.closest('[data-canal-action]'),b=hit?.getBoundingClientRect();
    return {x:p.x,y:p.y,action:hit?.dataset.canalAction,width:b?.width,height:b?.height};
   },[ux,uy]);A.equal(h.action,name,JSON.stringify({width,ux,uy,h}));A.ok(h.width>=43.9&&h.height>=43.9,JSON.stringify(h));
   if(doTap){if(width>1000)await p.mouse.click(h.x,h.y);else await p.touchscreen.tap(h.x,h.y)}
   return [Number(h.width.toFixed(2)),Number(h.height.toFixed(2))];
  };
  const shot=async name=>{
   if(width!==390||offline)return;
   await p.evaluate(()=>document.activeElement?.blur());await p.mouse.move(3,3);
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
   await svg.screenshot({path:join(proof,engine+'-'+name+'.png'),animations:'disabled'});
  };
  try{
   const url=offline?pathToFileURL(join(next,'canal.html')).href:'http://127.0.0.1:'+server.address().port+'/canal.html';
   root=prior;await p.goto(url,{waitUntil:'domcontentloaded'});await give();await p.reload({waitUntil:'domcontentloaded'});await wait('waiting');
   await art(offline);await shot('old-waiting');
   let pivot=await arm.getAttribute('transform');A.match(pivot,/translate\(0 22\) rotate\(-53.3696\)/);
   if(!offline) {
    const baseline=await storage();root=next;await p.reload({waitUntil:'domcontentloaded'});await wait('waiting');A.equal(await storage(),baseline);await art(true);await shot('new-waiting');
   }
   const dims=await point(40.9,0,'clock-start',true);
   await wait('running');A.match(await arm.getAttribute('transform'),/translate\(0 22\) rotate\(-25.7693\)/);
   await shot('new-running');await wait('finished');
   let q=JSON.parse(await storage()).clock;A.ok(C.invariant(q));A.equal(q.cup,3);A.equal(q.source,27);A.equal(q.gate,false);
   await key('clock-return');await wait('waiting');q=JSON.parse(await storage()).clock;A.equal(q.source,30);A.equal(q.previous.cup,3);
   await key('clock-select');await key('clock-select');q=JSON.parse(await storage()).clock;A.equal(q.setting,'wide');
   await point(40.9,0,'clock-start',true);await wait('finished');q=JSON.parse(await storage()).clock;A.equal(q.cup,15);A.equal(q.source,15);A.equal(q.gate,false);
   await key('clock-return');await wait('waiting');await key('clock-throttle');q=JSON.parse(await storage()).clock;A.equal(q.setting,'throttled');A.equal(q.previous.cup,15);A.equal(q.source,30);
   await point(40.9,0,'clock-start',true);await wait('open');
   q=JSON.parse(await storage()).clock;A.ok(C.invariant(q));A.equal(q.cup,9);A.equal(q.source,21);A.equal(q.gate,true);A.equal(q.previous.result,'over');
   await shot('new-open');A.ok(await p.locator('#canal-actions [data-canal-action="skywalk"]').isEnabled());
   const final=await storage();await p.reload({waitUntil:'domcontentloaded'});await wait('open');A.equal(await storage(),final);
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));A.deepEqual(errs,[]);
   const results={engine,width,offline,dim:dims,actualWalnutTap:true,animatedPivotMatches:true,threeBells:true,narrowCup:3,wideCup:15,throttledCup:9,thresholdRestoredAndPersisted:true,oldSameOriginStorageByteExact:!offline,earnedFixtureRoomOnlyReset:true};
   out.push(results);console.log(JSON.stringify(results));
  } finally{await p.context().close()}
 }write(join(proof,engine+'-v389-clock-tests.json'),JSON.stringify(out,null,2)+'\n')}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
