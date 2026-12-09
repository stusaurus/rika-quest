const A=require('node:assert/strict');
module.exports=async function linked(p,e,log,shot,{stopHere=false,full=false}={}){
 const wait=(k,v)=>p.waitForFunction(([n,x])=>document.documentElement.dataset[n]===String(x),[k,v]);
 const snap=async n=>{if(shot)await p.locator('.lv-scene').screenshot({path:shot(n),animations:'disabled'});};
 const code=()=>p.evaluate(()=>localStorage.getItem('rika-quest.aqua.icewing.linked.v1'));
 const lvl=async id=>+(await e('lv-'+id+'-water').getAttribute('height'));
 const artDecoded=async()=>p.evaluate(async()=>{
  const s=document.querySelector('#lv-painted-reserve'),i=new Image();
  i.src=s.getAttribute('href');
  try{await i.decode();return i.naturalWidth>=250 && i.naturalHeight>=250;}catch{return false;}
 });
 const tap=async id=>{await e(id).scrollIntoViewIfNeeded();await e(id).tap();};
 const open=async expected=>{await wait('lvOpen',expected);A.equal(await e('lv-passage-hit').isVisible(),expected);};
 const expected=async (branch,refill=false)=>{
  const h=(14448+(refill?4200:0))/(112+(branch==='wide'?148:branch==='narrow'?72:0));
  const actual=await lvl('source');A.ok(Math.abs(actual-h)<.001,[h,actual]);
  if(branch!=='none')A.equal(actual,await lvl(branch));
  if(branch!=='narrow')A.equal(await lvl('narrow'),0);
  if(branch!=='wide')A.equal(await lvl('wide'),0);
 };
 const tapJug=async()=>{
  const btn=e('lv-reserve-hit'),img=e('lv-painted-reserve');await btn.scrollIntoViewIfNeeded();
  const b=await btn.boundingBox(),a=await img.boundingBox();
  A.ok(b&&b.width>=44&&b.height>=44,b);A.ok(a&&a.width>=32&&a.height>=32,a);
  const x=a.x+a.width*.56,y=a.y+a.height*.49;
  A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.id,[x,y]),'lv-reserve-hit');
  await p.touchscreen.tap(x,y);
 };
 await e('lv-game').waitFor();await expected('none');await open(false);
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 A.ok(await artDecoded());
 await snap('fresh');
 await tap('lv-wide-hit');await wait('lvPipe','wide');await expected('wide');await open(false);
 await snap('wide-low');
 if(full)await p.evaluate(()=>{
  window.__reserveAnimationSeen=false;
  const o=new MutationObserver(ms=>{if(ms.find(m=>m.attributeName==='data-lv-pour')&&document.documentElement.dataset.lvPour==='true')window.__reserveAnimationSeen=true;});
  o.observe(document.documentElement,{attributes:true});
 });
 await tapJug();await wait('lvRefilled',true);await expected('wide',true);await open(true);
 if(full)A.equal(await p.evaluate(()=>window.__reserveAnimationSeen),true);
 A.ok(await e('lv-reserve-hit').isDisabled());A.ok(await e('lv-refill').isDisabled());
 const old=await code();await e('lv-reserve-hit').dispatchEvent('click');A.equal(await code(),old);
 await p.waitForFunction(()=>!document.documentElement.dataset.lvPour);
 await snap('wide-open');
 await p.reload();await wait('lvRefilled',true);await expected('wide',true);await open(true);
 A.equal(await p.locator('html').getAttribute('data-lv-pour'),null);A.equal(await code(),old);
 if(!full){
  await tap('lv-reset');await wait('lvPipe','none');await expected('none');await open(false);
  await tap('lv-narrow-hit');await wait('lvPipe','narrow');await expected('narrow');await open(true);
  A.ok(await e('lv-reserve-hit').isEnabled());await snap('narrow-open');
  await tap('lv-reset');await wait('lvPipe','none');await expected('none');await open(false);
  const jug=e('lv-reserve-hit');await jug.focus();await jug.press('Enter');await wait('lvRefilled',true);await expected('none',true);await open(false);
  A.equal(await p.evaluate(()=>document.activeElement?.id),'lv-narrow-hit');
  A.equal(await p.locator('html').getAttribute('data-lv-pour'),null,'reduced motion must suppress the pour');
  await tap('lv-reset');await wait('lvRefilled',false);await tap('lv-wide');await expected('wide');await open(false);
  await tap('lv-refill');await wait('lvRefilled',true);await expected('wide',true);await open(true);
 }
 if(!stopHere){
  await tap('lv-passage-hit');await p.waitForURL('**/canal.html?arrive=ice-stone');
  await p.waitForFunction(()=>document.documentElement.dataset.canalRoom==='gallery');
  A.ok(await e('ice-stone-outing').isVisible());
 }
 if(log)log('Linked vessels: actual jug hit, wide initially low, equal surfaces, 4200 reserve once, reload, corridor'+(full?' (fresh full route)':', narrow path and reset/keyboard/old fallback'));
};
