const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const engine=process.env.ENGINE||'chromium',b=await PW[engine].launch();
 const url=pathToFileURL(join(__dirname,'index.html')).href;
 try {
  for(const [width,height] of [[844,390],[812,375],[1024,500]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);await p.locator('#findCup').waitFor();
   const box=()=>p.evaluate(()=>{
    const rect=id=>{const e=document.querySelector(id),b=e.getBoundingClientRect();return {l:b.left,r:b.right,t:b.top,b:b.bottom,w:b.width,h:b.height,own:document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('button')?.id};};
    return {world:rect('#world'),goal:rect('.mission'),bar:rect('#world+.bar'),cup:rect('#findCup'),left:rect('#left'),hint:rect('#hint'),scrollW:document.documentElement.scrollWidth};
   });
   const first=await box();
   A.ok(first.world.l<first.goal.l&&first.world.r<first.goal.l&&Math.abs(first.world.t-first.goal.t)<2,JSON.stringify(first));
   A.ok(first.world.b<=height-2&&first.bar.b<=height-2&&first.world.w/first.world.h>1.74,JSON.stringify(first));
   A.equal(first.scrollW,width);
   for(const [id,key] of [['findCup','cup'],['left','left'],['hint','hint']]){
    const r=first[key];A.ok(r.w>=44&&r.h>=44&&r.t>=0&&r.b<height,JSON.stringify(r));A.equal(r.own,id);
   }
   if(process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'temple-landscape-'+width+'.png'),animations:'disabled'});}
   await p.locator('#findCup').tap();
   await p.waitForFunction(()=>document.querySelector('#findCup').dataset.found==='true');
   A.equal(await p.locator('main').evaluate(n=>n.classList.contains('closeup')),false);
   await p.setViewportSize({width:390,height:844});const portrait=await box();A.ok(portrait.goal.b<=portrait.world.t+1);
   A.equal(await p.locator('#findCup').getAttribute('data-found'),'true');
   await p.setViewportSize({width,height});const landscape=await box();A.ok(landscape.world.r<landscape.goal.l&&landscape.world.b<=height-2);
   A.equal(await p.locator('#findCup').getAttribute('data-found'),'true');
   A.deepEqual(errors,[]);console.log(engine,width,height,'landscape temple first tap and portrait round trip verified');await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
