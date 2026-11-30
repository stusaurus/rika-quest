const A=require('node:assert/strict');
async function playStage7({p,swipe,capture,width}){
 await p.waitForURL('**/stage7.html');
 const hint=p.locator('#hint7'),progress=p.locator('#progress7'),win=p.locator('#win7');
 const fixture=async()=>{await p.locator('#cityScene').waitFor({state:'visible'});A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)};
 const goal=(key,val)=>p.waitForFunction(([k,v])=>document.querySelector('#progress7')?.dataset[k]===v,[key,String(val)]);
 const phrase=t=>p.waitForFunction(t=>document.getElementById('hint7').textContent.includes(t),t);
 const click=id=>p.locator('#'+id).click();
 const select=key=>p.locator('[data-hose="'+key+'"]').click();
 await fixture();A.equal(await win.isHidden(),true);
 await click('valve7');await phrase('空気が入れる');
 A.equal(await progress.getAttribute('data-reservoir'),'9');
 await click('valve7');await select('garden');await click('vent7');await click('valve7');
 await goal('paper','wet');await phrase('ぬれた');
 await click('valve7');await click('plug7');await click('retry7');await goal('paper','dry');
 A.equal(await p.locator('#plug7').getAttribute('aria-pressed'),'true');
 await click('valve7');await phrase('庭へ');await click('valve7');
 await click('retry7');await goal('reservoir',9);
 if(width===1280){await p.locator('#junction7').focus();await p.keyboard.press('ArrowUp')}
 else{
  const svg=p.locator('#cityScene');await svg.scrollIntoViewIfNeeded();
  const [a,b]=await svg.evaluate((s)=>[[520,369],[617,333]].map(([x,y])=>{const q=s.createSVGPoint();q.x=x;q.y=y;const t=q.matrixTransform(s.getScreenCTM());return [t.x,t.y]}));
  const picked=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[role=button]')?.id??null,a);
  A.equal(picked,'junction7');
  await p.locator('#junction7').evaluate(e=>{
   const log=[];window.__qaJunction=log;
   for(const t of ['pointerdown','pointerup','pointercancel','lostpointercapture'])e.addEventListener(t,v=>log.push([v.type,v.pointerType]),{once:true});
  });
  await swipe(a,b,22);
  try{await p.waitForFunction(()=>document.querySelector('[data-hose="wheel"]').getAttribute('aria-pressed')==='true',null,{timeout:2500})}
  catch(e){throw new Error('junction input: '+JSON.stringify(await p.evaluate(()=>window.__qaJunction)),{cause:e})}
 }
 A.equal(await p.locator('[data-hose="wheel"]').getAttribute('aria-pressed'),'true');
 await capture('stage7-workshop');
 await p.reload();await fixture();
 A.equal(await p.locator('[data-hose="wheel"]').getAttribute('aria-pressed'),'true');
 A.equal(await p.locator('#vent7').getAttribute('aria-pressed'),'true');
 await click('valve7');await win.waitFor({state:'visible'});
 A.equal(await progress.getAttribute('data-turbine'),'5');A.equal(await progress.getAttribute('data-paper'),'dry');
 A.equal(await p.locator('#cityLights').getAttribute('opacity'),'1');A.equal(await p.locator('#cityBridge7').getAttribute('opacity'),'1');
 await capture('stage7-city-light');
 await p.reload();await win.waitFor({state:'visible'});
 await win.locator('summary').click();A.equal(await win.locator('li').count(),6);
 await click('retry7');A.equal(await win.isHidden(),true);await goal('reservoir',9);
 A.equal(await p.locator('[data-hose="wheel"]').getAttribute('aria-pressed'),'false');
}
module.exports={playStage7};
