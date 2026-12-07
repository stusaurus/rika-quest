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
test('calibrated large draw and two small draws produce the same recipe without skipping liquid contact',()=>{
 const ink=(s,liquid)=>M.release(M.push(M.release(M.push(s,'air'),liquid),'cup'),'air');
 let s=M.doseMode(M.fresh(),2);
 s=M.release(M.push(s,'air'),'air');A.equal(M.load(s),0);A.equal(s.drawn,0);
 s=ink(s,'water');A.ok(M.valid(s));A.equal(s.water,2);A.equal(s.gold,0);
 s=M.doseMode(s,1);s=ink(s,'gold');A.ok(M.valid(s));A.ok(M.check(s).won);
 const normal=ink(ink(ink(M.fresh(),'water'),'water'),'gold');A.equal(M.check(normal).won,true);
 A.deepEqual([s.water,s.gold,s.drawn],[normal.water,normal.gold,normal.drawn]);
});
test('calibration never adds liquid to a filled pipette or mid-squeeze; spill and legacy saves conserve dose',()=>{
 let s=M.push(M.doseMode(M.fresh(),2),'air');
 A.equal(M.doseMode(s,1),s);
 s=M.release(s,'gold');A.equal(M.doseMode(s,1),s);
 A.equal(M.load(s),2);A.equal(M.valid({...s,carried:1}),false);
 const extra=M.push(s,'air');A.equal(extra.escaped,2);A.ok(M.valid(extra));A.equal(extra.gold,0);
 const legacy={...M.fresh(),contents:'gold',drawn:1};delete legacy.dose;delete legacy.carried;
 A.ok(M.valid(legacy));A.equal(M.load(legacy),1);A.equal(M.push(legacy,'cup').gold,1);
});

test('only a checked equal-height mistake leaves a sample; rinsing preserves it without altering the next batch',()=>{
 const add=(s,k)=>M.release(M.push(M.release(M.push(s,'air'),k),'cup'),'cup');
 const batch=(s,order)=>[...order].reduce((q,c)=>add(q,c==='w'?'water':'gold'),s);
 const wrong=batch(M.fresh(),'wgg');
 A.equal(wrong.assaySample,null);
 const checked=M.check(wrong);
 A.equal(checked.won,false);A.deepEqual(checked.assaySample,{water:1,gold:2});
 const empty=M.rinse(checked);A.deepEqual(empty.assaySample,checked.assaySample);A.equal(empty.water+empty.gold,0);
 A.equal(M.check(empty).won,false);
 const correct=M.check(batch(empty,'gww'));A.ok(correct.won);A.ok(M.valid(correct));
 A.deepEqual(correct.assaySample,checked.assaySample);
 A.equal(M.check(batch(M.fresh(),'wwg')).assaySample,null);
 A.equal(M.check(batch(M.fresh(),'wwgg')).assaySample,null);
 for(const sample of [null,{water:2,gold:1},{water:'1',gold:2},{water:-1,gold:4}])A.equal(M.counterexample(sample),null);
});

test('the assay separately recognizes amount and mixture without widening the success rule',()=>{
 const read=(water,gold)=>M.assayReading({water,gold});
 A.deepEqual(read(0,0),{amount:'low',ratio:'empty'});
 A.deepEqual(read(1,2),{amount:'match',ratio:'goldHeavy'});
 A.deepEqual(read(4,2),{amount:'high',ratio:'match'});
 A.deepEqual(read(2,1),{amount:'match',ratio:'match'});
 A.deepEqual(read(3,0),{amount:'match',ratio:'waterHeavy'});
 A.equal(M.check({...M.fresh(),water:4,gold:2,observed:true}).won,false);
});

