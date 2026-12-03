const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const [width,height] of [[834,1112],[390,844],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===834?'no-preference':'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(__dirname,'restore.html')).href);
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap(),bed=e('gardenBed7'),scene=e('cityScene'),room=e('cityRoom');
  const marks=()=>p.evaluate(()=>window.gardenWitness);
  const val=async(id,k,v)=>{
   const end=Date.now()+10000;while(await e(id).getAttribute('data-'+k)!==v){A.ok(Date.now()<end,JSON.stringify({id,k,v}));await new Promise(r=>setTimeout(r,70));}
  };
  A.equal(await e('gardenDry7').isVisible(),true);A.equal(await e('gardenBloom7').isVisible(),false);
  await tap('bookCase7');await tap('branch7');await tap('sluice7');await val('cityRoom','status','noAir');
  A.equal(await e('gardenMeter7').textContent(),'0 / 2');A.equal(await e('gardenDry7').isVisible(),true);
  await tap('sluice7');await tap('mouth7');
  if(process.env.ULTRA_SHOTS)await scene.screenshot({path:join(process.env.ULTRA_SHOTS,'terrace-dry-'+width+'.png'),animations:'disabled'});
  await p.evaluate(()=>{
   const current=document.querySelector('#cityRoom'),b=document.querySelector('#gardenBed7');
   window.gardenWitness={amounts:[],sproutEvents:[],waterTip:null};
   new MutationObserver(records=>{
    for(const r of records)if(r.attributeName==='data-garden')window.gardenWitness.amounts.push(r.oldValue);
    if(current.dataset.current==='garden'){
     const t=document.querySelector('#routeStream7'),point=t.getPointAtLength(t.getTotalLength());
     window.gardenWitness.waterTip={x:point.x,y:point.y};
    }
   }).observe(current,{attributes:true,attributeFilter:['data-garden','data-current'],attributeOldValue:true});
   new MutationObserver(records=>{for(const r of records)window.gardenWitness.sproutEvents.push(r.oldValue);})
    .observe(b.querySelector('#gardenSprout7'),{attributes:true,attributeOldValue:true,attributeFilter:['hidden']});
  });
  await tap('sluice7');await val('cityRoom','status','gardenReady');
  A.equal(await room.getAttribute('data-garden'),'2');A.equal(await e('gardenMeter7').textContent(),'2 / 2');
  A.equal(await e('gardenDry7').isVisible(),false);A.equal(await e('gardenSprout7').isVisible(),false);
  await e('gardenBloom7').waitFor();A.equal(await bed.locator('.gardenFlower7').count(),3);
  const q=await marks();A.ok(q.amounts.includes('1')&&q.amounts.includes('0')&&q.sproutEvents.includes(null));
  A.deepEqual(q.waterTip,{x:652,y:379});
  const animation=await bed.locator('.gardenFlower7').first().evaluate(n=>getComputedStyle(n).animationName);
  A.equal(animation,width===834?'petalUnfurl7':'none');
  if(process.env.ULTRA_SHOTS){await p.waitForTimeout(850);await scene.screenshot({path:join(process.env.ULTRA_SHOTS,'terrace-bloom-'+width+'.png'),animations:'disabled'});}
  await p.reload();await val('cityRoom','garden','2');A.equal(await e('gardenBloom7').isVisible(),true);
  A.equal(await bed.locator('.gardenFlower7').first().evaluate(n=>getComputedStyle(n).animationName),'none');
  await tap('branch7');await tap('sluice7');await e('cityWon').waitFor();
  A.equal(await room.getAttribute('data-garden'),'2');A.equal(await e('gardenBloom7').isVisible(),true);
  A.deepEqual(errors,[]);console.log(eng,width,height,'actual flower stages, dry unchanged without air, real watering endpoint, bloom policy, reload, final gate');await p.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
