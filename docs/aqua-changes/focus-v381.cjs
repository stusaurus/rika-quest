const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createServer}=require('node:http'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),K='rika-quest.aqua.ultra6.v1';
const types={html:'text/html; charset=utf-8',js:'application/javascript',webp:'image/webp',css:'text/css'};
const server=createServer((req,res)=>{
 const m=req.url.match(/^\/(old|new)\/((?:assets\/)?[a-z0-9._-]+)$/i);
 if(!m)return res.writeHead(404).end();const p=path.join(m[1]==='old'?'old/candidate':'candidate',m[2]);const t=types[p.split('.').pop()];
 if(!t||!fs.existsSync(p))return res.writeHead(404).end();res.writeHead(200,{'content-type':t}).end(fs.readFileSync(p));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const report=[];
 fs.mkdirSync('proof',{recursive:true});
 try{for(const engine of process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit']){
  const b=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
  try{for(const width of [320,390,834])for(const variant of width===390||width===834?['old','new']:['new']){
   const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
   try{
    p.setDefaultTimeout(12000);const errors=[],broken=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))broken.push(r.url())});
    if(process.env.OFFLINE){if(engine==='chromium')await p.context().setOffline(true);else await p.route(/^https?:\/\//g,r=>r.abort());}
    const root=process.env.OFFLINE?pathToFileURL(path.resolve(variant==='old'?'old/candidate':'candidate','mix.html')).href:'http://127.0.0.1:'+server.address().port+'/'+variant+'/mix.html';
    await p.goto(root,{waitUntil:'domcontentloaded'});await p.locator('#mixroom[data-ready=true]').waitFor();
    const e=id=>p.locator('#'+id),scene=e('mixroom');
    const save=()=>p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));return s?[s.water,s.gold,s.escaped,s.drawn,s.splitSample,s.won]:null},K);
    const lever=()=>e('splitLever6').evaluate(n=>getComputedStyle(n).transform);
    const dims=await scene.evaluate(async s=>Promise.all(['splitSiphonPaint6','splitLever6',...(s.querySelector('#splitSeatPaint6')?['splitSeatPaint6']:[])].map(async id=>{const im=new Image();im.src=s.querySelector('#'+id).href.baseVal;await im.decode();return [im.naturalWidth,im.naturalHeight]})));
    A.equal(dims.length,variant==='old'?2:3);A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const prefix='proof/'+engine+'-'+width+'-'+variant;
    if(!process.env.NO_SHOTS&&(width===390||width===834)){
     const hidden=await p.addStyleTag({content:'#mixroom text,.mixActor{visibility:hidden!important}'});
     await scene.screenshot({path:prefix+'-scene.png',animations:'disabled'});
     const box=await scene.boundingBox(),crop=await scene.evaluate((s,b)=>{const pt=s.createSVGPoint();return [[663,318],[825,426]].map(([x,y])=>{pt.x=x;pt.y=y;const q=pt.matrixTransform(s.getScreenCTM());return [q.x-b.x,q.y-b.y]})},box);
     fs.writeFileSync(prefix+'-crop.json',JSON.stringify(crop));await hidden.evaluate(x=>x.remove());
    }
    if(variant==='old'){A.deepEqual(errors,[]);A.deepEqual(broken,[]);continue;}
    const project=async (x,y)=>{await scene.scrollIntoViewIfNeeded();return scene.evaluate((s,[x,y])=>{const z=s.createSVGPoint();z.x=x;z.y=y;const q=z.matrixTransform(s.getScreenCTM());return [q.x,q.y,document.elementFromPoint(q.x,q.y)?.closest('[role=button]')?.id]},[x,y])};
    const hit=await project(784,364);A.notEqual(hit[2],'splitTap6');A.equal(await e('splitTap6').getAttribute('aria-disabled'),'true');
    await p.touchscreen.tap(hit[0],hit[1]);A.equal(await lever(),'none');A.equal(await save(),null);A.ok(!(await e('splitStream6').isVisible()));
    await e('mixAssistToggle').click();await e('doseButton6').click();
    const click=id=>e(id).click();
    for(const source of ['water6','water6','gold6']){
     await click('cup6');await click('handle6');await click(source);await click('handle6');await click('cup6');await click('handle6');await click('handle6');
    }
    A.deepEqual(await save(),[4,2,0,6,null,false]);await click('inspect6');await e('overfillWitness6').waitFor();
    const q=await project(784,364);A.equal(q[2],'splitTap6');A.equal(await e('splitTap6').getAttribute('aria-disabled'),'false');
    await p.touchscreen.tap(q[0],q[1]);await p.waitForFunction(()=>!document.getElementById('splitStream6').hidden&&!document.getElementById('splitStream6').hasAttribute('hidden')&&getComputedStyle(document.getElementById('splitLever6')).transform!=='none');
    A.deepEqual(await save(),[2,1,3,6,{water:2,gold:1},false]);A.equal(await e('splitSample6').isVisible(),true);
    await p.waitForFunction(()=>document.getElementById('splitStream6').hasAttribute('hidden'));
    A.equal(await lever(),'none');
    if(width===390&&!process.env.NO_SHOTS)await scene.screenshot({path:prefix+'-split.png'});
    await e('splitTap6').press('Enter');await p.waitForFunction(()=>!document.getElementById('returnPour6').hasAttribute('hidden')&&getComputedStyle(document.getElementById('splitLever6')).transform!=='none');
    A.deepEqual(await save(),[4,2,0,6,null,false]);await p.waitForFunction(()=>document.getElementById('returnPour6').hasAttribute('hidden'));
    await e('splitTap6').press('Space');await p.waitForFunction(()=>!document.getElementById('splitSample6').hasAttribute('hidden'));
    await click('inspect6');await e('mixWon').waitFor();
    A.deepEqual(await save(),[2,1,3,6,{water:2,gold:1},true]);await p.reload({waitUntil:'domcontentloaded'});await e('mixWon').waitFor();
    A.deepEqual(await save(),[2,1,3,6,{water:2,gold:1},true]);
    A.deepEqual(errors,[]);A.deepEqual(broken,[]);
    const info={engine,width,art:dims,emptyTapDoesNotMove:true,realGripHit:q[2],measuredSplit:[4,2,2,1],returnByKeyboard:true,reloadWon:true,mode:process.env.OFFLINE?'offline':'http'};
    report.push(info);console.log(JSON.stringify(info));
   }finally{await p.close();}
  }}finally{await b.close();}
 }}finally{server.close();}
 fs.writeFileSync('proof/focus-'+(process.env.ENGINE||'both')+(process.env.OFFLINE?'-offline':'')+'.json',JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
