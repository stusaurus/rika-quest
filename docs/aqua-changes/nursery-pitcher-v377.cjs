const A=require('node:assert/strict'),{join}=require('node:path'),{writeFileSync}=require('node:fs');
module.exports=async({p,e,eng,width,inspect,until})=>{
 const old=process.env.V377_MODE==='old',folder=process.env.V377_PROOF,svg=e('canal-svg');
 const pitcher=e('nursery-painted-pitcher'),soil=e('nursery-painted-planter');
 const arts=await pitcher.evaluate(async n=>{const im=new Image();im.src=n.href.baseVal;await im.decode();return [n.href.baseVal,im.naturalWidth,im.naturalHeight,n.x.baseVal.value,n.y.baseVal.value,n.width.baseVal.value,n.height.baseVal.value];});
 A.ok(arts[0].endsWith(old?'canal-nursery-pitcher-painted-v1.webp':'canal-nursery-pitcher-dusk-original-v377.webp'));A.deepEqual(arts.slice(1),[212,184,347,283,70,61]);
 const read=async()=>{const n=(await inspect()).nursery;A.equal(n.supply+n.cup+n.soil+n.wet,4);return [n.supply,n.cup,n.soil];};
 const labels=process.env.V377_NO_LABELS==='1'?await p.addStyleTag({content:'#canal-hits span,#canal-hits [data-guided]::after{visibility:hidden!important}#canal-actor{transition:none!important}'}):null;
 const tap=async(locator,x0,y0,action)=>{
  await svg.scrollIntoViewIfNeeded();
  const pt=await locator.evaluate((n,[x0,y0])=>{const {x,y,width,height}=n.getBoundingClientRect(), a=x+x0*width,b=y+y0*height;return [a,b,document.elementFromPoint(a,b)?.closest('button')?.dataset.canalAction??null];},[x0,y0]);
  A.equal(pt[2],action,JSON.stringify(pt));await p.touchscreen.tap(pt[0],pt[1]);
 };
 const shot=async name=>{
  if(!folder)return;
  await e("canal-actor").evaluate(async n=>{n.getBoundingClientRect();await Promise.all(n.getAnimations().map(a=>a.finished.catch(()=>{})));});
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const f=join(folder,[eng,width,old?'old':'new',name].join('-'));const g=await pitcher.evaluate(q=>{
   const svg=q.ownerSVGElement.getBoundingClientRect(),im=q.getBoundingClientRect();const a=document.querySelector('#canal-actor').getBoundingClientRect();return {pitcher:[im.x-svg.x,im.y-svg.y,im.width,im.height],actor:[a.x-svg.x,a.y-svg.y,a.width,a.height]};
  });
  await svg.screenshot({path:f+'.png',animations:'disabled'});writeFileSync(f+'.json',JSON.stringify(g));
 };
 try{
  A.deepEqual(await read(),[4,0,0]);await shot('dry');
  await tap(pitcher,.49,.55,'nursery-fill');await until('nursery.cup',1);
  if(!old){await p.waitForFunction(()=>{const a=document.querySelector('#canal-actor').getBoundingClientRect(),v=document.querySelector('#nursery-painted-pitcher').getBoundingClientRect();return a.left>=v.right+2;});A.equal(await e('nursery-pitcher-meniscus').count(),1);}
  A.deepEqual(await read(),[3,1,0]);await shot('filled');
  await tap(soil,.49,.24,'nursery-pour');await until('nursery.soil',1);
  A.deepEqual(await read(),[3,0,1]);
  await tap(pitcher,.49,.55,'nursery-fill');await until('nursery.cup',1);await tap(soil,.49,.24,'nursery-pour');await until('nursery.soil',2);
  A.deepEqual(await read(),[2,0,2]);await shot('bloomed');
  const after=await inspect();A.equal(after.nursery.cupPours,2);A.equal(after.nursery.wickPours,0);
  A.ok(after.nursery.observed.includes('cup-fed'));A.ok(after.nursery.observed.includes('bloom'));A.equal(await p.locator('#canal-hits [data-canal-action="lift-yard"]').isEnabled(),true);
  await p.reload();await e('nursery-painted-equipment').waitFor();A.deepEqual(await inspect(),after);
  console.log(eng,width,'painted pitcher and planter hit by position; 2 fills/pours conserved all 4 units, leaves opened, route unlocked and reload persisted');
 }finally{if(labels)await labels.evaluate(n=>n.remove()).catch(()=>{});}
};
