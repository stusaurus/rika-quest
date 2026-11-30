const A=require('node:assert/strict');
const {playStage5}=require('./stage5-scenario.cjs');
async function playStage4({p,swipe,capture,width}){
 await p.waitForURL('**/stage4.html');
 const stat=n=>p.locator('#relayRecord').getAttribute('data-'+n);const tip=()=>p.locator('#relayHint').textContent();
 const send=async()=>{await p.locator('#release4').click();await p.waitForFunction(()=>!document.getElementById('release4').disabled||!document.getElementById('relayWin').hidden)};
 const push=async k=>{const force=p.locator('#force4');await force.focus();for(let i=0;i<8;i++)await p.keyboard.press('ArrowLeft');for(let i=0;i<k;i++)await p.keyboard.press('ArrowRight');};
 A.equal(await stat('near'),'false');A.equal(await p.locator('#relayWin').isHidden(),true);
 await send();A.match(await tip(),/押しこんで/);
 await push(1);await send();A.match(await tip(),/手前/);
 await p.locator('#signalScene').scrollIntoViewIfNeeded();
 const [a,b]=await p.locator('#signalScene').evaluate(s=>{
  const r=s.getScreenCTM();return [[54,323],[92,324]].map(([x,y])=>{const k=s.createSVGPoint();k.x=x;k.y=y;const t=k.matrixTransform(r);return [t.x,t.y];});
 });
 await swipe(a,b,18);A.equal(await p.locator('#force4').inputValue(),'3');
 await send();A.equal(await stat('near'),'true');A.equal(await stat('far'),'false');
 await p.reload();await p.waitForFunction(()=>document.getElementById('relayRecord').dataset.near==='true');
 await push(6);await send();A.match(await tip(),/高さ/);
 await p.locator('[data-aim="1"]').click();await push(7);await send();A.match(await tip(),/通りすぎた/);
 await push(6);await send();A.equal(await stat('far'),'true');await p.locator('#relayWin').waitFor({state:'visible'});
 await capture('stage4-relays');
 await p.reload();await p.locator('#relayWin').waitFor({state:'visible'});
 await p.locator('#stage5Continue').click();await playStage5({p,swipe,capture,width});
 await p.locator('a.brand').click();await p.waitForURL('**/stage4.html');await p.locator('#relayWin').waitFor({state:'visible'});
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator('#reset4').click();A.equal(await stat('near'),'false');A.equal(await stat('far'),'false');
 A.equal(await p.locator('#relayWin').isHidden(),true);
}
module.exports={playStage4};
