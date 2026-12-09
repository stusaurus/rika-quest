const {strict:A}=require('node:assert'),{join}=require('node:path'),{readFileSync,writeFileSync}=require('node:fs'),{createServer}=require('node:http');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const [old,nw,proof]=process.argv.slice(2);
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'};
const server=createServer((req,res)=>{
 const [,key,...rest]=new URL(req.url,'http://127.0.0.1').pathname.split('/');
 const f=rest.join('/')||'index.html';
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/.test(f)){res.writeHead(404).end();return;}
 try{const body=readFileSync(join(key==='old'?old:nw,f));res.writeHead(200,{'content-type':types[f.split('.').at(-1)]});res.end(body);}catch{res.writeHead(404).end();}
});
(async()=>{
const engine=process.env.ENGINE||'chromium',priorOnly=process.env.OLD_ONLY==='1';
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
const summary=[];
try{
for(const width of [320,390,834]){
 for(const key of (priorOnly?['old']:['new'])){
  if(priorOnly&&width!==390)continue;
  const p=await browser.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});const errors=[],missing=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))missing.push(r.url());});
  const e=id=>p.locator('#'+id);
  const touch=engine==='chromium'?await p.context().newCDPSession(p):null;
  async function tap(id,dx=0,dy=0){
   await e(id).scrollIntoViewIfNeeded();
   const b=await e(id).boundingBox();A.ok(b,id);
   const x=b.x+b.width/2+dx,y=b.y+b.height/2+dy;
   if(touch){await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   else await p.touchscreen.tap(x,y);
  }
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')));
  const stat=(id,k,v)=>p.waitForFunction(([i,k,v])=>document.getElementById(i)?.dataset[k]===String(v),[id,k,v],{timeout:5000});
  const shot=async s=>{
   await p.evaluate(()=>document.activeElement?.blur());
   await e('al-panel').screenshot({path:join(proof,engine+'-'+width+'-'+key+'-'+s+'.png'),animations:'disabled'});
  };
  const visual=()=>e('al-hole').evaluate(x=>getComputedStyle(x).visibility);
  await p.goto('http://127.0.0.1:'+server.address().port+'/'+key+'/index.html');
  await tap('findCup');await stat('findCup','found',true);await tap('launch');await e('archiveLatch').waitFor();
  A.equal(await e('al-pierce').isVisible(),false);A.equal((await saved()).fit,'plain');
  A.equal(await visual(),'hidden');
  if(key==='new'){
   A.equal(await e('archiveLatch').getAttribute('data-wax-ready'),'false');
   const decode=await e('al-wax-vent-art-367').evaluate(async n=>{const i=new Image();i.src=n.href.baseVal;await i.decode();return [i.naturalWidth,i.naturalHeight,n.getAttribute('pointer-events')];});
   A.ok(decode[0]>=200&&decode[1]>=90&&decode[2]==='none',decode);
   await shot('idle');
  }
  await tap('al-inlet');await stat('archiveLatch','filling',true);await stat('archiveLatch','filling',false);
  A.equal((await saved()).ventLatch.latched,false);A.ok(Number(await e('al-level').getAttribute('height'))<5);
  A.equal(await e('al-take').isVisible(),false);
  await shot('sealed');
  if(key==='old'){await p.close();continue;}
  A.equal(await e('archiveLatch').getAttribute('data-wax-ready'),'true');
  const hit=await e('al-pierce').boundingBox();
  const center=await e('al-panel').evaluate(s=>{const q=s.createSVGPoint();q.x=288;q.y=121;const p=q.matrixTransform(s.getScreenCTM());return [p.x,p.y];});
  A.ok(hit.width>=44&&hit.height>=44);
  A.ok(Math.abs(hit.x+hit.width/2-center[0])<1&&Math.abs(hit.y+hit.height/2-center[1])<1);
  const off=12;
  const target=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[center[0]+off,center[1]+off]);
  A.equal(target,'al-pierce');
  if(width===834){
   await e('al-inlet').focus();
   await p.keyboard.press('Tab');
   await p.waitForFunction(()=>document.activeElement?.id==='al-pierce');
   const focus=await e('al-pierce').evaluate(x=>[x.matches(':focus-visible'),getComputedStyle(x,'::after').opacity]);
   A.equal(focus[0],true);A.ok(Number(focus[1])>.5,focus);
   await p.keyboard.press('Space');
  }
  else await tap('al-pierce',width===320?off:0,width===320?off:0);
  A.equal((await saved()).fit,'open');A.equal(await visual(),'visible');A.equal(await e('archiveLatch').getAttribute('data-wax-open'),'true');
  A.equal(await e('al-pierce').isVisible(),false);A.equal((await saved()).ventLatch.latched,false);
  await shot('open');
  await p.reload();await tap('launch');await e('archiveLatch').waitFor();A.equal(await visual(),'visible');
  await tap('al-inlet');await stat('archiveLatch','filling',true);
  await p.waitForFunction(()=>getComputedStyle(document.getElementById('al-outflow')).visibility==='visible');
  await shot('venting');
  await stat('archiveLatch','filling',false);await stat('archiveLatch','latched',true);
  A.ok(Number(await e('al-level').getAttribute('height'))>=82*.9);A.equal(await e('al-take').isVisible(),true);
  await shot('opened-gate');
  await tap('al-take');await e('archiveLatch').waitFor({state:'hidden'});
  A.equal((await saved()).ventLatch.phase,'transport');A.equal((await saved()).fit,'open');
  A.equal((await saved()).won,false);A.equal(await e('worldWaterGate').isVisible(),false);
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);A.deepEqual(errors,[]);A.deepEqual(missing,[]);
  const row={engine,width,hitWidth:hit.width,hitHeight:hit.height,oldVisualRingReplaced:true,offCenterTouch:width===320,keyboard:width===834,sealedNoGate:true,ventReload:true,activeAirEscape:true,gateAfterRise:true,sameCupAndLockedNextStage:true};summary.push(row);console.log(JSON.stringify(row));
  await p.close();
 }
}
if(!priorOnly)writeFileSync(join(proof,engine+'-focus.json'),JSON.stringify(summary,null,2));
}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
