const A=require('node:assert/strict');
module.exports=async function mirror(p,e,log,shot){
 const sq='rika-quest.aqua.balance-basin.v1';
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),sq);
 const flag=(name,value)=>p.waitForFunction(([n,v])=>document.documentElement.dataset[n]===v,[name,value]);
 const pan=()=>p.evaluate(()=>{
   const l=document.querySelector('#waterLeft'),r=document.querySelector('#waterRight'),s=document.querySelector('#basins'),flow=document.querySelector('#flow');
   return {l:+l.getAttribute('y'),r:+r.getAttribute('y'),left:document.querySelector('#bnReflectLeft').getAttribute('transform'),right:document.querySelector('#bnReflectRight').getAttribute('transform'),flow:flow.getAttribute('opacity'),
     w:s.getBoundingClientRect().width,targets:document.querySelectorAll('#bnPaintedReflections image').length};
 });
 const cap=async name=>{if(shot)await e('basins').screenshot({path:shot(name),animations:'disabled'});};
 const act=async id=>{const q=e(id);await q.scrollIntoViewIfNeeded();await q.tap();};
 const aligned=async ()=>{
  await flag('waterLevel','equal');const v=await pan();
  A.equal(v.l,v.r);A.equal(v.left,'translate(130 '+v.l+')');A.equal(v.right,'translate(514 '+v.r+')');A.equal(v.flow,'0');
 };
 A.ok(await e('mechanism').isVisible());A.equal(await e('closed').isVisible(),false);await flag('waterLevel','right-high');
 const first=await pan();A.equal(first.l-first.r,56);A.equal(first.left,'translate(130 '+first.l+')');A.equal(first.right,'translate(514 '+first.r+')');A.equal(first.targets,2);
 await cap('initial');
 await act('check');A.equal((await state()).solved,false);A.equal(await e('litCore').getAttribute('opacity'),'0');
 await e('wheelTap').focus();await e('wheelTap').press('Enter');await flag('basinCurrent','left');
 A.equal(await e('left').isDisabled(),true);A.equal(await e('right').isDisabled(),true);
 await aligned();A.equal((await state()).valve,true);A.deepEqual([ (await state()).left,(await state()).right ],[5,3]);
 await cap('even');
 await act('check');await flag('basinSolved','true');A.equal((await state()).seen,'joined');A.equal(await e('litCore').getAttribute('opacity'),'1');
 await cap('solved');
 await p.reload();await flag('basinSolved','true');await aligned();A.equal(await e('wheelTap').getAttribute('aria-disabled'),'true');
 await act('reset');await flag('waterLevel','right-high');A.equal((await state()).solved,false);A.equal(await e('litCore').getAttribute('opacity'),'0');
 await act('left');await act('left');await flag('waterLevel','left-high');
 await act('wheelTap');await flag('basinCurrent','right');await aligned();await act('check');await flag('basinSolved','true');A.equal((await state()).seen,'joined');
 await act('reset');
 await act('left');await aligned();await act('check');await flag('basinSolved','true');A.equal((await state()).seen,'manual');
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 A.ok(await p.locator('#solved a[href="starlight.html"]').isVisible());A.ok(await p.locator('#solved a[href="canal.html"]').isVisible());
 if(log)log('Water Mirror: unsolved at equal volume, actual opposite flow directions, still and level reflections, valve and manual solutions, reset, reload and onward link');
};
