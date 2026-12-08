const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{readFileSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),ice=require('./ice-to-reserve-v362.cjs'),linked=require('./linked-reserve-v362-flow.cjs');
const [before,after,proof,recorded]=process.argv.slice(2),eng=process.env.ENGINE||'chromium',fixture=JSON.parse(readFileSync(recorded,'utf8'));
A.ok(JSON.parse(fixture['rika-quest.aqua.glasshouse.v1']).solved);
(async()=>{
 const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 try{for(const w of (process.env.LV_WIDTH?[+process.env.LV_WIDTH]:[320,390,834]))for(const kind of (w===390&&!process.env.LV_SKIP_BEFORE?['before','after']:['after'])){
   const root=kind==='before'?before:after,p=await b.newPage({viewport:{width:w,height:w===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
   const errors=[],missing=[],external=[],e=id=>p.locator('#'+id);
   p.setDefaultTimeout(12000);
   p.on('pageerror',e=>errors.push(e.message));p.on('request',x=>{if(/^https?:/.test(x.url()))external.push(x.url());});
   p.on('requestfailed',r=>{if(!['net::ERR_ABORTED','Cancelled','Load request cancelled'].includes(r.failure()?.errorText))missing.push(r.url());});
   await p.goto(pathToFileURL(join(root,'linked-vessels.html')).href);A.ok(await e('lv-locked').isVisible());A.ok(!await e('lv-game').isVisible());
   await p.addInitScript(value=>{if(location.pathname.endsWith('/icewing.html')&&!localStorage.getItem('rika-quest.aqua.ultra7.v1'))for(const [k,v] of Object.entries(value))localStorage.setItem(k,v);},fixture);
   await p.goto(pathToFileURL(join(root,'icewing.html')).href);
   await ice(p,e,null,null,{reachVessels:true});
   const shot=n=>join(proof,eng+'-'+w+'-'+kind+'-'+n+'.png');
   if(kind==='before'){
    await e('lv-game').waitFor();
    const snap=n=>p.locator('.lv-scene').screenshot({path:shot(n),animations:'disabled'});
    await snap('fresh');await e('lv-wide-hit').tap();await snap('wide-low');await e('lv-refill').tap();await snap('wide-open');
   }else await linked(p,e,console.log,shot);
   A.deepEqual(errors,[]);A.deepEqual(missing,[]);A.deepEqual(external,[]);
   await p.close();console.log(eng,w,kind,'existing ice route and complete stone-gate puzzle in file:');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
