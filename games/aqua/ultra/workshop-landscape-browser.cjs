const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const [width,height] of [[812,375],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const e=id=>p.locator('#'+id), c=eng==='chromium'?await p.context().newCDPSession(p):null;
  const state=(id,k,v)=>p.waitForFunction(([id,k,v])=>document.getElementById(id).dataset[k]===v,[id,k,v],{polling:35});
  const visible=async id=>{const a=await e(id).boundingBox();A.ok(a&&a.y>=0&&a.y+a.height<=height+.5,JSON.stringify({id,width,a}));return a;};
  const top=async()=>{A.equal(await p.evaluate(()=>scrollY),0);A.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);};
  const go=name=>p.goto(pathToFileURL(join(__dirname,name+'.html')).href);
  const tap=async(id,child)=>{const a=await (child?e(id).locator(child):e(id)).boundingBox();
   A.ok(a&&a.width>=44&&a.height>=44&&a.y+a.height<=height+.5,JSON.stringify({id,width,a}));
   await p.touchscreen.tap(a.x+a.width/2,a.y+a.height/2);await top();
  };
  async function drag(id,a,z){
   const pts=await e(id).evaluate((x,pts)=>pts.map(([a,z])=>{
    const pt=x.createSVGPoint(); pt.x=a;pt.y=z;const t=pt.matrixTransform(x.getScreenCTM());return {x:t.x,y:t.y};
   }),[a,z]);
   for(const q of pts)A.ok(q.y>0&&q.y<height&&q.x>0&&q.x<width);
   if(c){
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pts[0]]});
    for(let j=1;j<=16;j++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pts[0].x+(pts[1].x-pts[0].x)*j/16,y:pts[0].y+(pts[1].y-pts[0].y)*j/16}]});
    await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{await p.mouse.move(pts[0].x,pts[0].y);await p.mouse.down();await p.mouse.move(pts[1].x,pts[1].y,{steps:16});await p.mouse.up();}
   await top();
  }
  await go('cistern');await visible('stageScene');await visible('cisternTouchCue');await visible('stageReset');
  for(const id of ['pumpTouch2','hoseTouch2']){const box=await visible(id);A.ok(box.width>=44&&box.height>=44);}
  await tap('hoseCoupler','.couplerTarget');A.equal(await e('hoseCoupler').getAttribute('aria-pressed'),'true');
  await drag('stageScene',[433,285],[580,367]);
  await drag('stageScene',[209,177],[209,81]);await drag('stageScene',[209,81],[209,177]);
  await state('vesselState','air','8');await top();
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'cistern-compact-guide-'+width+'.png'),animations:'disabled'});
  await go('mix');await visible('mixroom');await visible('mixTouchCue');await visible('recipeTablet6');await visible('reset6');
  const grip=await visible('touchGrip6');A.ok(grip.width>=44&&grip.height>=44);
  await tap('bulb6','#bulbHit6');
  await drag('mixroom',[310,124],[208,239]);await state('mixroom','tip','water');
  await tap('bulb6','#bulbHit6');await state('liquid6','liquid','water');
  A.equal(await e('liquid6').getAttribute('data-amount'),'1');await top();
  if(process.env.ULTRA_SHOTS)await p.screenshot({path:join(process.env.ULTRA_SHOTS,'mix-compact-guide-'+width+'.png'),animations:'disabled'});
  A.deepEqual(errors,[]);console.log(eng,width,height,'both tasks and controls in view; direct pump capture and submerged pipette draw with zero scrolling');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
