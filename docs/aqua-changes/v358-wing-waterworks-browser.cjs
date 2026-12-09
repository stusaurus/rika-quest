const A=require('node:assert/strict'),fs=require('node:fs'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const {createServer}=require('node:http'),pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const root=process.argv[2],out=process.env.ULTRA_SHOTS,engine=process.env.ENGINE||'chromium';
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',webp:'image/webp'};
const server=createServer((req,res)=>{
 const x=new URL(req.url,'http://localhost').pathname.slice(1);
 if(!/^(?:assets\/)?[a-z0-9-]+\.(html|js|css|webp)$/.test(x))return res.writeHead(404).end();
 try{res.writeHead(200,{'Content-Type':mime[x.split('.').at(-1)]}).end(fs.readFileSync(join(root,x)));}catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY}:{});
 try{for(const width of [320,390,834]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},reducedMotion:'reduce',hasTouch:true});
  const errors=[],bad=[],network=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))bad.push(r.url());});
  p.on('requestfailed',r=>{const m=r.failure()?.errorText;if(!['net::ERR_ABORTED','Cancelled','Load request cancelled'].includes(m))bad.push(r.url()+' '+m);});
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))network.push(r.url());});
  p.setDefaultTimeout(8500);
  const f=k=>p.locator(k),hit=k=>f('#wing-hits [data-choice="'+k+'"]'),keys=k=>f('#wing-actions [data-choice="'+k+'"]');
  const wing=process.env.OFFLINE==='1'?pathToFileURL(join(root,'wing.html')).href:'http://127.0.0.1:'+server.address().port+'/wing.html';
  const room=x=>p.waitForFunction(n=>document.documentElement.dataset.wingRoom===n,x);
  const K='rika-quest.aqua.wing.v1';
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K);
  const until=(key,expected)=>p.waitForFunction(([k,w,v])=>{let q=JSON.parse(localStorage.getItem(k));return w.split('.').reduce((a,b)=>a?.[b],q)===v;},[K,key,expected]);
  const tap=async k=>{const h=hit(k);const can=await h.evaluate(el=>{let r=el.getBoundingClientRect();const q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.width>=44&&r.height>=44&&q?.closest('button')===el;});A.ok(can,k+' should be touchable at its painted target');await h.tap();};
  const go=async(k,n=k)=>{await tap(k);await room(n);};
  const take=async n=>{if(out)await f('.wing-world').screenshot({path:join(out,engine+'-'+width+'-'+n+'.png'),animations:'disabled'});};
  await p.goto(wing);await room('junction');A.equal(await hit('archive').isDisabled(),true);await take('junction');
  await go('sluice');
  A.equal(await f('#workshop-reservoir-visible-water').getAttribute('data-supply'),'8');
  A.equal(await f('#workshop-tray-visible-water').count(),0);
  const fit=await p.evaluate(()=>{
   const a=document.querySelector('#wing-hits [data-choice=outlet] span').getBoundingClientRect(),b=document.querySelector('#wing-hits [data-choice=align] span').getBoundingClientRect();
   const overlay=document.querySelector('#workshop-reservoir-reflected-light');
   const V=document.querySelector('#wing-scene');const box=V.getBoundingClientRect(),which=(x,y)=>document.elementFromPoint(box.x+box.width*x/960,box.y+box.height*y/422)?.closest('button')?.dataset.choice;
   return {chipSpace:b.left-a.right, wheel:which(453,265),chute:which(670,260),water:overlay.getAttribute('pointer-events')};
  });
  A.ok(fit.chipSpace>=0,JSON.stringify(fit));A.equal(fit.wheel,'outlet');A.equal(fit.chute,'align');A.equal(fit.water,'none');await take('fresh');
  // Send water into the catch tray, not the gate.
  await tap('outlet');await until('spill',1);A.equal((await state()).pool,0);A.equal(await f('#workshop-tray-visible-water').getAttribute('data-spill'),'1');
  await take('wrong-tray');await tap('outlet');await until('running',false);
  await keys('refill').press('Enter');await until('spill',0);A.equal(await f('#workshop-tray-visible-water').count(),0);
  // Aligned with the vent still shut: a short delivery drains back; the gate remains locked.
  await tap('align');await until('aligned',true);await tap('outlet');await until('pool',1);await until('pool',0);
  A.equal((await state()).unlocked,false);A.equal(await f('#workshop-reservoir-visible-water').getAttribute('data-supply'),'7');
  await tap('outlet');await until('running',false);
  await p.reload();await room('sluice');A.equal((await state()).aligned,true);A.equal((await state()).supply,7);
  await keys('refill').press('Enter');await until('supply',8);
  await go('junction');await go('tower');await tap('air');await until('air',true);
  await go('junction');await go('sluice');await tap('outlet');await until('unlocked',true);
  A.equal((await state()).pool,6);A.equal(await f('#workshop-tray-visible-water').count(),0);await take('solved');
  await go('junction');await go('archive');await tap('study');await until('found',true);
  await go('bridge');await go('dock');
  await tap('ferry-vent');await until('ferry.vent',true);await tap('ferry-pump');await until('ferry.spilled',true);
  A.equal(await hit('ferry-cross').isDisabled(),true);
  await tap('ferry-vent');await until('ferry.vent',false);await tap('ferry-pump');await until('ferry.air',1);
  await tap('ferry-pump');await until('ferry.air',2);await tap('ferry-cross');await until('bank','far');
  await tap('ferry-read');await until('ferry.logged',true);await go('lookout');
  await tap('mirror-valve');await until('mirror.still',3);await tap('mirror-read');await until('mirror.seen',true);
  await go('tunnel');A.equal(await hit('lock-slide').isDisabled(),true);await tap('lock-valve');await until('lock.left',5);
  await tap('lock-slide');await until('lock.opened',true);await go('archive');
  await p.reload();await room('archive');A.equal((await state()).visits.length,8);A.equal((await state()).lock.opened,true);
  await f('#wing-clear').click();await f('#wing-confirm [value=cancel]').click();await room('archive');A.equal((await state()).visits.length,8);
  await f('#wing-clear').click();await f('#wing-confirm [value=reset]').click();await room('junction');A.deepEqual((await state()).visits,['junction']);
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  A.deepEqual(errors,[]);A.deepEqual(bad,[]);A.deepEqual(network,[]);
  console.log(engine,width,process.env.OFFLINE==='1'?'offline':'http','non-overlapping chips, original touch/keyboard hits, 2 physical failure paths, all 8 rooms via inputs, reload and both reset outcomes');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
