const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),A=require('node:assert/strict');
const [before,after,output]=process.argv.slice(2);
(async()=>{for(const engine of ['chromium','webkit']){
 const b=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 try{for(const [kind,root] of [['before',before],['after',after]]){
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  await p.goto(pathToFileURL(join(root,'restore.html')).href);
  await p.evaluate(async()=>{
   const refs=[...document.querySelectorAll('#cityScene image')].map(i=>i.getAttribute('href')).filter(r=>r&&r.startsWith('assets/'));
   const uniq=[...new Set(refs)];await Promise.all(uniq.map(async url=>{const im=new Image();im.src=url;await im.decode();}));
   await document.fonts.ready;
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  });
  const el=id=>p.locator('#'+id);const snap=async state=>{await p.evaluate(()=>document.activeElement?.blur());await p.waitForTimeout(100);return el('cityScene').screenshot({path:join(output,engine+'-390-static-'+kind+'-'+state+'.png'),animations:'disabled'});};
  await snap('closed');await el('mouth7').tap();A.equal(await el('mouth7').getAttribute('aria-pressed'),'true');await snap('open');
  await p.close();
 }}finally{await b.close();}
}})().catch(e=>{console.error(e);process.exitCode=1});
