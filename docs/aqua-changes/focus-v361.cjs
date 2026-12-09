const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{readFileSync}=require('node:fs'),pw=require('playwright'),focus=require('./ice-stones-v361-flow.cjs');
const [before,after,proof,recorded]=process.argv.slice(2),eng=process.env.ENGINE||'chromium',fixture=JSON.parse(readFileSync(recorded,'utf8'));
const stamp=JSON.parse(fixture['rika-quest.aqua.glasshouse.v1']);A.ok(stamp.solved);
(async()=>{
const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY}:{});
try{for(const w of (process.env.ICE_WIDTH?[+process.env.ICE_WIDTH]:[320,390,834]))for(const kind of (process.env.ICE_SKIP_BEFORE?['after']:w===390?['before','after']:['after'])){
 const p=await b.newPage({viewport:{width:w,height:w===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
 const root=kind==='before'?before:after,u=pathToFileURL(join(root,'icewing.html')).href,e=id=>p.locator('#'+id);
 const errors=[],missing=[],external=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('request',x=>{if(/^https?:/.test(x.url()))external.push(x.url());});
 p.on('requestfailed',r=>{if(!['net::ERR_ABORTED','Cancelled','Load request cancelled'].includes(r.failure()?.errorText))missing.push(r.url());});
 await p.goto(u);A.equal(await e('ice-game').isVisible(),false);
 await p.addInitScript(value=>{
  if(location.pathname.endsWith('/icewing.html')&&!localStorage.getItem('rika-quest.aqua.ultra7.v1'))for(const [k,v] of Object.entries(value))localStorage.setItem(k,v);
 },fixture);
 await p.reload();
 const shot=n=>join(proof,eng+'-'+w+'-'+kind+'-'+n+'.png'),snap=async n=>e('ice-scene').screenshot({path:shot(n),animations:'disabled'});
 if(kind==='after')await focus(p,e,console.log,shot,{stayCold:true});
 else{
  await e('ice-game').waitFor();await snap('water');
  await e('ir-freeze').tap();await p.waitForFunction(()=>document.documentElement.dataset.icePhase==='ice');await snap('frozen');
  await p.reload();await e('ir-melt').press('Enter');await p.waitForFunction(()=>document.documentElement.dataset.icePhase==='water');
  A.ok(await e('ir-ahead').isVisible());await p.reload();await e('ir-ahead').waitFor();await snap('open');
 }
 A.deepEqual(errors,[]);A.deepEqual(missing,[]);A.deepEqual(external,[]);await p.close();
 console.log(eng,w,kind,'file: cold room reached via previously recorded real campaign saves; saved keys unchanged');
}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