test('matching color with excess volume has its own real record, conserved across rinsing but not a win',()=>{
 const add=(s,k)=>M.release(M.push(M.release(M.push(s,'air'),k),'cup'),'cup');
 const batch=(s,order)=>[...order].reduce((q,c)=>add(q,c==='w'?'water':'gold'),s);
 const over=batch(M.fresh(),'wwwwgg');
 A.equal(over.assayOverfill,null);
 const checked=M.check(over);
 A.equal(checked.won,false);A.equal(checked.assaySample,null);A.ok(M.valid(checked));
 A.deepEqual(checked.assayOverfill,{water:4,gold:2});
 const cleared=M.rinse(checked);A.ok(M.valid(cleared));
 const correct=M.check(batch(cleared,'wwg'));A.equal(correct.won,true);A.ok(M.valid(correct));
 A.deepEqual(correct.assayOverfill,checked.assayOverfill);
 for(const q of [null,{water:2,gold:1},{water:4,gold:3},{water:'4',gold:2},{water:Infinity,gold:Infinity}])A.equal(M.amountExample(q),null);
});

test('a six-drop sample splits each ingredient in half, without fixing a wrong ratio',()=>{
 const add=(s,k)=>M.release(M.push(M.release(M.push(s,'air'),k),'cup'),'cup');
 const make=t=>[...t].reduce((s,c)=>add(s,c==='w'?'water':'gold'),M.fresh());
 for(const [order,expected,won] of [['wwwwgg',[2,1],true],['wwgggg',[1,2],false],['wwwwwg',[2.5,.5],false]]){
  const x=M.check(make(order));A.equal(x.won,false);
  const q=M.split(x);A.ok(M.valid(q));A.deepEqual([q.water,q.gold],expected);
  A.deepEqual(q.splitSample,{water:q.water,gold:q.gold});A.equal(q.escaped,3);
  A.equal(M.assayReading(x).ratio,M.assayReading(q).ratio);A.equal(M.assayReading(q).amount,'match');
  A.equal(M.check(q).won,won);A.equal(M.split(q),q);
  const reset=M.rinse(q);A.ok(M.valid(reset));A.equal(reset.splitSample,null);
 }
 for(const order of ['ww','wwg','wwwww','wwwwwgg']){
  const x=make(order);A.equal(M.split(x),x);
 }
});
test('putting back the reserved half recreates the true old amount, never more',()=>{
 const make=(water,gold)=>({...M.fresh(),water,gold,drawn:water+gold,observed:true});
 for(const pair of [[4,2],[2,4],[3,3]]){
  const original=make(...pair),half=M.split(original),returned=M.returnSplit(half);
  A.ok(M.valid(half)&&M.valid(returned));A.equal(returned.drawn,original.drawn);
  A.deepEqual([returned.water,returned.gold],pair);A.equal(returned.escaped,0);
  A.equal(M.returnSplit(returned),returned);A.equal(M.check(returned).won,false);
  A.equal(M.assayReading(half).ratio,M.assayReading(returned).ratio);
  const over={...half,water:half.water+1,drawn:half.drawn+1};A.equal(M.returnSplit(over),over);
  const corrupt={...half,escaped:0,drawn:3};A.equal(M.valid(corrupt),false);A.equal(M.returnSplit(corrupt),corrupt);
 }
});

test('the painted rinse spout ends at the existing flow mouth and preserves the tap target',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const s=fs.readFileSync(path.join(__dirname,'mix.html'),'utf8');
 const im=s.match(/<image id="rinseSpoutPaint6"[^>]+>/)?.[0];
 A.ok(im?.includes('pointer-events="none"')&&im.includes('aria-hidden="true"'));
 A.match(im,/x="628" y="326" width="54" height="59"/);
 A.equal(fs.readFileSync(path.join(__dirname,im.match(/href="([^"]+)"/)[1])).subarray(8,12).toString(),'WEBP');
 A.match(s,/<rect id="flushHit6" x="613" y="334" width="112" height="106"/);
 A.match(s,/<path id="flushStream6" d="M645 375q-3 5 0 9t0 6"/);
});
