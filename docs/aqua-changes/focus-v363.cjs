const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),verify=require('./city-intake-v363-flow.cjs');
const [before,after,proof]=process.argv.slice(2),eng=process.env.ENGINE||'chromium';
(async()=>{
 const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 try{for(const w of (process.env.INTAKE_WIDTH?[+process.env.INTAKE_WIDTH]:[320,390,834]))for(const part of (w===390&&!process.env.INTAKE_NO_BASE?['before','after']:['after'])){
  const page=await b.newPage({viewport:{width:w,height:w===834?1112:844},hasTouch:true,reducedMotion:'reduce'});
  const missing=[],errors=[],external=[],e=id=>page.locator('#'+id);
  page.on('pageerror',x=>errors.push(x.message));page.on('request',q=>{if(/^https?:/.test(q.url()))external.push(q.url());});
  page.on('requestfailed',q=>{if(!['net::ERR_ABORTED','Cancelled','Load request cancelled'].includes(q.failure()?.errorText))missing.push(q.url());});
  await page.goto(pathToFileURL(join(part==='before'?before:after,'restore.html')).href);
  const img=n=>join(proof,eng+'-'+w+'-'+part+'-'+n+'.png');
  const snap=async n=>e('cityScene').screenshot({path:img(n),animations:'disabled'});
  if(part==='before'){
   await snap('closed');await e('bookCase7').tap();await e('branch7').tap();await e('mouth7').tap();await snap('open-idle');
  }else await verify(page,e,img);
  A.deepEqual(errors,[]);A.deepEqual(missing,[]);A.deepEqual(external,[]);
  await page.close();console.log(eng,w,part,'exact click on cap, same no-air failure/route, reload, keyboard and archived local art');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
