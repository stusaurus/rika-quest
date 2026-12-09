const A=require('node:assert/strict'),{createServer}=require('node:http'),{readFileSync,writeFileSync}=require('node:fs'),{join}=require('node:path');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const [old,newer,originSave]=process.argv.slice(2),K='rika-quest.aqua.canal-city.v1';
const eng=process.env.ENGINE||'chromium', widths=(process.env.V391_WIDTHS||'320,390,834,1440').split(',').map(Number);
const raw=JSON.parse(readFileSync(originSave));const oldCity=JSON.parse(raw[K]);A.equal(oldCity.lift.latched,true);A.ok(oldCity.visited.includes('lift-yard'));
const lift={tray:4,left:0,right:0,stone:'rack',latched:false}, clock={setting:'narrow',beat:0,source:30,cup:0,gate:false,previous:null};
raw[K]=JSON.stringify({...oldCity,room:'lift-yard',visited:oldCity.visited.filter(k=>k!=='clock-court'),lift,clock,skyNotes:[]});
const type={html:'text/html',css:'text/css',js:'text/javascript',webp:'image/webp'};
let root=old;
const servers=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname.slice(1)||'canal.html';
 if(path==='seed'){res.writeHead(200,{'content-type':'text/html'});return res.end('<title>Local fixture</title>');}
 if(!/^(assets\/)?[a-z0-9-]+\.(html|js|css|webp)$/.test(path)){res.writeHead(404);return res.end();}
 try{const body=readFileSync(join(root,path));res.writeHead(200,{'Content-Type':type[path.split('.').at(-1)],'cache-control':'no-store'});res.end(body);}
 catch{res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>servers.listen(0,'127.0.0.1',r));
 const site='http://127.0.0.1:'+servers.address().port;
 const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 const out=[];
 try{for(const width of widths){
  const p=await b.newPage({viewport:{width,height:width===834?1112:900},hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(24000);const errors=[],miss=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))miss.push(r.url());});
  const btn=k=>p.locator('#canal-actions [data-canal-action="'+k+'"]');
  const hot=k=>p.locator('#canal-hits [data-canal-action="'+k+'"]');
  const art=p.locator('#canal-lift-latch-paint391'), scene=p.locator('#canal-window'), svg=p.locator('#canal-svg');
  const log=()=>p.evaluate(k=>localStorage.getItem(k),K);
  const all=()=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
  const go=async()=>{await p.goto(site+'/canal.html');await p.waitForFunction(()=>document.documentElement.dataset.canalRoom==='lift-yard');};
  const load=async text=>{await p.goto(site+'/seed'); await p.evaluate(([values,k,text])=>{for(const [r,v] of Object.entries(values))localStorage.setItem(r,v);if(text)localStorage.setItem(k,text);},[raw,K,text]);await go();};
  const action=async k=>{A.equal(await btn(k).isEnabled(),true,k);await btn(k).press('Enter');};
  const check=async state=>{A.equal(await art.getAttribute('data-latch-position'),state);A.equal(await art.getAttribute('pointer-events'),'none');A.equal(await art.getAttribute('aria-hidden'),'true'); await art.evaluate(async a=>Promise.all([...a.querySelectorAll('image')].map(async e=>{const i=new Image(); i.src=e.href.baseVal;await i.decode(); if(i.naturalWidth<100)throw Error('asset is blank');}))); };
  const shot=async (mode,state)=>{
   await scene.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   await p.evaluate(()=>document.fonts.ready);
   if(width===390&&process.env.V391_NO_SHOTS!=='1'){
    if(mode==='new'&&state==='ready')await p.screenshot({path:'proof/'+eng+'-new-full-ready.png',animations:'disabled'});
    await p.mouse.move(4,4);
    const fixed=await p.addStyleTag({content:'#canal-actor{left:21% !important} .canal-hit:focus-visible{outline:none}'});
    await p.evaluate(()=>document.activeElement?.blur());
    await scene.screenshot({path:'proof/'+eng+'-'+mode+'-'+state+'.png',animations:'disabled'});
    const noUI=await p.addStyleTag({content:'#canal-hits,#canal-actor{visibility:hidden !important}'});
    await scene.screenshot({path:'proof/'+eng+'-'+mode+'-'+state+'-art.png',animations:'disabled'});
    await noUI.evaluate(n=>n.remove());
    await fixed.evaluate(n=>n.remove());
   }
  };
  root=old;await load();const blank=await log();
  A.deepEqual(JSON.parse(blank).lift,lift);A.equal(await btn('lift-latch').isEnabled(),false);
  await shot('old','waiting');
  await action('lift-stone-left');await action('lift-water-left');A.equal(await btn('lift-latch').isEnabled(),true);const ready=await log();
  await shot('old','ready');await action('lift-latch');const caught=await log();await shot('old','caught');const provenance=await all();
  root=newer;await go();A.deepEqual(await all(),provenance);A.equal(await log(),caught);await check('caught');await shot('new','caught');
  await load(blank);A.equal(await log(),blank);await check('waiting');await shot('new','waiting');
  A.equal(await btn('lift-latch').isEnabled(),false);
  await action('lift-stone-right');await action('lift-water-right');
  A.equal(await btn('lift-latch').isEnabled(),false);await check('waiting');
  const low=JSON.parse(await log()).lift;A.deepEqual(low,{tray:3,left:0,right:1,stone:'right',latched:false});
  await action('lift-stone-right');await action('lift-return');A.equal(await log(),blank);
  await action('lift-stone-left');await action('lift-water-left');A.equal(await log(),ready);
  await check('ready');await shot('new','ready');
  await svg.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  const hit=await svg.evaluate(e=>{const p=e.createSVGPoint();p.x=541;p.y=106;const k=p.matrixTransform(e.getScreenCTM());return {x:k.x,y:k.y,belongs:document.elementFromPoint(k.x,k.y)?.closest('[data-canal-action]')?.dataset.canalAction}});
  const box=await hot('lift-latch').boundingBox();A.ok(box.width>=44&&box.height>=44);A.equal(hit.belongs,'lift-latch');
  await p.touchscreen.tap(hit.x,hit.y);await check('caught');A.equal(await log(),caught);
  await p.reload();await check('caught');A.equal(await log(),caught);A.equal(await btn('clock-court').isEnabled(),true);
  await hot('clock-court').tap();await p.waitForFunction(()=>document.documentElement.dataset.canalRoom==='clock-court');A.equal(await art.count(),0);
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  const rest=await all(); for(const key of Object.keys(provenance)) if(key!==K) A.equal(rest[key],provenance[key],key);
  A.deepEqual(errors,[]);A.deepEqual(miss,[]);out.push({eng,width,tap:[hit.x,hit.y],target:[box.width,box.height],oldSaveBytes:caught.length,checks:['waiting/incorrect weight stays locked','registered original bracket + pivot','painted grip touch','same-origin state unchanged before/after','caught reload','clock-court exit']});await p.close();
 }
 writeFileSync('proof/'+eng+'-target.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out));
 }finally{await b.close();servers.close();}
})().catch(e=>{console.error(e);process.exit(1)});
