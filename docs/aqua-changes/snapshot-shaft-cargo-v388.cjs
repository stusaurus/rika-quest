const A=require('node:assert/strict'),{join}=require('node:path'),{readFileSync:read,writeFileSync:write}=require('node:fs'),{createServer}=require('node:http'),{pathToFileURL}=require('node:url');
const [prior,candidate,proof]=process.argv.slice(2),eng=process.env.ENGINE||'chromium',PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const key='rika-quest.aqua.ultra3.v1';
let target=prior;const server=createServer((req,res)=>{
 const n=new URL(req.url,'http://127.0.0.1').pathname.slice(1);
 const type={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'};
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(n))return res.writeHead(404).end();
 try{res.writeHead(200,{'Content-Type':type[n.split('.').at(-1)],'Cache-Control':'no-store'}).end(read(join(target,n)))}catch{res.writeHead(404).end()}
});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const b=await PW[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 const out=[];
 try{for(const [width,offline] of [[320,false],[390,false],[1440,false],[834,true]]){
  const c=await b.newContext({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
  try{
   const p=await c.newPage(),e=id=>p.locator('#'+id),svg=e('shaft'),errors=[];
   p.setDefaultTimeout(17000);p.on('pageerror',err=>errors.push(err.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.url())});
   const url=offline?pathToFileURL(join(candidate,'shaft.html')).href:'http://127.0.0.1:'+server.address().port+'/shaft.html';
   const wait=(k,val)=>p.waitForFunction(([k,v])=>document.getElementById('shaft')?.dataset[k]===v,[k,String(val)]);
   const storage=()=>p.evaluate(k=>localStorage.getItem(k),key);
   const click=id=>e(id).click();
   const art=async variant=>{
    const ids=['shaftStoneCargoPaint3','shaftWickerCargoPaint3','shaftBallastPaint3','shaftDockPebblesPaint3'];
    const data=await p.evaluate(async ids=>Promise.all(ids.map(async id=>{
     const n=document.getElementById(id),img=new Image();img.src=n.href.baseVal;await img.decode();
     return [n.href.baseVal,img.naturalWidth,img.naturalHeight,...['x','y','width','height'].map(k=>n[k].baseVal.value),n.getAttribute('pointer-events')];
    })),ids);
    A.ok(data.every(row=>row[0].endsWith(variant==='new'?'original-v388.webp':'painted-v1.webp')));
    A.deepEqual(data.map(row=>row.slice(1)),[[268,188,-32,-42,67,47,'none'],[268,196,-33,-42,67,49,'none'],[172,104,-20,-40,43,26,'none'],[172,104,653,329,48,27,'none']]);
   };
   const matched=async(n,ids)=>{
    if(width!==390||offline)return;
    const direct=await storage();await p.reload({waitUntil:'domcontentloaded'});
    await wait('cargo',n.endsWith('-loaded')?'ballast':n.endsWith('-empty')?'basket':'stone');
    A.equal(await storage(),direct);
    await p.evaluate(()=>document.activeElement?.blur());await p.mouse.move(3,3);
    await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
    const boxes=await p.evaluate(ids=>{
     const r=document.getElementById('shaft').getBoundingClientRect();
     return ids.map(n=>{const q=document.getElementById(n).getBoundingClientRect();return [q.left-r.left,q.top-r.top,q.width,q.height]});
    },ids);
    A.ok(boxes.every(x=>x[2]>0&&x[3]>0));
    await svg.screenshot({path:join(proof,eng+'-'+n+'.png'),animations:'disabled'});
    write(join(proof,eng+'-'+n+'.json'),JSON.stringify(boxes));
   };
   const physical=async(x,y,id)=>{
    await svg.scrollIntoViewIfNeeded();
    const h=await svg.evaluate((node,[x,y])=>{
     const point=node.createSVGPoint();point.x=x;point.y=y;
     const q=point.matrixTransform(node.getScreenCTM()),ctl=document.elementFromPoint(q.x,q.y)?.closest('[role=button]');
     const r=ctl?.querySelector('rect[fill="transparent"]')?.getBoundingClientRect();
     return {x:q.x,y:q.y,id:ctl?.id,w:r?.width,h:r?.height};
    },[x,y]);
    A.equal(h.id,id,JSON.stringify(h));A.ok(h.w>=36&&h.h>=36,JSON.stringify(h));
    await p.touchscreen.tap(h.x,h.y);return [Math.round(h.w),Math.round(h.h)];
   };
   target=prior;await p.goto(url,{waitUntil:'domcontentloaded'});await wait('cargo','stone');
   await art(offline?'new':'old');
   await matched('old-stone',['liftStone3','dockBasket3']);
   const basketHit=await physical(794,322,'cargoDock3');
   await wait('cargo','basket');A.equal(await e('ballastDock3').getAttribute('aria-pressed'),'false');
   await matched('old-empty',['liftBasket3','dockStone3','shaftDockPebblesPaint3']);
   const pebbleHit=await physical(674,344,'ballastDock3');
   await wait('cargo','ballast');A.equal(await e('liftBasket3').getAttribute('href'),'#ballastLoadArt3');
   await matched('old-loaded',['liftBasket3','dockStone3']);
   const previously=await storage();A.equal(JSON.parse(previously).ballast,true);
   if(!offline){
    target=candidate;await p.reload({waitUntil:'domcontentloaded'});await wait('cargo','ballast');A.equal(await storage(),previously);
    await art('new');await matched('new-loaded',['liftBasket3','dockStone3']);
    await physical(674,344,'ballastDock3');await wait('cargo','basket');await matched('new-empty',['liftBasket3','dockStone3','shaftDockPebblesPaint3']);
    await physical(794,322,'cargoDock3');await wait('cargo','stone');await matched('new-stone',['liftStone3','dockBasket3']);
    await physical(794,322,'cargoDock3');await wait('cargo','basket');
   }else{await physical(674,344,'ballastDock3');await wait('cargo','basket')}
   await click('shaftAssistToggle');await click('press');await click('release');await click('water');await click('press');await click('release');A.match(await e('readings').textContent(),/同じ力/);
   await click('pin');await click('press');
   await wait('lightLanding','true');A.equal(await e('shaftPassed').isVisible(),false);A.match(await e('observe').textContent(),/軽/);
   await click('release');await physical(674,344,'ballastDock3');await wait('cargo','ballast');await click('press');
   await e('shaftPassed').waitFor();await wait('receiving','unloaded');A.match(await e('observe').textContent(),/小石入り/);
   A.equal(await e('liftExit').getAttribute('aria-hidden'),'false');
   if(!offline){const found=await storage();await p.reload({waitUntil:'domcontentloaded'});await e('shaftPassed').waitFor();A.equal(await storage(),found);}
   A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);
   const row={eng,width,offline,basketHit,pebbleHit,stoneAndEmptyAndLoadedRegistered:true,oldSaveUnmodified:!offline,emptyBasketArrivesButDoesNotTripGate:true,ballastedBasketOpensGate:true,originalRouteAndProgressRetained:true};
   out.push(row);console.log(JSON.stringify(row));
  }finally{await c.close()}
 }write(join(proof,eng+'-cargo-test.json'),JSON.stringify(out,null,2)+'\n')}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
