const A=require('node:assert/strict');
const {playStage6}=require('./stage6-scenario.cjs');
async function playStage5({p,swipe,capture,width}){
 await p.waitForURL('**/stage5.html');
 const val=key=>p.locator('#waterInfo5').getAttribute('data-'+key).then(Number);
 const hint=()=>p.locator('#drainHint').textContent();
 const waitAmount=(key,n)=>p.waitForFunction(([k,n])=>Number(document.getElementById('waterInfo5').dataset[k])===n,[key,n]);
 const startDrain=()=>p.locator('#drain5').click();
 async function drag2(x,y){
  await p.locator('#reservoir').scrollIntoViewIfNeeded();
  const [a,b]=await p.locator('#reservoir').evaluate((s,r)=>r.map(([x,y])=>{const q=s.createSVGPoint();q.x=x;q.y=y;const v=q.matrixTransform(s.getScreenCTM());return [v.x,v.y]}),[x,y]);
  await swipe(a,b,21);
 }
 A.equal(await val('tank'),18);A.equal(await p.locator('#waterWin').isHidden(),true);
 await p.locator('#ventLower').click();await p.waitForFunction(()=>Number(document.getElementById('waterInfo5').dataset.spill)>0);
 A.match(await hint(),/横/);A.equal(await val('basin'),0);
 await p.locator('#reset5').click();A.equal(await val('tank'),18);
 await drag2([509,360],[604,359]);A.equal(await p.locator('#attach5').getAttribute('aria-pressed'),'true');
 await startDrain();await waitAmount('basin',2);
 await p.waitForFunction(()=>document.getElementById('drainHint').textContent.includes('流れが止まった'));
 A.equal(await val('tank'),16);
 await p.reload();await waitAmount('basin',2);A.equal(await val('tank'),16);
 await capture('stage5-stall');
 if(width===1280){await p.locator('#cap5').focus();await p.keyboard.press('Enter');}
 else await drag2([296,61],[372,63]);
 await waitAmount('basin',18);
 A.equal(await p.locator('#waterWin').isVisible(),true);A.equal(await val('spill'),0);
 await capture('stage5-waterwheel');
 await p.reload();await p.locator('#waterWin').waitFor({state:'visible'});
 await p.locator('#stage6Continue').click();await playStage6({p,swipe,capture,width});
 await p.locator('a.brand').click();await p.waitForURL('**/stage5.html');await p.locator('#waterWin').waitFor({state:'visible'});
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator('#reset5').click();
 A.equal(await val('tank'),18);A.equal(await val('basin'),0);A.equal(await p.locator('#waterWin').isHidden(),true);
}
module.exports={playStage5};
