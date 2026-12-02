const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await PW[eng].launch(),url=pathToFileURL(join(__dirname,'index.html')).href;
 try{for(const [width,height] of [[844,390],[812,375]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap();
  await tap('findCup');await p.waitForFunction(()=>!document.querySelector('#launch').disabled);await tap('launch');await e('tank').waitFor();
  const tr=await e('tank').evaluate(s=>[[174,145],[343,278]].map(([x,y])=>{const u=s.createSVGPoint();u.x=x;u.y=y;const v=u.matrixTransform(s.getScreenCTM());return [v.x,v.y]}));
  if(eng==='chromium'){
   const c=await p.context().newCDPSession(p),send=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
   await send('touchStart',[{x:tr[0][0],y:tr[0][1]}]);
   for(let j=1;j<=18;j++)await send('touchMove',[{x:tr[0][0]+(tr[1][0]-tr[0][0])*j/18,y:tr[0][1]+(tr[1][1]-tr[0][1])*j/18}]);
   await send('touchEnd',[]);await c.detach();
  }else{await p.mouse.move(...tr[0]);await p.mouse.down();await p.mouse.move(...tr[1],{steps:18});await p.mouse.up();}
  await p.waitForFunction(()=>document.getElementById('tank').dataset.wet==='true');
  const visible=async id=>{const r=await e(id).boundingBox();A.ok(r?.y>=0&&r.y+r.height<height&&r.width>=44&&r.height>=44,JSON.stringify({id,r,width,height}));return r;};
  A.equal(await p.evaluate(()=>scrollY),0);
  const retry=await visible('retry'),look=await visible('findTools'),tank=await e('tank').boundingBox();A.ok(retry.x>tank.x+tank.width&&look.x>tank.x+tank.width);
  if(process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'temple-wet-choices-'+width+'.png'),animations:'disabled'});}
  await tap('retry');await p.waitForFunction(()=>document.getElementById('tank').dataset.wet==='false');
  A.equal(await e('retry').isVisible(),false);
  const search=await visible('findTools');A.ok(search.x>tank.x+tank.width);
  await tap('findTools');await e('world').waitFor();await e('findPlug').waitFor();await e('findTube').waitFor();
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);
  console.log(eng,width,height,'wet scroll; two viable visible branches; retry then search');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
