const {strict:A}=require('node:assert'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{readFileSync,writeFileSync}=require('node:fs'),{createServer}=require('node:http');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
function serve(root){
 const types={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',webp:'image/webp'};
 const s=createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname.slice(1);
  if(!/^(assets\/)?[a-z0-9-]+\.(html|css|js|webp)$/.test(name))return res.writeHead(404).end();
  try{res.writeHead(200,{'Content-Type':types[name.split('.').at(-1)]});res.end(readFileSync(join(root,name)));}catch{res.writeHead(404).end();}
 });return new Promise(r=>s.listen(0,'127.0.0.1',()=>r({s,base:'http://127.0.0.1:'+s.address().port+'/'})));
}
const story='rika-quest.aqua.ultra5.v1',eng=process.env.ENGINE||'chromium',proof=process.env.PROOF||'proof';
(async()=>{
const candidate=await serve(process.argv[2]),base=await serve(process.argv[3]),rows=[];
try{
 const browser=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 try{for(const width of [320,390,834]){
 const context=await browser.newContext({viewport:{width,height:width===834?1112:844},hasTouch:true}),p=await context.newPage(),errors=[];
 p.setDefaultTimeout(14000);p.on('pageerror',e=>errors.push(e.message));
 const L=id=>p.locator('#'+id),ready=()=>p.waitForFunction(()=>document.querySelector('#reservoir')?.dataset.ready==='true');
 const region=p.locator('#reservoir'),make=async(x,y)=>region.evaluate((s,[x,y])=>{const a=s.createSVGPoint();a.x=x;a.y=y;const b=a.matrixTransform(s.getScreenCTM());return [b.x,b.y];},[x,y]);
 const at=async(x,y,id)=>{const a=await make(x,y);const got=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('g[role=button]')?.id,a);A.equal(got,id,[x,y]);return a;};
 const tap=async(x,y,id)=>p.touchscreen.tap(...await at(x,y,id));
 const press=async(id,state)=>p.waitForFunction(([id,state])=>document.getElementById(id).getAttribute('aria-pressed')===String(state),[id,state]);
 const range=(id)=>L(id).locator('.largeTap').evaluate(n=>{const b=n.getBoundingClientRect();return {w:b.width,h:b.height};});
 const goto=async url=>{await p.goto(url);await ready();await region.scrollIntoViewIfNeeded();};
 await goto(base.base+'reservoir.html');const old=[await range('ventHigh5'),await range('ventLow5')];
 await p.emulateMedia({reducedMotion:'reduce'});
 if(width===390)await region.screenshot({path:join(proof,eng+'-390-before.png'),animations:'disabled'});
 await goto(candidate.base+'reservoir.html');
 if(width===390)await region.screenshot({path:join(proof,eng+'-390-after.png'),animations:'disabled'});
 const b=[await range('ventHigh5'),await range('ventLow5')];
 A.ok(b.every(x=>x.w>=44&&x.h>=44),[width,b]); if(width===320)A.ok(old.every(x=>x.w<44&&x.h<44));
 for(const a of [[428,84,'ventHigh5'],[370,82,'ventHigh5'],[488,84,'ventHigh5'],[429,25,'ventHigh5'],[432,145,'ventHigh5'],[430,63,'ventHigh5'],[323,294,'ventLow5'],[261,292,'ventLow5'],[383,292,'ventLow5'],[323,235,'ventLow5'],[323,354,'ventLow5'],[482,334,'valve5'],[642,350,'chute5'],[573,240,undefined]])await at(...a);
 // Actual points at the new safe margins, followed by pressing the painted moving ring.
 await tap(488,84,'ventHigh5');await press('ventHigh5',true);await press('ventLow5',false);
 await tap(458,45,'ventHigh5');await press('ventHigh5',false);
 await tap(263,291,'ventLow5');await press('ventLow5',true);
 await tap(348,277,'ventLow5');await press('ventLow5',false);
 await L('ventHigh5').focus();await p.keyboard.press('Tab');A.equal(await p.evaluate(()=>document.activeElement?.id),'ventLow5');
 A.equal(await L('ventLow5').locator('.ventAimRim365').evaluate(n=>getComputedStyle(n).opacity),'0.95');
 A.equal(await L('ventLowHit365').evaluate(n=>getComputedStyle(n).stroke),'none');
 if(width===390)await region.screenshot({path:join(proof,eng+'-390-focus.png'),animations:'disabled'});
 await p.keyboard.press('Enter');await press('ventLow5',true);
 await p.reload();await ready();await press('ventLow5',true);
 await tap(482,334,'valve5');
 await p.waitForFunction(()=>Number(document.querySelector('#reservoir').dataset.sideLeak)>0);
 A.equal(await L('reservoirWon').isVisible(),false);
 if(width===390)await region.screenshot({path:join(proof,eng+'-390-low.png'),animations:'disabled'});
 // Fresh context for the winning route: no elapsed time or storage injection.
 const c2=await browser.newContext({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'}),good=await c2.newPage();
 good.on('pageerror',e=>errors.push(e.message));await good.goto(candidate.base+'reservoir.html');
 const ok=good.locator('#reservoir');await ok.waitFor();await ok.scrollIntoViewIfNeeded();
 for(const [x,y] of [[642,350],[428,84],[482,334]]){
  const pt=await ok.evaluate((s,[x,y])=>{const q=s.createSVGPoint();q.x=x;q.y=y;const p=q.matrixTransform(s.getScreenCTM());return [p.x,p.y];},[x,y]);await good.touchscreen.tap(...pt);
 }
 await good.waitForFunction(()=>document.querySelector('#reservoir').dataset.airSource==='upper');
 await good.locator('#reservoirWon').waitFor({timeout:12500});
 if(width===390)await ok.screenshot({path:join(proof,eng+'-390-win.png'),animations:'disabled'});
 await good.reload();await good.locator('#reservoirWon').waitFor();
 A.equal(await good.locator('#ventHigh5').getAttribute('aria-disabled'),'true');
 A.equal(await good.locator('#gateExit5').getAttribute('tabindex'),'0');A.deepEqual(errors,[]);
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth + 1));
 rows.push({eng,width,old,current:b,focus:'rim',misalignedSideLeak:true,win:true,reload:true,nativeTouch:true});console.log(JSON.stringify(rows.at(-1)));
 await c2.close();await context.close();
 }
 const offline=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}});await offline.goto(pathToFileURL(join(process.argv[4],'reservoir.html')).href);
 const high=offline.locator('#ventHigh5');A.equal(await high.getAttribute('aria-pressed'),'false');await offline.locator('#ventHighHit365').tap();
 A.equal(await high.getAttribute('aria-pressed'),'true');await offline.close();
 writeFileSync(eng+'-focus-proof.json',JSON.stringify(rows,null,2));console.log(eng,'exact extracted offline ZIP passed');
 }finally{await browser.close();}
}finally{candidate.s.close();base.s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
