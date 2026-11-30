const A=require('node:assert/strict');
const {playStage7}=require('./stage7-scenario.cjs');
async function playStage6({p,swipe,capture,width}){
 await p.waitForURL('**/stage6.html');await p.locator('#pipette6').waitFor({state:'visible'});
 const q=n=>p.locator('#recipe6').getAttribute('data-'+n).then(Number);
 const go=n=>p.locator('[data-place="'+n+'"]').click();const bulb=()=>p.locator('#bulb6').click();
 const hint=()=>p.locator('#mixHint').textContent();
 async function drag2(x,y){
  await p.locator('#mixScene').scrollIntoViewIfNeeded();
  const [a,b]=await p.locator('#mixScene').evaluate((s,pairs)=>pairs.map(([x,y])=>{
    const q=s.createSVGPoint();q.x=x;q.y=y;const t=q.matrixTransform(s.getScreenCTM());return [t.x,t.y]
  }),[x,y]);await swipe(a,b,22);
 }
 A.equal(await q('blue'),0);A.equal(await p.locator('#mixWin').isHidden(),true);
 if(width===1280){await p.locator('#pipette6').focus();await p.keyboard.press('Enter')}else await bulb();
 await bulb();A.match(await hint(),/空気が入った/);
 await bulb();await drag2([106,127],[239,254]);
 A.equal(await p.locator('[data-place="blue"]').getAttribute('aria-pressed'),'true');
 await bulb();A.match(await hint(),/色水が上がった/);
 await go('cup');await bulb();A.equal(await q('blue'),1);
 await p.reload();await p.waitForFunction(()=>document.getElementById('recipe6').dataset.blue==='1');
 async function add(source){
  // The prior successful deposit leaves the bulb pushed in.
  await go(source);await bulb();await go('cup');await bulb();
 }
 await add('blue');await add('blue');A.equal(await q('blue'),3);A.equal(await q('amber'),0);
 await add('amber');A.equal(await q('amber'),1);A.equal(await p.locator('#mixWin').isHidden(),true);
 await add('amber');A.equal(await q('amber'),2);A.equal(await p.locator('#mixWin').isVisible(),true);
 await capture('stage6-rune');
 await p.reload();await p.locator('#mixWin').waitFor({state:'visible'});
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator('#next7').click();
 await playStage7({p,swipe,capture,width});
 await p.locator('a.brand').click();await p.waitForURL('**/stage6.html');
 await p.locator('#mixWin').waitFor({state:'visible'});A.equal(await q('amber'),2);
 await p.locator('#reset6').click();A.equal(await q('blue'),0);A.equal(await p.locator('#mixWin').isHidden(),true);
}
module.exports={playStage6};
