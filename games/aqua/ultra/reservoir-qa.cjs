const A=require('node:assert/strict'),{test}=require('node:test'),M=require('./reservoir-model.js');
function run(s,n,opts){for(let i=0;i<n;i++){s=M.tick(s,opts);A.equal(M.valid(s),true);}return s;}
test('the shared bottom route alternates water with air, with capped top',()=>{
 const setup={open:true,vent:'sealed',aligned:true};
 let x=M.fresh();x=M.tick(x,setup);A.equal(x.phase,'stream');A.equal(x.channel,1);
 x=M.tick(x,setup);A.equal(x.phase,'idle');x=M.tick(x,setup);
 A.equal(x.phase,'bubble');A.equal(x.priorSlow,true);
 A.equal(run(x,10,setup).channel,3);
});
test('dry upper vent gives steady flow and wet lower opening spills before it becomes a vent',()=>{
 A.equal(run(M.fresh(),3,{vent:'high',open:true}).channel,9);
 const x=run(M.fresh(),3,{vent:'low',open:true});A.ok(x.spill>=6);A.equal(x.upperObserved,false);
});
test('a valid repair uses observation plus sufficient water through the connected route',()=>{
 const s=run(M.fresh(),3,{vent:'sealed',open:true});
 const good=run(s,12,{vent:'high',open:true,aligned:true});
 A.equal(good.channel,24);A.equal(good.won,true);
 const poor=run(s,12,{vent:'high',open:true,aligned:false});A.equal(poor.won,false);A.ok(poor.spill>20);
 const guessed=run(M.fresh(),12,{vent:'high',open:true,aligned:true});A.equal(guessed.won,false);
});
