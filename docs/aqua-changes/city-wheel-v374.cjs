const A=require('node:assert/strict'),{join}=require('node:path'),{writeFileSync}=require('node:fs');
module.exports=async({p,e,eng,width,proof})=>{
 const svg=e('cityMachine7'),tile=e('wheel7'),room=e('cityRoom');
 const data=()=>room.getAttribute('data-running-wheel');
 const clock=()=>tile.evaluate(t=>{const a=t.getAnimations()[0];return [getComputedStyle(t).animationPlayState,getComputedStyle(t).transform,getComputedStyle(t).transformOrigin]});
 const asset=await e('wheelPaint7').evaluate(async n=>{
  const i=new Image();i.src=n.href.baseVal;await i.decode();
  return {w:i.naturalWidth,h:i.naturalHeight,src:n.getAttribute('href'),box:[n.x.baseVal.value,n.y.baseVal.value,n.width.baseVal.value,n.height.baseVal.value]};
 });
 A.deepEqual(asset.box,[647,287,112,112]);
 A.equal(await data(),'false');A.equal((await clock())[0],'paused');
 if(process.env.V374_MODE!=='old'){A.ok(asset.src.endsWith('v374.webp'));A.equal(asset.w,asset.h);}
 const shot=async state=>{
  if(!proof)return;
  await p.evaluate(()=>document.activeElement?.blur());await svg.scrollIntoViewIfNeeded();
  const plane=await svg.evaluate(e=>{
   const r=e.getBoundingClientRect(),m=e.getScreenCTM();
   const coords=(x,y)=>{const p=new DOMPoint(x,y).matrixTransform(m);return [p.x-r.x,p.y-r.y]};
   return {area:[coords(647,287),coords(759,399)],center:coords(703,343)};
  });
  const f=join(proof,[eng,width,process.env.V374_MODE||'new',state].join('-'));
  await svg.screenshot({path:f+'.png',animations:'disabled'});writeFileSync(f+'.json',JSON.stringify(plane,null,2));
 };
 await shot('dry');
 return {blocked:async()=>{
  A.equal(await data(),'false');A.equal((await clock())[0],'paused');
 },start:async()=>{
  await p.waitForFunction(()=>document.querySelector('#cityRoom')?.dataset.runningWheel==='true');
  const frames=await tile.evaluate(el=>new Promise(resolve=>{
   const rows=[],first=performance.now();
   const gather=(t)=>{
    const s=getComputedStyle(el),m=new DOMMatrixReadOnly(s.transform);
    const p=new DOMPoint(703,343).matrixTransform(el.transform.baseVal.consolidate()?.matrix||new DOMMatrix());
    rows.push([t,m.a,m.b,m.e,m.f,s.transformOrigin,p.x,p.y,s.animationPlayState]);
    if(t-first<420)requestAnimationFrame(gather);else resolve(rows);
   };requestAnimationFrame(gather);
  }));
  A.ok(frames.length>=2);
  A.ok(frames.some(f=>Math.abs(f[2])>.09&&f[8]==='running'));
  A.ok(frames.every(f=>f[5]==='703px 343px'&&f[6]===703&&f[7]===343));
  if(proof)writeFileSync(join(proof,[eng,width,process.env.V374_MODE||'new','wheel-motion.json'].join('-')),JSON.stringify(frames,null,2));
 },won:async()=>{
  A.equal(await data(),'false');A.equal((await clock())[0],'paused');
  const lamps=await e('cityLights7').evaluate(x=>Number(getComputedStyle(x).opacity));
  A.ok(lamps>.9);
  console.log(eng,width,JSON.stringify({art:asset.src,center:[703,343],airClosedAndGardenStill:true,actualWheelMotion:true,finalStillAndLampsOn:true}));
 }};
};
