const A=require('node:assert/strict'),{join}=require('node:path'),{writeFileSync}=require('node:fs');
module.exports=async({p,e,eng,width})=>{
 const old=process.env.V376_MODE==='old',proof=process.env.V376_FOCUS;
 const lever=e('district-flow-lever'),scene=e('canal-svg');
 await scene.scrollIntoViewIfNeeded();
 const parts=await lever.evaluate(async n=>Promise.all([...n.querySelectorAll('[data-cliff-lever-part]')].map(async q=>{
  const i=new Image();i.src=q.href.baseVal;await i.decode();
  return [q.dataset.cliffLeverPart,q.href.baseVal,i.naturalWidth,i.naturalHeight,q.x.baseVal.value,q.y.baseVal.value,q.width.baseVal.value,q.height.baseVal.value];
 })));
 A.deepEqual(parts.map(x=>x.slice(2)),[[410,220,-41,-18,82,44],[220,85,-7.5,-8.5,44,17],[105,115,-27.5,-34.5,21,23]]);
 A.ok(parts.every(x=>x[1].endsWith(old?'painted-v1.webp':'original-v376.webp')));
 A.equal(await lever.getAttribute('transform'),'translate(490 299)');
 const open=async v=>p.waitForFunction(expected=>document.querySelector('#district-flow-lever')?.dataset.open===String(expected),v,{timeout:4000});
 const shot=async state=>{
  if(!proof)return;
  const geometry=await lever.evaluate(n=>{
   const r=n.ownerSVGElement.getBoundingClientRect();
   return [...n.querySelectorAll('[data-cliff-lever-part]')].map(q=>{
    const m=q.getScreenCTM(),{x,y,width,height}=q.getBBox();return [[x,y],[x+width,y],[x+width,y+height],[x,y+height]].map(([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(m);return [p.x-r.x,p.y-r.y]});
   });
  });
  const file=join(proof,[eng,width,old?'old':'new',state].join('-'));
  const labels=process.env.V376_NO_LABELS==='1'?await p.addStyleTag({content:'#canal-hits span,#canal-hits [data-guided]::after{visibility:hidden!important}'}):null;
  try{await scene.screenshot({path:file+'.png',animations:'disabled'});}finally{if(labels)await labels.evaluate(n=>n.remove());}writeFileSync(file+'.json',JSON.stringify(geometry,null,2));
 };
 const tapKnob=async()=>{
  const hit=p.locator('#canal-hits [data-canal-action="run"]');
  await hit.waitFor();
  const pt=await lever.locator('[data-cliff-lever-part="knob"]').evaluate(n=>{
   const rect=n.getBoundingClientRect(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
   return {x,y,hit:document.elementFromPoint(x,y)?.closest('button')?.dataset?.canalAction??null};
  });
  A.equal(pt.hit,'run',JSON.stringify(pt));await p.touchscreen.tap(pt.x,pt.y);
 };
 await open(false);
 await tapKnob();await open(false);
 await p.waitForFunction(()=>document.querySelector('#canal-note')?.textContent.includes('出口が水そうの水面と同じか高い'));
 A.equal(await e('canal-garden').textContent(),'0 / 5');
 await shot('closed-high');
 return {
  play:async()=>{
   await shot('closed-low');await tapKnob();await open(true);
   A.deepEqual(await lever.locator('[data-cliff-lever-part="knob"]').evaluate(n=>[n.x.baseVal.value,n.y.baseVal.value]),[9.5,-15.5]);
   A.match(await lever.locator('[data-cliff-lever-part="arm"]').getAttribute('transform'),/^matrix\(0\.714/);
   A.equal(await e('canal-live-pipe').getAttribute('data-flow'),'true');
   await shot('flowing');
  },
  done:async()=>{
   await open(false);A.equal(await e('canal-garden').textContent(),'5 / 5');A.equal(await e('district-garden-door').getAttribute('data-open'),'true');
   await shot('garden-restored');
   console.log(eng,width,JSON.stringify({art:parts.map(x=>x[1]),cliffLeverPaintClick:true,highOutletNoFlow:true,leverArmAndKnobFollowedOpen:true,waterReachedGarden:true,closedWhenComplete:true}));
  }
 };
};
