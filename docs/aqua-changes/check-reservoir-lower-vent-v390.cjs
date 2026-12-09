const A=require('node:assert/strict'),{join}=require('node:path'),{readFileSync:read,writeFileSync:write}=require('node:fs'),{createServer}=require('node:http'),{pathToFileURL}=require('node:url');
const [before,after,out]=process.argv.slice(2),engine=process.env.ENGINE||'chromium',PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const K='rika-quest.aqua.ultra5.v1',model=require(join(after,'reservoir-model.js'));let selected=before;
const srv=createServer((req,res)=>{
 const n=new URL(req.url,'http://127.0.0.1').pathname.slice(1),mime={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp'};
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|js|css|webp)$/.test(n))return res.writeHead(404).end();
 try{const b=read(join(selected,n));res.writeHead(200,{'Content-Type':mime[n.split('.').at(-1)],'Cache-Control':'no-store'}).end(b)}catch{return res.writeHead(404).end()}
});
(async()=>{
 await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const b=await PW[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{}),results=[];
 try{for(const [width,offline] of [[320,false],[390,false],[1440,false],[834,true]]){
  const c=await b.newContext({viewport:{width,height:offline?1112:920},hasTouch:true,reducedMotion:'reduce'});
  const p=await c.newPage(),e=id=>p.locator('#'+id),svg=e('reservoir'),bad=[];
  try{
   p.setDefaultTimeout(17000);p.on('pageerror',x=>bad.push(x.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))bad.push(r.url())});
   const url=offline?pathToFileURL(join(after,'reservoir.html')).href:'http://127.0.0.1:'+srv.address().port+'/reservoir.html';
   const ready=()=>p.waitForFunction(()=>document.getElementById('reservoir')?.dataset.ready==='true');
   const storage=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K);
   const wait=(path,value)=>p.waitForFunction(([k,path,v])=>path.split('.').reduce((x,n)=>x?.[n],JSON.parse(localStorage.getItem(k)))===v,[K,path,value]);
   const reload=async()=>{await p.reload({waitUntil:'domcontentloaded'});await ready()};
   const reg=async newer=>{
    const fig=await p.evaluate(async()=>Promise.all(['lowerVentCollarPaint5','lowerVentStopperPaint5'].map(async id=>{
     const n=document.getElementById(id);const i=new Image();i.src=n.href.baseVal;await i.decode();
     return [n.href.baseVal,i.naturalWidth,i.naturalHeight,...['x','y','width','height'].map(x=>n[x].baseVal.value),n.getAttribute('pointer-events')];
    })));
    A.ok(fig.every(row=>row[0].endsWith(newer?'original-v390.webp':'painted-v1.webp')));
    A.deepEqual(fig.map(row=>row.slice(1)),[[165,144,-27,-24,55,48,'none'],[117,96,-19,-15,39,32,'none']]);
   };
   const physical=async([x,y],id)=>{
    await svg.scrollIntoViewIfNeeded();const r=await svg.evaluate((n,[x,y])=>{
     const q=new DOMPoint(x,y).matrixTransform(n.getScreenCTM()),h=document.elementFromPoint(q.x,q.y),b=h?.getBoundingClientRect();
     return {x:q.x,y:q.y,id:h?.id,w:b?.width,h:b?.height};
    },[x,y]);A.equal(r.id,id,JSON.stringify(r));A.ok(r.w>=44&&r.h>=44);
    if(width>1000)await p.mouse.click(r.x,r.y);else await p.touchscreen.tap(r.x,r.y);
    return [r.w,r.h].map(Math.round);
   };
   const shot=async name=>{
    if(width!==390||offline)return;
    await p.mouse.move(2,2);await p.evaluate(()=>document.activeElement?.blur());
    await svg.scrollIntoViewIfNeeded();await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
    await svg.screenshot({path:join(out,engine+'-'+name+'.png'),animations:'disabled'});
   };
   selected=before;await p.goto(url,{waitUntil:'domcontentloaded'});await ready();await reg(offline);
   if(!offline){
    await shot('old-closed');
    await physical([323,292.3],'ventLowHit365');await wait('s.water',6);
    await reload();await shot('old-open');
    const old=await storage();A.equal(old.s.sideLeak,18);A.equal(old.s.remaining,12);A.equal(old.s.channel,0);
    selected=after;await reload();await reg(true);A.deepEqual(await storage(),old);await shot('new-open');
    await e('ventLow5').press('Enter');A.equal(await e('ventLow5').getAttribute('aria-pressed'),'false');await e('refill').click();await reload();await shot('new-closed');
   }
   A.equal(await e('ventLow5').getAttribute('aria-pressed'),'false');
   const init=e('lowerVentStopper5'), pos=await init.evaluate(n=>getComputedStyle(n).transform);
   const hit=await physical([323,292.3],'ventLowHit365'); A.equal(await e('ventLow5').getAttribute('aria-pressed'),'true');
   A.notEqual(await init.evaluate(n=>getComputedStyle(n).transform),pos);
   await wait('s.sideLeak',2); let s=(await storage()).s;A.ok(model.valid(s));A.equal(s.channel,0);A.equal(s.remaining,12);
   A.ok((await storage()).notes.includes('low')); A.ok((await e('sideFlow5').getAttribute('d')).startsWith('M323 292'));await shot('new-spill');
   await wait('s.water',6);await e('chute5').press('Enter');await e('valve5').press('Enter');await wait('s.water',0);
   s=(await storage()).s;A.ok(model.valid(s));A.equal(s.sideLeak,18);A.equal(s.channel,6);A.equal(s.won,false);
   await e('refill').click();await wait('s.water',24);await e('valve5').press('Enter');await wait('s.expired',true);
   s=(await storage()).s;A.ok(model.valid(s));A.equal(s.channel,3);A.equal(s.won,false);
   await e('refill').click();await wait('s.water',24);
   await physical([430,66],'ventHighHit365');await e('valve5').press('Enter');await e('reservoirWon').waitFor();
   s=(await storage()).s;A.ok(model.valid(s));A.ok(s.channel>=20&&s.won);await shot('new-clear');
   await reload();A.ok(await e('reservoirWon').isVisible());A.equal(await e('gateExit5').getAttribute('href'),'mix.html');
   const main=await storage();await e('benchStation5').press('Enter');await e('bench5-full').click();await e('bench5-shallow').click();
   A.equal(await p.locator('[data-tray="full"] .benchObserve5').getAttribute('data-result'),'water');
   A.equal(await p.locator('[data-tray="shallow"] .benchObserve5').getAttribute('data-result'),'air');
   A.deepEqual(await storage(),main);A.deepEqual(bad,[]);A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const row={engine,width,offline,hit,pressedArtMoves:true,sideLeak18:true,rightLowOnly6:true,sealedOnly3:true,upperReachesGate:true,benchWaterVsAirUnchanged:true,oldSameOriginSaveEqual:!offline};
   results.push(row);console.log(JSON.stringify(row));
  }finally{await c.close()}
 }write(join(out,engine+'-v390-flow.json'),JSON.stringify(results,null,2)+'\n')}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.close())
