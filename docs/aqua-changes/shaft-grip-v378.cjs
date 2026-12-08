const A=require('node:assert/strict'),{join}=require('node:path'),{writeFileSync}=require('node:fs');
module.exports=async({p,e,eng,width,touch})=>{
 const shotDir=process.env.V378_PROOF,old=process.env.V378_MODE==='old',svg=e('shaft'),plunger=e('shaftPlunger'),grip=e('shaftGripPaint3');
 await svg.scrollIntoViewIfNeeded();
 const reg=await grip.evaluate(async n=>{const i=new Image();i.src=n.href.baseVal;await i.decode();return [n.href.baseVal,i.naturalWidth,i.naturalHeight,n.x.baseVal.value,n.y.baseVal.value,n.width.baseVal.value,n.height.baseVal.value];});
 A.ok(reg[0].endsWith(old?'shaft-press-grip-painted-v1.webp':'shaft-press-grip-walnut-original-v378.webp'));A.deepEqual(reg.slice(1),[390,90,169,166,103,24]);
 const sheet=await p.addStyleTag({content:'#shaftAssist,#shaft .grip-cue{visibility:hidden!important}'});
 const shot=async(name)=>{
  if(!shotDir)return;
  await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
  const g=await grip.evaluate(n=>{const q=n.getBoundingClientRect(),r=n.ownerSVGElement.getBoundingClientRect();return [q.x-r.x,q.y-r.y,q.width,q.height];});
  const f=join(shotDir,[eng,width,old?'old':'new',name].join('-'));await svg.screenshot({path:f+'.png',animations:'disabled'});writeFileSync(f+'.json',JSON.stringify(g));
 };
 try{
  await plunger.press('Home');await p.waitForFunction(()=>document.querySelector('#shaftPlunger')?.getAttribute('aria-valuenow')==='0');
  await shot('rest');
  await svg.scrollIntoViewIfNeeded();
  const v=await grip.evaluate(n=>{
   const r=n.getBoundingClientRect(),x=r.x+.34*r.width,y=r.y+.50*r.height,k=Math.abs(n.ownerSVGElement.getScreenCTM().d);
   const hit=document.elementFromPoint(x,y)?.closest('#shaftPlunger,#shaftTouchGrip');
   return {x,y,k,hit:hit?.id??null};
  });
  A.ok(v.hit,JSON.stringify(v));
  // Drag from the actual painted walnut, not from a helper button.
  const distance=68*v.k*.44;
  if(touch){
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:v.x,y:v.y}]});
   for(let i=1;i<=8;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:v.x,y:v.y+distance*i/8}]});
   await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
   await p.mouse.move(v.x,v.y);await p.mouse.down();await p.mouse.move(v.x,v.y+distance,{steps:10});await p.mouse.up();
  }
  const n=Number(await plunger.getAttribute('aria-valuenow'));A.ok(n>=37&&n<=48,JSON.stringify({n,v,distance}));
  const gripY=await grip.evaluate(n=>n.getBoundingClientRect().y);
  A.ok(gripY-(v.y-12*v.k)>15*v.k,JSON.stringify({v,n,gripY}));
  A.equal(await e('liftExit').getAttribute('aria-hidden'),'true');
  await shot('pressed');
  await plunger.press('Home');await p.waitForFunction(()=>document.querySelector('#shaftPlunger')?.getAttribute('aria-valuenow')==='0');
  const finalY=await grip.evaluate(n=>n.getBoundingClientRect().y);
  A.ok(Math.abs(finalY-(v.y-12*v.k))<=2,JSON.stringify({v,finalY}));
  console.log(eng,width,JSON.stringify({variant:old?'old':'new',exactRegistration:true,gripHit:v.hit,realInput:touch?'CDP-touch-drag':'pointer-drag',appliedPercent:n,moveAndReturn:true,gateStillClosed:true}));
 }finally{await sheet.evaluate(n=>n.remove());}
};
