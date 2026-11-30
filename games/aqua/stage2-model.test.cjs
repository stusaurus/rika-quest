const test=require('node:test');
const a=require('node:assert/strict');
const M=require('./stage2-model.js');
const inCup={tipX:599,tipY:349,linked:true,upright:true,inletAbove:true};
test('draw, push, no phantom stroke and no release from in-motion or incomplete handle',()=>{
 const u=M.plunger(M.HANDLE,1,true);a.equal(u.release,0);a.equal(u.state.primed,true);
 a.equal(M.plunger(u.state,.3,true).release,0);a.equal(M.plunger(u.state,0,false).release,0);
 const d=M.plunger(u.state,0,true);a.equal(d.release,8);a.equal(d.state.primed,false);
 a.equal(M.plunger(d.state,0,true).release,0);
});
test('only connected rising bubbles below the mouth displace water',()=>{
 for (const bad of [{tipX:635},{tipY:337},{tipY:383},{inletAbove:false},{linked:false},{upright:false}]){
  const s=M.stroke(M.INIT,{...inCup,...bad},8);a.equal(s.air,0);a.equal(s.spill,8);a.equal(s.water,16);
 }
 const s=M.stroke(M.INIT,inCup,8);a.equal(s.air,8);a.equal(s.water,8);
});
test('full vessel vents any further air and capacity never changes',()=>{
 let s=M.INIT;for(let i=0;i<3;i++)s=M.stroke(s,inCup,8);
 a.deepEqual(s,{air:16,water:0,vented:8,spill:0,strokes:3});
 a.throws(()=>M.stroke(s,inCup,NaN),RangeError);
});
