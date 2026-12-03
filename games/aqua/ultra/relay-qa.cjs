const A=require('node:assert/strict'),{test}=require('node:test'),M=require('./relay-model');
test('the closed space gets smaller before the front token is released',()=>{
 const q=M.compress({rear:.56});A.ok(q.pocket<1&&q.stored>0);
 const r=M.compress({rear:.56,seal:false});A.equal(r.pocket,1);A.equal(r.stored,0);
});
test('opening a leak or removing the front token prevents signal, independently of rear travel',()=>{
 A.equal(M.cycle({rear:1,seal:false},'first').note,'leak');
 A.equal(M.cycle({rear:1,front:false},'first').note,'noFront');
});
test('two closed guide lanes respond to different strengths and provide proportional failure feedback',()=>{
 A.equal(M.cycle({rear:.52},'first').hit,true);A.equal(M.cycle({rear:.52},'second').note,'short');
 A.equal(M.cycle({rear:.78},'first').note,'over');A.equal(M.cycle({rear:.78},'second').hit,true);
});

test('front marker stays on closed track, branches only past the junction and cannot leave the corridor',()=>{
 A.deepEqual(M.track(400,'second'),{x:400,y:219});
 A.deepEqual(M.track(650,'second'),{x:650,y:184});
 A.deepEqual(M.track(524,'first'),{x:524,y:219});
 A.deepEqual(M.track(779,'first'),{x:700,y:239});
 const middle=M.track(600,'second');
 A.ok(middle.y<219&&middle.y>184);
});
test('the vent comparison requires the same lane, nearly equal push and a real change in movement',()=>{
 const a={rear:.50,lane:'first',front:true,seal:false,pulse:false};
 const b={...a,rear:.52,seal:true,pulse:true};
 A.ok(M.pairedVent(a,b));A.ok(M.pairedVent(b,a));
 A.equal(M.pairedVent(a,{...b,rear:.55}),false);
 A.equal(M.pairedVent(a,{...b,lane:'second'}),false);
 A.equal(M.pairedVent(a,{...b,front:false}),false);
 A.equal(M.pairedVent(a,{...b,pulse:false}),false);
});
