const A=require('node:assert/strict'),{join}=require('node:path'),{readFileSync:read,writeFileSync:write}=require('node:fs'),{createServer}=require('node:http');
const [base,candidate,proof]=process.argv.slice(2),eng=process.env.ENGINE||'chromium',P=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
let active=base;
const server=createServer((req,res)=>{
 const route=new URL(req.url,'http://127.0.0.1').pathname.slice(1);
 const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'};
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(route))return res.writeHead(404).end();
 try{const b=read(join(active,route));res.writeHead(200,{'Content-Type':mime[route.split('.').pop()],'Cache-Control':'no-store'}).end(b);}catch{res.writeHead(404).end();}
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await P[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
const rows=[];
try{
for(const width of (process.env.WIDTHS||'320,390,1440').split(',').map(Number)){
 const c=await browser.newContext({viewport:{width,height:width===1440?960:844},hasTouch:true,reducedMotion:'reduce'});
 const p=await c.newPage();p.setDefaultTimeout(22000);const errors=[];
 p.on('pageerror',err=>errors.push(err.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.url());});
 const e=id=>p.locator('#'+id),goto=()=>p.goto('http://127.0.0.1:'+server.address().port+'/reservoir.html');
 const state=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('rika-quest.')).sort()));
 const ready=()=>p.waitForFunction(()=>document.querySelector('#reservoir')?.dataset.ready==='true');
 const decode=async()=>await p.evaluate(async()=>await Promise.all(['upperVentCastingPaint5','upperVentStopperPaint5'].map(async id=>{
  const n=document.getElementById(id),i=new Image();i.src=n.href.baseVal;await i.decode();
  return {dimensions:[i.naturalWidth,i.naturalHeight],location:[n.x.baseVal.value,n.y.baseVal.value,n.width.baseVal.value,n.height.baseVal.value],source:n.href.baseVal,pointer:n.getAttribute('pointer-events')};
 })));
 const picture=async(s)=>{
  if(width!==390)return;
  await p.mouse.move(1,1);
  await p.evaluate(()=>document.activeElement?.blur());
  await e('reservoir').scrollIntoViewIfNeeded();
  const bounds=await p.evaluate(()=>{const scene=document.querySelector('#reservoir'),r=scene.getBoundingClientRect(),m=scene.getScreenCTM();
    return [[381,22],[469,146]].map(([x,y])=>{const q=new DOMPoint(x,y).matrixTransform(m);return [q.x-r.x,q.y-r.y];});});
  write(join(proof,eng+'-'+s+'.json'),JSON.stringify(bounds));
  await e('reservoir').screenshot({path:join(proof,eng+'-'+s+'.png'),animations:'disabled'});
 };
 const upperHit=async()=>{
  await e('reservoir').scrollIntoViewIfNeeded();
  const coord=await e('ventHigh5').evaluate(el=>{
    const m=el.ownerSVGElement.getScreenCTM(),hit=el.querySelector('#ventHighHit365'),bounds=hit.getBoundingClientRect();
    const q=new DOMPoint(430,66).matrixTransform(m);
    return {x:q.x,y:q.y,hit:document.elementFromPoint(q.x,q.y)?.id,width:bounds.width,height:bounds.height};});
  A.equal(coord.hit,'ventHighHit365');A.ok(coord.width>=44&&coord.height>=44);
  await p.touchscreen.tap(coord.x,coord.y);return [Math.round(coord.width),Math.round(coord.height)];
 };
 active=base;await goto();await ready();const oldArt=await decode();await picture('old-closed');
 await upperHit();A.equal(await e('ventHigh5').getAttribute('aria-pressed'),'true');const before=await state();await p.reload();await ready();await picture('old-open');A.ok(Object.values(before).some(s=>s?.includes('high')));
 active=candidate;await p.reload();await ready();const newArt=await decode();A.deepEqual(await state(),before);
 A.ok(oldArt.every(a=>a.source.endsWith('v1.webp'))&&newArt.every(a=>a.source.endsWith('v386.webp')));
 const common=a=>a.map(({source, ...rest})=>rest);
 A.deepEqual(common(newArt),common(oldArt));A.deepEqual(newArt.map(a=>a.dimensions),[[195,249],[105,120]]);
 A.equal(await e('ventHigh5').getAttribute('aria-pressed'),'true');await picture('new-open');
 await e('ventHigh5').press('Enter');A.equal(await e('ventHigh5').getAttribute('aria-pressed'),'false');
 await p.reload();await ready();await p.evaluate(()=>document.activeElement?.blur());await picture('new-closed');
 await e('chute5').tap();await e('valve5').tap();
 await p.waitForFunction(()=>document.getElementById('note5').textContent.includes('とぎれた'),null,{polling:18,timeout:4900});
 A.equal(await e('reservoirWon').isVisible(),false);
 const hit=await upperHit();await e('reservoirWon').waitFor();await e('flowCompare5').waitFor();await p.reload();await ready();
 A.equal(await e('reservoirWon').isVisible(),true);A.equal(await e('gateExit5').getAttribute('href'),'mix.html');
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));A.deepEqual(errors,[]);
 const row={engine:eng,width,hit,preservedOldSave:true,decoded:true,keyboard:true,closedInterrupted:true,upperFlowSolved:true,reload:true,overflow:false};
 rows.push(row);console.log(JSON.stringify(row));await c.close();
}
write(join(proof,eng+'-flow.json'),JSON.stringify(rows,null,2));
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
