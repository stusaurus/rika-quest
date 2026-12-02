const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
  await p.addInitScript(()=>{
   window.__qaOscillators=0;
   const E=window.AudioContext||window.webkitAudioContext;
   if(!E)return;
   const fn=E.prototype.createOscillator;
   E.prototype.createOscillator=function(){
    const n=fn.call(this);
    const start=n.start.bind(n);
    n.start=(...args)=>{window.__qaOscillators++;return start(...args);};
    return n;
   };
  });
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap();
  const count=()=>p.evaluate(()=>window.__qaOscillators);
  await p.goto(pathToFileURL(join(__dirname,'mix.html')).href);
  await e('sceneSound').waitFor();
  A.equal(await e('sceneSound').getAttribute('aria-pressed'),'false');
  await tap('mixAssistToggle');await tap('handle6');await tap('water6');await tap('handle6');A.equal(await count(),0);
  await tap('sceneSound');A.equal(await e('sceneSound').getAttribute('aria-pressed'),'true');
  await p.waitForFunction(()=>window.__qaOscillators>=2);
  await tap('cup6');await tap('handle6');
  await p.waitForFunction(()=>window.__qaOscillators>=4);
  await p.locator('.brand').tap();await p.waitForURL(/reservoir\.html\?sfx=on$/);
  A.equal(await e('sceneSound').getAttribute('aria-pressed'),'true');
  A.equal(await count(),0,'game never plays a cue automatically during page load');
  await tap('sceneSound');A.equal(await e('sceneSound').getAttribute('aria-pressed'),'false');
  await tap('outlet');await tap('ventHigh5');await p.waitForFunction(()=>document.querySelector('#reservoir').dataset.water!=='24');
  A.equal(await count(),0,'silent audio remains silent while the apparatus animates');
  await p.locator('.brand').tap();await p.waitForURL(/relay\.html\?sfx=off$/);
  A.equal(await e('sceneSound').getAttribute('aria-pressed'),'false');
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  console.log(eng,'actual Web Audio scheduled opt-in cue and liquid release; preference carried both ways, default and muted remain silent');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
