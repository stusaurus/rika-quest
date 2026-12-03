const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium',b=await pw[engine].launch();
 try{for(const [width,height] of [[834,1112],[390,844]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===390?'reduce':'no-preference'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'cistern.html')).href);
  const stage=p.locator('#stageScene'),tip=p.locator('#hoseTip'),panel=p.locator('#rimWitness2');
  async function drag(a,z){
   const [u,v]=await stage.evaluate((s,points)=>points.map(([x,y])=>{
    const q=s.createSVGPoint();q.x=x;q.y=y;const k=q.matrixTransform(s.getScreenCTM());return [k.x,k.y];
   }),[a,z]);
   if(engine==='chromium'){
    const c=await p.context().newCDPSession(p);
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:u[0],y:u[1]}]});
    for(let i=1;i<=14;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:u[0]+(v[0]-u[0])*i/14,y:u[1]+(v[1]-u[1])*i/14}]});
    await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();
   }else{await p.mouse.move(...u);await p.mouse.down();await p.mouse.move(...v,{steps:14});await p.mouse.up();}
  }
  const stroke=async()=>{await stage.scrollIntoViewIfNeeded();await drag([209,177],[209,81]);await drag([209,81],[209,177]);};
  const settle=()=>p.waitForFunction(()=>!document.querySelector('#effects2').childElementCount);
  const air=()=>p.locator('#vesselState').getAttribute('data-air').then(Number);
  await stage.scrollIntoViewIfNeeded();
  await p.locator('#hoseCoupler').click({position:{x:21,y:21}});
  await stage.scrollIntoViewIfNeeded();
  await drag([433,285],[536,369]);
  const first=await tip.getAttribute('transform');
  await stroke();await panel.waitFor();
  const a=await air(),inside=await panel.locator('#rimIn2 circle').count(),outside=await panel.locator('#rimOut2 circle').count();
  A.ok(a>0&&a<8,JSON.stringify({a,first}));A.deepEqual([inside,outside],[a/2,4-a/2]);
  A.equal(await p.locator('#gateExit').getAttribute('aria-hidden'),'true');
  A.match(await p.locator('#clue').textContent(),/少し横に/);
  if(process.env.ULTRA_SHOTS)await panel.screenshot({path:join(process.env.ULTRA_SHOTS,'rim-'+width+'.png')});
  await p.reload();await panel.waitFor();
  A.equal(await air(),a);A.equal(await panel.locator('#rimIn2 circle').count(),inside);
  await p.locator('#cisternAssistToggle').click();
  await p.locator('#cupVentFallback2').click();
  await p.waitForFunction(()=>document.querySelector('#vesselState').dataset.air==='0');
  await settle();
  await stage.scrollIntoViewIfNeeded();
  await drag([536,369],[600,369]);
  await stroke();
  await p.waitForFunction(()=>document.querySelector('#vesselState').dataset.air==='8');
  await settle();
  A.equal(await panel.locator('#rimIn2 circle').count(),inside,'full capture cannot replace split record');
  await stroke();await p.waitForFunction(()=>document.querySelector('#gateExit').getAttribute('aria-hidden')==='false');
  await p.locator('#stageReset').click();await p.locator('#aquaReplayYes').click();
  await panel.waitFor({state:'hidden'});A.equal(await air(),0);
  A.deepEqual(errors,[]);console.log(engine,width,{inside,outside,first,center:8,reset:0});await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
