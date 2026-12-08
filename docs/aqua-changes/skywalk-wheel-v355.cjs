const A=require('node:assert/strict'),{join}=require('node:path'),fs=require('node:fs'),{createServer}=require('node:http');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const root=process.argv[2]||join(__dirname,'..','dist'),proof=process.env.PROOF_DIR,eng=process.env.ENGINE;
const key='rika-quest.aqua.canal-city.v1',mainkey='rika-quest.aqua.ultra7.v1';
const http=createServer((req,res)=>{
 const s=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'canal.html';
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|js|css|webp)$/.test(s)){res.writeHead(404).end();return;}
 const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp'};
 try{const payload=fs.readFileSync(join(root,s));res.writeHead(200,{'Content-Type':types[s.split('.').at(-1)]}).end(payload);}
 catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
(async()=>{
 await new Promise(r=>http.listen(0,'127.0.0.1',r));
 const b=await pw[eng].launch(eng==='chromium'?{ignoreDefaultArgs:['--disable-dev-shm-usage']}:{});
 try{for(const width of [320,390,834]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});
  p.setDefaultTimeout(12000);
  const e=id=>p.locator('#'+id),room=id=>p.waitForFunction(id=>document.documentElement.dataset.canalRoom===id,id);
  const scene=e('canal-svg'),hit=k=>p.locator('#canal-hits [data-canal-action="'+k+'"]'),action=k=>p.locator('#canal-actions [data-canal-action="'+k+'"]');
  const bytes=()=>p.evaluate(k=>localStorage.getItem(k),key);
  const errors=[],missing=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))missing.push(r.url());});
  await p.addInitScript(m=>{sessionStorage.setItem('qa-skywalk-input',String(Date.now()));if(!localStorage.getItem(m))localStorage.setItem(m,JSON.stringify({seal:true,vent:true,hose:'garden',flow:false,reservoir:2,catchWater:0,turbine:5,garden:2,libraryDry:true,city:true,attempted:true,status:'restored'}));},mainkey);
  await p.goto('http://127.0.0.1:'+http.address().port+'/canal.html');
  await p.evaluate(k=>{
   const M=window.AquaCanalRoute,q={...M.initial(),found:true,primed:true,clipped:true,tube:'placed',intake:'low',outlet:'lower',tank:1,garden:5,fountain:2,visited:['terrace','workbench','waterworks','garden','fountain'],observed:['garden','restored','fountain-ready']};
   if(!M.valid(q)||M.skyline(q).wheel)throw Error('invalid existing bridge checkpoint');
   localStorage.setItem(k,JSON.stringify(q));
  },key);
  await p.reload();await room('terrace');
  await action('skywalk').tap();await room('skywalk');
  A.equal(await e('sky-wheel-runoff').count(),0);A.equal(await e('sky-wheel-rest').count(),1);
  A.equal(await p.locator('[data-sky-landmark="wheel"]').getAttribute('data-restored'),'false');
  const proofShot=async n=>{
   if(!proof||width!==390)return;
   const clean=await p.addStyleTag({content:'#canal-hits span,#canal-hits button::after,#canal-actor{visibility:hidden}'});
   await scene.screenshot({path:join(proof,eng+'-'+width+'-'+n+'.png'),animations:'disabled'});
   await clean.evaluate(z=>z.remove());
  };
  await proofShot('before-wheel-repair');
  await action('terrace').tap();await room('terrace');await action('fountain').tap();await room('fountain');await action('gallery').tap();await room('gallery');
  await action('gallery-release').tap();await action('gallery-switch').tap();await action('gallery-release').tap();await action('gallery-release').tap();
  A.ok(await p.evaluate(k=>AquaCanalRoute.skyline(JSON.parse(localStorage.getItem(k))).wheel,key));
  await action('fountain').tap();await room('fountain');await action('terrace').tap();await room('terrace');await action('skywalk').tap();await room('skywalk');
  const restored=await bytes(),curve=p.locator('.sky-wheel-beads'),path=e('sky-wheel-runoff');
  A.equal(await path.getAttribute('pointer-events'),'none');
  A.equal(await path.getAttribute('aria-hidden'),'true');
  A.ok(await curve.evaluate(n=>n.getTotalLength()>160));
  A.equal(await curve.evaluate(n=>getComputedStyle(n).animationName),'sky-wheel-stream');
  A.ok(await curve.evaluate(async n=>{const s=getComputedStyle(n).strokeDashoffset;await new Promise(r=>setTimeout(r,165));return s!==getComputedStyle(n).strokeDashoffset;}));
  const w=await scene.boundingBox(),hg=await hit('sky-wheel').boundingBox();
  A.ok(w&&hg&&hg.width>=44&&hg.height>=44&&Math.abs((hg.x+hg.width/2-w.x)/w.width-236/860)<.025);
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>getComputedStyle(document.querySelector('.sky-wheel-beads')).animationName==='none');
  A.ok(await curve.evaluate(n=>Number(getComputedStyle(n).opacity)>.3));
  await proofShot('after-wheel-repair');
  await hit('sky-compare').tap();A.equal(await e('sky-view').getAttribute('data-compare'),'previous');
  A.equal(await path.count(),0);A.equal(await e('sky-wheel-rest').count(),1);A.equal(await bytes(),restored);await proofShot('compare-the-past');
  await action('sky-compare').press('Enter');A.equal(await e('sky-view').getAttribute('data-compare'),'live');
  A.equal(await path.count(),1);A.equal(await e('sky-wheel-rest').count(),0);A.equal(await bytes(),restored);
  await p.reload();await room('skywalk');A.equal(await path.count(),1);A.equal(await bytes(),restored);
  A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));A.deepEqual(errors,[]);A.deepEqual(missing,[]);
  console.log(eng,width,'real gallery restore, on-object skywalk comparison, visible water follows artwork, reduced motion, no mutation while comparing, exact reload');
  await p.close();
 }} finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>http.close());
