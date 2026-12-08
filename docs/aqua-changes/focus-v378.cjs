const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{const [older,newer,proof]=process.argv.slice(2);process.env.V378_PROOF=proof;
 for(const eng of ['chromium','webkit']){
  const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
  try{for(const width of [320,390,834])for(const [mode,root] of [['old',older],['new',newer]]){
   process.env.V378_MODE=mode;const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});p.setDefaultTimeout(25000);
   try{
    const errs=[],broken=[];p.on('pageerror',e=>errs.push(e.message));p.on('requestfailed',x=>{if(!['net::ERR_ABORTED','Cancelled','Load request cancelled'].includes(x.failure()?.errorText))broken.push(x.url());});
    await p.goto(pathToFileURL(join(root,'shaft.html')).href);const e=id=>p.locator('#'+id);
    await p.waitForFunction(()=>document.querySelector('#shaft')?.dataset.ready==='true');
    await require('./shaft-grip-v378.cjs')({p,e,eng,width,touch:eng==='chromium'?await p.context().newCDPSession(p):null});
    A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    A.deepEqual(errs,[]);A.deepEqual(broken,[]);
   }finally{await p.close();}
  }}finally{await b.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
