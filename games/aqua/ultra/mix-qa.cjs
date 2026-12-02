const A=require('node:assert/strict'),{test}=require('node:test'),M=require('./mix-model');
test('push the bulb to clear air; release only draws liquid if the tip remains in liquid',()=>{
 let s=M.fresh();A.equal(M.release(s,'water'),s);
 s=M.push(s,'air');A.equal(s.event,'expelled');
 s=M.release(s,'air');A.equal(s.contents,null);A.equal(s.wrongAir,true);
 s=M.push(s,'water');A.equal(s.event,'bubbles');s=M.release(s,'water');A.equal(s.contents,'water');A.equal(s.drawn,1);
});
test('two clear droplets and one amber use actual transfer and neither guess nor excess wins',()=>{
 let s=M.fresh();
 for(const k of ['water','water','gold']){
  s=M.release(M.push(s,'air'),k);A.ok(M.valid(s));s=M.release(M.push(s,'cup'),'air');A.ok(M.valid(s));
 }
 A.deepEqual([s.water,s.gold],[2,1]);A.equal(s.won,false);A.equal(M.check(s).won,true);
 const extra=M.push(M.release(M.push(s,'air'),'gold'),'cup');A.equal(M.check(extra).won,false);
 const washed=M.rinse(extra);A.ok(M.valid(washed));A.deepEqual([washed.water,washed.gold],[0,0]);
});

test('a tip just above the visible surface draws air, not water, and the flask must catch a vertical drop',()=>{
 A.equal(M.locateTip(208,274.9),'air');A.equal(M.locateTip(208,275),'water');
 A.equal(M.locateTip(438,275),'gold');A.equal(M.locateTip(438,330),'air');
 A.equal(M.locateTip(250,290),'air');A.equal(M.locateTip(670,196),'cup');A.equal(M.locateTip(704,196),'air');
 let s=M.push(M.fresh(),'air');
 A.equal(M.release(s,M.locateTip(208,274.9)).contents,null);
 s=M.release(s,M.locateTip(208,275));A.equal(s.contents,'water');
 A.equal(M.push(s,M.locateTip(704,196)).water,0);A.equal(M.push(s,M.locateTip(670,196)).water,1);
});

test('the flask reset admits air without claiming an above-source comparison',()=>{
 let s=M.release(M.push(M.fresh(),'air'),'water');
 s=M.push(s,'cup');A.equal(s.water,1);
 s=M.release(s,'cup');A.equal(s.event,'resetAir');A.equal(s.contents,null);
 A.equal(s.wrongAir,false);A.equal(s.observed,true);A.ok(M.valid(s));
 s=M.release(M.push(s,'cup'),'air');A.equal(s.event,'air');A.equal(s.wrongAir,true);A.ok(M.valid(s));
});
test('the saved in-progress pose keeps the immersed tip and rejects absent or out-of-scene input',()=>{
 A.deepEqual(M.savedPose({x:208,y:292}),{x:208,y:292});
 A.equal(M.locateTip(208,292-5),'water');
 for(const p of [undefined,null,{}, {x:208,y:999},{x:'208',y:292},{x:NaN,y:292}])A.equal(M.savedPose(p),null);
 A.deepEqual(M.position(1000,25),{x:800,y:155});
});
