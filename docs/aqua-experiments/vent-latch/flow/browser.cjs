const A=require('node:assert/strict'),fs=require('node:fs'),{join}=require('node:path'),{createServer}=require('node:http'),pw=require(process.env.PLAYWRIGHT_PACKAGE);
const mime={js:'text/javascript',html:'text/html; charset=utf-8',webp:'image/webp'};
const server=createServer((q,res)=>{const p=new URL(q.url,'http://localhost').pathname.replace(/^\//,'');if(!/^(assets\/)?[\w-]+\.(js|html|webp)$/.test(p))return res.writeHead(404).end();
 try{const v=fs.readFileSync(join(__dirname,p));res.writeHead(200,{'Content-Type':mime[p.split('.').at(-1)]});res.end(v);}catch{return res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/vent-latch.html',eng=process.env.ENGINE;
const browser=await pw[eng].launch(eng==='chromium'?{ignoreDefaultArgs:['--disable-dev-shm-usage']}:{});try{
 for(const width of [320,390,834]){
  const p=await browser.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});p.setDefaultTimeout(12000);
  const e=id=>p.locator('#'+id);const tap=id=>e(id).tap();let fails=[],errors=[];
  p.on('pageerror',x=>errors.push(x.message));p.on('response',x=>{if(x.status()>=400&&!x.url().endsWith('favicon.ico'))fails.push(x.url());});
  const stat=(k,v)=>p.waitForFunction(([k,v])=>document.querySelector('main').dataset[k]===String(v),[k,v]).catch(async err=>{throw Error(k+"="+v+"; "+await p.evaluate(()=>JSON.stringify({data:{...document.querySelector("main").dataset},angle:document.querySelector("#angle").value,position:document.querySelector("#vessel").getAttribute("transform"),message:document.querySelector("#status").textContent})),{cause:err})});
  await p.goto(base);await p.evaluate(()=>localStorage.setItem('rika-quest.aqua.ultra1.v1','untouched-sentinel'));
  A.equal(await e('pierce').isVisible(),false);A.equal(await e('remove').isVisible(),false);
  async function overlay(id,x,y){const box=await e(id).boundingBox();A.ok(box.width>=44&&box.height>=44);const pt=await e('panel').evaluate((s,[x,y])=>{const q=s.createSVGPoint();q.x=x;q.y=y;const r=q.matrixTransform(s.getScreenCTM());return [r.x,r.y];},[x,y]);A.ok(Math.abs(box.x+box.width/2-pt[0])<1&&Math.abs(box.y+box.height/2-pt[1])<1,{id,box,pt});}
  await overlay('inlet',87,277);
  const sprite=await p.evaluate(async()=>{
   const pipe=document.querySelector('#feedPipe'), wheel=document.querySelector('#feedWheel');
   const dims=[];
   for(const el of [pipe,wheel.querySelector('image')]){
    const i=new Image();i.src=el.getAttribute('href');await i.decode();dims.push([i.naturalWidth,i.naturalHeight]);
   }
   const a=wheel.getBBox();const pos=pipe.getBBox();
   return {dims,pivot:[a.x+a.width/2,a.y+a.height/2],elbow:pos.x+pos.width,pipeMatrix:[pipe.getCTM().a,pipe.getCTM().e,pipe.getCTM().f]};
  });
  A.deepEqual(sprite.dims,[[480,150],[200,200]]);A.deepEqual(sprite.pivot,[87,277]);A.ok(sprite.elbow>288);
  await p.evaluate(()=>{
   const wheel=document.getElementById('feedWheel'),pipe=document.getElementById('feedPipe');
   window.peak=0;window.pipeMoved=false;const q=pipe.getCTM();
   new MutationObserver(()=>{window.peak=Math.max(window.peak,+wheel.getAttribute('transform').match(/rotate\(([^ ]+)/)[1]);const k=pipe.getCTM();window.pipeMoved||=q.e!==k.e||q.f!==k.f||q.a!==k.a;}).observe(wheel,{attributes:true,attributeFilter:['transform']});
  });

  await tap('inlet');await stat('filling',true);await stat('filling',false);await stat('latched',false);A.ok(Number(await e('level').getAttribute('height'))<5);
  const turn=await p.evaluate(()=>({peak:window.peak,pipeMoved:window.pipeMoved,angle:document.querySelector('#feedWheel').getAttribute('transform')}));
  A.ok(turn.peak>=40&&turn.peak<=47&&!turn.pipeMoved,JSON.stringify(turn));
  A.equal(turn.angle,'rotate(0.00 87 277)');
  if(width===390)await e('panel').screenshot({path:join(__dirname,eng+'-390-closed.jpg'),type:'jpeg',quality:73});
  await overlay('pierce',288,121);await e('pierce').focus();await e('pierce').press('Enter');A.equal(await p.evaluate(()=>document.activeElement.id),'inlet');await stat('fit','open');await stat('latched',false);await p.evaluate(()=>{
   const gate=document.getElementById('gateFace'),level=document.getElementById('level');window.gateWitness=null;
   new MutationObserver(()=>{const y=Number(gate.style.transform.match(/[-.0-9]+/)?.[0]);if(y<-.1&&!window.gateWitness)window.gateWitness={level:Number(level.getAttribute('height')),y};}).observe(gate,{attributes:true,attributeFilter:['style']});
  });
  await tap('inlet');await stat('filling',true);
  A.equal(await e('remove').isVisible(),false);
  A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.vent-latch.proof.v1')).latched),false);
  await stat('filling',false);await stat('latched',true);
  const gateWitness=await p.evaluate(()=>window.gateWitness);
  A.ok(gateWitness.level>=82*.9&&gateWitness.y<0,JSON.stringify(gateWitness));A.ok(Number(await e('level').getAttribute('height'))>80);
  await p.reload();await stat('latched',true);A.equal(await e('inlet').isVisible(),false);await overlay('remove',288,238);await tap('remove');await stat('phase','transport');
  const cdp=eng==='chromium'?await p.context().newCDPSession(p):null;
  async function drag(from,points){
    const coords=await e('panel').evaluate((s,list)=>list.map(([x,y])=>{const p=s.createSVGPoint();p.x=x;p.y=y;const q=p.matrixTransform(s.getScreenCTM());return [q.x,q.y];}),[from,...points]);
    const first=coords.shift();
    if(cdp){
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:first[0],y:first[1]}]});let prev=first;for(const q of coords){for(let k=1;k<=7;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:prev[0]+(q[0]-prev[0])*k/7,y:prev[1]+(q[1]-prev[1])*k/7}]});prev=q;}
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{await p.mouse.move(...first);await p.mouse.down();for(const q of coords)await p.mouse.move(...q,{steps:10});await p.mouse.up();}
  }
  const home=[174,145],low=[320,325],dock=[642,325];
  const fresh=()=>p.waitForFunction(()=>document.getElementById('vessel').getAttribute('transform')==='translate(174 145) rotate(0)',null,{timeout:1500}).catch(async err=>{throw Error(await p.evaluate(()=>JSON.stringify({trace:window._pointerTrace, active:document.activeElement?.id,status:document.querySelector('#status').textContent})),{cause:err})});
  await p.evaluate(()=>{window._pointerTrace=[];for(const k of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(k,e=>window._pointerTrace.push([k,e.target.id,e.pointerType,e.clientX,e.clientY]),true)});
  const retry=async()=>{await tap('retry');await fresh();};
  await drag(home,[low,dock]);await stat('wet',true);await stat('leak','top');await tap('dock');await stat('phase','transport');await retry();
  await tap('plug');await stat('fit','plug');
  // Overhead route cannot cross the visible stone panel.
  await drag(home,[[640,145]]);
  A.ok(Number((await e('vessel').getAttribute('transform')).match(/translate\((\d+(?:\.\d+)?)/)[1])<458);
  await retry();await drag(home,[low]);await p.waitForFunction(()=>+(document.getElementById('vessel').getAttribute('transform').match(/translate\(\S+ (\S+)\)/)[1])>315);await stat('wet',false);await e('assist').locator('summary').tap();await e('angle').press('End');
  await stat('wet',true);await stat('leak','rim');await retry();await tap('tapeFit');await stat('fit','tape');
  await drag(home,[low,dock]);await stat('wet',false);await tap('dock');await stat('phase','done');
  if(width===390)await e('panel').screenshot({path:join(__dirname,eng+'-390-dry.jpg'),type:'jpeg',quality:72});
  await p.reload();await stat('phase','done');await tap('reset');await stat('phase','release');
  A.equal(await p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra1.v1')),'untouched-sentinel');
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  A.deepEqual(fails,[]);A.deepEqual(errors,[]);
  console.log(eng,width,'closed→pierce→rise→reload→same cup; open wet through top; tilted cork wet through rim; visible wall; tape dry; repeatable save and reset isolated');
  const q=await browser.newPage({viewport:{width,height:844},hasTouch:true,reducedMotion:'reduce'});
  await q.goto(base);await q.locator('#inlet').tap();await q.locator('#pierce').tap();await q.locator('#inlet').tap();
  A.equal(await q.locator('main').getAttribute('data-latched'),'true');
  A.equal(await q.locator('main').getAttribute('data-filling'),'false');
  A.equal(await q.locator('#feedWheel').getAttribute('transform'),'rotate(0.00 87 277)');
  await q.close();
  await tap('inlet');await stat('filling',true);await tap('reset');await stat('filling',false);
  await p.waitForTimeout(620);A.equal(await e('pierce').isVisible(),false);A.equal(await e('level').getAttribute('height'),'0');
  A.equal(await e('feedWheel').getAttribute('transform'),'rotate(0.00 87 277)');
  console.log(eng,width,'wheel feedback, fixed pipe, animated chamber, reduced-motion endpoint, reset cancels the stale frame');
  await p.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
