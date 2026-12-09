const A=require('node:assert/strict'),{join}=require('node:path'),{writeFileSync}=require('node:fs');
module.exports=async({p,e,eng,width,proof,touch})=>{
 const scene=e('reservoir'),art=e('sluiceChannelPaint5'),grip=e('chuteGripHit5'),chute=e('chute5');
 const old=process.env.V375_MODE==='old';
 await scene.scrollIntoViewIfNeeded();
 const base=await art.evaluate(async n=>{
  const i=new Image();i.src=n.href.baseVal;await i.decode();
  return {h:i.naturalHeight,w:i.naturalWidth,src:n.getAttribute('href'),box:[n.x.baseVal.value,n.y.baseVal.value,n.width.baseVal.value,n.height.baseVal.value],pointer:n.getAttribute('pointer-events')};
 });
 A.deepEqual(base.box,[517,347,159,31]);A.equal(base.pointer,'none');A.ok(base.src.endsWith(old?'channel-painted-v1.webp':'v375.webp'));
 const plane=async()=>await art.evaluate(n=>{
  const m=n.getScreenCTM(),s=n.ownerSVGElement.getBoundingClientRect();
  const uv=(x,y)=>{const q=new DOMPoint(x,y).matrixTransform(m);return [q.x-s.x,q.y-s.y];};
  return {scene:[s.width,s.height],poly:[[517,347],[676,347],[676,378],[517,378]].map(k=>uv(...k))};
 });
 const shot=async state=>{
  if(!proof)return;
  const f=join(proof,[eng,width,old?'old':'new',state].join('-'));
  writeFileSync(f+'.json',JSON.stringify(await plane(),null,2));
  await p.evaluate(()=>document.activeElement?.blur());
  await scene.screenshot({path:f+'.png',animations:'disabled'});
 };
 const transform=()=>e('chuteTrack5').evaluate(n=>{const s=getComputedStyle(n);return [s.transform,s.transformOrigin]});
 await chute.getAttribute('aria-pressed').then(x=>A.equal(x,'false'));
 await shot('resting');
 const [u,v,k,m]=await grip.evaluate(g=>{
  const mat=g.getScreenCTM(),svg=g.ownerSVGElement.getScreenCTM();
  const q=new DOMPoint(642,351).matrixTransform(mat),a=new DOMPoint(0,0).matrixTransform(svg),b=new DOMPoint(0,-59).matrixTransform(svg);
  return [q.x,q.y,q.x+b.x-a.x,q.y+b.y-a.y];
 });
 A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[u,v]),'chuteGripHit5');
 const send=async (type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 if(touch)await send('touchStart',u,v);else{await p.mouse.move(u,v);await p.mouse.down();}
 for(let j=1;j<=6;j++){
  const y=v+(m-v)*j/6;
  if(touch)await send('touchMove',u+(k-u)*j/6,y);else await p.mouse.move(u+(k-u)*j/6,y);
  if(j===3){
   A.equal(await chute.getAttribute('data-dragging'),'true');
   A.ok(parseFloat(await chute.evaluate(n=>n.style.getPropertyValue('--chute-preview')))<21);
   A.equal(await chute.getAttribute('aria-pressed'),'false');
   const matches=await p.evaluate(()=>getComputedStyle(document.querySelector('#chuteTrack5')).transform===getComputedStyle(document.querySelector('#chuteGrip5')).transform);A.ok(matches);
  }
 }
 if(touch)await send('touchEnd');else await p.mouse.up();
 await p.waitForFunction(()=>document.querySelector('#chute5').getAttribute('aria-pressed')==='true');
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#chuteTrack5')).transform==='none');
 A.equal((await transform())[1],'539px 369px');await shot('joined');
 console.log(eng,width,JSON.stringify({art:base.src,registration:base.box,gripHit:true,sameArtMotion:true,origin:[539,369],drag:touch?'cdp-touch':'pointer',loweredAndJoined:true}));
 return {shared:()=>shot('intermittent'),won:()=>shot('solved')};
};
