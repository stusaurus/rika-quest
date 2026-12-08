const A=require('node:assert/strict'),{join}=require('node:path'),{createServer}=require('node:http'),{readFileSync,writeFileSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),[old,next,proof]=process.argv.slice(2);
const host=createServer((rq,rs)=>{
 const [_,mode,...tail]=new URL(rq.url,'http://127.0.0.1').pathname.split('/'),p=tail.join('/');
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(p))return rs.writeHead(404).end();
 try{const content=readFileSync(join(mode==='old'?old:next,p));rs.writeHead(200,{'Content-Type':{html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'}[p.split('.').at(-1)]});rs.end(content);}catch{rs.writeHead(404).end();}
});
(async()=>{
 const engine=process.env.ENGINE||'chromium';await new Promise(r=>host.listen(0,'127.0.0.1',r));
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 const rows=[];
 try{
 for(const [mode,width] of [['old',390],['new',320],['new',390],['new',834]]){
  const p=await browser.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});p.setDefaultTimeout(33000);
  const e=id=>p.locator('#'+id),scene=e('mixroom'),bulb=e('bulb6'),hit=e('touchBulb6');
  const failed=[],errs=[];p.on('response',q=>{if(q.status()>=400&&!q.url().endsWith('favicon.ico'))failed.push(q.url())});p.on('pageerror',x=>errs.push(x.message));
  const cdp=engine==='chromium'?await p.context().newCDPSession(p):null;
  const c=async(x,y)=>scene.evaluate((s,[x,y])=>{let a=s.createSVGPoint();a.x=x;a.y=y;const q=a.matrixTransform(s.getScreenCTM());return [q.x,q.y]},[x,y]);
  const align=()=>scene.evaluate(s=>s.scrollIntoView({block:'center',behavior:'instant'}));
  const point=async (x,y)=>p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]);
  const action=async(x,y)=>{await align();const [a,b]=await c(x,y);await p.touchscreen.tap(a,b);};
  const shot=async name=>{await p.evaluate(()=>document.activeElement.blur());await scene.screenshot({path:join(proof,engine+'-'+width+'-'+mode+'-'+name+'.png'),animations:'disabled'});};
  const state=v=>p.waitForFunction(x=>document.getElementById('bulb6').getAttribute('aria-pressed')===String(x),v);
  const data=(id,key,v)=>p.waitForFunction(([id,key,v])=>document.getElementById(id)?.dataset[key]===String(v),[id,key,v]);
  const move=async(from,to)=>{
   await align();const [x,y]=await c(...from),[a,b]=await c(...to);
   if(cdp){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for(let i=1;i<=14;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(a-x)*i/14,y:y+(b-y)*i/14}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(a,b,{steps:14});await p.mouse.up();}
  };
  await p.goto('http://127.0.0.1:'+host.address().port+'/'+mode+'/mix.html');
  await scene.waitFor();await data('mixroom','tip','air');await state(false);await align();
  const [u,v]=await c(310,45),bb=await hit.boundingBox();
  if(mode==='new'){
   A.ok(bb.width>=45.8&&Math.abs((bb.x+bb.width/2)-u)<.75,[bb,u,v]);
   const dims=await e('paintedBulb6').evaluate(async el=>{const i=new Image();i.src=el.href.baseVal;await i.decode();return [i.naturalWidth,i.naturalHeight];});A.deepEqual(dims,[320,293]);
  }
  A.equal(await point(u,v),'touchBulb6');await shot('relaxed');
  const n0=await e('paintedBulb6').boundingBox();await action(310,45);await state(true);await data('liquid6','amount','0');
  const n1=await e('paintedBulb6').boundingBox();A.ok(n1.height<n0.height*.64&&n1.width>n0.width*1.04&&Math.abs(n1.y+n1.height-n0.y-n0.height)<1.7,JSON.stringify({engine,width,n0,n1}));await shot('squeezed');
  await action(310,56);await state(false);await data('liquid6','amount','0');
  if(mode==='old'){await p.close();continue;}
  // A sideways finger on the rubber must not accidentally trigger the glass drag or squeeze.
  await move([310,49],[347,54]);A.equal(await bulb.getAttribute('aria-pressed'),'false');await data('mixroom','tip','air');
  // Immersed tip from a separate real glass-drag; the dark rubber travels with it.
  await move([310,124],[208,239]);await data('mixroom','tip','water');await align();
  const [a,b]=await c(208,160);A.equal(await point(a,b),'touchBulb6');
  await action(208,160);await state(true);await action(208,168);await state(false);await data('liquid6','liquid','water');await data('liquid6','amount','1');await shot('water-held');
  await p.reload();await data('mixroom','tip','water');await data('liquid6','amount','1');await state(false);
  await bulb.focus();await p.keyboard.press('Enter');await state(true);
  A.equal(await e('nextFromMix').isVisible(),false);A.deepEqual(errs,[]);A.deepEqual(failed,[]);
  rows.push({engine,width,widthPhysicalTarget:bb.width,heightPhysicalTarget:bb.height,realTap:true,shapeCompressed:n1.height/n0.height,neckStationary:true,invalidSideGesture:true,glassDragAndWaterHeld:true,reload:true,physicalKeyboard:true});console.log(JSON.stringify(rows.at(-1)));await p.close();
 }
 }finally{await browser.close();host.close();}
 writeFileSync(join(proof,engine+'-focus.json'),JSON.stringify(rows,null,2));
})().catch(e=>{console.error(e);host.close();process.exitCode=1});
