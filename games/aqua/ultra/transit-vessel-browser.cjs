const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const PW=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium', b=await PW[eng].launch();
 try{for(const [width,height,reducedMotion] of [[390,844,'no-preference'],[834,1112,'no-preference'],[812,375,'reduce']].filter(([w])=>!process.env.QA_WIDTH||w===Number(process.env.QA_WIDTH))){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion}), es=[];
  p.on('pageerror',err=>es.push(err.message));
  await p.goto(pathToFileURL(join(__dirname,'index.html')).href);
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap(),body=e('world'),cup=e('actorCarryVessel');
  async function observe(k){
   await p.evaluate(k=>{const w=document.querySelector('#world'),local=window.__p={};
    const seen=()=>{if(w.dataset.vesselTransit!==k)return;
     const actor=w.querySelector('#actorCarryVessel'),source=w.querySelector('#findCup .firstVessel > path'),stain=w.querySelector('#carryScrollStain');
     local.ready=true;local.wet=!stain.hasAttribute('hidden');local.stain=stain.getAttribute('points');local.visible=getComputedStyle(actor).display!=='none';
     local.occludes=getComputedStyle(actor).pointerEvents!=='none';
     local.original=getComputedStyle(source).opacity;local.label=getComputedStyle(w.querySelector('#findCup b')).opacity;
     local.width=actor.getBoundingClientRect().width;
    };
    new MutationObserver(seen).observe(w,{attributes:true,attributeFilter:['data-vessel-transit']});
   },k);
  }
  const reading=async wet=>{
   const v=await p.evaluate(()=>window.__p);
   A.equal(v.ready,true);A.equal(v.wet,wet);A.equal(v.visible,true);A.equal(v.occludes,false);
   A.equal(v.original,'0');A.equal(v.label,'0');A.ok(v.width>=26);
   if(wet)A.ok(v.stain.trim().split(' ').length>=3);
  };
  A.equal(await cup.isVisible(),false);
  await tap('findCup');await p.waitForFunction(()=>!document.querySelector('#launch').disabled);
  await observe('water');await tap('launch');
  if(process.env.ULTRA_SHOTS&&width===834&&eng==='chromium'){
   if(await cup.isVisible())await p.screenshot({path:join(process.env.ULTRA_SHOTS,'transit-first-834.png'),animations:'allow'});
  }
  await e('tank').waitFor();
  if(reducedMotion==='no-preference')await reading(false);
  A.equal(await cup.isVisible(),false);
  const coords=await e('tank').evaluate(s=>[[174,145],[343,253]].map(([x,y])=>{const pt=s.createSVGPoint();pt.x=x;pt.y=y;const v=pt.matrixTransform(s.getScreenCTM());return [v.x,v.y];}));
  if(eng==='chromium'){
   const c=await p.context().newCDPSession(p), send=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints}),[[ax,ay],[bx,by]]=coords;
   await send('touchStart',[{x:ax,y:ay}]);for(let i=1;i<=19;i++)await send('touchMove',[{x:ax+(bx-ax)*i/19,y:ay+(by-ay)*i/19}]);await send('touchEnd',[]);await c.detach();
  }else{await p.mouse.move(...coords[0]);await p.mouse.down();await p.mouse.move(...coords[1],{steps:19});await p.mouse.up();}
  await p.waitForFunction(()=>document.querySelector('#tank').dataset.wet==='true');
  await p.evaluate(()=>{window._eventLog=[];for(const k of ['click','pointerup','touchend'])document.addEventListener(k,e=>window._eventLog.push([k,e.target.closest('button')?.id,e.isTrusted,document.querySelector('main').dataset.room]),true);});
  await observe('search');await tap('findTools');await p.waitForFunction(()=>!document.querySelector('main').dataset.journey);
  if(reducedMotion==='no-preference')await reading(true);
  await e('findPlug').tap({timeout:3000}).catch(async err=>{console.error(await p.evaluate(()=>({events:window._eventLog,room:document.querySelector('main').dataset.room,find:document.querySelector('#findPlug').outerHTML.slice(0,300),scrollY})));throw err;});await p.waitForFunction(()=>document.querySelector('#findPlug').dataset.found==='true');
  await observe('workshop');await tap('workshopDoor');await e('bench').waitFor();
  if(reducedMotion==='no-preference')await reading(true);
  A.equal(await e('benchPaperStain').isVisible(),true);A.equal(await cup.isVisible(),false);
  A.equal(await body.getAttribute('data-vessel-transit'),null);A.deepEqual(es,[]);
  console.log(eng,width,reducedMotion,'real dry/wet object handoff without duplicate, no pointer occlusion; workshop retains evidence');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
