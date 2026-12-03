const {strict:A}=require('node:assert'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync,readFileSync,writeFileSync}=require('node:fs'),{createServer}=require('node:http');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript; charset=utf-8',webp:'image/webp'};
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(path)){res.writeHead(404).end();return;}
 try{const body=readFileSync(join(__dirname,path));res.writeHead(200,{'Content-Type':types[path.split('.').at(-1)]});res.end(body);}
 catch{res.writeHead(404).end();}
});
(async()=>{
 const eng=process.env.ENGINE||'chromium';
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await pw[eng].launch();
 try{for(const [width,offline] of [[834,true],[390,false]]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});const errors=[],missing=[],timing=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',q=>missing.push(q.url()));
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
  const observe=async(fetch,accept,ms)=>{
   const deadline=Date.now()+ms;let val;
   do{val=await fetch();if(accept(val))return;await new Promise(r=>setTimeout(r,25));}while(Date.now()<deadline);
   A.ok(accept(val),'last observed '+val);
  };
  const stat=async(id,k,v)=>observe(()=>e(id).getAttribute('data-'+k),value=>value===String(v),4000);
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
  await p.goto(offline?pathToFileURL(join(__dirname,'index.html')).href:`http://127.0.0.1:${server.address().port}/index.html`);
  // Stage 1: explore, compare at equal depth, and retrieve the paper dry.
  await ready('findCup');
  const riverSeal=await e('scrollRiverSeal').locator('.riverImprint').getAttribute('d');A.ok(riverSeal?.startsWith('M-3-2'));
  A.equal(await e('nextCistern').isVisible(),false);A.equal(await e('worldWaterGate').isVisible(),false);
  await click('findCup');await stat('findCup','found',true);await click('launch');await vis('tank');
  await drag('tank',[174,145],[343,278]);await stat('tank','wet',true);await stat('tank','scroll','cup');A.equal(await e('dockPaper').isVisible(),false);await click('findTools');
  for(const id of ['findPlug','findTube']){await click(id);await stat(id,'found',true);}
  await click('workshop');await f('[data-part=open]').click();await click('socket-port');await stat('socket-port','fit','open');
  await f('[data-part=plug]').click();await click('socket-port');await stat('socket-port','fit','plug');await click('fromBench');
  await drag('tank',[174,145],[343,301]);await stat('tank','wet',false);await stat('tank','scroll','cup');A.equal(await e('dockPaper').isVisible(),false);
  const fit=async id=>{await f('[data-close=experiment]').click();await f('[data-part='+id+']').click();await click('socket-port');await click('fromBench');await vis('tank');};
  await fit('plug');await stat('socket-port','fit','open');await drag('tank',[174,145],[343,301]);await stat('tank','matched',true);await stat('tank','wet',true);
  await fit('tape');await stat('socket-port','fit','tape');await drag('tank',[174,145],[343,328]);await drag('tank',[343,328],[659,328]);await stat('tank','wet',false);
  A.match(await e('task').textContent(),/水門が開いた/);

  await stat('tank','scroll','cradle');
  A.equal(await e('paper').isVisible(),false);
  A.equal(await e('dockPaper').isVisible(),true);
  A.equal(await e('archivePedestal').isVisible(),true);
  await p.waitForFunction(()=>!document.querySelector('#dockPaper').getAnimations().some(a=>a.playState==='running'));
  if(process.env.ULTRA_SHOTS){
   mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});
   await e('tank').screenshot({path:join(process.env.ULTRA_SHOTS,'cradle-'+width+'.png'),animations:'disabled'});
  }
  await click('returnTemple');await p.reload();
  await click('launch');await vis('tank');
  await stat('tank','scroll','cradle');
  A.equal(await e('dockPaper').isVisible(),true);
  A.equal(await e('paper').isVisible(),false);
  A.deepEqual(errors,[]);A.deepEqual(missing,[]);
  console.log(eng,width,'real wet-dry comparison, dry transfer, true persisted single-scroll witness');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
