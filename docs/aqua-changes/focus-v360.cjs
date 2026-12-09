const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),pw=require('playwright'),focus=require('./roof-greenhouse-v360-flow.cjs');
const [before,after,proof]=process.argv.slice(2),eng=process.env.ENGINE||'chromium';
const H=require(join(before,'restore-model.js'));
let city=H.act(H.INITIAL,'plug',true);city=H.act(city,'vent',true);city=H.act(city,'hose','wheel');city=H.act(city,'flow',true);
for(let i=0;i<5;i++)city=H.act(city,'tick');city=H.act(city,'hose','garden');city=H.act(city,'flow',true);for(let i=0;i<2;i++)city=H.act(city,'tick');A.ok(H.restore(city)?.city);
(async()=>{
const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY}:{});
try{for(const w of (process.env.V360_WIDTH?[+process.env.V360_WIDTH]:[320,390,834]))for(const kind of (process.env.V360_KIND?[process.env.V360_KIND]:w===390?['before','after']:['after'])){
 const p=await b.newPage({viewport:{width:w,height:w===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
 const root=kind==='before'?before:after,e=id=>p.locator('#'+id),to=s=>pathToFileURL(join(root,s+'.html')).href;
 const errors=[],missing=[],external=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('request',x=>{if(/^https?:/.test(x.url()))external.push(x.url());});
 p.on('requestfailed',r=>{if(!['net::ERR_ABORTED','Cancelled','Load request cancelled'].includes(r.failure()?.errorText))missing.push(r.url());});
 await p.goto(to('glasshouse'));A.equal(await e('glass-game').isVisible(),false);
 await p.goto(to('starlight'));A.equal(await e('observatory').isVisible(),false);
 await p.addInitScript(value=>{
  if(location.pathname.endsWith('/basin.html')&&!localStorage.getItem('rika-quest.aqua.ultra7.v1')){
   localStorage.setItem('rika-quest.aqua.ultra7.v1',JSON.stringify(value));localStorage.setItem('rika-quest.aqua.canal-city.v1',JSON.stringify({clock:{gate:true,cup:9,beat:3}}));
  }
 },city);
 await p.goto(to('basin'));await e('left').tap();await p.waitForFunction(()=>document.documentElement.dataset.waterLevel==='equal');await e('check').tap();await p.locator('#solved a[href="starlight.html"]').tap();
 const shot=s=>join(proof,eng+'-'+w+'-'+kind+'-'+s+'.png'),snap=async (id,n)=>e(id).screenshot({path:shot(n),animations:'disabled'});
 if(kind==='after'){
   await focus(p,e,console.log,shot);
   await e('glass-reset').tap();await p.waitForFunction(()=>document.documentElement.dataset.glassRise==='0,0');
   A.equal(await e('gh-pump').getAttribute('aria-disabled'),'false');A.equal(await e('gh-source').getAttribute('visibility'),'hidden');
   await e('glass-fill').tap();await p.waitForFunction(()=>document.documentElement.dataset.glassRise==='1,1');
   await e('glass-reset').tap();await p.waitForTimeout(500);
   A.equal(await p.evaluate(()=>document.documentElement.dataset.glassRise),'0,0');
   A.equal(await e('gh-pump').getAttribute('data-pulse'),'false');
 }else{
   await e('star-wheel-left').tap();
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('rika-quest.aqua.starlight-garden.v1')).water.join(',')==='2,3,3');
   await p.reload();await e('star-scene').waitFor();await snap('star-scene','left-open-idle');await e('star-wheel-right').tap();await p.waitForFunction(()=>document.documentElement.dataset.starAligned==='true');
   await e('star-check').tap();await e('star-glasshouse').tap();
   await snap('glass-scene','gh-dry');await e('glass-fill').tap();await p.waitForFunction(()=>document.documentElement.dataset.glassRise==='5,2');
   await snap('glass-scene','gh-wrong');await e('glass-swap').tap();await e('glass-fill').tap();await p.waitForFunction(()=>document.documentElement.dataset.glassRise==='2,5');
   await e('glass-check').tap();await snap('glass-scene','gh-solved');
 }
 A.deepEqual(errors,[]);A.deepEqual(missing,[]);A.deepEqual(external,[]);await p.close();
 console.log(eng,w,kind,'file: focused only with recorded doorway fixture');
}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
