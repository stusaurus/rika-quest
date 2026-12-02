const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
  await p.addInitScript(()=>{
   window.__qaOscillators=0;window.__qaFlow={start:0,stop:0};window.__qaOneShot=0;
   const E=window.AudioContext||window.webkitAudioContext;
   if(!E)return;
   const createFlow=E.prototype.createBufferSource;
   E.prototype.createBufferSource=function(){
    const source=createFlow.call(this);
    for(const name of ['start','stop']){
     const orig=source[name].bind(source);
     source[name]=(...args)=>{if(source.loop)window.__qaFlow[name]++;else if(name==='start')window.__qaOneShot++;return orig(...args);};
    }
    return source;
   };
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
  await tap('valve5');await tap('ventHigh5');await p.waitForFunction(()=>document.querySelector('#reservoir').dataset.water!=='24');
  A.equal(await count(),0,'silent audio remains silent while the apparatus animates');
  const flow=()=>p.evaluate(()=>window.__qaFlow);
  A.deepEqual(await flow(),{start:0,stop:0},'muted separate air/flow does not start a buffer source');
  await tap('valve5');await tap('refill');await tap('ventHigh5'); // sealed for the intermittent pass
  await tap('sceneSound');await p.waitForFunction(()=>window.__qaOscillators>=2);
  await tap('chute5');await tap('valve5');
  await p.waitForFunction(()=>document.querySelector('#reservoir').dataset.phase==='bubble');
  A.deepEqual(await flow(),{start:0,stop:0},'intermittent pour and glug are not a continuous loop');
  A.ok(await count()>=6,'intermittent drop and glug scheduled real audio cues');
  await tap('ventHigh5');
  await p.waitForFunction(()=>window.__qaFlow.start===1);
  A.equal(await e('inlet5').isVisible(),true);
  A.match(await e('flowBody5').getAttribute('d'),/^M538 /);
  await tap('sceneSound');A.deepEqual(await flow(),{start:1,stop:1});
  await tap('sceneSound');await p.waitForFunction(()=>window.__qaFlow.start===2);
  await tap('valve5');A.deepEqual(await flow(),{start:2,stop:2});
  A.equal(await e('flowBody5').getAttribute('d'),'');
  await tap('sceneSound');

  await p.locator('.brand').tap();await p.waitForURL(/relay\.html\?sfx=off$/);
  A.equal(await e('sceneSound').getAttribute('aria-pressed'),'false');
  await tap('gateValve');
  await e('rearKnob').focus();await p.keyboard.press('ArrowRight');
  A.equal(await p.evaluate(()=>window.__qaOneShot),0,'muted vent stays silent');
  await tap('sceneSound');await p.waitForFunction(()=>window.__qaOscillators>=2);
  // Let the muted visual puff settle so this is a new physical push.
  await e('ventWisps').waitFor({state:'hidden'});
  await e('rearKnob').focus();await p.keyboard.press('ArrowRight');
  await p.waitForFunction(()=>window.__qaOneShot===1);
  A.deepEqual(await flow(),{start:0,stop:0},'relay uses a short hiss, never the water loop');
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  console.log(eng,'actual Web Audio scheduled opt-in cue and liquid release; preference carried both ways, default and muted remain silent');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
