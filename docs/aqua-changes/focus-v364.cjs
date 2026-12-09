const {strict:A}=require('node:assert'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync,readFileSync,writeFileSync}=require('node:fs'),{createServer}=require('node:http');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const root=process.argv[2]; A.ok(root);
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript; charset=utf-8',webp:'image/webp'};
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(path)){res.writeHead(404).end();return;}
 try{const body=readFileSync(join(root,path));res.writeHead(200,{'Content-Type':types[path.split('.').at(-1)]});res.end(body);}
 catch{res.writeHead(404).end();}
});
(async()=>{
 const eng=process.env.ENGINE||'chromium';
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{})
 try{for(const [width,offline] of [[Number(process.env.WIDTH||390),process.env.OFFLINE==='1']]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});const errors=[],missing=[],timing=[];
  p.setDefaultTimeout(12500);p.setDefaultNavigationTimeout(12500);
  p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',q=>{const x=q.failure()?.errorText||'';if(!['net::ERR_ABORTED','Cancelled','Load request cancelled'].includes(x))missing.push(q.url()+' '+x);});
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))missing.push(r.url());});
  const e=id=>p.locator('#'+id),click=id=>e(id).click(),f=sel=>p.locator(sel);
  const touch=eng==='chromium'?await p.context().newCDPSession(p):null;
  const tapTouch=async id=>{
   if(!touch)return e(id).tap();
   await e(id).scrollIntoViewIfNeeded();const box=await e(id).boundingBox();A.ok(box);
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
   await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const url=name=>new RegExp('/'+name+'\\.html$');
  const gate=async(id,name)=>{A.equal(await e(id).isVisible(),true);await click(id);await p.waitForURL(url(name));};
  const ready=async id=>{await e(id).waitFor();A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);};
  const stat=async(id,k,v)=>p.waitForFunction(([id,k,v])=>document.getElementById(id)?.dataset[k]===v,[id,k,String(v)],{timeout:4000}).catch(async cause=>{throw Error(p.url()+' #'+id+' data-'+k+' expected '+v+' saw '+await e(id).getAttribute('data-'+k),{cause});});
  const vis=async id=>e(id).waitFor();
  const shot=async n=>{
   if(!process.env.ULTRA_SHOTS)return;
   mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});
   await p.screenshot({path:join(process.env.ULTRA_SHOTS,'campaign-'+width+'-'+n+'.png'),animations:'disabled'});
   const times=await p.evaluate(()=>new Promise(resolve=>{
    const rows=[];let last=0,count=0,active=true;
    const end=()=>{if(active){active=false;clearTimeout(limit);resolve(rows);}};
    const limit=setTimeout(end,1700);
    const f=t=>{
     if(!active)return;
     if(last)rows.push(t-last);
     last=t;
     if(++count>=29)end();else requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
   }));
   const samples=times.slice().sort((a,b)=>a-b);
   const q=k=>samples.length?Math.round(samples[Math.floor((samples.length-1)*k)]*100)/100:null;
   timing.push({stage:n,headlessCallbackCount:samples.length,medianMs:q(.5),p95Ms:q(.95),maxMs:q(1),over50ms:samples.filter(t=>t>50).length});
  };
  async function drag(id,a,z,steps=19){
   const scene=e(id);await scene.scrollIntoViewIfNeeded();
   const [u,v]=await scene.evaluate((s,ps)=>ps.map(([x,y])=>{const a=s.createSVGPoint();a.x=x;a.y=y;const b=a.matrixTransform(s.getScreenCTM());return [b.x,b.y]}),[a,z]);
   if(touch){
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:u[0],y:u[1]}]});
    for(let j=1;j<=steps;j++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:u[0]+(v[0]-u[0])*j/steps,y:u[1]+(v[1]-u[1])*j/steps}]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{await p.mouse.move(...u);await p.mouse.down();await p.mouse.move(...v,{steps});await p.mouse.up();}
  }
  await p.goto(offline?pathToFileURL(join(root,'index.html')).href:`http://127.0.0.1:${server.address().port}/index.html`);
  // Stage 1: explore, compare at equal depth, and retrieve the paper dry.
  await ready('findCup');
  const riverSeal=await e('scrollRiverSeal').locator('.riverImprint').getAttribute('d');A.ok(riverSeal?.startsWith('M-3-2'));
  A.equal(await e('nextCistern').isVisible(),false);A.equal(await e('worldWaterGate').isVisible(),false);
  await require('./archive-scroll-v354.cjs')({p,e,tapTouch,click,stat,eng,width});
  await drag('tank',[174,145],[343,278]);await stat('tank','wet',true);A.equal(await e('dockPaper').isVisible(),false);await click('findTools');
  for(const id of ['findPlug','findTube']){await click(id);await stat(id,'found',true);}
  await click('workshop');await f('[data-part=open]').click();await click('socket-port');await stat('socket-port','fit','open');
  await f('[data-part=plug]').click();await click('socket-port');await stat('socket-port','fit','plug');await click('fromBench');
  await drag('tank',[174,145],[343,301]);await stat('tank','wet',false);
  const fit=async id=>{await f('[data-close=experiment]').click();await f('[data-part='+id+']').click();await click('socket-port');await click('fromBench');await vis('tank');};
  await fit('plug');await stat('socket-port','fit','open');await drag('tank',[174,145],[343,301]);await stat('tank','matched',true);await stat('tank','wet',true);
  await fit('tape');await stat('socket-port','fit','tape');await drag('tank',[174,145],[343,328]);await drag('tank',[343,328],[659,328]);await stat('tank','wet',false);
  A.match(await e('task').textContent(),/水門が開いた/);
  A.equal(await e('dockPaper').isVisible(),true);
  if(process.env.BASELINE==='1'){A.equal(await e('dockScrollPaint364').count(),0);}else{
  const image=await e('dockScrollPaint364').evaluate(async n=>{const i=new Image();i.src=n.href.baseVal;await i.decode();return [i.naturalWidth,i.naturalHeight,n.getAttribute('pointer-events')];});
  A.deepEqual(image,[340,88,'none']);}
  if(process.env.QA_SHOTS){
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>!Array.from(document.querySelector('#dockPaper').getAnimations()).some(a=>a.playState==='running'));
    await p.waitForTimeout(150);
    const d=process.env.QA_SHOTS;mkdirSync(d,{recursive:true});
    await e('tank').screenshot({path:join(d,eng+'-'+width+'-'+(process.env.BASELINE==='1'?'before':'after')+'-basin.png'),animations:'disabled'});
    const rect=await e('tank').evaluate(x=>{const r=x.getBoundingClientRect();return {width:r.width,height:r.height};});
    writeFileSync(join(d,eng+'-'+width+'-'+(process.env.BASELINE==='1'?'before':'after')+'-bounds.json'),JSON.stringify(rect));
  }
  const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')));
  A.equal(state.won,true);A.equal(state.fit,'tape');
  await click('returnTemple');await tapTouch('worldWaterGate');await p.waitForURL(url('cistern'));
  if(process.env.OFFLINE!=='1'){
   await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');
   A.equal(await e('worldWaterGate').isVisible(),true);
  }
  A.deepEqual(errors,[]);A.deepEqual(missing,[]);console.log(eng,width,'fresh Stage 1, wet hidden, dry original scroll, exact saved and arch reachable');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
