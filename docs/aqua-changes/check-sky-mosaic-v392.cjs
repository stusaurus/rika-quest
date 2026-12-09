const A=require('node:assert/strict'),{createServer}=require('node:http'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{readFileSync,writeFileSync}=require('node:fs');
const PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const [old,current,sample]=process.argv.slice(2),K='rika-quest.aqua.canal-city.v1';
const E=process.env.ENGINE||'chromium', widths=(process.env.V392_WIDTHS||'320,390,1440').split(',').map(Number);
const offline=process.env.V392_OFFLINE==='1';
const progress=JSON.parse(readFileSync(sample)), earned=JSON.parse(progress[K]);
A.equal(earned.clock.gate,true);A.equal(earned.lift.latched,true);A.equal(earned.fountain,2);A.ok(earned.visited.includes('skywalk'));
progress[K]=JSON.stringify({...earned,room:'skywalk',skyNotes:[]});
const type={html:'text/html',css:'text/css',js:'text/javascript',webp:'image/webp'};
let root=old;
const serve=createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname.slice(1);
 if(p==='qa'){res.writeHead(200,{'content-type':'text/html'});return res.end('<title>Local test fixture</title>');}
 if(!/^(assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(p)){res.writeHead(404);return res.end();}
 try{const a=readFileSync(join(root,p));res.writeHead(200,{'Content-Type':type[p.split('.').at(-1)],'Cache-Control':'no-store'});res.end(a);}
 catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>serve.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+serve.address().port;
 const b=await PW[E].launch(E==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 const results=[];
 try{for(const width of widths){
  const p=await b.newPage({viewport:{width,height:width===834?1112:900},hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(22000);
  const errors=[],fail=[];
  p.on('pageerror',error=>errors.push(error.message));
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))fail.push(r.url())});
  if(offline)await p.addInitScript(entries=>{
    if(location.protocol==='file:'&&!sessionStorage.getItem('v392-offline-seeded')){
      sessionStorage.setItem('v392-offline-seeded','1');for(const [k,v] of Object.entries(entries))localStorage.setItem(k,v);
    }
  },progress);
  const h=k=>p.locator('#canal-hits [data-canal-action="'+k+'"]'), m=p.locator('#sky-mosaic-medallion'), svg=p.locator('#canal-svg'), scene=p.locator('#canal-window'), view=p.locator('#sky-view');
  const all=()=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
  const room=async()=>{await p.waitForFunction(()=>document.documentElement.dataset.canalRoom==='skywalk');};
  const go=async()=>{await p.goto(offline?pathToFileURL(join(current,'canal.html')).href:url+'/canal.html');await room();};
  const state=async mode=>{
   A.equal(await view.getAttribute('data-compare'),mode);A.equal(await m.getAttribute('data-memory'),mode);
   const pressed=mode==='previous'?'true':'false';A.equal(await h('sky-compare').getAttribute('aria-pressed'),pressed);
   A.equal(await view.locator('[data-sky-landmark][data-restored="true"]').count(),mode==='previous'?0:4);
   A.equal(await view.locator('#sky-wheel-runoff').count(),mode==='previous'?0:1);
  };
  const tap=async(x,y,act)=>{
   await svg.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   const pt=await svg.evaluate((e,[x,y])=>{const p=e.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(e.getScreenCTM());
    return [q.x,q.y,document.elementFromPoint(q.x,q.y)?.closest('[data-canal-action]')?.dataset.canalAction];},[x,y]);
   A.equal(pt[2],act);
   await p.touchscreen.tap(pt[0],pt[1]);return pt.slice(0,2);
  };
  const checkArt=async want=>{
   A.equal(await m.getAttribute('pointer-events'),'none');
   A.deepEqual(await m.evaluate(async e=>Promise.all([...e.querySelectorAll('image')].map(async n=>{
     const i=new Image();i.src=n.href.baseVal;await i.decode();return [i.naturalWidth,i.naturalHeight];
   }))),[[296,124],[296,124]]);
   A.match(await m.locator('[data-sky-inlay-part="map"]').getAttribute('href'),new RegExp('-'+want+'-original-v392'));
   const label=await h('sky-compare').locator('span').boundingBox(),art=await m.boundingBox(),active=await h('sky-compare').boundingBox();
   A.ok(active.width>=44&&active.height>=44);
   const bridge=await h('sky-bridge').locator('span').boundingBox();
   const intersects=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
   A.ok(!intersects(label,art)&&!intersects(label,bridge),{label,art,bridge});
   const labelPress=await h('sky-compare').locator('span').evaluate(n=>{
     const r=n.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-canal-action]')?.dataset.canalAction;
   });A.equal(labelPress,'sky-compare');
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width);
   return [active.width,active.height];
  };
  const shoot=async (mode,st)=>{
   if(width!==390||offline)return;
   await scene.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   if(mode==='new')await scene.screenshot({path:`proof/${E}-${mode}-${st}-ui.png`,animations:'disabled'});
   const freeze=await p.addStyleTag({content:'#canal-window{position:fixed !important;left:10px;top:110px;width:370px;height:181px;box-sizing:border-box;z-index:100000}#canal-hits,#canal-actor{visibility:hidden !important}#canal-window *{-webkit-tap-highlight-color:transparent !important}'});
   await p.waitForTimeout(380); // Let touch compositor highlight fully retire before art-only capture.
   await p.screenshot({path:`proof/${E}-${mode}-${st}-art.png`,clip:{x:10,y:110,width:370,height:181},animations:'disabled'});
   await freeze.evaluate(e=>e.remove());
  };
  root=old;
  if(!offline){
   await p.goto(url+'/qa');await p.evaluate(items=>{for(const [k,v] of Object.entries(items))localStorage.setItem(k,v)},progress);
   await go();await state('live');
   await shoot('old','live');await tap(432,369,'sky-compare');await state('previous');await shoot('old','previous');
  }
  const held=!offline?await all():null;root=current;await go();await state('live');
  if(held)A.deepEqual(await all(),held);
  const before=await all();await checkArt('live');await shoot('new','live');
  const paintedTap=await tap(432,369,'sky-compare');await state('previous');const target=await checkArt('memory');
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('#canal-actor')).getPropertyValue('--player-x').trim()==='35%');
  const actor=await p.locator('#canal-actor').boundingBox(), object=await m.boundingBox();
  A.ok(actor.x+actor.width<=object.x+2,[actor,object]);
  A.deepEqual(await all(),before);
  await shoot('new','previous');await tap(236,228,'sky-wheel');A.deepEqual(await all(),before);
  await h('sky-compare').locator('span').tap();await state('live');A.deepEqual(await all(),before);
  await tap(236,228,'sky-wheel');
  const earnedNow=await all();A.deepEqual(JSON.parse(earnedNow[K]).skyNotes,['wheel']);
  for(const k of Object.keys(before))if(k!==K)A.equal(earnedNow[k],before[k]);
  const older={...JSON.parse(before[K]),skyNotes:['wheel']};A.deepEqual(JSON.parse(earnedNow[K]),older);
  await tap(432,369,'sky-compare');await state('previous');
  await p.reload();await room();await state('live');A.deepEqual(await all(),earnedNow);
  const entry=p.locator('#canal-actions [data-canal-action="terrace"]');await entry.press('Enter');
  await p.waitForFunction(()=>document.documentElement.dataset.canalRoom==='terrace');A.equal(await m.count(),0);
  const back=p.locator('#canal-actions [data-canal-action="skywalk"]');await back.press('Enter');await room();await state('live');
  if(!offline&&width===390){
   const init=require(join(current,'canal-route-model.js')).initial();
   await p.goto(url+'/qa');
   await p.evaluate(([k,early])=>localStorage.setItem(k,JSON.stringify({...early,room:'skywalk',visited:['terrace','skywalk']})),[K,init]);
   await go();A.equal(await m.count(),0);A.equal(await h('sky-compare').count(),0);
  }
  A.deepEqual(errors,[]);A.deepEqual(fail,[]);
  results.push({engine:E,width,offline,paintedTap,target,amendedArtVisible:true,comparesPreviousAndCurrent:true,noWorldChangesDuringPreview:true,recordsOnlyRealObservation:true,actorAndLabelClear:true,reloadAndReturn:true});await p.close();
 }
 writeFileSync(`proof/${E}-sky-mosaic-${offline?'offline':'http'}.json`,JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results));
 }finally{await b.close();serve.close();}
})().catch(e=>{console.error(e);process.exit(1)});
