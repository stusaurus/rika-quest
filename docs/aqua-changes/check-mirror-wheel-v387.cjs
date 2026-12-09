const A=require('node:assert/strict'),{join}=require('node:path'),{readFileSync:read,writeFileSync:write}=require('node:fs'),{createServer}=require('node:http'),{pathToFileURL}=require('node:url');
const [base,candidate,fixture,proof]=process.argv.slice(2),eng=process.env.ENGINE||'chromium',PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const stateKey='rika-quest.aqua.balance-basin.v1';
const input=JSON.parse(read(fixture));const prefix=Object.fromEntries(Object.entries(input).filter(([k])=>k==='rika-quest.aqua.ultra7.v1'||k==='rika-quest.aqua.canal-city.v1'));
A.equal(Object.keys(prefix).length,2);
let target=base;
const server=createServer((req,res)=>{
 const n=new URL(req.url,'http://127.0.0.1').pathname.slice(1);
 const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'};
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(n))return res.writeHead(404).end();
 try{const data=read(join(target,n));res.writeHead(200,{'Content-Type':mime[n.split('.').pop()],'Cache-Control':'no-store'}).end(data);}catch{res.writeHead(404).end();}
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await PW[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
const rows=[];
try{
 for(const [width,offline] of (process.env.MODE==='file'?[[834,true]]:process.env.MODE==='http'?[[320,false],[390,false],[1440,false]]:[[320,false],[390,false],[1440,false],[834,true]])){
  const ctx=await browser.newContext({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'}),p=await ctx.newPage();
  try{
   p.setDefaultTimeout(16000);const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.url());});
   if(!offline){
    target=candidate;await p.goto('http://127.0.0.1:'+server.address().port+'/basin.html',{waitUntil:'domcontentloaded'});
    await p.locator('#closed').waitFor();A.equal(await p.locator('#mechanism').isVisible(),false);
   }
   await p.addInitScript(q=>{for(const [k,v] of Object.entries(q))if(!localStorage.getItem(k))localStorage.setItem(k,v);},prefix);
   const e=id=>p.locator('#'+id),flag=(name,value)=>p.waitForFunction(([n,v])=>document.documentElement.dataset[n]===v,[name,value]);
   const ready=()=>e('mechanism').waitFor(),start=()=>p.goto(offline?pathToFileURL(join(candidate,'basin.html')).href:'http://127.0.0.1:'+server.address().port+'/basin.html',{waitUntil:'domcontentloaded'});
   const state=()=>p.evaluate(k=>localStorage.getItem(k),stateKey);
   const draw=()=>e('wheelMetal').getAttribute('transform');
   const image=()=>e('wheelTap').evaluate(async n=>await Promise.all([...n.querySelectorAll('image')].map(async a=>{
    const i=new Image();i.src=a.href.baseVal;await i.decode();
    return {url:a.href.baseVal,pointer:a.getAttribute('pointer-events'),size:[i.naturalWidth,i.naturalHeight],rect:[a.x.baseVal.value,a.y.baseVal.value,a.width.baseVal.value,a.height.baseVal.value]};
   })));
   const cap=async label=>{
    if(width!==390)return;
    await p.mouse.move(1,1);await p.evaluate(()=>document.activeElement?.blur());
    const svg=e('basins');const roi=await svg.evaluate(s=>{
     const m=s.getScreenCTM(),r=s.getBoundingClientRect();
     return [[340,310],[452,418]].map(([x,y])=>{const q=new DOMPoint(x,y).matrixTransform(m);return [q.x-r.x,q.y-r.y];});
    });
    write(join(proof,eng+'-'+label+'.json'),JSON.stringify(roi));
    await svg.screenshot({path:join(proof,eng+'-'+label+'.png'),animations:'disabled'});
   };
   const touch=async ()=>{
    await e('basins').scrollIntoViewIfNeeded();
    const hit=await e('wheelTap').evaluate(n=>{
     const m=n.ownerSVGElement.getScreenCTM(),q=new DOMPoint(395,367).matrixTransform(m),rect=n.querySelector('rect').getBoundingClientRect();
     return {x:q.x,y:q.y,w:rect.width,h:rect.height,id:document.elementFromPoint(q.x,q.y)?.closest('[role=button]')?.id};
    });
    A.equal(hit.id,'wheelTap');A.ok(hit.w>=44&&hit.h>=44);
    await p.touchscreen.tap(hit.x,hit.y);
    return [Math.round(hit.w),Math.round(hit.h)];
   };
   target=base;await start();await ready();await flag('waterLevel','right-high');
   A.equal(await draw(),'rotate(0 395 367)');
   const oldArt=await image(),newName=as=>as.every(x=>x.url.endsWith('v387.webp'));
   if(!offline){
    A.ok(!newName(oldArt));await cap('old-closed');
    await e('check').tap();A.equal(JSON.parse(await state()).solved,false);A.equal(await e('litCore').getAttribute('opacity'),'0');
    await touch();await flag('basinCurrent','left');await flag('waterLevel','equal');
    A.equal(await draw(),'rotate(34 395 367)');await e('check').tap();await flag('basinSolved','true');
    await p.reload();await ready();await flag('basinSolved','true');await cap('old-open');
    const before=await state();A.equal(JSON.parse(before).seen,'joined');
    target=candidate;await p.reload();await ready();await flag('basinSolved','true');A.equal(await state(),before);
    A.equal(await e('wheelTap').getAttribute('aria-disabled'),'true');await cap('new-open');
    await e('reset').tap();await flag('waterLevel','right-high');await p.reload();await ready();await cap('new-closed');
    const ne=await image();A.ok(newName(ne));const same=a=>a.map(({url,...more})=>more);A.deepEqual(same(ne),same(oldArt));
   }else A.ok(newName(oldArt));
   const art=await image();A.deepEqual(art.map(a=>a.size),[[270,198],[234,234]]);A.deepEqual(art.map(a=>a.rect),[[350,334,90,66],[356,328,78,78]]);A.ok(art.every(a=>a.pointer==='none'));
   await e('check').tap();A.equal(JSON.parse(await state()).solved,false);
   const hit=await touch();await flag('basinCurrent','left');
   A.equal(await draw(),'rotate(34 395 367)');await flag('waterLevel','equal');
   A.equal(await e('flow').getAttribute('opacity'),'0');await e('check').tap();await flag('basinSolved','true');
   const first=await state();A.equal(JSON.parse(first).solved,true);
   // Browser file:// storage is provider-dependent, so offline verifies
   // the downloadable play path, while normal same-origin reload is asserted above.
   if(!offline){await p.reload();await ready();await flag('basinSolved','true');A.equal(await state(),first);}
   A.equal(await e('litCore').getAttribute('opacity'),'1');A.equal(await e('wheelTap').getAttribute('aria-disabled'),'true');
   await e('reset').tap();await flag('waterLevel','right-high');A.equal(await draw(),'rotate(0 395 367)');
   await e('left').tap();await e('left').tap();await flag('waterLevel','left-high');
   await e('wheelTap').focus();await e('wheelTap').press('Space');
   await flag('basinCurrent','right');await flag('waterLevel','equal');A.equal(await draw(),'rotate(34 395 367)');
   await e('check').tap();await flag('basinSolved','true');A.equal(JSON.parse(await state()).seen,'joined');
   await e('reset').tap();await e('left').tap();await flag('waterLevel','equal');await e('check').tap();await flag('basinSolved','true');A.equal(JSON.parse(await state()).seen,'manual');
   A.equal(await e('wheelMetal').getAttribute('transform'),'rotate(0 395 367)');
   A.ok(await e('solved').locator('[href="starlight.html"]').isVisible());A.ok(await e('solved').locator('[href="canal.html"]').isVisible());
   A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);
   const row={engine:eng,width,offline,hit,exactRotationAndArt:true,workingOldSave:!offline,startsLockedWithoutPriorPlay:!offline,failedCompare:true,flowsBothWays:true,manual:true,reset:true,sameOriginReload:!offline,onwardLinks:true};
   rows.push(row);console.log(JSON.stringify(row));
  }finally{await ctx.close();}
 }
 write(join(proof,eng+'-mirror-test.json'),JSON.stringify(rows,null,2));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
