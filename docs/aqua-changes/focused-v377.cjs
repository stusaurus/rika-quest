const {resolve,join}=require('node:path'),{pathToFileURL}=require('node:url'),{readFileSync}=require('node:fs'),A=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',width=eng==='webkit'?834:390;
 const b=await pw[eng].launch(eng==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 try{
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true});
  const f=JSON.parse(readFileSync(process.argv[3])),k='rika-quest.aqua.ultra7.v1';
  A.ok(f[k]);await p.addInitScript(([k,value])=>{if(!localStorage.getItem(k))localStorage.setItem(k,value);},[k,f[k]]);
  await p.goto(pathToFileURL(join(resolve(process.argv[2]),'restore.html')).href);
  const e=id=>p.locator('#'+id);
  await require('./district-v377.cjs')({p,e,eng,width,log:console.log});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
