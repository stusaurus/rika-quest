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

  await p.goto(offline?pathToFileURL(join(__dirname,'cistern.html')).href:`http://127.0.0.1:${server.address().port}/cistern.html`);
  await ready('hoseCoupler');await tapTouch('hoseCoupler');
  await drag('stageScene',[433,285],[600,365]);
  for(let i=0;i<2;i++){await drag('stageScene',[209,177],[209,81]);await drag('stageScene',[209,81],[209,177]);}
  await stat('vesselState','air',16);await vis('nextShaft');
  A.equal(await e('bellProof2').isVisible(),false);
  await tapTouch('bellEntry2');await vis('bellTapRight2');await tapTouch('bellTapRight2');
  await stat('bellAlcove2','caught',8);await stat('bellProof2','routes',2);
  await vis('bellRetry2');await tapTouch('bellRetry2');
  await stat('bellAlcove2','caught',0);await stat('bellEntry2','rung',true);await stat('bellProof2','routes',2);
  A.equal(await e('bellLight2').isVisible(),false);
  await p.reload();await stat('bellEntry2','rung',true);await stat('bellProof2','routes',2);
  await tapTouch('bellEntry2');await vis('bellDockLeft2');await tapTouch('bellDockLeft2');
  await stat('bellAlcove2','dock','left');await stat('bellAlcove2','caught',0);
  await click('bellRight2');await stat('bellAlcove2','lost',8);await stat('bellProof2','routes',2);
  await tapTouch('bellRetry2');await click('bellLeft2');
  await stat('bellAlcove2','caught',8);await stat('bellProof2','routes',3);
  A.match(await e('bellMessage2').textContent(),/左右どちらでも/);
  A.equal(await e('bellSeenLeft2').getAttribute('data-seen'),'true');
  A.equal(await e('bellSeenRight2').getAttribute('data-seen'),'true');
  if(process.env.ULTRA_SHOTS){ mkdirSync(process.env.ULTRA_SHOTS,{recursive:true}); await e('bellAlcove2').screenshot({path:join(process.env.ULTRA_SHOTS,'mirror-bell-'+width+'.png'),animations:'disabled'}); }
  await p.reload();await stat('bellEntry2','rung',true);await stat('bellProof2','routes',3);await stat('bellAlcove2','caught',8);
  await click('stageReset');await click('aquaReplayYes');await stat('vesselState','air',0);
  await stat('bellProof2','routes',0);A.equal(await e('bellProof2').isVisible(),false);A.equal(await e('bellEntry2').getAttribute('data-rung'),'false');
  A.deepEqual(errors,[]);A.deepEqual(missing,[]);
  console.log(eng,width,'two legitimate bells, intermediate miss, partial and complete reload, reset');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
