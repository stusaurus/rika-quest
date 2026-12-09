const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createServer}=require('node:http'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'), K='rika-quest.aqua.icewing.v1',root=process.env.OFFLINE?'offline':'candidate';
const fixture=JSON.parse(fs.readFileSync('ice-prerequisite.json'));A.ok(Object.keys(fixture).length>=5&&!Object.hasOwn(fixture,K));
const live=process.env.LIVE_BASE;let swapped=false;
const types={html:'text/html; charset=utf-8',js:'application/javascript',webp:'image/webp',css:'text/css'};
const server=createServer((req,res)=>{
 const m=new URL(req.url,'http://127.0.0.1').pathname.match(/^\/(old|new|swap)\/((?:assets\/)?[a-z0-9._-]+)$/i);
 if(!m)return res.writeHead(404).end();const p=path.join(m[1]==='old'?'old/candidate':m[1]==='swap'&&!swapped?live:root,m[2]);const t=types[p.split('.').pop()];
 if(!t||!fs.existsSync(p))return res.writeHead(404).end();res.writeHead(200,{'content-type':t,'cache-control':'no-store'}).end(fs.readFileSync(p));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{for(const engine of process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit']){
 const b=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 try{for(const width of process.env.MIGRATE?[390]:[320,390,834])for(const which of process.env.MIGRATE?['swap']:width===320||process.env.OFFLINE?['new']:['old','new']){
  swapped=false;
  const p=await b.newPage({viewport:{width,height:width===834?1112:850},hasTouch:true,reducedMotion:'reduce'});
  try{
   p.setDefaultTimeout(22500);const errors=[],broken=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))broken.push(r.url())});
   await p.addInitScript(f=>{if(localStorage.getItem('ice383qa'))return;for(const[k,v]of Object.entries(f))localStorage.setItem(k,v);localStorage.setItem('ice383qa','1');},fixture);
   if(process.env.OFFLINE){if(engine==='chromium')await p.context().setOffline(true);else await p.route(/^https?:\/\//,r=>r.abort());}
   const url=process.env.OFFLINE?pathToFileURL(path.resolve(root,'icewing.html')).href:'http://127.0.0.1:'+server.address().port+'/'+which+'/icewing.html';
   await p.goto(url,{waitUntil:'domcontentloaded'});
   const e=id=>p.locator('#'+id),scene=e('ice-scene'),flag=(n,v)=>p.waitForFunction(([n,v])=>document.documentElement.dataset[n]===v,[n,String(v)]);
   const btn=a=>p.locator('[data-ice-action="'+a+'"]'),snap=()=>p.evaluate(()=>({...localStorage}));
   const arm=()=>e('ir-valve-arm').getAttribute('transform'),vis=id=>e(id).getAttribute('visibility');
   const src=()=>e('ir-thaw-selector-handle').getAttribute('href');
   const compute=async(x,y)=>{await scene.scrollIntoViewIfNeeded();return scene.evaluate((s,[x,y])=>{const q=s.createSVGPoint();q.x=x;q.y=y;const z=q.matrixTransform(s.getScreenCTM());return [z.x,z.y,document.elementFromPoint(z.x,z.y)?.closest('[data-ice-action]')?.dataset.iceAction??null];},[x,y]);};
   const marker=async(action,x,y)=>{const h=await compute(x,y);A.equal(h[2],action);await p.touchscreen.tap(h[0],h[1]);};
   const touch=async id=>{if(id==='ir-ahead'){await e(id).press('Enter');return;}await e(id).tap();};
   const screenshot=async state=>{
    if(width===320||process.env.OFFLINE||process.env.MIGRATE)return;
    await p.waitForFunction(()=>!document.querySelector('#ice-thaw').classList.contains('flowing'));
    const tag=await p.addStyleTag({content:'#ice-scene text,.ice-hit span{visibility:hidden!important}'});
    await scene.evaluate(s=>s.scrollIntoView({block:'center',behavior:'instant'}));
    await p.evaluate(()=>document.activeElement?.blur());
    const stem='proof/'+engine+'-'+width+'-'+which+'-'+state;
    await scene.screenshot({path:stem+'.png',animations:'disabled'});
    const box=await scene.boundingBox();
    const crop=await scene.evaluate((s,b)=>{const pt=s.createSVGPoint();return [[323,204],[399,288]].map(([x,y])=>{pt.x=x;pt.y=y;const q=pt.matrixTransform(s.getScreenCTM());return [q.x-b.x,q.y-b.y]})},box);
    fs.writeFileSync(stem+'.json',JSON.stringify(crop));await tag.evaluate(n=>n.remove());
   };
   await e('ice-game').waitFor();await flag('iceRoom','cold');
   const state=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K);A.equal(state.room,'cold');A.equal(state.phase,'water');A.equal(state.thaw,0);
   await btn('freeze').tap();await flag('icePhase','ice');await btn('melt').press('Enter');await flag('icePhase','water');
   await btn('freeze').tap();await flag('icePhase','ice');await touch('ir-ahead');await flag('iceRoom','bridge');
   for(const id of ['ir-release','ir-lift','ir-cross','ir-thaw-ahead'])await touch(id);
   await flag('iceRoom','thaw');await flag('icePipe','none');
   if(which==='new'){
    const details=await scene.evaluate(async s=>Promise.all(['ir-thaw-painted-valve','ir-thaw-selector-handle'].map(async id=>{const el=s.querySelector('#'+id),i=new Image();i.src=el.href.baseVal;await i.decode();return [i.naturalWidth,i.naturalHeight];})));
    A.deepEqual(details,[[380,380],[290,358]]);
   }
   const p0=await compute(360,248);A.equal(p0[2],null);await p.touchscreen.tap(p0[0],p0[1]);await flag('icePipe','none');
   await touch('ir-thaw-flow');await flag('iceThaw',0);A.match(await e('ice-note').textContent(),/つながっていない/);
   A.equal(await arm(),'');await screenshot('neutral');
   const B=await btn('thaw-cold').boundingBox();A.ok(B.width>=44&&B.height>=44);
   await marker('thaw-cold',153,253);await flag('icePipe','cold');A.equal(await arm(),'rotate(-55 360 248)');
   A.equal(await vis('ir-cold-flow'),'visible');A.equal(await vis('ir-warm-flow'),'hidden');
   await touch('ir-thaw-flow');await flag('iceThaw',0);A.match(await e('ice-note').textContent(),/目立つ変化はない/);await screenshot('cold');
   await btn('thaw-warm').press('Enter');await flag('icePipe','warm');A.equal(await arm(),'rotate(55 360 248)');
   A.equal(await vis('ir-cold-flow'),'hidden');A.equal(await vis('ir-warm-flow'),'visible');
   await touch('ir-thaw-flow');await flag('iceThaw',1);A.equal(await vis('ir-thaw-light'),'hidden');
   await screenshot('warm-drop');
   const active=await snap();
   if(which==='swap'){A.match(await src(),/painted-v1/);swapped=true;}
   await p.reload({waitUntil:'domcontentloaded'});await flag('iceThaw',1);A.deepEqual(await snap(),active);A.equal(await arm(),'rotate(55 360 248)');
   if(which==='swap')A.match(await src(),/original-v383/);
   await touch('ir-thaw-flow');await flag('iceThaw',2);A.equal(await vis('ir-thaw-light'),'visible');A.ok(await btn('falls-ahead').isVisible());
   await screenshot('open');await btn('falls-ahead').tap();await flag('iceRoom','falls');
   await touch('ir-reset');await flag('iceRoom','cold');await flag('icePipe','none');
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));A.deepEqual(errors,[]);A.deepEqual(broken,[]);
   if(which!=='old')console.log(JSON.stringify({engine,width,mode:process.env.MIGRATE?'same-origin-owner-upgrade':process.env.OFFLINE?'offline-exact-zip':'loopback',priorPrerequisitesOnly:true,startedAtRealColdEntrance:true,neutralNotAControl:true,actualColdTouch:true,actualWarmKeyboard:true,rotationAndFlows:true,coldNoMelt:true,warmTwiceClears:true,wholeSaveUnaffectedOnReload:true,goFall:true,reset:true}));
  }finally{await p.close();}
 }
 }finally{await b.close();}
 }}finally{server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
