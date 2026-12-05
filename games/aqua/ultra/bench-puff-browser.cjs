const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{for(const [width,height,reduced] of [[1280,900,false],[834,1112,false],[390,844,false],[844,390,true]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:reduced?'reduce':'no-preference'});
  const errors=[];p.on('pageerror',x=>errors.push(x.message));
  const e=id=>p.locator('#'+id),click=id=>e(id).click();
  const local=()=>p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1'));
  const shown=sel=>p.locator(sel).first().evaluate(n=>parseFloat(getComputedStyle(n).opacity)>.5);
  const shot=async tag=>{
   if(!process.env.ULTRA_SHOTS)return;
   mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});
   await e('bench').screenshot({path:join(process.env.ULTRA_SHOTS,width+'-'+tag+'.png'),animations:'disabled'});
  };
  await p.goto(pathToFileURL(join(__dirname,'index.html')).href);
  for(const id of ['findCup','scout','findPlug','findTube']){
   await click(id);
   if(id.startsWith('find'))await p.waitForFunction(id=>document.getElementById(id).dataset.found==='true',id);
  }
  await click('workshopDoor');await e('benchPuff').waitFor();
  const images=e('benchBellowsArt').locator('image');
  A.equal(await images.count(),3);
  for(const [part,w,h] of [['base',65,15],['lid',65,22],['pleats',65,30]]){
   const im=e('workshop-bellows-'+part);
   const decoded=await im.evaluate(async n=>{
    const image=new Image();
    image.src=n.href.baseVal;
    await image.decode();
    const rect=n.getBoundingClientRect();
    return [image.naturalWidth,image.naturalHeight,Number(n.getAttribute('width')),Number(n.getAttribute('height')),rect.width,rect.height,getComputedStyle(n).pointerEvents];
   });
   A.ok(decoded[0]>w&&decoded[1]>h&&decoded[2]===w&&decoded[3]===h&&decoded[4]>0&&decoded[5]>0&&decoded[6]==='none',JSON.stringify({part,decoded}));
  }

  const hit=await e('benchPuff').evaluate(btn=>{
   const r=btn.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
   return {width:r.width,height:r.height,hit:document.elementFromPoint(x,y)?.closest('button')===btn,bg:getComputedStyle(btn).backgroundImage,viewport:y>=0&&y<innerHeight};
  });
  A.ok(hit.width>=44&&hit.height>=44&&hit.hit&&hit.bg==='none'&&hit.viewport,JSON.stringify({width,hit}));
  const puff=async(fit,path,regex)=>{
   const before=await local(),count=await e('count').textContent();
   if(reduced)await e('benchPuff').press('Enter');
   else if(width<1000)await e('benchPuff').tap();
   else await click('benchPuff');
   A.equal(await e('bench').getAttribute('data-puff'),path);
   A.equal(await e('bench').getAttribute('data-puff-fit'),fit);
   A.match(await e('benchHint').textContent(),regex);
   await p.waitForTimeout(reduced?0:460);
   for(const [sel,route] of [['.jigOpen','hole'],['.jigTube','tube'],['.jigStop','stopped']])A.equal(await shown(sel),path===route,sel);
   A.equal(await local(),before);A.equal(await e('count').textContent(),count);
   if(width===390||width===834)await shot(fit);
  };
  const fit=async id=>{
   await p.locator('[data-part='+id+']').click();await click('socket-port');
   A.equal(await e('socket-port').getAttribute('data-fit'),id);
   A.equal(await e('bench').getAttribute('data-puff'),null);
  };
  await puff('open','hole',/上の穴から/);
  await fit('plug');await puff('plug','stopped',/出てこない/);
  await fit('tape');await puff('tape','stopped',/出てこない/);
  await fit('tube');await puff('tube','tube',/管の先/);
  await click('benchRestore');await puff('plain','stopped',/出てこない/);
  await click('fromBench');await e('tank').waitFor();A.equal(await e('bench').getAttribute('data-puff'),null);
  A.deepEqual(errors,[]);
  await p.close();console.log(eng,width,height,'5 fitted conditions, real inputs, same state before and after; water challenge remains reachable');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
