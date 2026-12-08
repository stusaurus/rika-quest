const test=require('node:test'),a=require('node:assert/strict'),L=require('./vent-latch-model.js'),M=require('./quest-model.js');
const afterHole=()=>['inlet','pierce','inlet','remove'].reduce((s,e)=>L.step(s,e,null,M),L.newState());
const move=(p,x,y=325,a=0,fit='plug')=>M.traverse(p,{x,y,a},fit,false);
function trip(fit,lean=0){
 let p=M.sim(M.fresh(),fit);
 p=move(p,320,325,0,fit);
 p=move(p,320,325,lean,fit);
 p=move(p,320,325,0,fit);
 return move(p,642,325,0,fit);
}
test('physical gate, no timer and no wait solution',()=>{
 const s=L.newState(), o=L.step(s,'inlet',null,M);
 a.equal(L.inlet('plain')>0,true);a.ok(L.inlet('plain')<5);a.ok(L.inlet('open')>=L.RISE_AT);a.equal(L.inlet('open',50),50);
 a.equal(L.step(s,'pierce',null,M),s);a.equal(L.step(s,'remove',null,M),s);
 for(const x of [0,6,60,L.HEAD])a.ok(L.inlet('plain',x)<L.RISE_AT);
 let m=o;for(let k=0;k<30;k++)m=L.step(m,'inlet',null,M);
 a.equal(m.latched,false);a.equal(L.step(m,'remove',null,M),m);a.equal(afterHole().phase,'transport');
});
test('same vessel: open wets; upright cork and tape both pass; tilted still wets',()=>{
 const s=afterHole();a.ok(L.valid(s));
 a.equal(trip('open').wet,true);a.equal(L.step(s,'dock',trip('open'),M),s);
 for(const f of ['plug','tape']){
  const c=L.step(s,f,null,M), dry=trip(f),wet=trip(f,70);
  a.equal(dry.wet,false);a.equal(M.canDeliver(dry),true);a.equal(L.step(c,'dock',dry,M).phase,'done');
  a.equal(wet.wet,true);a.equal(L.step(c,'dock',wet,M),c);
 }
});
test('stone blocks dry overhead bypass, saves preserve released latch, reset leaves old keys alone in browser',()=>{
 const s=afterHole();a.ok(L.valid(JSON.parse(JSON.stringify(s))));
 a.ok(!L.valid({...s,latched:false}));a.ok(!L.valid({...s,fit:'plain'}));
 const q=move(M.sim(M.fresh(),'plug'),642,145,0);
 a.ok(q.blocked);a.ok(q.x<458);a.ok(!M.canDeliver(q));
 a.deepEqual(L.step(s,'reset',null,M),L.newState());
});
