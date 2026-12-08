const A=require('node:assert/strict'),fs=require('node:fs'),{join}=require('node:path'),{createServer}=require('node:http');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'), root=process.argv[2],baseline=process.argv[3],eng=process.env.ENGINE,proof=process.env.PROOF_DIR;
const lkey='rika-quest.aqua.ultra2.v1.bell1';
const server=createServer((req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname.slice(1), old=file.startsWith('base/');if(old)file=file.slice(5);
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|js|css|webp)$/.test(file))return res.writeHead(404).end();
 try{res.writeHead(200,{'Content-Type':{html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp'}[file.split('.').pop()]}).end(fs.readFileSync(join(old?baseline:root,file)));}
 catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await pw[eng].launch(eng==='chromium'?{ignoreDefaultArgs:['--disable-dev-shm-usage']}:{});
 try{for(const width of [320,390,834]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
   p.setDefaultTimeout(10000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const e=id=>p.locator('#'+id), data=(id,k,v)=>p.waitForFunction(([id,k,v])=>document.getElementById(id)?.dataset[k]===String(v),[id,k,v],{timeout:6000});
  const bytes=()=>p.evaluate(k=>localStorage.getItem(k),lkey);
  const keyBytes=()=>p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra2.v1'));
  const cts=eng==='chromium'?await p.context().newCDPSession(p):null;
  const shot=async name=>{if(width===390&&proof)await e('bellTank2').screenshot({path:join(proof,eng+'-'+name+'.jpg'),type:'jpeg',quality:86,animations:'disabled'});};
  async function point(scene,x,y){
   await e(scene).scrollIntoViewIfNeeded();
   return e(scene).evaluate((el,[x,y])=>{const r=el.createSVGPoint();r.x=x;r.y=y;const v=r.matrixTransform(el.getScreenCTM());return [v.x,v.y];},[x,y]);
  }
  async function stroke(a,b,cancel=false,afterMove=null){
   if(cts){const d=(type,q)=>cts.send('Input.dispatchTouchEvent',{type,touchPoints:q?[{x:q[0],y:q[1]}]:[]});
    await d('touchStart',a);
    for(let i=1;i<=9;i++)await d('touchMove',a.map((v,j)=>v+(b[j]-v)*i/9));
    if(afterMove)await afterMove();
    await d(cancel?'touchCancel':'touchEnd');
   }else{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:12});if(afterMove)await afterMove();if(cancel)await p.keyboard.press('Escape');await p.mouse.up();}
  }
  const drag=async (scene,a,z)=>stroke(await point(scene,...a),await point(scene,...z));
  const u='http://127.0.0.1:'+server.address().port;
  await p.goto(u+'/cistern.html');await e('hoseCoupler').tap();await drag('stageScene',[433,285],[600,365]);
  for(let i=0;i<2;i++){await drag('stageScene',[209,177],[209,81]);await drag('stageScene',[209,81],[209,177]);}
  await data('vesselState','air',16);await e('nextShaft').waitFor();
  const pre=await keyBytes();A.ok(pre);
  if(width===390){
   await p.goto(u+'/base/cistern.html');await e('bellEntry2').tap();await e('bellTapLeft2').waitFor();await shot('prior-rest');await p.goto(u+'/cistern.html');
  }
  await e('bellEntry2').tap();await e('bellTapLeft2').waitFor();await shot('painted-rest');
  const initial=await bytes(),expected='rotate(0 170 219)';
  for(const [side,x] of [['Left',84.5],['Right',255.5]]){
   const art=e('bellRim'+side+'Paint356'),control=e('bellTap'+side+'2'),box=await control.boundingBox();
   A.ok(box&&box.width>=44&&box.height>=44,[width,side,box]);
   const a=await point('bellTank2',x,243);
   A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('.bellTap2')?.id,a),'bellTap'+side+'2');
   A.deepEqual(await art.evaluate(async n=>{const image=new Image();image.src=n.href.baseVal;await image.decode();return [image.naturalWidth,image.naturalHeight,n.closest('#bellSource2')?.id,getComputedStyle(n).pointerEvents];}),[148,154,'bellSource2','none']);
  }
  const L=await point('bellTank2',84.5,243),cl=await point('bellTank2',84.5,222),ll=await point('bellTank2',84.5,195);
  const glass=e('bellSource2'),before=await e('bellRimLeftPaint356').boundingBox();
  await stroke(L,cl,!!cts,async ()=>{
   A.equal(await glass.getAttribute('data-rim'),'left');A.notEqual(await glass.getAttribute('transform'),expected);
   const moved=await e('bellRimLeftPaint356').boundingBox();A.ok(moved.y<before.y-2);
   if(width===390)await shot('painted-during-lift');
  });
  A.equal(await glass.getAttribute('data-rim'),null);A.equal(await glass.getAttribute('transform'),expected);A.equal(await bytes(),initial);
  await stroke(L,ll);await data('bellAlcove2','lost',8);await data('bellAlcove2','caught',0);await e('bellRetry2').waitFor();
  await shot('left-edge-miss');
  await e('bellRetry2').tap();await data('bellAlcove2','lost',0);
  const R=await point('bellTank2',255.5,243),rr=await point('bellTank2',255.5,195);
  await stroke(R,rr);await data('bellAlcove2','caught',8);await data('bellProof2','routes',2);await e('bellRetry2').waitFor();
  await shot('right-edge-rings');
  await e('bellRetry2').tap();await e('bellDockLeft2').press('Enter');await data('bellAlcove2','dock','left');
  await e('bellTapLeft2').press('Enter');await data('bellAlcove2','caught',8);await data('bellProof2','routes',3);await e('bellRetry2').waitFor();
  const saved=await bytes();A.equal(await keyBytes(),pre);await p.reload();
  await e('bellEntry2').tap();await data('bellProof2','routes',3);A.equal(await bytes(),saved);
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);
  if(width===390){await e('stageReset').click();await e('aquaReplayYes').click();await data('vesselState','air',0);await data('bellProof2','routes',0);A.equal(await e('bellEntry2').getAttribute('data-rung'),'false');}
  console.log(eng,width,'fresh pump win, painted-point rim, 44px, partial release or cancel restores, wrong edge miss, both viable routes, exact reload and main save, keyboard'+(width===390?', reset':''));await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
