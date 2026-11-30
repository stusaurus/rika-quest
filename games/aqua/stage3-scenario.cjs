const A=require('node:assert/strict');
const {playStage4}=require('./stage4-scenario.cjs');
/** Browser scenario for the draft stage: real pointer plus accessible fallback. */
async function playStage3({p,swipe,capture,width}){
  await p.waitForURL('**/stage3.html');
  await p.locator('#pusher').waitFor({state:'visible'});
  const obs=key=>p.locator('#'+key+'Witness').textContent();
  const lift=()=>p.locator('#liftState').getAttribute('data-output').then(Number);
  const press=()=>p.locator('#liftPush').click();
  const sample=async key=>{
   await p.locator('[data-medium="'+key+'"]').click();
   await press();
  };
  async function dragPusher(){
   await p.locator('#liftScene').scrollIntoViewIfNeeded();
   const [a,b]=await p.locator('#liftScene').evaluate(s=>{
    const scale=s.getScreenCTM();
    return [[217,159],[217,247]].map(([x,y])=>{const k=s.createSVGPoint();k.x=x;k.y=y;const q=k.matrixTransform(scale);return [q.x,q.y]});
   });
   await swipe(a,b,22);
  }
  A.equal(await lift(),0);A.match(await obs('air'),/まだ/);
  if(width===1280){await p.locator('#pusher').focus();await p.keyboard.press('ArrowDown');}
  else await dragPusher();
  A.match(await obs('air'),/大きく/);A.equal(await lift(),0);
  await sample('water');A.match(await obs('water'),/ほんの少し/);
  A.equal(await lift(),0);await p.locator('#latched').click();
  await sample('air');A.ok(await lift()>0&&await lift()<45);A.equal(await p.locator('#liftWin').isHidden(),true);
  await p.reload();await p.waitForFunction(()=>Number(document.getElementById('liftState').dataset.output)>0);
  A.match(await obs('air'),/大きく/);A.match(await obs('water'),/ほんの少し/);
  await sample('water');A.ok(await lift()>=45);await p.locator('#liftWin').waitFor({state:'visible'});await capture('stage3-lift');
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await p.reload();await p.locator('#liftWin').waitFor({state:'visible'});
  await p.locator('#stage4Continue').click();await playStage4({p,swipe,capture,width});
  await p.locator('a.brand').click();await p.waitForURL('**/stage3.html');
  await p.locator('#liftWin').waitFor({state:'visible'});
  await p.locator('#liftReset').click();A.equal(await p.locator('#stage4Continue').isHidden(),true);A.equal(await lift(),0);
  A.match(await obs('air'),/まだ/);A.match(await obs('water'),/まだ/);A.equal(await p.locator('#liftWin').isHidden(),true);
}
module.exports={playStage3};
