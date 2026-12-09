const {resolve,join}=require('node:path'),{pathToFileURL}=require('node:url'),A=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',width=eng==='webkit'?834:390;
 const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 try{
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});
  await p.goto(pathToFileURL(join(resolve(process.argv[2]),'reservoir.html')).href);
  const e=id=>p.locator('#'+id);
  await p.waitForFunction(()=>document.querySelector('#reservoir').dataset.ready==='true');
  const touch=eng==='chromium'?await p.context().newCDPSession(p):null;
  await require('./reservoir-v375-trough.cjs')({p,e,eng,width,proof:process.env.V375_FOCUS,touch});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
