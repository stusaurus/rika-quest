const A=require('node:assert/strict'),{join,resolve}=require('node:path'),{pathToFileURL}=require('node:url'),{readFileSync,writeFileSync}=require('node:fs'),{createServer}=require('node:http');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const eng=process.env.ENGINE||'chromium',proof=process.env.PROOF||'proof',trial=require('./candidate/icewing-model.js');
const render=['freeze','melt','freeze','ahead','release','lift','cross','thaw-ahead','thaw-warm','thaw-flow','thaw-flow','falls-ahead','rail','listen','weir-ahead'];
const starting=render.reduce((s,k)=>trial.move(s,k),trial.fresh());A.equal(starting.room,'weir');A.equal(starting.weirTilt,'level');
const fixture={...JSON.parse(readFileSync('prior-unseeded-fixture.json')), [trial.KEY??'rika-quest.aqua.icewing.v1']:JSON.stringify(starting)};
const offline=process.argv[4];
function serve(root){const types={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',webp:'image/webp'};const s=createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname.slice(1);
 if(!/^(assets\/)?[a-z0-9-]+\.(html|css|js|webp)$/.test(p))return res.writeHead(404).end();
 try{res.writeHead(200,{'Content-Type':types[p.split('.').at(-1)]});res.end(readFileSync(join(root,p)));}catch{res.writeHead(404).end();}
});return new Promise(r=>s.listen(0,'127.0.0.1',()=>r({s,base:'http://127.0.0.1:'+s.address().port+'/'})));}
(async()=>{
 const cand=await serve(resolve(process.argv[2])),prior=await serve(resolve(process.argv[3]));
 const launch=eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{};
 const browser=await pw[eng].launch(launch),rows=[];
 try{
 for(const w of [320,390,834]){
  const c=await browser.newContext({hasTouch:true,reducedMotion:'reduce',viewport:{width:w,height:w>500?1112:852}});
  await c.addInitScript(o=>{if(!localStorage.getItem('aqua-366-qa-seeded')){Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v));localStorage.setItem('aqua-366-qa-seeded','1');}},fixture);
  const p=await c.newPage(),loc=id=>p.locator('#'+id),region=loc('ice-scene'),errors=[],missing=[];
  const grip=loc('weir-grip');p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))missing.push(r.url());});
  const state=(key,value)=>p.waitForFunction(([k,v])=>document.documentElement.dataset[k]===String(v),[key,value]);
  const visit=async base=>{await p.goto(base+'icewing.html');await state('iceRoom','weir');await region.scrollIntoViewIfNeeded();};
  const check=async deg=>{
   const box=await grip.boundingBox();A.ok(box.width>=46&&box.height>=46,{w,box});
   const art=await loc('weir-grip-art-v366').boundingBox();A.ok(art.width>40&&art.height>10,{w,art});
   const detail=await region.evaluate((root,d)=>{
    const [x,y]=[305,240],g=root.querySelector('#weir-bronze-mount-v366'),im=root.querySelector('#weir-grip-art-v366'),t=g.getScreenCTM(),box=document.querySelector('#weir-grip').getBoundingClientRect();
    const pt=(a,b)=>{const p=root.createSVGPoint();p.x=a;p.y=b;const s=p.matrixTransform(t);return [s.x,s.y];};
    const m=pt(x,y),bar=pt(305,230),l=pt(263,248),r=pt(347,248);
    const hit=([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.id;
    return {pose:g.getAttribute('transform'),rim:root.querySelector('#weir-painted-glass-rim').getAttribute('transform'),mid:m,bar,l,r,hits:[bar,l,r].map(hit),dx:m[0]-box.x-box.width/2,dy:m[1]-box.y-box.height/2,surface:root.querySelector('#weir-surface').getAttribute('d'),asset:im.getAttribute('href')};
   },deg);
   A.equal(detail.pose,`rotate(${deg} 305 206)`);A.equal(detail.pose,detail.rim);A.ok(Math.abs(detail.dx)<2.2&&Math.abs(detail.dy)<2.2,detail);
   A.deepEqual(detail.hits,['weir-grip','weir-grip','weir-grip'],[w,detail]);
   const ys=[...detail.surface.matchAll(/[ML][-\d.]+ ([-\d.]+)/g)].map(m=>Number(m[1]));
   A.ok(ys.length>=2&&ys.every(y=>y===ys[0]),{w,surface:detail.surface});
   return detail;
  };
  await visit(prior.base);
  if(w===390)await region.screenshot({path:join(proof,eng+'-390-before.png'),animations:'disabled'});
  await visit(cand.base);await p.waitForFunction(()=>[...document.images].every(i=>i.complete));
  const idle=await check(0);
  if(w===390)await region.screenshot({path:join(proof,eng+'-390-after.png'),animations:'disabled'});
  await loc('ir-weir-send').tap();await state('weirSent','false');
  await region.scrollIntoViewIfNeeded();
  const start=await check(0),[x,y]=start.bar;
  if(eng==='chromium'){
   const cdp=await c.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+22,y}]});
   await p.waitForFunction(()=>!document.querySelector('#weir-bronze-mount-v366').getAttribute('transform').startsWith('rotate(0 '));
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+49,y}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+20,y,{steps:3});
   await p.waitForFunction(()=>!document.querySelector('#weir-bronze-mount-v366').getAttribute('transform').startsWith('rotate(0 '));
   await p.mouse.move(x+49,y,{steps:5});await p.mouse.up();
  }
  await state('weirTilt','right');await state('weirWet','true');const right=await check(14);
  A.ok(right.mid[0]<idle.mid[0]-2);
  if(w===390)await region.screenshot({path:join(proof,eng+'-390-tilt.png'),animations:'disabled'});
  await p.reload();await state('weirTilt','right');await region.scrollIntoViewIfNeeded();
  const uponReload=await check(14);
  await p.touchscreen.tap(...uponReload.r);await state('weirTilt','level');await check(0);
  await grip.focus();await grip.press('ArrowLeft');await state('weirTilt','left');await state('weirWet','false');await check(-14);
  await loc('ir-weir-send').tap();await state('weirSent','false');
  await loc('ir-weir-port').tap();await state('weirPort','left');await state('weirWet','true');await loc('ir-weir-send').tap();await state('weirSent','true');
  await region.scrollIntoViewIfNeeded();A.equal(await grip.isVisible(),false);A.equal(await loc('weir-grip-art-v366').isVisible(),true);
  if(w===390)await region.screenshot({path:join(proof,eng+'-390-done.png'),animations:'disabled'});
  await p.reload();await state('weirSent','true');A.equal(await grip.isVisible(),false);A.equal(await loc('weir-door-link').isVisible(),true);
  A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  A.deepEqual(errors,[]);A.deepEqual(missing,[]);
  rows.push({width:w,directDrag:eng==='chromium'?'native browser touch drag':'native browser mouse drag',paintedEdgeTouch:true,keyboard:true,gesturesTrackGlass:true,surfaceHorizontal:true,winnerPersists:true,wrongOutletStayedDry:true});console.log(eng,JSON.stringify(rows.at(-1)));
  await c.close();
 }
 const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:852}});
 await p.addInitScript(o=>{Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v));},fixture);
 await p.goto(pathToFileURL(join(resolve(offline),'icewing.html')).href);
 await p.waitForFunction(()=>document.documentElement.dataset.iceRoom==='weir');
 await p.locator('#weir-grip').focus();await p.locator('#weir-grip').press('ArrowRight');await p.waitForFunction(()=>document.documentElement.dataset.weirWet==='true');
 A.equal(await p.locator('#weir-bronze-mount-v366').getAttribute('transform'),'rotate(14 305 206)');
 A.match(await p.locator('#weir-grip-art-v366').getAttribute('href'),/original-v366\.webp$/);
 await p.close();
 writeFileSync(eng+'-focus-proof.json',JSON.stringify(rows,null,2));console.log(eng,'verified exact offline ZIP extraction');
 }finally{await browser.close();cand.s.close();prior.s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
