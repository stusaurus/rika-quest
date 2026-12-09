const A=require('node:assert/strict'),{join}=require('node:path'),{createServer}=require('node:http'),{readFileSync,writeFileSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),[before,after,proof]=process.argv.slice(2);
const source=require(join(after,'restore-model.js'));
const fixture=Object.fromEntries(Object.entries({
 'ultra7':{...source.INITIAL,seal:true,vent:true,reservoir:2,turbine:5,garden:2,city:true,status:'restored'},
 'canal-city':{clock:{gate:true,cup:9,beat:3}},
 'balance-basin':{left:5,right:3,valve:true,solved:true,seen:'joined'}
}).map(([k,v])=>['rika-quest.aqua.'+k+'.v1',JSON.stringify(v)]));
const key='rika-quest.aqua.starlight-garden.v1';
const server=createServer((req,res)=>{
 const [_,mode,...tail]=new URL(req.url,'http://127.0.0.1').pathname.split('/'),f=tail.join('/');
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(f))return res.writeHead(404).end();
 try{res.writeHead(200,{'Content-Type':{html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'}[f.split('.').at(-1)]});res.end(readFileSync(join(mode==='old'?before:after,f)));}
 catch{res.end();}
});
(async()=>{
 const engine=process.env.ENGINE||'chromium';await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 const results=[];
 try{
  for(const [mode,width] of [['old',390],['new',320],['new',390],['new',834]]){
   const p=await browser.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
   const url='http://127.0.0.1:'+server.address().port+'/'+mode+'/starlight.html';
   p.setDefaultTimeout(16500);const errors=[],missing=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',e=>{if(e.status()>=400&&!e.url().endsWith('favicon.ico'))missing.push(e.url());});
   await p.addInitScript(f=>{if(!localStorage.getItem('roof369fixture')){for(const [k,v] of Object.entries(f))localStorage.setItem(k,v);localStorage.setItem('roof369fixture','y');}},fixture);
   const e=id=>p.locator('#'+id),scene=e('star-scene'),rec=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   const flag=(n,v)=>p.waitForFunction(([n,v])=>document.documentElement.dataset[n]===v,[n,String(v)]);
   const point=(x,y)=>scene.evaluate((s,[x,y])=>{const a=s.createSVGPoint();a.x=x;a.y=y;const b=a.matrixTransform(s.getScreenCTM());return [b.x,b.y];},[x,y]);
   const position=(x,y)=>p.evaluate(([a,b])=>document.elementFromPoint(a,b)?.closest('[role=button]')?.id??null,[x,y]);
   const still=()=>p.waitForFunction(()=>[...document.querySelectorAll('[id^=star-flow-]')].every(x=>x.getAttribute('opacity')==='0'));
   const shot=async name=>{await p.evaluate(()=>document.activeElement.blur());await scene.screenshot({path:join(proof,engine+'-'+width+'-'+mode+'-'+name+'.png'),animations:'disabled'});};
   await p.goto(url);await flag('starValves','00');await scene.evaluate(s=>s.scrollIntoView({block:'center',behavior:'instant'}));
   let hits=[];
   for(const [side,cx] of [['left',235],['right',525]]){
    const wheel=e('star-wheel-'+side),{x,y,width:w,height:h}=await wheel.locator('rect').boundingBox(),[a,b]=await point(cx,365);
    A.equal(await position(a,b),'star-wheel-'+side);if(mode==='new'){
     A.ok(w>=47.7&&h>=47.7&&Math.abs(x+w/2-a)<1&&Math.abs(y+h/2-b)<1,[side,w,h,x,y,a,b]);
     const size=await e('star-painted-'+side).evaluate(async x=>{const a=new Image();a.src=x.href.baseVal;await a.decode();return [a.naturalWidth,a.naturalHeight,x.getAttribute('pointer-events')];});
     A.deepEqual(size,[286,286,'none']);
    }
    hits.push({side,w,h});
   }
   await shot('closed');await e('star-check').tap();A.equal((await rec()).solved,false);A.equal(await e('star-light').getAttribute('opacity'),'0');
   await scene.evaluate(s=>s.scrollIntoView({block:'center',behavior:'instant'}));const [lx,ly]=await point(235,365);
   const off=mode==='new'?16:0;A.equal(await position(lx+off,ly-14),'star-wheel-left');
   await p.touchscreen.tap(lx+off,ly-14);await flag('starValves','10');
   A.equal(await e('star-metal-left').getAttribute('transform'),'rotate(34 235 365)');
   A.equal(await e('star-metal-right').getAttribute('transform'),'rotate(0 525 365)');
   await p.waitForFunction(()=>document.getElementById('star-flow-left').getAttribute('opacity')!=='0');
   A.equal(await e('star-flow-right').getAttribute('opacity'),'0');
   await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).water.join(',')==='2,3,3',key);
   await still();await shot('left');
   await p.reload();await flag('starValves','10');A.deepEqual((await rec()).water,[2,3,3]);
   await e('star-wheel-right').focus();await p.keyboard.press('Space');await flag('starValves','11');await flag('starAligned','true');await still();
   A.deepEqual((await rec()).water,[2,4,2]);await shot('balanced');await e('star-check').tap();
   await flag('starSolved','true');A.equal(await e('star-light').getAttribute('opacity'),'1');await shot('solved');
   if(mode==='new'){
    await scene.evaluate(s=>s.scrollIntoView({block:'center',behavior:'instant'}));const [x,y]=await point(525,365);
    A.equal(await e('star-wheel-right').getAttribute('aria-disabled'),'true');A.equal(await position(x,y),null);
    await p.touchscreen.tap(x,y);A.deepEqual((await rec()).valves,[true,true]);
   }
   await p.reload();await flag('starSolved','true');await e('star-reset').tap();await flag('starValves','00');A.deepEqual((await rec()).water,[4,1,3]);
   let rotationFrames=0;
   if(mode==='new'&&width===390){
    A.equal(await e('star-metal-left').evaluate(n=>getComputedStyle(n).transitionDuration),'0s');
    await p.emulateMedia({reducedMotion:'no-preference'});await scene.evaluate(s=>s.scrollIntoView({block:'center',behavior:'instant'}));
    const [x,y]=await point(235,365);
    A.equal(await e('star-metal-left').evaluate(n=>getComputedStyle(n).transitionDuration),'0.16s');
    await p.evaluate(()=>{window.roofWheelSamples=[];const n=document.querySelector('#star-metal-left');
     const watch=()=>{window.roofWheelSamples.push(getComputedStyle(n).transform);if(window.roofWheelSamples.length<35)requestAnimationFrame(watch);};watch();
    });
    await p.touchscreen.tap(x,y);await flag('starValves','10');
    await p.waitForFunction(()=>window.roofWheelSamples.length===35);
    rotationFrames=await p.evaluate(()=>new Set(window.roofWheelSamples).size);A.ok(rotationFrames>=4,[engine,rotationFrames]);
   }
   A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);A.deepEqual(missing,[]);
   results.push({engine,mode,width,hits,rotationFrames,leftPhysicalTap:true,leftOnlyStopsWithoutRight:true,invalidCheckAndNoEarlyLight:true,keyboardRight:true,bothBalance:[2,4,2],reloadAndReset:true,solvedIgnoresWheel:mode==='new'});console.log(JSON.stringify(results.at(-1)));await p.close();
  }
 }finally{await browser.close();server.close();}
 writeFileSync(join(proof,engine+'-focus.json'),JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
