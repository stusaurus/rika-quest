const A=require('node:assert/strict'),{join}=require('node:path'),{writeFileSync}=require('node:fs');
module.exports=async({p,e,tapTouch,click,stat,eng,width,proof})=>{
 const g=e('bellTrial'),scene=p.locator('.bellScene'),valve=e('bellValve');
 const pack=id=>e(id).getAttribute('transform'),line=async()=>Number(await g.getAttribute('data-waterline'));
 const shot=async(tag)=>{
  if(!proof)return;
  await p.evaluate(()=>document.activeElement?.blur());
  await scene.scrollIntoViewIfNeeded();
  const box=await scene.boundingBox();
  const info=await scene.evaluate(el=>{
   const s=el.querySelector('svg'),m=new DOMMatrix([s.getScreenCTM().a,s.getScreenCTM().b,s.getScreenCTM().c,s.getScreenCTM().d,s.getScreenCTM().e,s.getScreenCTM().f]),r=el.getBoundingClientRect();
   const corner=(x,y)=>{const z=new DOMPoint(x,y).matrixTransform(m);return [z.x-r.x,z.y-r.y]};
   const wheel=el.querySelector('#archiveBellWheelPaint342').getBoundingClientRect();
   return {wheel:[wheel.x-r.x,wheel.y-r.y,wheel.right-r.x,wheel.bottom-r.y],rail:[corner(60,26),corner(500,50)],left:[corner(164,34),corner(192,219)],right:[corner(367,34),corner(398,219)],seat:[corner(193,204),corner(368,233)],real:{width:innerWidth,screen:devicePixelRatio}};
  });
  const fn=join(proof,[eng,width,process.env.V373_MODE??'new',tag].join('-'));
  await scene.screenshot({path:fn+'.png',animations:'disabled'});writeFileSync(fn+'.json',JSON.stringify({...info,box},null,2));
 };
 await e('bellEntry').waitFor();
 await click('bellEntry');await g.waitFor();await stat('bellTrial','phase','ready');
 A.equal(await e('tank').isVisible(),false);
 const old=await line();A.ok(old>155);
 A.equal(await e('bellFormerLevel').isVisible(),false);
 const initialCam=await pack('bellCamera');
 const art=await p.locator('[data-archive-gantry-v373]').evaluateAll(async a=>Promise.all(a.map(async e=>{
  const im=new Image();im.src=e.href.baseVal;await im.decode();
  return [im.naturalWidth,im.naturalHeight,e.getAttribute('pointer-events')];
 })));
 if(process.env.V373_MODE!=='old'){A.equal(art.length,4);A.ok(art.every(x=>x[0]>=40&&x[1]>=24&&x[2]==='none'));}
 const wheel=e('archiveBellWheelPaint342');
 const img=await wheel.evaluate(async a=>{const i=new Image();i.src=a.href.baseVal;await i.decode();return [i.naturalWidth,i.naturalHeight,a.getAttribute('pointer-events'),a.getAttribute('x'),a.getAttribute('width'),a.parentNode.id];});
 A.deepEqual(img,process.env.V373_MODE==='old'?[124,124,'none','-20','40','bellSpokes']:[292,292,'none','-20','40','bellSpokes']);
 const pos=await e('bellSpokes').evaluate(n=>getComputedStyle(n).transform);
 const bb=await valve.boundingBox();A.ok(bb.width>=44&&bb.height>=44&&await valve.evaluate(x=>{
  const r=x.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===x;
 }));
 const s=p.locator('[data-bell-predict=same]');await s.click();A.equal(await s.getAttribute('aria-pressed'),'true');
 A.equal(await line(),old);
 await shot('sealed');
 await tapTouch('bellValve');await stat('bellTrial','phase','vented');
 await p.waitForFunction(old=>{
   const cx=getComputedStyle(document.getElementById('bellSpokes')).transform;
   if(cx===old||cx==='none')return false;
   const m=new DOMMatrix(cx);
   return Math.abs(m.a-Math.cos(58*Math.PI/180))<.002;
 },pos);
 await p.waitForFunction(()=>Number(getComputedStyle(document.getElementById('bellVentRipples')).opacity)<.002);

 const opened=await line();A.ok(opened<old-55);
 A.match(await e('bellOutcome').textContent(),/予想：そのまま.*観察：.*水が上がった/);
 A.equal(await e('bellFormerLevel').isVisible(),true);
 await shot('vented');
 await click('bellRestart');await stat('bellTrial','phase','air');
 A.ok(Number(await g.getAttribute('data-rim'))<49);
 A.equal(await line(),183);A.notEqual(await pack('bellCamera'),initialCam);
 await stat('bellTrial','phase','ready');A.equal(await line(),old);A.equal(await pack('bellCamera'),initialCam);
 A.equal(await valve.isEnabled(),true);A.equal(await e('bellOutcome').isVisible(),false);
 await click('bellClose');A.equal(await g.isVisible(),false);A.equal(await e('tank').isVisible(),true);
 console.log(eng,width,JSON.stringify({realBellTap:true,ready:old,opened,wrongGuessCorrected:true,raisedClearsWater:true,reset:true,close:true,paintedParts:art.length}));
};
