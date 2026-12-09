const A=require('node:assert/strict'),{join}=require('node:path'),{createServer}=require('node:http'),{readFileSync,writeFileSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),[old,next,proof,fixturePath]=process.argv.slice(2);
const fixture=JSON.parse(readFileSync(fixturePath,'utf8'));
const host=createServer((rq,rs)=>{
 const [_,mode,...tail]=new URL(rq.url,'http://127.0.0.1').pathname.split('/'),p=tail.join('/');
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(p))return rs.writeHead(404).end();
 try{const content=readFileSync(join(mode==='old'?old:next,p));rs.writeHead(200,{'Content-Type':{html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'}[p.split('.').at(-1)]});rs.end(content);}catch{rs.writeHead(404).end();}
});
(async()=>{
 const engine=process.env.ENGINE||'chromium';await new Promise(r=>host.listen(0,'127.0.0.1',r));
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 const rows=[],geom=[];
 const make=async(width,reducedMotion)=>{const p=await browser.newPage({viewport:{width,height:width===834?1112:855},hasTouch:true,reducedMotion});p.setDefaultTimeout(18000);
  await p.addInitScript(f=>{
   if(sessionStorage.getItem('linked-focused-fixture-v372'))return;
   sessionStorage.setItem('linked-focused-fixture-v372','true');
   for(const[k,v] of Object.entries(f))localStorage.setItem(k,v);
  },fixture);
  return p;};
 const route=(p,mode)=>p.goto('http://127.0.0.1:'+host.address().port+'/'+mode+'/linked-vessels.html');
 const data=(p,k,v)=>p.waitForFunction(([k,v])=>document.documentElement.dataset[k]===String(v),[k,v]);
 const exactHeight=async (p,branch,refill=false)=>{
  const lvl=async k=>Number(await p.locator('#lv-'+k+'-water').getAttribute('height'));
  const h=(14448+(refill?4200:0))/(112+(branch==='wide'?148:branch==='narrow'?72:0));
  const seen=await lvl('source');A.ok(Math.abs(seen-h)<.001,[seen,h]);if(branch!=='none')A.equal(await lvl(branch),seen);
  if(branch!=='narrow')A.equal(await lvl('narrow'),0);if(branch!=='wide')A.equal(await lvl('wide'),0);
 };
 const tapArt=async(p,k,dx=0,dy=0)=>{
  const el=p.locator('#lv-'+k+'-hit');await el.scrollIntoViewIfNeeded();
  const a=await el.boundingBox();A.ok(a.width>=44&&a.height>=44);
  const [x,y]=[a.x+a.width/2+dx,a.y+a.height/2+dy];
  A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.id,[x,y]),'lv-'+k+'-hit');
  await p.touchscreen.tap(x,y);return a;
 };
 try{
 for(const [mode,width] of [['old',390],['new',320],['new',390],['new',834]]){
  const p=await make(width,'reduce'),el=k=>p.locator('#lv-'+k),sc=p.locator('.lv-scene'),errors=[],missing=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))missing.push(r.url());});
  await route(p,mode);await el('game').waitFor();await data(p,'lvPipe','none');await exactHeight(p,'none');
  const staticAssets=await el('wide-hit').evaluate(async x=>{
   const ids=['::before','::after'];let res=[];
   for(const key of ids){const child=x.querySelector('.lv-valve-crossbar');const cs=key==='::after'&&child?getComputedStyle(child):getComputedStyle(x,key),url=cs.backgroundImage.match(/url\(["']?(.+?)["']?\)/)?.[1];const i=new Image();i.src=url;await i.decode();
    res.push([i.naturalWidth,i.naturalHeight,cs.backgroundImage,cs.transitionDuration]);}
   return res;
  });
  A.ok(staticAssets.every(x=>x[0]>=280&&x[1]>=280));A.equal(staticAssets[1][3],'0s');
  if(mode==='new')A.ok(staticAssets.every(x=>x[2].includes('v372')));
  const shot=async tag=>{
   await p.evaluate(()=>document.activeElement.blur());await sc.scrollIntoViewIfNeeded();
   const B=await sc.boundingBox(), o={engine,width,mode,tag};
   for(const k of ['narrow','wide']){
    const a=await el(k+'-hit').boundingBox();
    o[k]=[a.x-B.x,a.y-B.y,a.width,a.height];
   }
   geom.push(o);await sc.screenshot({path:join(proof,[engine,width,mode,tag].join('-')+'.png'),animations:'disabled'});
  };
  await shot('fresh');
  const area=await tapArt(p,'wide',9,0);
  await data(p,'lvPipe','wide');await data(p,'lvOpen',false);await exactHeight(p,'wide');
  const on=await el('wide-hit').getAttribute('aria-pressed');A.equal(on,'true');
  A.equal(await el('narrow-hit').isDisabled(),true);A.equal(await el('passage-hit').isVisible(),false);await shot('wide-low');
  await el('refill').press('Enter');await data(p,'lvOpen',true);await exactHeight(p,'wide',true);await shot('wide-open');
  if(mode==='old'){await p.close();continue;}
  await p.reload();await el('game').waitFor();await data(p,'lvRefilled',true);await exactHeight(p,'wide',true);
  A.equal(await el('refill').isDisabled(),true);
  await el('reset').press('Enter');await data(p,'lvPipe','none');await data(p,'lvRefilled',false);
  await el('narrow-hit').press('Enter');await data(p,'lvPipe','narrow');await data(p,'lvOpen',true);await exactHeight(p,'narrow');
  A.equal(await el('refill').isEnabled(),true);
  A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  A.deepEqual(errors,[]);A.deepEqual(missing,[]);
  rows.push({engine,width,hitSize:area.width,realTouchOffset:9,wideLowThenRefill:true,narrowDirectKeyboard:true,reload:true,sceneryStatic:true});
  await p.close();
 }
 const p=await make(390,'no-preference');
 await route(p,'new');await p.locator('#lv-game').waitFor();
 await p.locator('#lv-wide-hit').scrollIntoViewIfNeeded();
 const durations=await p.locator('#lv-wide-hit>.lv-valve-crossbar').evaluate(x=>getComputedStyle(x).transitionDuration);A.ok(Number.parseFloat(durations)>.2,durations);
 await p.evaluate(()=>{const el=document.querySelector('#lv-wide-hit>.lv-valve-crossbar');window.__v372TurnComplete=null;el.addEventListener('transitionend',e=>{if(e.propertyName==='transform')window.__v372TurnComplete=e.elapsedTime;},{once:true});});
 const sample=p.evaluate(()=>new Promise(resolve=>{
  const b=document.querySelector('#lv-wide-hit>.lv-valve-crossbar'),frames=[];let start=null;
  const tick=t=>{
    const str=getComputedStyle(b).transform,mat=str==='none'?null:new DOMMatrixReadOnly(str);
    if(start===null)start=t;frames.push(mat?Math.atan2(mat.b,mat.a)*180/Math.PI+90:0);
    if(t-start<820)requestAnimationFrame(tick);else resolve(frames);
  };requestAnimationFrame(tick);
 }));
 await tapArt(p,'wide');const frames=await sample;
 const intermediate=frames.filter(a=>a>1&&a<61.5),final=frames.at(-1);
 const duration=await p.evaluate(()=>window.__v372TurnComplete);
 A.ok(intermediate.length>=1&&final>61.5&&final<62.5&&Math.abs(duration-.28)<.015,[intermediate,final,duration]);await p.close();
 writeFileSync(join(proof,engine+'-focus.json'),JSON.stringify({rows,motion:{engine,intermediate:intermediate.length,final,transitionEndSeconds:duration,initialDegrees:-90,finalDegrees:-28},fixturePurpose:'focus repetition only; full campaign uses no seed'},null,2));
 writeFileSync(join(proof,engine+'-geom.json'),JSON.stringify(geom,null,2));
 }finally{await browser.close();host.close();}
})().catch(e=>{console.error(e);host.close();process.exitCode=1});
