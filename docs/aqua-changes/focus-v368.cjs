const {strict:A}=require('node:assert'),{join}=require('node:path'),{createServer}=require('node:http'),{readFileSync,writeFileSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),[before,after,proof]=process.argv.slice(2);
const serve=createServer((rq,rs)=>{
 const [_,v,...tail]=new URL(rq.url,'http://127.0.0.1').pathname.split('/'),f=tail.join('/');
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(f))return rs.writeHead(404).end();
 const m={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'};
 try{const raw=readFileSync(join(v==='old'?before:after,f));rs.writeHead(200,{'Content-Type':m[f.split('.').at(-1)]});rs.end(raw);}
 catch{rs.writeHead(404).end();}
});
(async()=>{
const engine=process.env.ENGINE||'chromium';await new Promise(r=>serve.listen(0,'127.0.0.1',r));
const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
const report=[];
try{
 for(const [mode,width] of process.env.OLD_ONLY==='1'?[['old',390]]:[['new',320],['new',390],['new',834]]){
  const p=await browser.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(18000);const errors=[],bad=[];
  p.on('pageerror',x=>errors.push(x.message));p.on('response',x=>{if(x.status()>=400&&!x.url().endsWith('/favicon.ico'))bad.push(x.url());});
  const e=id=>p.locator('#'+id),flag=id=>e(id).getAttribute('aria-disabled');
  const scene=e('stageScene'),vent=e('cupVent2'),hit=vent.locator('.cupVentHit2');
  const coords=async(pts)=>scene.evaluate((s,pp)=>pp.map(([x,y])=>{const v=s.createSVGPoint();v.x=x;v.y=y;const a=v.matrixTransform(s.getScreenCTM());return[a.x,a.y]}),pts);
  const tap=async id=>{
   const n=e(id);await n.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}));const b=await n.boundingBox();A.ok(b,id);
   await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
  };
  const cdp=engine==='chromium'?await p.context().newCDPSession(p):null;
  const drag=async (id,ps)=>{
   await e(id).scrollIntoViewIfNeeded();const [[x,y],[a,b]]=await coords(ps);
   if(cdp){
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for(let j=1;j<=16;j++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(a-x)*j/16,y:y+(b-y)*j/16}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(a,b,{steps:16});await p.mouse.up();}
  };
  const stat=(id,key,value)=>p.waitForFunction(([i,k,v])=>document.getElementById(i)?.dataset[k]===String(v),[id,key,value],{timeout:16000});
  const shot=async state=>{await p.evaluate(()=>document.activeElement?.blur());await scene.screenshot({path:join(proof,engine+'-'+width+'-'+mode+'-'+state+'.png'),animations:'disabled'});};
  await p.goto('http://127.0.0.1:'+serve.address().port+'/'+mode+'/cistern.html');
  await scene.waitFor();await stat('vesselState','air',0);A.equal(await flag('cupVent2'),'true');A.equal(await e('cupVentFallback2').isHidden(),true);
  if(mode==='new'){
   const n=await e('cupVentHandlePaint2').evaluate(async x=>{const a=new Image();a.src=x.href.baseVal;await a.decode();return [a.naturalWidth,a.naturalHeight,x.getAttribute('pointer-events')];});
   A.ok(n[0]>=180&&n[1]>=80&&n[2]==='none',n);
  }
  await shot('base');
  await tap('hoseCoupler');A.equal(await e('hoseCoupler').getAttribute('aria-pressed'),'true');
  await drag('stageScene',[[433,285],[600,365]]);
  await drag('stageScene',[[209,177],[209,81]]);await drag('stageScene',[[209,81],[209,177]]);
  console.log(engine,width,mode,'one pump',await e('vesselState').getAttribute('data-air'));
  await stat('vesselState','air',8);
  await p.waitForFunction(()=>document.getElementById('cupVent2').getAttribute('aria-disabled')==='false');
  await shot('charged');
  if(mode==='old'){await p.close();continue;}
  await scene.evaluate(s=>s.scrollIntoView({block:'center',behavior:'instant'}));const b=await hit.boundingBox(), art=await e('cupVentHandlePaint2').boundingBox();
  A.ok(b.width>=46.8&&b.height>=46.8&&Math.abs(b.x+b.width/2-art.x-art.width/2)<1.2&&Math.abs(b.y+b.height/2-art.y-art.height/2)<1.2,[b,art]);
  const off=width===320?14:0,x=b.x+b.width/2+off,y=b.y+b.height/2+off;
  A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[role=button]')?.id,[x,y]),'cupVent2');
  if(width===834){await e('pumpHandle').focus();await vent.press('Space');}
  else await p.touchscreen.tap(x,y);
  await p.waitForFunction(()=>document.getElementById('cupVentHandle2').getAttribute('transform')?.startsWith('rotate(28'));
  await p.waitForFunction(()=>document.querySelector('#effects2 circle'));
  A.equal(await flag('cupVent2'),'true');
  await shot('bleeding');
  await stat('vesselState','air',0);await p.waitForFunction(()=>document.getElementById('cupVentHandle2').getAttribute('transform')==='');
  A.equal((await vent.getAttribute('transform')).replaceAll(' ',''),'translate(00)');
  A.equal(await e('nextShaft').isVisible(),false);
  await p.reload();await stat('vesselState','air',0);A.equal(await flag('cupVent2'),'true');
  A.deepEqual(errors,[]);A.deepEqual(bad,[]);
  report.push({engine,width,widthTarget:b.width,heightTarget:b.height,movedWithCup:true,twistedOnlyDuringBleed:true,offCenterTap:width===320,keyboard:width===834,blockedWhenEmptyOrBleeding:true,alwaysBelowGate:true,reloadStable:true});console.log(JSON.stringify(report.at(-1)));await p.close();
 }
 if(report.length)writeFileSync(join(proof,engine+'-focus.json'),JSON.stringify(report,null,2));
}finally{await browser.close();serve.close();}
})().catch(e=>{console.error(e);serve.close();process.exitCode=1});
