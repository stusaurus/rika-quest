const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   window.__notes=[];
   const T=window.AudioContext||window.webkitAudioContext;
   if(!T)return;
   const old=T.prototype.createOscillator;
   T.prototype.createOscillator=function(){
    const n=old.call(this),a=n.frequency,set=a.setValueAtTime.bind(a);
    a.setValueAtTime=(v,t)=>{window.__notes.push(v);return set(v,t)};
    return n;
   };
  });
  const url=pathToFileURL(join(__dirname,'reservoir.html')).href;
  const e=id=>p.locator('#'+id),tap=id=>e(id).tap();
  const notes=()=>p.evaluate(()=>window.__notes);
  const waitNote=x=>p.waitForFunction(x=>window.__notes.includes(x),x);
  const waitRoom=(key,value)=>p.waitForFunction(([k,v])=>document.querySelector('#reservoir').dataset[k]>=v,[key,value]);
  const reset=async()=>{
   await tap('reservoirReset');await p.locator('#aquaReplayYes').click();
   await waitRoom('water',24);await p.evaluate(()=>{window.__notes=[]});
  };
  await p.goto(url);await e('sceneSound').waitFor();A.equal(await e('sceneSound').getAttribute('aria-pressed'),'false');
  await tap('ventLow5');await waitRoom('sideLeak',1);A.deepEqual(await notes(),[]);
  await reset();await tap('sceneSound');await waitNote(659); // explicitly opt in
  await p.evaluate(()=>{window.__notes=[]});await tap('ventLow5');await waitNote(304);await waitRoom('sideLeak',1);
  A.ok(!(await notes()).some(n=>n===118||n===612));
  await reset();await tap('ventHigh5');await tap('valve5');await waitNote(118);await waitRoom('missedChute',3);
  A.ok(!(await notes()).some(n=>n===304||n===612));
  await reset();await tap('chute5');await tap('valve5');await waitNote(612);
  A.equal(await e('basin5').getAttribute('data-channel'),'1');
  A.ok(!(await notes()).some(n=>n===304||n===118));
  await tap('sceneSound');await p.evaluate(()=>{window.__notes=[]});
  // Keep the intermittent outlet on until another pulse reaches the basin.
  await p.waitForFunction(()=>+document.getElementById('basin5').dataset.channel>=2);
  A.deepEqual(await notes(),[]);
  A.deepEqual(errors,[]);
  console.log(eng,'actual Web Audio distinct wet ledge, stone floor and right basin, muted and reduced-motion behavior verified');
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
