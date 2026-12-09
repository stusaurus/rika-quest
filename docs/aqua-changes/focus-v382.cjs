const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createServer}=require('node:http'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),K='rika-quest.aqua.starlight-garden.v1';
const types={html:'text/html; charset=utf-8',js:'application/javascript',webp:'image/webp',css:'text/css'};
const fixture=JSON.parse(fs.readFileSync('prerequisite-fixture.json'));A.ok(!Object.hasOwn(fixture,K));
const server=createServer((req,res)=>{
 const m=req.url.match(/^\/(old|new)\/((?:assets\/)?[a-z0-9._-]+)$/i);
 if(!m)return res.writeHead(404).end();const p=path.join(m[1]==='old'?'old/candidate':'candidate',m[2]);const t=types[p.split('.').pop()];
 if(!t||!fs.existsSync(p))return res.writeHead(404).end();res.writeHead(200,{'content-type':t}).end(fs.readFileSync(p));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const report=[];fs.mkdirSync('proof',{recursive:true});
 try{for(const engine of process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit']){
 const b=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});try{
 for(const width of [320,390,834])for(const variant of width===320?['new']:['old','new']){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
  try{
   p.setDefaultTimeout(14000);const errors=[],broken=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))broken.push(r.url())});
   await p.addInitScript(f=>{if(localStorage.getItem('roof382QA'))return;for(const [k,v] of Object.entries(f))localStorage.setItem(k,v);localStorage.setItem('roof382QA','1');},fixture);
   if(process.env.OFFLINE){if(engine==='chromium')await p.context().setOffline(true);else await p.route(/^https?:\/\//,r=>r.abort());}
   const root=process.env.OFFLINE?pathToFileURL(path.resolve(variant==='old'?'old/candidate':'candidate','starlight.html')).href:'http://127.0.0.1:'+server.address().port+'/'+variant+'/starlight.html';
   await p.goto(root,{waitUntil:'domcontentloaded'});
   const e=id=>p.locator('#'+id),scene=e('star-scene'),flag=(n,v)=>p.waitForFunction(([n,v])=>document.documentElement.dataset[n]===v,[n,String(v)]);
   await e('observatory').waitFor();await flag('starValves','00');
   const opacity=()=>e('star-light').getAttribute('opacity'),state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K);
   const hit=async (x,y)=>{await scene.scrollIntoViewIfNeeded();return scene.evaluate((s,[x,y])=>{const q=s.createSVGPoint();q.x=x;q.y=y;const a=q.matrixTransform(s.getScreenCTM());return [a.x,a.y,document.elementFromPoint(a.x,a.y)?.closest('[role=button]')?.id||null]},[x,y]);};
   const dims=await scene.evaluate(async s=>Promise.all(['star-signal-casing','star-signal-lit'].map(async q=>{const el=s.querySelector('#'+q),x=new Image();x.src=el.href.baseVal;await x.decode();return [x.naturalWidth,x.naturalHeight,el.getAttribute('pointer-events')] })));
   A.deepEqual(dims,[[340,480,'none'],[340,480,'none']]);A.equal((await hit(380,64))[2],null);
   const ready=await state();A.deepEqual(ready.water,[4,1,3]);A.equal(ready.solved,false);
   const print=async what=>{
    if(width===320||process.env.NO_SHOTS)return;
    const hidden=await p.addStyleTag({content:'#star-scene text{visibility:hidden!important}'});
    await scene.evaluate(s=>s.scrollIntoView({block:'center',behavior:'instant'}));await p.evaluate(()=>document.activeElement?.blur());
    const base='proof/'+engine+'-'+width+'-'+variant+'-'+what;await scene.screenshot({path:base+'.png',animations:'disabled'});
    const box=await scene.boundingBox();
    const crop=await scene.evaluate((s,b)=>{const pt=s.createSVGPoint();return [[342,0],[418,100]].map(([x,y])=>{pt.x=x;pt.y=y;const q=pt.matrixTransform(s.getScreenCTM());return [q.x-b.x,q.y-b.y]})},box);
    fs.writeFileSync(base+'.json',JSON.stringify(crop));await hidden.evaluate(n=>n.remove());
   };
   // Checking too early and tapping the lamp body are deliberately different from moving a wheel.
   const l=await hit(380,64);await p.touchscreen.tap(l[0],l[1]);A.equal(await opacity(),'0');
   await e('star-check').tap();A.equal(await opacity(),'0');A.match(await e('note').textContent(),/まだ水面/);
   A.equal(await e('star-glasshouse').isVisible(),false);await print('dark');
   const q=await hit(235,365),right=await hit(525,365);A.equal(q[2],'star-wheel-left');A.equal(right[2],'star-wheel-right');
   const bounds=await e('star-wheel-left').locator('rect').boundingBox();A.ok(bounds.width>=47&&bounds.height>=47);
   await p.touchscreen.tap(q[0],q[1]);await flag('starValves','10');
   await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).water.join(',')==='2,3,3',K);
   await p.reload({waitUntil:'domcontentloaded'});await flag('starValves','10');A.deepEqual((await state()).water,[2,3,3]);A.equal(await opacity(),'0');
   await e('star-wheel-right').press('Enter');await flag('starAligned','true');A.deepEqual((await state()).water,[2,4,2]);A.equal(await opacity(),'0');
   await p.waitForFunction(()=>[...document.querySelectorAll('[id^="star-flow-"]')].every(n=>n.getAttribute('opacity')==='0'));
   await e('star-check').tap();await flag('starSolved','true');A.equal(await opacity(),'1');A.equal(await e('star-glasshouse').isVisible(),true);await print('lit');
   await p.reload({waitUntil:'domcontentloaded'});await flag('starSolved','true');A.equal(await opacity(),'1');
   await e('star-glasshouse').press('Enter');await p.waitForURL('**/glasshouse.html');await e('glass-game').waitFor();
   await p.goBack({waitUntil:'domcontentloaded'});await flag('starSolved','true');await e('star-reset').tap();await flag('starValves','00');A.equal(await opacity(),'0');
   A.deepEqual((await state()).water,[4,1,3]);A.deepEqual(errors,[]);A.deepEqual(broken,[]);A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(variant==='new'){const q={engine,width,mode:process.env.OFFLINE?'file':'http',originalAssets:dims,guardFromPriorGameplayFixtureOnly:true,darkOnInvalid:true,wheelsTouchAndKeyboard:true,balancedWater:[2,4,2],confirmLit:true,solvedReload:true,greenhouseRoute:true,resetRestoresDark:true};report.push(q);console.log(JSON.stringify(q));}
  }finally{await p.close();}
 }
 }finally{await b.close();}
 }
 }finally{server.close();}
 fs.writeFileSync('proof/focus-'+(process.env.ENGINE||'both')+(process.env.OFFLINE?'-offline':'')+'.json',JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
