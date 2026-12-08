const A=require('node:assert/strict'), {join}=require('node:path'), {createServer}=require('node:http'), {readFileSync,writeFileSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),[old,next,proof]=process.argv.slice(2);
const host=createServer((q,r)=>{
 const [_,mode,...tail]=new URL(q.url,'http://127.0.0.1').pathname.split('/'),p=tail.join('/');
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(p))return r.writeHead(404).end();
 try {const f=readFileSync(join(mode==='old'?old:next,p));r.writeHead(200,{'Content-Type':{html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'}[p.split('.').at(-1)]});r.end(f);}catch{r.writeHead(404).end();}
});
(async()=>{
 const engine=process.env.ENGINE||'chromium';await new Promise(r=>host.listen(0,'127.0.0.1',r));
 const b=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 const rows=[],geometry=[];
 try{for(const [mode,width] of [['old',390],['new',320],['new',390],['new',834]]){
 const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});p.setDefaultTimeout(27000);
 const e=id=>p.locator('#'+id),scene=e('shaft'),joint=e('shaftCoupler'),grip=e('shaftCouplerSleeve'),art=e('shaftSleeveFittingPaint3'),socket=e('shaftSocketPaint3'),hit=joint.locator('.shaftCoupleHit');
 const errors=[],missing=[];p.on('pageerror',err=>errors.push(err.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))missing.push(r.url());});
 const cdp=engine==='chromium'?await p.context().newCDPSession(p):null;
 const align=()=>scene.evaluate(s=>s.scrollIntoView({block:'center',behavior:'instant'}));
 const coord=(x,y)=>scene.evaluate((s,[x,y])=>{const a=s.createSVGPoint();a.x=x;a.y=y;const z=a.matrixTransform(s.getScreenCTM());return [z.x,z.y];},[x,y]);
 const centre=el=>el.evaluate(t=>{const b=t.getBoundingClientRect();return [b.x+b.width*.49,b.y+b.height*.49];});
 const valid=([x,y])=>p.evaluate(([a,b])=>document.elementFromPoint(a,b)?.closest('#shaftCoupler')?.id??null,[x,y]);
 const tapAt=async(el)=>{await align();const c=await centre(el);A.equal(await valid(c),'shaftCoupler');await p.touchscreen.tap(...c);};
 const state=(v)=>p.waitForFunction(f=>document.getElementById('shaftCoupler').getAttribute('aria-pressed')===String(f),v);
 const shot=async tag=>{await p.evaluate(()=>document.activeElement.blur());await align();const B=await scene.boundingBox();const files={mode,engine,width,tag};for(const id of ['shaftSleeveFittingPaint3','shaftSocketPaint3']){
   const q=await e(id).boundingBox();
   files[id]=[q.x-B.x,q.y-B.y,q.width,q.height];
  }geometry.push(files);await scene.screenshot({path:join(proof,[engine,width,mode,tag].join('-')+'.png'),animations:'disabled'});};
 const drag=async(from,to)=>{
  await align();const [x,y]=await coord(...from),[X,Y]=await coord(...to);
  A.equal(await valid([x,y]),'shaftCoupler');
  if(cdp){
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let i=1;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(X-x)*i/12,y:y+(Y-y)*i/12}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(X,Y,{steps:12});await p.mouse.up();
  }
 };
 await p.goto('http://127.0.0.1:'+host.address().port+'/'+mode+'/shaft.html');await align();await state(true);
 for(const el of [art,socket])A.ok(await el.evaluate(async t=>{const i=new Image();i.src=t.href.baseVal;await i.decode();return i.naturalWidth>100;}));
 const z=await hit.boundingBox();A.ok(z.width>=(mode==='new'?44:39)&&z.height>=(mode==='new'?44:39),JSON.stringify(z));
 const home=await centre(art),s0=await centre(socket);if(mode==='new'){A.ok(Math.abs(z.x+z.width*.5-home[0])<2&&Math.abs(z.y+z.height*.5-home[1])<3,[z,home]);}A.equal(await valid(home),'shaftCoupler');await shot('joined');
 await tapAt(art);await state(false);A.equal(await grip.getAttribute('transform'),'translate(-19 0)');
 const away=await centre(art),s1=await centre(socket);
 A.ok(home[0]-away[0]>4&&Math.abs(home[1]-away[1])<.5&&Math.abs(s0[0]-s1[0])<.5&&Math.abs(s0[1]-s1[1])<.5);
 A.equal(await e('liftExit').getAttribute('aria-hidden'),'true');await shot('apart');
 if(mode==='old'){await p.close();continue;}
 await p.reload();await state(false);
 await drag([301,357],[304,321]);await state(false);A.equal(await grip.getAttribute('transform'),'translate(-19 0)');
 await drag([300,357],[338,357]);await state(true);
 await drag([319,357],[283,357]);await state(false);
 await joint.focus();await p.keyboard.press('ArrowRight');await state(true);
 await joint.focus();await p.keyboard.press('ArrowLeft');await state(false);await tapAt(art);await state(true);
 A.equal(await e('liftExit').getAttribute('aria-hidden'),'true');A.deepEqual(errors,[]);A.deepEqual(missing,[]);
 rows.push({engine,width,targetWidth:z.width,targetHeight:z.height,projectedSlide:(home[0]-away[0]),realTouchBothStates:true,stationarySocket:true,verticalInvalidGesture:true,horizontalDragBothStates:true,keyboardAndUnsolvedReload:true,preservedLockedGate:true});
 await p.close();
 }
 }finally{await b.close();host.close();}
 writeFileSync(join(proof,engine+'-focus.json'),JSON.stringify(rows,null,2));writeFileSync(join(proof,engine+'-geometry.json'),JSON.stringify(geometry,null,2));
})().catch(e=>{console.error(e);host.close();process.exitCode=1});
